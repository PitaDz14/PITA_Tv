#!/usr/bin/env python3
"""
update_alwan.py — تحديث روابط قنوات Alwan تلقائيًا داخل channels.js

لماذا سكربت جديد بدل تعديل extract.py؟
  تغيّرت آلية موقع alwanlive.stream (نوفمبر 2026):
  1) روابط كثيرة صارت محميّة بـ Referer/Origin: لا تردّ إلا على طلبات
     Referer=https://alwanlive.stream/ (جرّبناها: still-mouse و tessss
     يردّان 403 على أي موقع آخر). الفحص القديم كان يرسل Referer المصدر
     فيظنّ الرابط سليمًا، ثم يفشل عند المشاهد على pitadz14.github.io.
  2) الرابط القابل للتشغيل فعليًا عندنا هو غالبًا الرابط الداخلي بعد فكّ
     غلاف بروكسي المصدر:  …workers.dev/?url=<رابط servequake>
     ← نمرّره عبر وسيطنا:  pita-proxy…/?u=<الرابط الداخلي>
     (نفس أسلوب روابط Bein Sport الحالية في channels.js، وقد تحقّقنا منه حيًّا).
  3) توجد أسماء مكرّرة في المصدر (NRT SPORT مرّتين: id=9 و id=12)،
     فالمطابقة هنا بالاسم مع تجربة كل المرشّحين، لا برقم واحد.

القواعد (كما طلبها صاحب المشروع):
  * المصدر: سكربت بيانات alwanlive.stream — يُكتشف عنوانه تلقائيًا في كل
    تشغيل من الصفحة الرئيسية للموقع (مهما تغيّر اسمه أو إصدار ?v=) مع
    تحقق بالمحتوى، وآخر عنوان معروف احتياطيًا:
    https://alwanlive.stream/app.js?v=20261009-PREMIUM
  * لا يُدرج إلا رابط اجتاز فحص تشغيل حقيقي «كما سيُشغَّل على موقعنا»:
      - فكّ الغلاف (أخذ الرابط الداخلي فقط، كما يفعل صاحب المشروع يدويًا)
        ثم فحصه عبر وسيطنا (pita-proxy) والإدراج بصيغة PROXY?u=<الداخلي>، أو
      - فحص مباشر بلا أي Referer (بث مفتوح بلا غلاف).
    بروكسي المصدر نفسه لا يُدرج أبدًا، بأي صيغة.
  * إن لم ينجح أي مرشّح: يبقى الرابط القديم في channels.js كما هو،
    ولا يُكتب أي ملف streams بديل/فارغ.
  * لقنوات Sport 1-8 يُحدَّث أيضًا streams/sportN.json بنفس الرابط الناجح
    حتى يبقى Server 1 (watch.html?id=sportN) متّسقًا مع Server 0.

الاستعمال:
  python scripts/update_alwan.py                 # تحديث فعلي
  python scripts/update_alwan.py --dry-run       # فحص وتقرير فقط
  python scripts/update_alwan.py --only falcon1,thamania2
"""

from __future__ import annotations

import argparse
import base64
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import extract as ex  # محلّلات جاهزة: parse_channel_arrays / parse_channel_servers

