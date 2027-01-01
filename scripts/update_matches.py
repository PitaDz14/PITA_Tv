#!/usr/bin/env python3
"""تحديث matches.json آليًا لموقع PITA TV.

المصدران: واجهة ESPN العامة (بلا مفتاح) لكل دوري مدرج في
config/match_channels.json، وواجهة TheSportsDB العامة بمفتاحها
التجريبي المعلن للدوريات الغائبة عن ESPN (الجزائري والقطري
والمصري والتونسي وكأس السوبر السعودي وكأس أمير قطر وكأس الرابطة المصرية وكأس تركيا) في قسم tsdb_leagues من الإعدادات نفسها.
المصدران يعطيان المباراة والوقت؛ القناة العربية من قواعد الدوري،
ثم إثراء القناة الدقيقة (2026-12-29): مصر من كووورة بالاسم الدقيق
أولًا، وكل مباراة من LiveOnSat برقمها (beIN MENA/Alkass/غيرها)،
والبرتغالي على منصة شاشا عند غياب beIN MENA، ومباراة مصرية ناقصة
من TheSportsDB تُضاف من LiveOnSat/كووورة ببيانات مؤكدة فقط،
وكأس مصر (غائبة عن ESPN وTheSportsDB) من صفحة جدول بثها في كووورة
نفسها: المباراة ووقتها UTC من خاصية dateTime والقناة بالاسم الدقيق،
ونتيجتها وحالتها (جارية/وقت إضافي/انتهت/مؤجلة) من مركز مباريات
يلاكورة، لأن صفحة كووورة تفرغ بعد انطلاق المباراة ولا تحمل نتيجة.
عند غياب الرقم المؤكد تبقى العائلة العامة كما هي، بلا تخمين،
و«Bein Sport» العامة لا توجَّه إلى Global أبدًا. دوري غير مدرج = لا يدخل.

حارس الأمان: إن فشل الجلب كليًا أو لم توجد أي مباراة، لا يُكتب شيء
ويخرج السكربت بخطأ، فيبقى matches.json الحالي كما هو.
"""
import argparse
import hashlib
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
             "مودرن سبورت": "مودرن", "زد": "zed"}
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


# كأس مصر: صفحة جدول بث البطولة في كووورة (نفس نمط صفحة الدوري).
# كل مباراة فيها تحمل وقتها UTC في خاصية dateTime وقناتها الدقيقة،
# فتُضاف مباراة اليوم الغائبة عن ESPN/TheSportsDB ببيانات مؤكدة فقط.
KOOORA_EGYPT_CUP_URL = (
    "https://www.kooora.com/%D8%A3%D8%AD%D8%AF%D8%A7%D8%AB-%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9/"
    "%D9%83%D8%B1%D8%A9-%D8%A7%D9%84%D9%82%D8%AF%D9%85/%D9%85/"
    "%D9%83%D8%A3%D8%B3-%D9%85%D8%B5%D8%B1/4x4vwsyz29sfgvvy1qt0l7sxm"
)


