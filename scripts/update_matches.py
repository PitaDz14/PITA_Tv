#!/usr/bin/env python3
"""تحديث matches.json آليًا لموقع PITA TV.

المصدران: واجهة ESPN العامة (بلا مفتاح) لكل دوري مدرج في
config/match_channels.json، وواجهة TheSportsDB العامة بمفتاحها
التجريبي المعلن للدوريات الغائبة عن ESPN (الجزائري والقطري
والمصري والتونسي وكأس السوبر السعودي وكأس أمير قطر وكأس الرابطة المصرية وكأس تركيا) في قسم tsdb_leagues من الإعدادات نفسها.
المصدران يعطيان المباراة والوقت؛ القناة العربية من قواعد الدوري،
ثم تُستبدل العائلة العامة بقناة دقيقة مؤكدة لمصر من كووورة ولقطر من
LiveOnSat عند توفر الرقم، وإلا بقيت عامة بلا تخمين. دوري غير مدرج = لا يدخل.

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
# مفتاح تجريبي عام تعلنه TheSportsDB في رسالة خطئها نفسها، لا سر فيه.
TSDB = "https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d={date}&l={league}"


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
                "league": league["code"],
                "leagueName": league.get("name", ""),
                "homeEn": home_en,
                "awayEn": away_en,
                "url": site_url,
                "_priority": league.get("priority", 99),
                "_league": league["code"],
                "_league_max": league.get("max", 4),
                "_home_en": home_en,
                "_away_en": away_en,
                "_kickoff": local,
                "_source": "espn",
            }
        )
    return out


def fetch_tsdb(league_id, date_iso, opener=None):
    req = urllib.request.Request(
        TSDB.format(date=date_iso, league=league_id),
        headers={"User-Agent": "Mozilla/5.0 (PITA TV matches updater)"},
    )
    open_fn = opener or urllib.request.urlopen
    with open_fn(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def parse_tsdb(payload, league, target_date, team_ar, site_url):
    """أحداث TheSportsDB: strTimestamp بتوقيت UTC، نحوّله للجزائر."""
    out = []
    for ev in payload.get("events") or []:
        try:
            kickoff_utc = datetime.strptime(
                ev["strTimestamp"], "%Y-%m-%dT%H:%M:%S"
            ).replace(tzinfo=timezone.utc)
        except (KeyError, ValueError):
            continue
        local = kickoff_utc.astimezone(ALGIERS)
        if local.date() != target_date:
            continue
        home_en = (ev.get("strHomeTeam") or "").strip()
        away_en = (ev.get("strAwayTeam") or "").strip()
        if not home_en or not away_en:
            continue
        out.append(
            {
                "id": f"{slug(home_en)}-{slug(away_en)}",
                "home": team_ar.get(home_en, home_en),
                "away": team_ar.get(away_en, away_en),
                "time": local.strftime("%H:%M"),
                "channel": league["channel"],
                "league": f"tsdb.{league['id']}",
                "leagueName": league.get("name", ""),
                "homeEn": home_en,
                "awayEn": away_en,
                "url": site_url,
                "_priority": league.get("priority", 99),
                "_league": f"tsdb.{league['id']}",
                "_league_max": league.get("max", 4),
                "_home_en": home_en,
                "_away_en": away_en,
                "_kickoff": local,
                "_source": "tsdb",
            }
        )
    return out


# --- v2.62: قناة دقيقة لمصر وقطر من مصدرين مجانيين ---
# مصر: صفحة جدول بث الدوري المصري في كووورة تذكر ON Sport / Plus /
# Max لكل مباراة. قطر/غيرها: LiveOnSat يذكر Alkass برقمها (Five/HD5).
# عند غياب الرقم المؤكد تبقى العائلة العامة كما هي، بلا تخمين.
KOOORA_EGYPT_URL = (
    "https://www.kooora.com/%D8%A3%D8%AD%D8%AF%D8%A7%D8%AB-%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9/"
    "%D9%83%D8%B1%D8%A9-%D8%A7%D9%84%D9%82%D8%AF%D9%85/%D9%85/"
    "%D8%A7%D9%84%D8%AF%D9%88%D8%B1%D9%8A-%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%8A-"
    "%D8%A7%D9%84%D9%85%D8%AA%D8%A7%D8%B2/8k1xcsyvxapl4jlsluh3eomre"
)
LOS_URL = "https://liveonsat.com/2day.php"
_ALKASS_WORDS = {"one": 1, "two": 2, "three": 3, "four": 4,
                 "five": 5, "six": 6, "seven": 7, "eight": 8}


def _fetch_text(url, opener=None):
    req = urllib.request.Request(
        url, headers={"User-Agent": "Mozilla/5.0 (compatible; PITA-TV/2.62)",
                      "Accept": "text/html"})
    open_fn = opener or urllib.request.urlopen
    with open_fn(req, timeout=20) as resp:
        return resp.read().decode("utf-8", "replace")


def _ar_tokens(name):
    n = re.sub(r"[ً-ٰٟـ]", "", str(name or ""))
    n = n.translate(str.maketrans({"إ": "ا", "أ": "ا", "آ": "ا", "ة": "ه", "ى": "ي"}))
    n = re.sub(r"[^\u0600-\u06ffa-z0-9]+", " ", n.lower()).strip()
    n = " ".join(t[2:] if t.startswith("ال") and len(t) > 3 else t
                 for t in n.split())
    alias = {"جيش": "طلائع جيش", "اتحاد": "اتحاد سكندري",
             "سويس بتروجيت": "بتروجت", "بتروجيت": "بتروجت",
             "شرقيه انبي": "انبي", "بترول اسيوط": "اسيوطي بترول",
             "اسيوطي": "اسيوطي بترول", "ابو قير للاسمده": "ابو قير",
             "سيراميكا كليوباترا": "سيراميكا", "مقاولون عرب": "مقاولون",
             "مودرن سبورت": "مودرن"}
    return set(alias.get(n, n).split())


def _ar_match(a, b):
    x, y = _ar_tokens(a), _ar_tokens(b)
    if not x or not y:
        return False
    inter = x & y
    return bool(inter) and (len(inter) == min(len(x), len(y))
                            or any(len(t) >= 4 for t in inter))


def kooora_parse(html_text):
    text = re.sub(r"<script[\s\S]*?</script>", "\n", html_text, flags=re.I)
    text = re.sub(r"<style[\s\S]*?</style>", "\n", text, flags=re.I)
    text = re.sub(r"<[^>]+>", "\n", text).replace("&nbsp;", " ").replace("&amp;", "&")
    lines = [re.sub(r"\s+", " ", x).strip() for x in text.splitlines()]
    lines = [x for x in lines if x]
    out = []
    for i, line in enumerate(lines):
        m = re.match(r"^(.{2,60}?)\s+ضد\s+(.{2,60}?)(?:\s+(?:الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)\b.*)?$", line)
        if not m:
            continue
        channel = ""
        for j in range(i, min(i + 5, len(lines))):
            if j > i and " ضد " in lines[j]:
                break
            cm = re.search(r"\bOn Sport(?:\s+(Plus|Max))?\b", lines[j], re.I)
            if cm:
                channel = cm.group(0)
                break
        if not channel:
            continue
        exact = ("ON Sport Plus" if "plus" in channel.lower()
                 else "On Time Sports 2" if "max" in channel.lower()
                 else "On Time Sports 1")
        row = {"home": m.group(1).strip(), "away": m.group(2).strip(),
               "channel": exact}
        if row not in out:
            out.append(row)
    return out


def _los_exact_channel(name):
    n = str(name or "").strip()
    m = re.match(r"^(?:Alkass|Al Kass) (?:Sports )?(?:HD ?)?(\d)\b", n, re.I)
    if m:
        return "Alkass " + m.group(1)
    m = re.match(r"^(?:Alkass|Al Kass) (?:Sports )?(One|Two|Three|Four|Five|Six|Seven|Eight)\b", n, re.I)
    if m:
        return "Alkass " + str(_ALKASS_WORDS[m.group(1).lower()])
    if re.match(r"^ON Sport Max\b", n, re.I):
        return "On Time Sports 2"
    if re.match(r"^ON (?:Time )?Sport Plus\b", n, re.I):
        return "ON Sport Plus"
    if re.match(r"^ON Sport(?: 1)?\b", n, re.I):
        return "On Time Sports 1"
    m = re.match(r"^ON ?Time Sports? (\d)\b", n, re.I)
    if m:
        return "On Time Sports " + m.group(1)
    return ""


def los_parse(html_text):
    fixtures = [(m.group(1).strip(), m.start(), m.end()) for m in re.finditer(
        r"background-color:#ffd379[^>]*>([^<]+)</div>", html_text)]
    out = []
    for i, (name, _at, end) in enumerate(fixtures):
        seg = html_text[end:fixtures[i + 1][1] if i + 1 < len(fixtures) else len(html_text)]
        ts = re.search(r'data-timestamp="(\d+)"', seg)
        parts = re.split(r"\s+v\s+", name, flags=re.I)
        if not ts or len(parts) != 2:
            continue
        chans = []
        for raw in re.findall(r"CAPTION, '(.+?) &nbsp;", seg):
            exact = _los_exact_channel(raw.strip())
            if exact and exact not in chans:
                chans.append(exact)
        if chans:
            out.append({"home": parts[0].strip(), "away": parts[1].strip(),
                        "start": int(ts.group(1)), "channels": chans})
    return out


def _en_tokens(name):
    n = unicodedata.normalize("NFKD", str(name or "")).encode("ascii", "ignore").decode().lower()
    n = re.sub(r"\b(fc|cf|sc|ac|as|ss|us|cd|rc|de|the)\b", " ", n)
    return set(re.sub(r"[^a-z0-9]+", " ", n).split())


def _en_match(a, b):
    x, y = _en_tokens(a), _en_tokens(b)
    if not x or not y:
        return False
    inter = {t for t in x & y if len(t) > 2}
    return bool(inter) and (len(inter) == min(len(x), len(y)) or len(inter) >= 2)


def apply_exact_channels(matches, opener=None):
    """يستبدل العائلة العامة بقناة دقيقة مؤكدة فقط؛ الفشل لا يوقف شيئًا."""
    egypt = [m for m in matches
             if str(m.get("channel", "")).strip().lower() == "on time sports"]
    qatar = [m for m in matches
             if str(m.get("channel", "")).strip().lower() == "alkass"]
    if egypt:
        try:
            rows = kooora_parse(_fetch_text(KOOORA_EGYPT_URL, opener))
            for m in egypt:
                hit = next((r for r in rows if _ar_match(r["home"], m["home"])
                            and _ar_match(r["away"], m["away"])), None)
                if hit:
                    m["channel"] = hit["channel"]
        except Exception as exc:
            print(f"تحذير: فشل جلب كووورة للقناة الدقيقة: {exc}", file=sys.stderr)
    if qatar or any(m.get("channel") == "On Time Sports" for m in matches):
        try:
            rows = los_parse(_fetch_text(LOS_URL, opener))
            for m in matches:
                if str(m.get("channel", "")).strip().lower() not in ("alkass", "on time sports"):
                    continue
                kickoff = m.get("_kickoff")
                hit = next((r for r in rows
                            if kickoff is not None
                            and abs(r["start"] - kickoff.timestamp()) <= 45 * 60
                            and _en_match(r["home"], m.get("_home_en", ""))
                            and _en_match(r["away"], m.get("_away_en", ""))), None)
                if hit:
                    want = "Alkass" if m["channel"].lower() == "alkass" else "On"
                    exact = next((c for c in hit["channels"]
                                  if c.startswith(want)), "")
                    if exact:
                        m["channel"] = exact
        except Exception as exc:
            print(f"تحذير: فشل جلب LiveOnSat للقناة الدقيقة: {exc}", file=sys.stderr)
    return matches


# --- v2.63: معلق Live Feed (وجده خالد) ---
# الوركر قد يُحجب من المصدر (403 لعناوين مراكز البيانات)، فنجلب
# المعلق هنا في GitHub ونكتبه في matches.json، والوركر يقرأه من
# الملف. الفشل لا يوقف شيئًا ولا يمحو معلقًا موجودًا.
LIVEFEED_URL = "https://live-feed.net/tv-guide"


def livefeed_parse(html_text):
    m = re.search(r'<script type="application/json" id="initial">([\s\S]*?)</script>',
                  html_text)
    if not m:
        return []
    try:
        inner = json.loads(m.group(1))
    except Exception:
        return []
    out = []
    for card in str(inner).split("data-match-card")[1:]:
        date_m = re.search(r'data-server-date="([^"]+)"', card)
        names = re.findall(r'data-i18n-en="([^"]+)" data-i18n-ar="([^"]+)"', card)
        comms = re.findall(r'sch-ch-commentator">🎤 ([^<]+)<', card)
        if date_m and len(names) >= 2 and comms:
            out.append({"date": date_m.group(1),
                        "home_en": names[0][0], "home_ar": names[0][1],
                        "away_en": names[1][0], "away_ar": names[1][1],
                        "commentator": comms[0].strip()})
    return out


def _lf_fetch(opener=None):
    req = urllib.request.Request(LIVEFEED_URL, headers={
        "User-Agent": ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                       "AppleWebKit/537.36 (KHTML, like Gecko) "
                       "Chrome/131.0.0.0 Safari/537.36"),
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "ar,en;q=0.8"})
    open_fn = opener or urllib.request.urlopen
    try:
        with open_fn(req, timeout=20) as resp:
            return resp.read().decode("utf-8", "replace")
    except Exception as exc:
        partial = getattr(exc, "partial", None)
        if partial:
            return partial.decode("utf-8", "replace")
        raise


def apply_commentators(matches, target_date, opener=None):
    try:
        rows = [r for r in livefeed_parse(_lf_fetch(opener))
                if r["date"] == target_date.isoformat()]
    except Exception as exc:
        print(f"تحذير: فشل جلب معلق Live Feed: {exc}", file=sys.stderr)
        return matches
    for m in matches:
        if m.get("commentator"):
            continue
        def _lf_en(a, b):
            x, y = _en_tokens(a), _en_tokens(b)
            inter = x & y
            return bool(inter) and (len(inter) == min(len(x), len(y))
                                    or any(len(t) >= 4 for t in inter))
        hit = next((r for r in rows
                    if (_ar_match(r["home_ar"], m["home"])
                        or _lf_en(r["home_en"], m.get("_home_en", "")))
                    and (_ar_match(r["away_ar"], m["away"])
                         or _lf_en(r["away_en"], m.get("_away_en", "")))),
                   None)
        if hit:
            m["commentator"] = hit["commentator"]
    return matches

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
    # المصدر الثاني: دوريات غائبة عن ESPN. فشله لا يوقف ESPN.
    for league in config.get("tsdb_leagues", []):
        for delta in (0, 1):
            d = (target_date + timedelta(days=delta)).isoformat()
            try:
                payload = fetch_tsdb(league["id"], d, opener=opener)
            except Exception as exc:
                failures += 1
                print(f"تحذير: فشل جلب TSDB {league['id']} ليوم {d}: {exc}",
                      file=sys.stderr)
                continue
            matches.extend(
                parse_tsdb(payload, league, target_date,
                           config.get("team_ar", {}), config.get("site_url", ""))
            )
    # إزالة التكرار (نفس المباراة من جلبي اليومين أو من المصدرين)
    # ثم ترتيب بالأولوية والوقت
    seen, unique = set(), []
    for m in matches:
        pair = frozenset((m["_home_en"].lower(), m["_away_en"].lower()))
        if m["id"] not in seen and pair not in seen:
            seen.add(m["id"])
            seen.add(pair)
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
    # v2.62: قناة دقيقة لمصر (كووورة) وقطر (LiveOnSat) قبل كتابة الملف
    apply_exact_channels(chosen, opener=opener)
    apply_commentators(chosen, target_date, opener=opener)
    unique = sorted(chosen, key=lambda m: m["_kickoff"])
    for m in unique:
        for k in ("_priority", "_league", "_league_max", "_home_en", "_away_en", "_kickoff", "_source"):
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
            "حُدّث آليًا من جدولي ESPN وTheSportsDB العامين؛ الأوقات صافرة البداية بتوقيت "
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