ROOT = Path(__file__).resolve().parent.parent
SOURCE_APP_JS = "https://alwanlive.stream/app.js?v=20261009-PREMIUM"
SOURCE_ORIGIN = "https://alwanlive.stream"
PROXY_BASE = "https://pita-proxy.khaled26101992.workers.dev/"
UA = ex.USER_AGENT if hasattr(ex, "USER_AGENT") else (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36")

# القنوات المطلوبة: الاسم عند المصدر ← موضعها عندنا في channels.js
#   entry  : اسم القناة عندنا ذات حقل url واحد
#   server0: قناة عندنا لها servers — نحدّث رابط أول سيرفر (Server 0)
#   add    : غير موجودة عندنا — تُضاف بعد قناة after مباشرة
TARGETS = [
    {"key": "alwan1", "source_name": "ALWAN SPORT 1", "mode": "server0",
     "entry": "Sport 1", "stream_id": "sport1"},
    {"key": "alwan2", "source_name": "ALWAN SPORT 2", "mode": "server0",
     "entry": "Sport 2", "stream_id": "sport2"},
    {"key": "alwan3", "source_name": "ALWAN SPORT 3", "mode": "server0",
     "entry": "Sport 3", "stream_id": "sport3"},
    {"key": "alwan4", "source_name": "ALWAN SPORT 4", "mode": "server0",
     "entry": "Sport 4", "stream_id": "sport4"},
    {"key": "alwan5", "source_name": "ALWAN SPORT 5", "mode": "server0",
     "entry": "Sport 5", "stream_id": "sport5"},
    {"key": "alwan6", "source_name": "ALWAN SPORT 6", "mode": "server0",
     "entry": "Sport 6", "stream_id": "sport6"},
    {"key": "alwan7", "source_name": "ALWAN SPORT 7", "mode": "server0",
     "entry": "Sport 7", "stream_id": "sport7"},
    {"key": "alwan8", "source_name": "ALWAN SPORT 8", "mode": "server0",
     "entry": "Sport 8", "stream_id": "sport8"},
    {"key": "ava", "source_name": "AVA SPORT", "mode": "entry",
     "entry": "AVA SPORT"},
    {"key": "nrt", "source_name": "NRT SPORT", "mode": "entry",
     "entry": "NRT SPORT"},
    {"key": "aso", "source_name": "ASO SPORT", "mode": "add",
     "entry": "ASO SPORT", "after": "NRT SPORT"},
    {"key": "falcon1", "source_name": "FALCON EYE 1", "mode": "add",
     "entry": "FALCON EYE 1", "after": "Thmanyah 3"},
    {"key": "falcon2", "source_name": "FALCON EYE 2", "mode": "add",
     "entry": "FALCON EYE 2", "after": "FALCON EYE 1"},
    {"key": "falcon3", "source_name": "FALCON EYE 3", "mode": "add",
     "entry": "FALCON EYE 3", "after": "FALCON EYE 2"},
    {"key": "thamania1", "source_name": "Thamanya 1", "mode": "entry",
     "entry": "Thmanyah 1"},
    {"key": "thamania2", "source_name": "Thamanya 2", "mode": "entry",
     "entry": "Thmanyah 2"},
    {"key": "thamania3", "source_name": "Thamanya 3", "mode": "entry",
     "entry": "Thmanyah 3"},
    {"key": "Sports Shahid", "source_name": "Sports Shahid", "mode": "entry",
     "entry": "Sports Shahid"},
    {"key": "Sports Shahid 2", "source_name": "Sports Shahid 2", "mode": "entry",
     "entry": "Sports Shahid"},
    {"key": "Sports Shahid 3", "source_name": "Sports Shahid 3", "mode": "entry",
     "entry": "Sports Shahid"},

]


def log(msg: str) -> None:
    print(msg, flush=True)


# ---------------------------------------------------------------------------
# الفحص: ثلاث طرق، ولا يُقبل الرابط إلا إن نجحت طريقة «قابلة للتشغيل عندنا»
# ---------------------------------------------------------------------------
def _get(url: str, headers: dict, timeout: int = 14) -> tuple[int, str]:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        head = r.read(1024).decode("utf-8", errors="replace")
        return r.status, head


def _is_hls(status: int, head: str) -> bool:
    return status in (200, 206) and head.lstrip("﻿ \r\n\t").startswith("#EXTM3U")


def probe(url: str, mode: str) -> tuple[bool, str]:
    """mode: direct | source-ref | proxy"""
    try:
        if mode == "direct":
            st, head = _get(url, {"User-Agent": UA, "Accept": "*/*"})
        elif mode == "source-ref":
            st, head = _get(url, {"User-Agent": UA, "Accept": "*/*",
                                  "Referer": SOURCE_ORIGIN + "/",
                                  "Origin": SOURCE_ORIGIN})
        elif mode == "proxy":
            pu = PROXY_BASE + "?u=" + urllib.parse.quote(url, safe="")
            st, head = _get(pu, {"User-Agent": UA, "Accept": "*/*",
                                 "Origin": "https://pitadz14.github.io"})
        else:
            raise ValueError(mode)
    except urllib.error.HTTPError as e:
        return False, f"HTTP {e.code}"
    except Exception as e:  # انقطاع/مهلة/شهادة…
        return False, f"اتصال: {str(e).splitlines()[0][:70]}"
    return (True, "HLS سليم") if _is_hls(st, head) else (False, f"ليس HLS ({st})")


_PROBE_CACHE: dict[tuple[str, str], tuple[bool, str]] = {}


def probe_cached(url: str, mode: str) -> tuple[bool, str]:
    key = (url, mode)
    if key not in _PROBE_CACHE:
        _PROBE_CACHE[key] = probe(url, mode)
        time.sleep(0.25)  # لطفًا بالمصادر
    return _PROBE_CACHE[key]


def unwrap(url: str) -> str | None:
    """غلاف بروكسي المصدر (?url=/ ?u=) ← الرابط الداخلي، إن كان يبدو بثًّا."""
    try:
        q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(url).query))
    except Exception:
        return None
    for k in ("url", "u"):
        inner = q.get(k)
        if inner and inner.startswith(("http://", "https://")):
            low = inner.lower()
            if ".m3u8" in low or ".mpd" in low or "/live/" in low:
                return inner
    return None