def kooora_cup_parse(html_text):
    """مباريات كأس مصر من صفحة كووورة: [{home, away, channel, kickoff}].

    الوقت من خاصية dateTime بصيغة UTC، لا من النص المعروض الذي يتغير
    بتوقيت الزائر. بلا قناة دقيقة أو بلا وقت لا تدخل المباراة.
    """
    out = []
    for m in re.finditer(
            r"([^<>]{2,60}?)\s+ضد\s+([^<>]{2,60}?)</span>"
            r"<time[^>]*dateTime=\"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})[^\"]*\"",
            html_text):
        seg = html_text[m.end():m.end() + 2500]
        cm = re.search(r"\bOn Sport(?:\s+(Plus|Max))?\b", seg, re.I)
        if not cm:
            continue
        channel = ("ON Sport Plus" if cm.group(1) and cm.group(1).lower() == "plus"
                   else "On Time Sports 2" if cm.group(1)
                   else "On Time Sports 1")
        kickoff = datetime.strptime(
            m.group(3), "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc)
        row = {"home": m.group(1).strip(), "away": m.group(2).strip(),
               "channel": channel, "kickoff": kickoff}
        if row not in out:
            out.append(row)
    return out


# --- v2.66: نتيجة كأس مصر وحالتها من مركز مباريات يلاكورة ---
# صفحة جدول بث كووورة تفرغ بعد المباراة ولا نتيجة فيها، فبقيت مباراة
# الأهلي × السويس بتروجيت 2027-01-01 بلا نتيجة وظهرت «مؤجلة» كاذبة.
# يلاكورة تعرض قسم كأس مصر (بطولة 3066) بالنتيجة والحالة نصًا صريحًا:
# لم تبدأ/الشوط الأول/الثاني/الإضافي/انتهت/مؤجلة. الوقت عندها بتوقيت
# القاهرة (UTC+2) أي ساعة بعد الجزائر.
YALLAKORA_MATCHES_URL = "https://www.yallakora.com/matches-center?date={m}/{d}/{y}"


def yallakora_cup_parse(html_text):
    """مباريات كأس مصر من مركز يلاكورة: [{home, away, channel, time,
    state, detail, homeScore, awayScore, postponed}]. قسم البطولة 3066
    وحده، فلا تختلط ببقية بطولات اليوم."""
    sec = re.search(r'class="3066 matchCard[\s\S]*?(?=class="\d+ matchCard|</section>)',
                    html_text)
    if not sec:
        return []
    out = []
    for chunk in re.split(r'liveScoreMatchId="\d+"', sec.group(0))[1:]:
        cls = re.search(r'class="item (\w+) liItem"', chunk)
        status = re.search(r'matchStatus">\s*<span>([^<]+)</span>', chunk)
        team_a = re.search(r'teams teamA[\s\S]*?<p>([^<]+)</p>', chunk)
        team_b = re.search(r'teams teamB[\s\S]*?<p>([^<]+)</p>', chunk)
        if not (team_a and team_b):
            continue
        detail = status.group(1).strip() if status else ""
        postponed = bool(re.search(r"مؤجلة|تأجلت|أُجلت", detail))
        kind = cls.group(1) if cls else ""
        if postponed:
            state = "pre"
        elif kind == "finish" or detail == "انتهت":
            state = "post"
        elif kind == "now" or re.search(r"الشوط|استراحة|ركلات|إضافي", detail):
            state = "in"
        else:
            state = "pre"
        scores = re.findall(r'class="score">(\d+)</span>', chunk)
        chan = re.search(r'icon-channel">([^<]+)</div>', chunk)
        raw_chan = chan.group(1).strip() if chan else ""
        channel = ("ON Sport Plus" if re.search(r"plus", raw_chan, re.I)
                   else "On Time Sports 2" if re.search(r"max", raw_chan, re.I)
                   else "On Time Sports 1" if re.search(r"on sport", raw_chan, re.I)
                   else "")
        time_m = re.search(r'class="time">(\d{1,2}:\d{2})</span>', chunk)
        row = {"home": team_a.group(1).strip(), "away": team_b.group(1).strip(),
               "channel": channel, "time": time_m.group(1) if time_m else "",
               "state": state, "detail": detail, "postponed": postponed}
        if state in ("in", "post") and len(scores) >= 2:
            row["homeScore"] = int(scores[0])
            row["awayScore"] = int(scores[1])
        out.append(row)
    return out


def apply_egypt_cup_scores(matches, target_date, opener=None, config=None):
    """نتيجة/حالة كأس مصر من يلاكورة فوق مباراة كووورة، أو إضافتها إن
    غابت (كووورة تفرغ صفحتها بعد الانطلاق). القناة الدقيقة من كووورة
    لا تُستبدل؛ يلاكورة تكمل الغائبة فقط بنفس قواعد مصر."""
    config = config or {}
    url = YALLAKORA_MATCHES_URL.format(
        m=target_date.month, d=target_date.day, y=target_date.year)
    try:
        rows = yallakora_cup_parse(_fetch_text(url, opener))
    except Exception as exc:
        print(f"تحذير: فشل جلب نتيجة كأس مصر من يلاكورة: {exc}",
              file=sys.stderr)
        return matches
    for r in rows:
        existing = next((m for m in matches
                         if _ar_match(r["home"], m.get("home", ""))
                         and _ar_match(r["away"], m.get("away", ""))), None)
        swapped = False
        if existing is None:
            existing = next((m for m in matches
                             if _ar_match(r["home"], m.get("away", ""))
                             and _ar_match(r["away"], m.get("home", ""))), None)
            swapped = existing is not None
        if existing is None:
            if not r["time"]:
                continue
            hh, mm = (int(x) for x in r["time"].split(":"))
            cairo = datetime(target_date.year, target_date.month,
                             target_date.day, hh, mm,
                             tzinfo=timezone(timedelta(hours=2)))
            local = cairo.astimezone(ALGIERS)
            if local.date() != target_date:
                continue
            existing = {
                "id": "egypt-cup-" + hashlib.md5(
                    f"{r['home']}|{r['away']}|{local.isoformat()}"
                    .encode("utf-8")).hexdigest()[:10],
                "home": r["home"], "away": r["away"],
                "time": local.strftime("%H:%M"),
                "channel": r["channel"] or "On Time Sports",
                "league": "kooora.egypt_cup", "leagueName": "كأس مصر",
                "homeEn": r["home"], "awayEn": r["away"],
                "url": config.get("site_url", ""),
                "_priority": 23, "_league": "kooora.egypt_cup",
                "_league_max": 99, "_home_en": r["home"],
                "_away_en": r["away"], "_kickoff": local,
                "_source": "yallakora",
            }
            matches.append(existing)
            print(f"أُضيفت مباراة كأس مصر من يلاكورة: "
                  f"{r['home']} × {r['away']}", file=sys.stderr)
        existing["league"] = "kooora.egypt_cup"
        existing["leagueName"] = "كأس مصر"
        if r["channel"] and not _is_exact(existing.get("channel")):
            existing["channel"] = r["channel"]
        existing["state"] = r["state"]
        existing["detail"] = r["detail"]
        if r["postponed"]:
            existing["postponed"] = True
        else:
            existing.pop("postponed", None)
        if "homeScore" in r:
            existing["homeScore"] = r["awayScore" if swapped else "homeScore"]
            existing["awayScore"] = r["homeScore" if swapped else "awayScore"]
    return matches


def _los_exact_channel(name):
    """اسم قناة LiveOnSat الخام -> اسم قناة خالد الدقيق، أو '' إن لم يكن دقيقًا.

    «ON Sport» وحدها ليست دقيقة (قد تكون Max=2) فلا تُخمَّن 1؛
    الدقيق فقط: Max/Plus/رقم صريح. وbeIN الفرنسية/التركية ليست MENA.
    """
    n = str(name or "").strip()
    m = re.match(r"^beIN Sports MENA (\d{1,2})\b", n, re.I)
    if m:
        return "Bein Sport " + m.group(1)
    m = re.match(r"^beIN Sports MENA English (\d)\b", n, re.I)
    if m:
        return "Bein Sport " + m.group(1) + " Eng"
    if re.match(r"^beIN Sports News\b", n, re.I):
        return "Bein Sport News"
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
    m = re.match(r"^ON ?Time Sports? (\d)\b", n, re.I)
    if m:
        return "On Time Sports " + m.group(1)
    m = re.match(r"^ON Sport (\d)\b", n, re.I)
    if m:
        return "On Time Sports " + m.group(1)
    if re.match(r"^MBC Action\b", n, re.I):
        return "MBC Action"
    m = re.match(r"^Thmanyah (\d)\b", n, re.I)
    if m:
        return "Thmanyah " + m.group(1)
    if re.match(r"^(?:Shasha|منصة شاشا|شاشا)\b", n, re.I):
        return "منصة شاشا"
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
        raw = [r.strip() for r in re.findall(r"CAPTION, '(.+?) &nbsp;", seg)]
        chans = []
        for r in raw:
            exact = _los_exact_channel(r)
            if exact and exact not in chans:
                chans.append(exact)
        out.append({"home": parts[0].strip(), "away": parts[1].strip(),
                    "start": int(ts.group(1)), "channels": chans, "raw": raw})
    return out


_EN_ALIAS = {"brighton h a": "brighton hove albion",
             "sporting lisbon": "sporting cp",
             "el gaish": "talaea el gaish",
             "zed fc": "zed"}


def _en_tokens(name):
    n = unicodedata.normalize("NFKD", str(name or "")).encode("ascii", "ignore").decode().lower()
    n = re.sub(r"[^a-z0-9]+", " ", n).strip()
    n = _EN_ALIAS.get(n, n)
    n = re.sub(r"\b(fc|cf|sc|ac|as|ss|us|cd|rc|de|the)\b", " ", n)
    return {t for t in n.split() if len(t) > 1}


def _en_match(a, b):
    x, y = _en_tokens(a), _en_tokens(b)
    if not x or not y:
        return False
    inter = x & y
    meaningful = {t for t in inter if len(t) > 2}
    return bool(meaningful) and (inter == x or inter == y
                                  or len(meaningful) >= 2)


# أندية مصرية بأسمائها الإنجليزية عند LiveOnSat/TheSportsDB وعربيها،
# لاكتشاف مباراة مصرية ناقصة من المصدر الأساسي وإضافتها مؤكدة فقط.
_EGYPT_CLUBS = {
    "al ahly": "الأهلي", "zamalek": "الزمالك", "pyramids": "بيراميدز",
    "pyramids fc": "بيراميدز", "al masry": "المصري", "smouha": "سموحة",
    "zed": "زد", "zed fc": "زد", "modern sport": "مودرن سبورت",
    "wadi degla": "وادي دجلة", "asyut petroleum": "بترول أسيوط",
    "el gaish": "طلائع الجيش", "talaea el gaish": "طلائع الجيش",
    "ceramica cleopatra": "سيراميكا كليوباترا", "enppi": "إنبي",
    "ghazl el mahalla": "غزل المحلة", "ismaily": "الإسماعيلي",
    "al ittihad alexandria": "الاتحاد السكندري", "pharco": "فاركو",
    "petrojet": "بتروجت", "el gouna": "الجونة",
    "national bank of egypt": "البنك الأهلي", "haras el hodoud": "حرس الحدود",
    "kahraba ismailia": "كهرباء الإسماعيلية", "el qanah": "القناة",
    "abou qir fertilizers": "أبو قير للأسمدة",
    "al mokawloon al arab": "المقاولون العرب",
}


def _family(channel):
    c = str(channel or "").strip().lower()
    if c.startswith("bein sport"):
        return "bein"
    if c.startswith("alkass"):
        return "alkass"
    if c.startswith(("on time sports", "on sport")):
        return "ontime"
    if c.startswith("thmanyah"):
        return "thmanyah"
    if c.startswith("mbc action"):
        return "mbc_action"
    if "شاشا" in c:
        return "shasha"
    return ""


def _is_exact(channel):
    c = str(channel or "").strip()
    return bool(re.search(r"\d\s*(?:Eng)?$", c)) or c in (
        "ON Sport Plus", "منصة شاشا", "MBC Action", "Bein Sport News")


def apply_exact_channels(matches, opener=None, target_date=None, config=None):
    """إثراء القناة الدقيقة قبل كتابة الملف؛ أي فشل لا يوقف شيئًا ولا يخمّن.

    1) مصر من كووورة بالاسم الدقيق أولًا (ON Sport=1، Max=2، Plus مستقلة).
    2) كل مباراة من LiveOnSat: beIN MENA برقمها، Alkass برقم واحد مؤكد
       فقط، وغيرها الدقيق؛ البرتغالي بلا beIN MENA = منصة شاشا.
    3) مباراة مصرية في LiveOnSat (قناة ON، ناديان مصريان، يوم الهدف)
       غائبة من القائمة تُضاف ببياناتها المؤكدة وقناة كووورة إن وُجدت.
    """
    config = config or {}
    team_ar = config.get("team_ar", {})
    kooora_rows = []
    if any(_family(m.get("channel")) == "ontime" for m in matches) or target_date:
        try:
            kooora_rows = kooora_parse(_fetch_text(KOOORA_EGYPT_URL, opener))
            for m in matches:
                if _family(m.get("channel")) != "ontime":
                    continue
                hit = next((r for r in kooora_rows
                            if _ar_match(r["home"], m["home"])
                            and _ar_match(r["away"], m["away"])), None)
                if hit:
                    m["channel"] = hit["channel"]
        except Exception as exc:
            print(f"تحذير: فشل جلب كووورة للقناة الدقيقة: {exc}", file=sys.stderr)
    try:
        los_rows = los_parse(_fetch_text(LOS_URL, opener))
    except Exception as exc:
        print(f"تحذير: فشل جلب LiveOnSat للقناة الدقيقة: {exc}", file=sys.stderr)
        return matches
    for m in matches:
        if _is_exact(m.get("channel")) and _family(m.get("channel")) == "ontime":
            continue  # كووورة حسمت مصر، لا يطغى عليها LiveOnSat العام
        kickoff = m.get("_kickoff")
        hit = next((r for r in los_rows
                    if kickoff is not None
                    and abs(r["start"] - kickoff.timestamp()) <= 45 * 60
                    and _en_match(r["home"], m.get("_home_en", ""))
                    and _en_match(r["away"], m.get("_away_en", ""))), None)
        if not hit:
            continue
        fam = _family(m.get("channel"))
        chans = hit["channels"]
        pick = ""
        if fam == "alkass":
            alk = [c for c in chans if c.startswith("Alkass ")]
            pick = alk[0] if len(alk) == 1 else ""  # رقم واحد مؤكد وإلا عامة
        elif fam == "ontime":
            pick = next((c for c in chans if _family(c) == "ontime"), "")
        elif fam == "thmanyah":
            pick = next((c for c in chans if c.startswith("Thmanyah ")), "")
        elif fam == "bein" or not fam:
            pick = next((c for c in chans
                         if re.match(r"^Bein Sport \d+$", c)), "")
            if not pick and str(m.get("league", "")).startswith("por."):
                pick = "منصة شاشا"  # حقوق البرتغالي عربيًا لشاشا، لا beIN
            if not pick:
                pick = next((c for c in chans
                             if _family(c) in ("alkass", "mbc_action", "shasha",
                                               "thmanyah", "ontime")), "")
        if pick:
            m["channel"] = pick
    # اكتمال مصر: مباراة مؤكدة في LiveOnSat غائبة من القائمة
    if target_date is not None:
        for r in los_rows:
            local = datetime.fromtimestamp(r["start"], timezone.utc).astimezone(ALGIERS)
            if local.date() != target_date:
                continue
            if not any(re.match(r"^ON (?:Time )?Sport", x, re.I) for x in r["raw"]):
                continue
            home_ar = _EGYPT_CLUBS.get(re.sub(r"[^a-z0-9]+", " ", r["home"].lower()).strip())
            away_ar = _EGYPT_CLUBS.get(re.sub(r"[^a-z0-9]+", " ", r["away"].lower()).strip())
            if not home_ar or not away_ar:
                continue
            if any(_en_match(r["home"], m.get("_home_en", ""))
                   and _en_match(r["away"], m.get("_away_en", ""))
                   for m in matches):
                continue
            channel = "On Time Sports"
            hit = next((k for k in kooora_rows
                        if _ar_match(k["home"], home_ar)
                        and _ar_match(k["away"], away_ar)), None)
            if hit:
                channel = hit["channel"]
            matches.append({
                "id": f"{slug(r['home'])}-{slug(r['away'])}",
                "home": team_ar.get(r["home"], home_ar),
                "away": team_ar.get(r["away"], away_ar),
                "time": local.strftime("%H:%M"),
                "channel": channel,
                "league": "tsdb.4829",
                "leagueName": "الدوري المصري",
                "homeEn": r["home"],
                "awayEn": r["away"],
                "url": config.get("site_url", ""),
                "_priority": 24, "_league": "tsdb.4829", "_league_max": 99,
                "_home_en": r["home"], "_away_en": r["away"],
                "_kickoff": local, "_source": "liveonsat",
            })
            print(f"أُضيفت مباراة مصرية ناقصة من LiveOnSat: "
                  f"{home_ar} × {away_ar} ← {channel}", file=sys.stderr)
    # اكتمال كأس مصر: غائبة عن المصدرين الأساسيين، فمن كووورة مباشرة
    if target_date is not None:
        try:
            cup_rows = kooora_cup_parse(
                _fetch_text(KOOORA_EGYPT_CUP_URL, opener))
        except Exception as exc:
            print(f"تحذير: فشل جلب كأس مصر من كووورة: {exc}", file=sys.stderr)
            cup_rows = []
        for r in cup_rows:
            local = r["kickoff"].astimezone(ALGIERS)
            if local.date() != target_date:
                continue
            existing = next((m for m in matches
                             if _ar_match(r["home"], m.get("home", ""))
                             and _ar_match(r["away"], m.get("away", ""))), None)
            if existing is not None:
                # موجودة أصلًا (ربما أضافها اكتمال LiveOnSat باسم الدوري):
                # تُصحَّح بطولتها وقناتها الدقيقة من كووورة
                existing["league"] = "kooora.egypt_cup"
                existing["leagueName"] = "كأس مصر"
                existing["channel"] = r["channel"]
                continue
            matches.append({
                "id": "egypt-cup-" + hashlib.md5(
                    f"{r['home']}|{r['away']}|{local.isoformat()}"
                    .encode("utf-8")).hexdigest()[:10],
                "home": r["home"], "away": r["away"],
                "time": local.strftime("%H:%M"),
                "channel": r["channel"],
                "league": "kooora.egypt_cup",
                "leagueName": "كأس مصر",
                "homeEn": r["home"], "awayEn": r["away"],
                "url": config.get("site_url", ""),
                "_priority": 23, "_league": "kooora.egypt_cup",
                "_league_max": 99,
                "_home_en": r["home"], "_away_en": r["away"],
                "_kickoff": local, "_source": "kooora",
            })
            print(f"أُضيفت مباراة كأس مصر من كووورة: "
                  f"{r['home']} × {r['away']} ← {r['channel']}",
                  file=sys.stderr)
        apply_egypt_cup_scores(matches, target_date, opener=opener,
                               config=config)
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
    # اكتمال: مباراة عربية (TheSportsDB) أسقطها سقف الدوري/العدد تُستعاد،
    # فالسقف لتوازن القائمة لا لحذف مباراة عربية مؤكدة من دوري مغطى.
    _arab = {"الجزائرية السادسة", "الرياضية المغربية", "الوطنية 1",
             "On Time Sports", "Alkass"}
    chosen_ids = {id(m) for m in chosen}
    for m in unique:
        if id(m) not in chosen_ids and m.get("_source") == "tsdb" \
                and m.get("channel") in _arab:
            chosen.append(m)
    # إثراء القناة الدقيقة (كووورة + LiveOnSat) قبل كتابة الملف
    apply_exact_channels(chosen, opener=opener, target_date=target_date,
                         config=config)
    apply_commentators(chosen, target_date, opener=opener)
    unique = sorted(chosen, key=lambda m: m["_kickoff"])
    for m in unique:
        for k in ("_priority", "_league", "_league_max", "_home_en", "_away_en", "_kickoff", "_source"):
            del m[k]
    return unique, failures



def _merge_previous(matches, out_path, target):
    """لا يضيع مؤكدٌ سابق في اليوم نفسه: كووورة تحذف المنطلقة من صفحتها،
    فتشغيل بعد الظهر قد يفقد رقمًا حسمه تشغيل الصباح أو مباراة مصرية
    أُضيفت صباحًا. نستعيد من matches.json الحالي إن كان بتاريخ اليوم:
    قناة دقيقة مكان عامة، معلقًا غائبًا، ومباراة مصرية غائبة (دون فجر،
    فسكربت الفجر يعيد إضافته)."""
    try:
        prev = json.loads(out_path.read_text(encoding="utf-8"))
    except Exception:
        return matches
    if prev.get("date") != target.isoformat():
        return matches
    by_id = {m.get("id"): m for m in prev.get("matches", [])}
    for m in matches:
        old = by_id.get(m.get("id"))
        if not old:
            continue
        old_channel = str(old.get("channel", "")).split(" + ")[0].strip()
        if _is_exact(old_channel) and not _is_exact(m.get("channel")) \
                and _family(old_channel) == _family(m.get("channel")):
            m["channel"] = old_channel
        if old.get("commentator") and not m.get("commentator"):
            m["commentator"] = old["commentator"]
        # نتيجة ظهرت لا تختفي في تشغيل لاحق من اليوم نفسه
        for k in ("homeScore", "awayScore", "state", "detail", "postponed"):
            if old.get(k) is not None and m.get(k) is None:
                m[k] = old[k]
    have = {m.get("id") for m in matches}
    for old in prev.get("matches", []):
        # نفس المباراة باسم مختلف قليلًا (كووورة صباحًا ويلاكورة مساءً)
        # لا تُستعاد مكررة
        twin = next((m for m in matches
                     if _ar_match(old.get("home", ""), m.get("home", ""))
                     and _ar_match(old.get("away", ""), m.get("away", ""))),
                    None)
        if twin is not None:
            # الاسم والمعرّف من نسخة الصباح (كووورة) لا يتغيران مساءً
            twin["home"], twin["away"] = old.get("home"), old.get("away")
            if old.get("id"):
                twin["id"] = old["id"]
            if old.get("commentator") and not twin.get("commentator"):
                twin["commentator"] = old["commentator"]
            continue
        if old.get("id") not in have and str(old.get("league", "")) in (
                "tsdb.4829", "tsdb.5185", "kooora.egypt_cup"):
            kept = {k: v for k, v in old.items() if k != "fajerConfirmed"}
            kept["channel"] = str(kept.get("channel", "")).split(" + ")[0].strip()
            matches.append(kept)
    matches.sort(key=lambda m: m.get("time", ""))
    return matches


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
    matches = _merge_previous(matches, Path(args.out), target)

    if not matches:
        print("لا مباريات: لم يُكتب شيء وبقي الملف الحالي كما هو.", file=sys.stderr)
        return 1

    doc = {
        "date": target.isoformat(),
        "matches": matches,
        "note": (
            "حُدّث آليًا من جدولي ESPN وTheSportsDB العامين؛ الأوقات صافرة البداية بتوقيت "
            "الجزائر، والقناة الدقيقة برقمها من LiveOnSat وكووورة عند تأكدها "
            "وإلا باسم عائلتها دون تخمين. الدوريات غير المؤكدة الحقوق عربيًا لا تُدرج."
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
