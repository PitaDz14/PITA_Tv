#!/usr/bin/env python3
"""تحديث matches.json آليًا لموقع PITA TV.

المصدر: واجهة ESPN العامة (بلا مفتاح) لكل دوري مدرج في
config/match_channels.json. المصدر يعطي المباراة والوقت فقط؛ القناة
العربية تُستنتج من قواعد الدوري في ملف الإعداد (اسم عائلة القناة دون
رقم، لأن الرقم يتغير ولا يعلنه المصدر). دوري غير مدرج = لا يدخل.

حارس الأمان: إن فشل الجلب كليًا أو لم توجد أي مباراة، لا يُكتب شيء
ويخرج السكربت بخطأ، فيبقى matches.json الحالي كما هو.
"""
import argparse
import json
import re
import sys
import unicodedata
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ALGIERS = timezone(timedelta(hours=1))  # الجزائر UTC+1 بلا توقيت صيفي
ESPN = "https://site.api.espn.com/apis/site/v2/sports/soccer/{code}/scoreboard?dates={date}"


def slug(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "match"


def fetch_league(code, date_compact, opener=None):
    req = urllib.request.Request(
        ESPN.format(code=code, date=date_compact),
        headers={"User-Agent": "Mozilla/5.0 (PITA TV matches updater)"},
    )
    open_fn = opener or urllib.request.urlopen
    with open_fn(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def parse_events(payload, league, target_date, team_ar, site_url):
    """يحوّل أحداث دوري واحد إلى مباريات بتوقيت الجزائر في اليوم المطلوب."""
    out = []
    for ev in payload.get("events", []):
        try:
            kickoff_utc = datetime.strptime(ev["date"], "%Y-%m-%dT%H:%MZ").replace(
                tzinfo=timezone.utc
            )
        except (KeyError, ValueError):
            continue
        local = kickoff_utc.astimezone(ALGIERS)
        if local.date() != target_date:
            continue
        comps = ev.get("competitions") or [{}]
        teams = {}
        for c in comps[0].get("competitors", []):
            name = (c.get("team") or {}).get("displayName", "").strip()
            if name:
                teams[c.get("homeAway")] = name
        if "home" not in teams or "away" not in teams:
            continue
        home_en, away_en = teams["home"], teams["away"]
        out.append(
            {
                "id": f"{slug(home_en)}-{slug(away_en)}",
                "home": team_ar.get(home_en, home_en),
                "away": team_ar.get(away_en, away_en),
                "time": local.strftime("%H:%M"),
                "channel": league["channel"],
                "url": site_url,
                "_priority": league.get("priority", 99),
                "_league": league["code"],
                "_league_max": league.get("max", 4),
                "_home_en": home_en,
                "_away_en": away_en,
                "_kickoff": local,
            }
        )
    return out


def build(config, target_date, opener=None):
    date_compact = target_date.strftime("%Y%m%d")
    # ESPN يرتب حسب تاريخ UTC؛ مباريات آخر الليل بتوقيت الجزائر قد تقع
    # في يوم UTC التالي، فنجلب اليوم واليوم الذي بعده ثم نرشّح محليًا.
    dates = [date_compact, (target_date + timedelta(days=1)).strftime("%Y%m%d")]
    matches, failures = [], 0
    for league in config["leagues"]:
        for d in dates:
            try:
                payload = fetch_league(league["code"], d, opener=opener)
            except Exception as exc:  # دوري واحد فاشل لا يوقف البقية
                failures += 1
                print(f"تحذير: فشل جلب {league['code']} ليوم {d}: {exc}", file=sys.stderr)
                continue
            matches.extend(
                parse_events(payload, league, target_date, config.get("team_ar", {}),
                             config.get("site_url", ""))
            )
    # إزالة التكرار (نفس المباراة من جلبي اليومين) ثم ترتيب بالأولوية والوقت
    seen, unique = set(), []
    for m in matches:
        if m["id"] not in seen:
            seen.add(m["id"])
            unique.append(m)
    big = set(config.get("big_teams", []))

    def score(m):
        bonus = 20 if (m["_home_en"] in big or m["_away_en"] in big) else 0
        return (m["_priority"] - bonus, m["_kickoff"])

    unique.sort(key=score)
    # اختيار متوازن: سقف لكل دوري حتى لا تملأ بطولة واحدة القائمة
    chosen, per_league = [], {}
    for m in unique:
        if len(chosen) >= config.get("max_matches", 8):
            break
        if per_league.get(m["_league"], 0) >= m["_league_max"]:
            continue
        per_league[m["_league"]] = per_league.get(m["_league"], 0) + 1
        chosen.append(m)
    unique = sorted(chosen, key=lambda m: m["_kickoff"])
    for m in unique:
        for k in ("_priority", "_league", "_league_max", "_home_en", "_away_en", "_kickoff"):
            del m[k]
    return unique, failures


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", help="YYYY-MM-DD (الافتراضي: اليوم بتوقيت الجزائر)")
    ap.add_argument("--out", default="matches.json")
    ap.add_argument("--config", default="config/match_channels.json")
    args = ap.parse_args(argv)

    target = (
        datetime.strptime(args.date, "%Y-%m-%d").date()
        if args.date
        else datetime.now(ALGIERS).date()
    )
    config = json.loads(Path(args.config).read_text(encoding="utf-8"))
    matches, failures = build(config, target)

    if not matches:
        print("لا مباريات: لم يُكتب شيء وبقي الملف الحالي كما هو.", file=sys.stderr)
        return 1

    doc = {
        "date": target.isoformat(),
        "matches": matches,
        "note": (
            "حُدّث آليًا من جدول ESPN العام؛ الأوقات صافرة البداية بتوقيت "
            "الجزائر، والقناة باسم عائلتها دون رقم لأن الرقم يتغير حسب "
            "المباراة. الدوريات غير المؤكدة الحقوق عربيًا لا تُدرج."
        ),
    }
    out_path = Path(args.out)
    new_text = json.dumps(doc, ensure_ascii=False, indent=2) + "\n"
    if out_path.exists() and out_path.read_text(encoding="utf-8") == new_text:
        print("لا تغيير.")
        return 0
    out_path.write_text(new_text, encoding="utf-8")
    print(f"كُتب {out_path}: {len(matches)} مباراة ليوم {target} "
          f"(فشل جلب {failures} طلبًا جزئيًا).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