def _fetch_via_proxy_text(url: str, limit: int = 200_000) -> str | None:
    """يجلب نص قائمة تشغيل عبر وسيطنا (الوسيط يعيد المحاولة بـ Referer alwanlive)."""
    pu = PROXY_BASE + "?u=" + urllib.parse.quote(url, safe="")
    try:
        st, _ = _get(pu, {"User-Agent": UA, "Accept": "*/*",
                          "Origin": "https://pitadz14.github.io"}, timeout=20)
        # _get تقرأ 1024 بايت فقط؛ نجلب النص الكامل هنا
        req = urllib.request.Request(pu, headers={"User-Agent": UA, "Accept": "*/*",
                                                  "Origin": "https://pitadz14.github.io"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.read(limit).decode("utf-8", errors="replace")
    except Exception:
        return None


def normalize_inner(url: str) -> str:
    """
    مسارات Flussonic: tracks-a1 = مسار الصوت وحده (صوت بلا صورة!),
    وtracks-v1 = فيديو وحده. الصيغة المدمجة صوت+صورة هي
    tracks-v1a1/mono.ts.m3u8 — نحوّل أي صيغة مسار منفرد إليها.
    أُثبت حياً 2026-12-11: Thamanya 1-3 وFALCON EYE 1-2 كانت صوتًا فقط
    لأن رابطها tracks-a1/index.fmp4.m3u8 (مقاطع audio/mp4).
    """
    return re.sub(
        r"/tracks-(?:a1|v1|v1a1)/index\.fmp4\.m3u8$",
        "/tracks-v1a1/mono.ts.m3u8",
        url,
    )


def unwrap_snowy(candidate: str) -> list[str]:
    """
    فكّ غلاف snowy-sky (عمال Alwan): قائمة التشغيل نفسها عبر وسيطنا
    تحوي مقاطع بصيغة /seg?d=<base64(رابط داخلي)>.
    - إن كان الرابط الداخلي .m3u8 فهو قائمة التشغيل الداخلية نفسها.
    - إن كان .ts بتاريخ (…/2026/12/07/16/45/18-10000.ts) فنشطق منه
      mono.ts.m3u8 (نفس طريقة صاحب المشروع اليدوية).
    أُثبت حياً 2026-12-07: beIN 1، AVA 2، falcone_2، thamanya_1hevc، أبوظبي 1.
    """
    if "snowy-sky" not in candidate and "/seg?" not in candidate:
        return []
    text = _fetch_via_proxy_text(candidate)
    if not text or not text.lstrip().startswith("#EXTM3U"):
        return []
    out: list[str] = []
    for m in re.finditer(r"[?&]u=([^\"'\s&]+)", text):
        try:
            seg_url = urllib.parse.unquote(m.group(1))
            q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(seg_url).query))
            d = q.get("d")
            if not d:
                continue
            inner = base64.b64decode(d + "=" * (-len(d) % 4)).decode("utf-8", errors="ignore").strip()
        except Exception:
            continue
        if not inner.startswith(("http://", "https://")):
            continue
        if inner.lower().endswith(".m3u8"):
            cands = [normalize_inner(inner)]
        elif inner.lower().endswith(".fmp4"):
            # مقطع fMP4 داخل tracks-a1/tracks-v1: نشتق منه الصيغة المدمجة
            cands = [re.sub(r"/tracks-(?:a1|v1|v1a1)/[^/]+$",
                            "/tracks-v1a1/mono.ts.m3u8", inner)]
        elif inner.lower().endswith(".ts"):
            cands = [
                re.sub(r"/\d{4}/\d{2}/\d{2}/\d{2}/\d{2}/\d{2}-[^/]+\.ts$", "/mono.ts.m3u8", inner),
                re.sub(r"/[^/]+\.ts$", "/mono.ts.m3u8", inner),
                re.sub(r"/[^/]+\.ts$", "/index.m3u8", inner),
            ]
        else:
            continue
        for c in cands:
            if c and c not in out:
                out.append(c)
        if out:
            break
    return out


def proxy_url(url: str) -> str:
    """رابط عبر وسيطنا مع ترميز الرابط الداخلي كاملًا حتى لا تكسره ? أو &."""
    return PROXY_BASE + "?u=" + urllib.parse.quote(url, safe="")


def is_source_proxy_candidate(candidate: str) -> bool:
    """رابط وسيط مصدر يحمل رابطًا آخر في ?url=/?u= (مثل okru playlist)."""
    try:
        q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(candidate).query))
    except Exception:
        return False
    return any(str(q.get(k, "")).startswith(("http://", "https://")) for k in ("url", "u"))


def playable_form(candidate: str) -> tuple[str | None, str]:
    """
    يجرّب المرشّح ويعيد (الرابط بصيغته التي ستُكتب في channels.js، السبب).

    الترتيب الجديد (إصلاح 2026-12-07 — سبب توقف الجلب):
    روابط snowy-sky صارت مقفلة بـ Referer على alwanlive.stream فقط،
    فالفحص المباشر بلا Referer يردّ 403 ويظنّها السكربت ميتة، مع أنها
    تعمل عبر وسيطنا (الوسيط يعيد المحاولة بـ Referer alwanlive تلقائياً).
    لذلك:
    1) فكّ الغلاف ?url=/?u= كالسابق،
    2) فكّ غلاف snowy عبر المقاطع (الرابط الداخلي فقط على وسيطنا — قاعدة صاحب المشروع)،
    3) احتياطياً: المرشّح نفسه عبر وسيطنا PROXY?u=<المرشّح> إن أثبت الفحص أنه HLS،
    4) بث مفتوح مباشر.
    بروكسي المصدر لا يُدرج مباشرة أبداً — يمرّ دائماً عبر وسيطنا.
    """
    inner = unwrap(candidate)
    if inner:
        inner = normalize_inner(inner)
        ok, why = probe_cached(inner, "proxy")
        if ok:
            return proxy_url(inner), f"مفكوك الغلاف ويعمل عبر وسيطنا ({why})"
    for inner2 in unwrap_snowy(candidate):
        ok, why = probe_cached(inner2, "proxy")
        if ok:
            return proxy_url(inner2), f"مفكوك من snowy ويعمل عبر وسيطنا ({why})"
    ok, why = probe_cached(candidate, "proxy")
    if ok:
        return proxy_url(candidate), f"يعمل عبر وسيطنا (Referer alwanlive) ({why})"
    # رابط وسيط المصدر (مثل okru.../playlist.m3u8?url=ok.ru/video/...)
    # قد يعمل في VLC وفحص Python المباشر، لكن المتصفح قد يمنع قراءته
    # بسبب CORS. لذلك لا يُدرج مباشرة أبدًا: إما عبر وسيطنا أو يبقى القديم.
    if is_source_proxy_candidate(candidate):
        return None, "رابط وسيط مصدر لا يعمل عبر وسيطنا؛ لا يُدرج مباشرة"
    ok, why = probe_cached(candidate, "direct")
    if ok:
        return candidate, f"بث مفتوح مباشر ({why})"
    return None, "كل الطرق فشلت"


# ---------------------------------------------------------------------------
# اكتشاف سكربت البيانات تلقائيًا من الصفحة الرئيسية للمصدر
# (لو غيّر الموقع اسم السكربت أو إصداره ?v= لا يتعطّل الاستخراج)
# ---------------------------------------------------------------------------
SOURCE_HOME = "https://alwanlive.stream/"


def fetch_text(url: str, limit: int = 3_000_000) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(limit).decode("utf-8", errors="replace")


def parse_script_srcs(html: str, base: str) -> list[str]:
    out: list[str] = []
    for s in re.findall(r'<script[^>]+src=["\']([^"\']+)["\']', html, re.I):
        u = urllib.parse.urljoin(base, s.strip())
        if u not in out:
            out.append(u)
    return out


def looks_like_data_script(text: str) -> bool:
    """تحقق بالمحتوى: السكربت الصحيح يحمل بيانات قنواتنا مهما كان اسمه."""
    if not text or "ALWAN SPORT 1" not in text:
        return False
    try:
        cands = load_candidates(text)
    except Exception:
        return False
    hits = sum(1 for t in TARGETS
               if t["source_name"].strip().upper() in cands)
    return hits >= 5


def discover_source() -> tuple[str | None, str | None]:
    """
    يجلب الصفحة الرئيسية، يرشّح كل سكربتات .js فيها (الأقرب لاسم app أولًا،
    ثم سكربتات نفس الدومين)، ويعيد أول سكربت يجتاز التحقق بالمحتوى.
    """
    try:
        html = fetch_text(SOURCE_HOME, 1_000_000)
    except Exception as e:
        log(f"⚠️ تعذّر جلب الصفحة الرئيسية للاكتشاف ({e})")
        return None, None
    srcs = [u for u in parse_script_srcs(html, SOURCE_HOME)
            if u.split("?")[0].lower().endswith(".js")]
    home_host = urllib.parse.urlparse(SOURCE_HOME).netloc

    def rank(u: str):
        name = u.split("?")[0].rsplit("/", 1)[-1].lower()
        same = urllib.parse.urlparse(u).netloc == home_host
        return (0 if name.startswith("app") else 1, 0 if same else 1)

    for u in sorted(srcs, key=rank):
        try:
            txt = fetch_text(u)
        except Exception:
            continue
        if looks_like_data_script(txt):
            return u, txt
    return None, None


# ---------------------------------------------------------------------------
# جلب المصدر وبناء المرشّحين بالاسم (مع كل التكرارات)
# ---------------------------------------------------------------------------
def load_candidates(app_js_text: str) -> dict[str, list[str]]:
    payloads = [(SOURCE_APP_JS, app_js_text)]
    hints = {"array_keys": ["channels"], "url_fields": ["url"],
             "name_fields": ["name"], "id_fields": ["id"]}
    arr = ex.parse_channel_arrays(payloads, hints)
    servers = ex.parse_channel_servers(payloads)

    by_name: dict[str, list[tuple[int, int, str]]] = {}
    ids_by_name: dict[str, list[str]] = {}
    for f in arr:
        name = (f.name or "").strip().upper()
        if not name:
            continue
        ids_by_name.setdefault(name, []).append(f.chan_id)
        # أولوية 2: رابط المصفوفة الرئيسي (يأتي بعد سيرفرات القناة نفسها)
        by_name.setdefault(name, []).append((1, int(f.chan_id or 0), f.url))
    id_to_name = {}
    for f in arr:
        id_to_name[str(f.chan_id)] = (f.name or "").strip().upper()
    # إصلاح ALWAN 7: رابطها الرئيسي ok.ru (ليس HLS) فيُسقطه parse_channel_arrays،
    # فيفقد id_to_name اسمها وتُسقط معها سيرفراتها من channelServers.
    # نكمّل الخريطة بقراءة خام { id: N, name: "..." } من نص app.js مباشرة.
    for m in re.finditer(r"\{\s*id\s*:\s*(\d+)\s*,\s*name\s*:\s*\"([^\"]+)\"", app_js_text):
        id_to_name.setdefault(m.group(1), m.group(2).strip().upper())
    for f in servers:
        # channelServers وُضع أصلًا لقنوات ALWAN SPORT (1-8) فقط. تجاهل ما عداها:
        # عند المصدر نفسه توجد بقايا خاطئة مثل channelServers[16] = beIN 1
        # بينما رابط FALCON EYE 3 الحقيقي في channels[16].url (falcone_2).
        if str(f.chan_id) not in {str(i) for i in range(1, 9)}:
            continue
        name = id_to_name.get(str(f.chan_id))
        if not name:
            continue
        # أولوية 0/1: سيرفرات channelServers بترتيبها (السيرفر 1 أولًا)
        by_name.setdefault(name, []).append((0, f.order, f.url))

    out: dict[str, list[str]] = {}
    for name, items in by_name.items():
        seen, urls = set(), []
        for _prio, _ord, u in sorted(items, key=lambda x: (x[0], x[1])):
            if u not in seen:
                seen.add(u)
                urls.append(u)
        out[name] = urls
    return out


# قنوات Bein Sport عندنا: الرابط نفسه (من نفس استخراج Alwan) يجب أن يكون
# «Server 1» في كل قناة. المسار ثابت لكل قناة برقمها:
#   /live/ar/qa/bein/bein_sport_<n>_hd/tracks-v1a1/mono.ts.m3u8
# والمتغيّر الوحيد هو الهوست (scheme://host) ويؤخذ من أحدث استخراج Alwan
# ناجح في نفس التشغيل. (Bein Sport News مستثناة: لا مسار لها بهذا النمط.)
BEIN_TARGETS = (
    # Global: ‏path=None تعني إبقاء مسارها الحالي كما هو (ينتهي mono.m3u8 عندها)
    # وتغيير الهوست فقط — مسارها لا يتبع نمط الأرقام.
    [{"entry": "Bein Sport Global", "path": None}]
    + [{"entry": f"Bein Sport {n}",
        "path": f"/live/ar/qa/bein/bein_sport_{n}_hd/tracks-v1a1/mono.ts.m3u8"}
       for n in range(1, 11)]
)
BEIN_PATH_RE = re.compile(r"/live/ar/qa/bein/[^\"']*?\.m3u8")


def bein_origin_from(chosen_by_key: dict, results_map: dict) -> str | None:
    """هوست أحدث رابط beIN مستخرج بنجاح في هذا التشغيل (من قنوات Alwan)."""
    for key in ("alwan1", "alwan2", "alwan3", "alwan4",
                "alwan5", "alwan6", "alwan7", "alwan8"):
        url = chosen_by_key.get(key)
        if not url:
            continue
        inner = url.split("?u=", 1)[-1]
        m = re.match(r"(https?://[^/]+)(/live/ar/qa/bein/[^\"']*mono\.ts\.m3u8)", inner)
        if m:
            return m.group(1)
    return None


def sync_bein_entry(text: str, entry_name: str, new_url: str) -> str | None:
    """
    داخل قناة Bein واحدة: يجعل رابط servequake (المسار الثابت) هو «Server 1».
    - إن وُجد الرابط أصلًا (بأي اسم/موضع): يُحدَّث رابطه ويُسمّى Server 1.
    - إن كان اسم Server 1 مشغولًا بسيرفر آخر (falcon غالبًا): يُنقل ذلك
      السيرفر إلى أول رقم حرّ بعد أكبر رقم موجود، دون حذف أو إعادة ترتيب.
    - إن لم يوجد الرابط: يُدرج كأول سيرفر.
    الأسطر المعلّقة بـ // لا تُلمس ولا تُحسب.
    """
    span = _entry_block_span(text, entry_name)
    if not span:
        return None
    block = text[span[0]:span[1] + 1]
    lines = block.split("\n")
    srv_re = re.compile(r'\{\s*name:\s*"Server (\d+)",\s*url:\s*"([^"]+)"')

    def active(i):
        return not lines[i].lstrip().startswith("//")

    target_i = None
    holder_i = None
    used = set()
    for i, ln in enumerate(lines):
        m = srv_re.search(ln)
        if not m or not active(i):
            continue
        used.add(int(m.group(1)))
        if BEIN_PATH_RE.search(m.group(2)):
            target_i = i
        elif m.group(1) == "1":
            holder_i = i

    def rename(i, num):
        lines[i] = srv_re.sub(lambda m: m.group(0).replace(
            f'"Server {m.group(1)}"', f'"Server {num}"', 1), lines[i], count=1)

    if holder_i is not None and target_i != holder_i:
        free = (max(used) + 1) if used else 2
        rename(holder_i, free)
        used.add(free)
    if target_i is not None:
        lines[target_i] = re.sub(r'url:\s*"[^"]+"', f'url: "{new_url}"',
                                 lines[target_i], count=1)
        rename(target_i, 1)
    else:
        # إدراج كأول سيرفر فعلي داخل servers
        ins = None
        for i, ln in enumerate(lines):
            if srv_re.search(ln) and active(i):
                ins = i
                break
        if ins is None:
            return None
        indent = lines[ins][:len(lines[ins]) - len(lines[ins].lstrip())]
        lines.insert(ins, f'{indent}{{ name: "Server 1", url: "{new_url}", type: "hls" }},')
    new_block = "\n".join(lines)
    return text[:span[0]] + new_block + text[span[1] + 1:]


# ---------------------------------------------------------------------------
# تحرير channels.js نصيًا (نحافظ على التعليقات والتنسيق، نلمس الروابط فقط)
# ---------------------------------------------------------------------------
def _entry_block_span(text: str, entry_name: str) -> tuple[int, int] | None:
    """موضع كتلة { name: "<entry>", ... } كاملة (بمطابقة الأقواس)."""
    m = re.search(r'\{\s*name:\s*"' + re.escape(entry_name) + r'"', text)
    if not m:
        return None
    start = m.start()
    i, depth = start, 0
    while i < len(text):
        c = text[i]
        if c == '"':
            i += 1
            while i < len(text) and text[i] != '"':
                i += 2 if text[i] == "\\" else 1
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return start, i
        i += 1
    return None


def get_entry_url(text: str, entry_name: str) -> str | None:
    span = _entry_block_span(text, entry_name)
    if not span:
        return None
    m = re.search(r'url:\s*"([^"]+)"', text[span[0]:span[1] + 1])
    return m.group(1) if m else None


def set_entry_url(text: str, entry_name: str, new_url: str) -> str | None:
    span = _entry_block_span(text, entry_name)
    if not span:
        return None
    block = text[span[0]:span[1] + 1]
    new_block, n = re.subn(r'(url:\s*")[^"]+(")', r"\g<1>" + new_url + r"\g<2>",
                           block, count=1)
    if n == 0:  # لا حقل url (قناة servers فقط؟) — لا نخمّن
        return None
    # قنوات Thamanya عندنا بلا type — نضيف type:"hls" لأن الرابط الجديد HLS صريح
    if 'type:' not in new_block:
        new_block = new_block.replace('url: "' + new_url + '"',
                                      'url: "' + new_url + '", type: "hls"', 1)
    return text[:span[0]] + new_block + text[span[1] + 1:]


def set_server0_url(text: str, entry_name: str, new_url: str) -> str | None:
    """يحدّث رابط أول سيرفر داخل servers: [...] لقناة Sport."""
    span = _entry_block_span(text, entry_name)
    if not span:
        return None
    block = text[span[0]:span[1] + 1]
    sm = re.search(r'servers:\s*\[', block)
    if not sm:
        return None
    # أول url بعد بداية servers (نتخطّى الأسطر المعلّقة بـ //)
    for m in re.finditer(r'url:\s*"([^"]+)"', block[sm.end():]):
        line_start = block.rfind("\n", 0, sm.end() + m.start()) + 1
        if block[line_start:sm.end() + m.start()].lstrip().startswith("//"):
            continue
        a = sm.end() + m.start()
        b = sm.end() + m.end()
        new_block = block[:a] + 'url: "' + new_url + '"' + block[b:]
        return text[:span[0]] + new_block + text[span[1] + 1:]
    return None


def add_entry_after(text: str, after_name: str, new_name: str, url: str) -> str | None:
    if _entry_block_span(text, new_name):
        return text  # موجودة أصلًا
    span = _entry_block_span(text, after_name)
    if not span:
        return None
    line = (f'  {{ name: "{new_name}", url: "{url}", type: "hls", '
            f'groups: ["sports"], icon: "futbol" }},\n')
    insert_at = span[1] + 1
    if text[insert_at:insert_at + 1] == ",":
        insert_at += 1
    return text[:insert_at] + "\n" + line.rstrip("\n") + text[insert_at:]


def write_stream_json(stream_id: str, channel_name: str, url: str, detail: str,
                      dry: bool) -> None:
    path = ROOT / "streams" / f"{stream_id}.json"
    payload = {
        "channel": channel_name, "id": stream_id, "stream_url": url,
        "source_url": None,
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "expires_at": None, "status": "ok", "detail": detail,
    }
    if path.exists():
        try:
            old = json.loads(path.read_text(encoding="utf-8"))
            if old.get("stream_url") == url and old.get("status") == "ok":
                return
        except Exception:
            pass
    if not dry:
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
                        encoding="utf-8")


# ---------------------------------------------------------------------------
def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="تحديث قنوات Alwan في channels.js")
    ap.add_argument("--channels", type=Path, default=ROOT / "channels.js")
    ap.add_argument("--source", default="",
                    help="رابط سكربت البيانات يدويًا (الافتراضي: اكتشاف تلقائي من الصفحة الرئيسية)")
    ap.add_argument("--only", default="", help="مفاتيح مفصولة بفاصلة (alwan1,ava,…)")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    app_js = None
    if args.source:
        log(f"جلب المصدر (يدوي): {args.source}")
        try:
            app_js = fetch_text(args.source)
        except Exception as e:
            log(f"❌ تعذّر جلب المصدر ({e}) — لم يُلمس أي ملف.")
            return 1
    else:
        log("اكتشاف سكربت البيانات من الصفحة الرئيسية للمصدر…")
        found_url, app_js = discover_source()
        if app_js and found_url:
            note = "" if found_url == SOURCE_APP_JS else " — تغيّر اسم/إصدار السكربت عند المصدر، وتم اكتشافه تلقائيًا ✅"
            log(f"المصدر: {found_url}{note}")
        else:
            log(f"⚠️ فشل الاكتشاف — الرجوع لآخر عنوان معروف: {SOURCE_APP_JS}")
            try:
                app_js = fetch_text(SOURCE_APP_JS)
            except Exception as e:
                log(f"❌ تعذّر جلب المصدر الاحتياطي ({e}) — لم يُلمس أي ملف.")
                return 1

    candidates = load_candidates(app_js)
    text = args.channels.read_text(encoding="utf-8")
    original = text

    only = {x.strip() for x in args.only.split(",") if x.strip()}
    results = []
    chosen_by_key = {}
    # الإضافات أولًا بترتيب عكسي؟ لا — add_entry_after يُدخل بعد الهدف مباشرة،
    # ونعالج falcon1 ثم 2 ثم 3 بالترتيب لأن كل واحدة تُبنى على سابقتها.
    for t in TARGETS:
        if only and t["key"] not in only:
            continue
        name_up = t["source_name"].strip().upper()
        cands = candidates.get(name_up, [])
        log(f"\n=== {t['source_name']} ← «{t['entry']}» ({len(cands)} مرشّح) ===")
        if not cands:
            results.append((t, "kept", "الاسم غير موجود في app.js المصدر"))
            log("  ⚠️ الاسم غير موجود في المصدر — يُترك القديم.")
            continue

        chosen, why = None, ""
        for c in cands:
            chosen, why = playable_form(c)
            if chosen:
                log(f"  ✅ {why}\n     {chosen}")
                break
            log(f"  ✗ مرشّح ميت: {c[:110]}")
        if not chosen:
            results.append((t, "kept", "كل مرشّحي المصدر ميّتة حاليًا"))
            log("  ⚠️ لا مرشّح يعمل — يُترك الرابط القديم كما هو.")
            continue
        chosen_by_key[t["key"]] = chosen

        old_url = get_entry_url(text, t["entry"])
        if t["mode"] == "server0":
            new_text = set_server0_url(text, t["entry"], chosen)
        elif t["mode"] == "add" and old_url is None:
            new_text = add_entry_after(text, t["after"], t["entry"], chosen)
            if new_text is None:  # سلسلة الإضافة انقطعت (تشغيل --only مثلًا)
                new_text = add_entry_after(text, "Thmanyah 3", t["entry"], chosen)
            if new_text is not None and new_text != text:
                results.append((t, "added", why))
                text = new_text
                log(f"  ➕ أُضيفت قناة جديدة بعد «{t['after']}».")
                continue
            new_text = None
        else:
            new_text = set_entry_url(text, t["entry"], chosen)

        if new_text is None:
            results.append((t, "kept", "تعذّر تحديد موضع القناة في channels.js"))
            log("  ⚠️ تعذّر التحرير — يُترك القديم.")
            continue
        if old_url == chosen:
            results.append((t, "unchanged", why))
            log("  ➖ الرابط محدّث أصلًا.")
        else:
            results.append((t, "updated", why))
            log(f"  🔄 حُدّث الرابط (كان: {(old_url or '—')[:80]})")
        text = new_text
        if t.get("stream_id"):
            write_stream_json(t["stream_id"], t["entry"], chosen,
                              f"Alwan ({t['source_name']}) · {why}", args.dry_run)

    # --- Bein Sport: الرابط نفسه «Server 1» في كل قناة (مسار ثابت، هوست طازج) ---
    bein_results = []
    if not only:
        origin = bein_origin_from(chosen_by_key, results)
        if origin:
            log(f"\n=== Bein Sport: مزامنة Server 1 (الهوست الطازج: {origin}) ===")
            for bt in BEIN_TARGETS:
                path = bt["path"]
                if path is None:  # Global: مسارها الحالي نفسه مع الهوست الجديد
                    span = _entry_block_span(text, bt["entry"])
                    block = text[span[0]:span[1] + 1] if span else ""
                    m = BEIN_PATH_RE.search(block)
                    if not m:
                        bein_results.append((bt, "kept", "لا رابط beIN حالي لاستخراج مسارها"))
                        continue
                    path = m.group(0)
                inner = origin + path
                new_url = PROXY_BASE + "?u=" + inner
                if not probe_cached(inner, "proxy"):
                    bein_results.append((bt, "kept", "الرابط الجديد لا يعمل عبر الوسيط"))
                    log(f"  ⚠️ {bt['entry']}: لا يعمل — يُترك القديم.")
                    continue
                new_text = sync_bein_entry(text, bt["entry"], new_url)
                if new_text is None:
                    bein_results.append((bt, "kept", "تعذّر تحديد موضع القناة"))
                    continue
                if new_text == text:
                    bein_results.append((bt, "unchanged", "Server 1 محدّث أصلًا"))
                else:
                    bein_results.append((bt, "updated", "صار الرابط Server 1 بهوست طازج"))
                    text = new_text
                    log(f"  🔄 {bt['entry']}: Server 1 = {new_url[:100]}")
        else:
            log("\n=== Bein Sport: لا هوست طازج من استخراج Alwan — تُترك كما هي ===")

    changed = text != original
    if changed and not args.dry_run:
        args.channels.write_text(text, encoding="utf-8")
    log("\n──────── الملخص ────────")
    for t, status, why in results:
        icon = {"updated": "🔄", "added": "➕", "unchanged": "➖", "kept": "⚠️"}[status]
        log(f"{icon} {status:<9} {t['source_name']:<16} {why}")
    for bt, status, why in bein_results:
        icon = {"updated": "🔄", "unchanged": "➖", "kept": "⚠️"}[status]
        log(f"{icon} {status:<9} {'BEIN→S1':<16} {bt['entry']}: {why}")
    log(f"channels.js: {'حُدّث' if changed and not args.dry_run else 'بلا تغيير' if not changed else 'كان سيُحدَّث (dry-run)'}")
    ok_any = any(s in ("updated", "added", "unchanged") for _t, s, _w in results)
    return 0 if ok_any else 1


if __name__ == "__main__":
    sys.exit(main())
