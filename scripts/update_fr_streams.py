#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
update_fr_streams.py — استخراج دوري لروابط بث القنوات الفرنسية (WideIPTV) ووضعها في channels.js

آلية ذاتية تعمل داخل GitHub Actions (بدون تدخل يدوي):
  1) تقرأ قائمة القنوات المستهدفة من config/fr_wideiptv.json
     (+ تدمج تلقائيًا أي قناة wideiptv.top/player/<Slug> جديدة موجودة في fr.html).
  2) لكل قناة تجلب صفحة المشغّل  https://wideiptv.top/player/<Slug>
     وتستخرج منها  streamUrl  (رابط m3u8 مع token) و channelSlug.
  3) تتحقق من الرابط فعليًا عبر وسيط المشروع (Cloudflare Worker) بجلب
     master playlist ثم أول variant playlist (لأن بعض الشبكات تُحجب عنها
     روابط cdn.hdm1.net مباشرة، والوسيط يعيد كتابة الروابط للمتصفح).
     وإن فشل التحقق تجرّب refresh_token.php لتحصل على token جديد ثم تعيد التحقق.
  4) تُضيف/تُحدّث سيرفرًا باسم  WideIPTV  داخل مدخل كل قناة في channels.js:
        { name: "WideIPTV", url: "{proxy}?u=<streamUrl>&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }
     - إن كان لمدخل القناة  servers: [...]  يُدرج/يُستبدل السيرفر في أول القائمة.
     - إن كان للمدخل  url: "..."  فقط يُحوَّل إلى servers: [WideIPTV, Server 1 القديم].
     - إن لم يكن للمدخل وجود في channels.js يُنشأ مدخل جديد بالقناة.
  5) أي قناة يفشل استخراجها/التحقق منها يبقى مدخلها في channels.js كما هو (لا يُحذف
     ولا يُستبدل برابط مكسور)، وتظهر نتيجتها في ملخص التشغيل.

استعمال محلي:
  python scripts/update_fr_streams.py                 # تحديث فعلي لـ channels.js
  python scripts/update_fr_streams.py --dry-run       # فحص فقط بدون كتابة
  python scripts/update_fr_streams.py --only TF1FR,M6FR
  python scripts/update_fr_streams.py --fr-html https://pitadz14.github.io/PITA_Tv/fr.html
"""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

try:  # لضمان طباعة عربية/رموز دون أخطاء ترميز على ويندوز
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "config" / "fr_wideiptv.json"
CHANNELS_JS = ROOT / "channels.js"
APP_JS = ROOT / "app.js"
FR_HTML_LOCAL = ROOT / "fr.html"
FR_HTML_URL = "https://pitadz14.github.io/PITA_Tv/fr.html"

SITE_ORIGIN = "https://pitadz14.github.io"
WIDE_ORIGIN = "https://wideiptv.top"
PLAYER_BASE = WIDE_ORIGIN + "/player/"
REFRESH_API = WIDE_ORIGIN + "/api/refresh_token.php"
DEFAULT_REF = WIDE_ORIGIN + "/"
DEFAULT_PROXY_BASE = "https://pita-proxy.khaled26101992.workers.dev/"
SERVER_NAME = "WideIPTV"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36")
ALLOWED_GROUPS = {"french", "sports_fr"}


# ---------------------------------------------------------------------------
# أدوات HTTP
# ---------------------------------------------------------------------------
def detect_proxy_base() -> str:
    """نفس PROXY_BASE المستعمل في app.js (مع إمكانية تجاوزه بمتغير البيئة PITA_PROXY_BASE)."""
    env = os.environ.get("PITA_PROXY_BASE", "").strip()
    if env:
        return env.rstrip("/") + "/"
    try:
        src = APP_JS.read_text(encoding="utf-8", errors="replace")
        m = re.search(r"window\.PITA_PROXY_BASE\s*\|\|\s*['\"](https?://[^'\"]+)['\"]", src)
        if m:
            return m.group(1).rstrip("/") + "/"
    except OSError:
        pass
    return DEFAULT_PROXY_BASE


def http_fetch(url: str, headers: dict | None = None, timeout: int = 20, attempts: int = 3,
               backoff: float = 1.2, method: str = "GET", data: bytes | None = None
               ) -> tuple[int, bytes, str]:
    """GET/POST مع إعادة محاولة للأخطاء العابرة. يُرجع (status, body, error)."""
    hdrs = {"User-Agent": UA, "Accept": "*/*", "Accept-Encoding": "identity"}
    if headers:
        hdrs.update(headers)
    retry_status = {403, 408, 425, 429, 500, 502, 503, 504, 520, 521, 522, 523, 524}
    last_status, last_body, last_err = 0, b"", ""
    for attempt in range(max(1, attempts)):
        try:
            req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.status, r.read(), ""
        except urllib.error.HTTPError as e:
            try:
                body = e.read()
            except Exception:
                body = b""
            last_status, last_body, last_err = e.code, body, f"HTTP {e.code}"
            if e.code not in retry_status:
                return last_status, last_body, last_err
        except Exception as e:  # مهلة/شبكة
            last_status, last_body, last_err = 0, b"", f"{type(e).__name__}: {e}"
        if attempt < attempts - 1:
            time.sleep(backoff * (attempt + 1))
    return last_status, last_body, last_err


def _short(text: str, limit: int = 140) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip()[:limit]


# ---------------------------------------------------------------------------
# قراءة القنوات المستهدفة (config + fr.html)
# ---------------------------------------------------------------------------
def load_targets(fr_html_source: str | None, merge_fr_html: bool = True) -> list[dict]:
    data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    ref = str(data.get("ref") or DEFAULT_REF)
    targets: list[dict] = []
    seen: set[str] = set()

    def add(slug: str, name: str, channel: str, groups: list[str], icon: str) -> None:
        slug = str(slug or "").strip()
        if not slug or slug.lower() in seen:
            return
        seen.add(slug.lower())
        gs = [g for g in (groups or []) if g in ALLOWED_GROUPS] or ["french"]
        targets.append({
            "slug": slug,
            "name": str(name or slug).strip(),
            "channel": str(channel or name or slug).strip(),
            "groups": gs,
            "icon": str(icon or ("futbol" if "sports_fr" in gs else "tv")),
            "ref": ref,
        })

    for t in data.get("targets", []):
        if not isinstance(t, dict):
            continue
        add(t.get("slug", ""), t.get("name", ""), t.get("channel") or t.get("name", ""),
            list(t.get("groups") or []), t.get("icon", ""))

    if merge_fr_html:
        html = _read_fr_html(fr_html_source)
        for item in parse_fr_html(html):
            try:
                u = urllib.parse.urlparse(item["url"])
            except Exception:
                continue
            host = (u.hostname or "").lower()
            if host not in ("wideiptv.top", "www.wideiptv.top"):
                continue
            segs = [s for s in u.path.split("/") if s]
            if len(segs) < 2 or segs[0].lower() != "player":
                continue
            slug = segs[1]
            g = item.get("group") or "french"
            groups = [g] if g in ALLOWED_GROUPS else ["french"]
            icon = "futbol" if "sports_fr" in groups else "tv"
            add(slug, item["name"], item["name"], groups, icon)
    return targets


def _read_fr_html(source: str | None) -> str:
    """fr.html المحلي افتراضيًا، أو رابط/مسار مخصص، مع الرجوع إلى النسخة المنشورة."""
    targets: list[tuple[str, bool]] = []
    if source:
        is_url = source.startswith("http://") or source.startswith("https://")
        targets.append((source, is_url))
    else:
        if FR_HTML_LOCAL.exists():
            targets.append((str(FR_HTML_LOCAL), False))
        targets.append((FR_HTML_URL, True))
    for src, is_url in targets:
        try:
            if is_url:
                status, body, _err = http_fetch(src, {"Accept": "text/html,*/*"}, timeout=20, attempts=2)
                if status == 200 and body:
                    return body.decode("utf-8", "replace")
            else:
                p = Path(src)
                if p.exists():
                    return p.read_text(encoding="utf-8", errors="replace")
        except Exception:
            continue
    return ""


def parse_fr_html(text: str) -> list[dict]:
    """استخراج مصفوفة CH = [{n, u, g}, ...] من صفحة fr.html."""
    if not text:
        return []
    m = re.search(r"const\s+CH\s*=\s*(\[[\s\S]*?\])\s*;", text)
    if not m:
        return []
    try:
        arr = json.loads(m.group(1))
    except Exception:
        return []
    out: list[dict] = []
    for it in arr if isinstance(arr, list) else []:
        if not isinstance(it, dict):
            continue
        name, url, group = str(it.get("n") or "").strip(), str(it.get("u") or "").strip(), str(it.get("g") or "").strip()
        if name and url:
            out.append({"name": name, "url": url, "group": group})
    return out


# ---------------------------------------------------------------------------
# استخراج الرابط من صفحة wideiptv والتحقق منه
# ---------------------------------------------------------------------------
_STREAM_RE = re.compile(r'streamUrl\s*:\s*"((?:[^"\\]|\\.)*)"')
_STREAM_URL_RE = re.compile(r"https?://cdn\.hdm1\.net/[^\"'\s<>\\]+\.m3u8[^\"'\s<>\\]*")


def extract_stream_url(html: str) -> str:
    """استخراج streamUrl من HTML صفحة wideiptv (مع فك الشرطة المائلة العكسية و &amp;)."""
    text = str(html or "").replace("\\/", "/")
    m = _STREAM_RE.search(text)
    url = m.group(1) if m else ""
    if not url:
        m2 = _STREAM_URL_RE.search(text)
        url = m2.group(0) if m2 else ""
    url = url.replace("\\u0026", "&").replace("\\/", "/").replace("&amp;", "&").strip()
    if url.startswith("//"):
        url = "https:" + url
    try:
        pu = urllib.parse.urlparse(url)
    except Exception:
        return ""
    if pu.scheme not in ("http", "https") or not pu.netloc:
        return ""
    return url


def token_from_url(stream_url: str) -> str:
    try:
        return (urllib.parse.parse_qs(urllib.parse.urlparse(stream_url).query).get("token") or [""])[0]
    except Exception:
        return ""


def token_expiry(stream_url: str) -> int:
    """قراءة وقت انتهاء الـ token من حمولته (base64: slug|no_check_ip|exp)."""
    try:
        payload = token_from_url(stream_url).split(".")[0].replace("-", "+").replace("_", "/")
        payload += "=" * (-len(payload) % 4)
        parts = base64.b64decode(payload).decode("utf-8", "replace").split("|")
        return int(parts[2]) if len(parts) > 2 and parts[2].isdigit() else 0
    except Exception:
        return 0


def replace_token(stream_url: str, new_token: str) -> str:
    pu = urllib.parse.urlparse(stream_url)
    q = urllib.parse.parse_qsl(pu.query, keep_blank_values=True)
    q = [(k, new_token if k == "token" else v) for k, v in q]
    if not any(k == "token" for k, _ in q):
        q.append(("token", new_token))
    return urllib.parse.urlunparse(pu._replace(query=urllib.parse.urlencode(q, doseq=True)))


def refresh_via_api(slug: str, current_token: str, timeout: int = 15) -> str:
    """طلب token جديد من wideiptv (يقبل حتى token منتهيًا/قديمًا)."""
    body = json.dumps({"channel": slug, "current_token": current_token or ""}).encode("utf-8")
    headers = {
        "Content-Type": "application/json", "Accept": "application/json",
        "Origin": WIDE_ORIGIN, "Referer": PLAYER_BASE + urllib.parse.quote(slug, safe=""),
    }
    status, raw, _err = http_fetch(REFRESH_API, headers, timeout=timeout, attempts=2,
                                   backoff=1.0, method="POST", data=body)
    if status == 200 and raw:
        try:
            d = json.loads(raw.decode("utf-8", "replace"))
            if d.get("success") and d.get("token"):
                return str(d["token"])
        except Exception:
            pass
    return ""


def first_playlist_uri(text: str) -> str:
    for line in text.splitlines():
        s = line.strip()
        if s and not s.startswith("#"):
            return s
    return ""


def verify_stream(stream_url: str, ref: str, proxy_base: str, attempts: int = 3, timeout: int = 25) -> tuple[bool, str]:
    """التحقق عبر وسيط المشروع: master playlist ثم أول variant playlist."""
    q = proxy_base + "?u=" + urllib.parse.quote(stream_url, safe="") + "&ref=" + urllib.parse.quote(ref, safe="")
    headers = {"Origin": SITE_ORIGIN, "Referer": SITE_ORIGIN + "/", "Accept": "*/*"}
    last = "unknown error"
    for attempt in range(max(1, attempts)):
        status, raw, err = http_fetch(q, headers, timeout=timeout, attempts=1)
        text = raw.decode("utf-8", "replace")
        if status == 200 and text.lstrip().startswith("#EXTM3U"):
            variant = first_playlist_uri(text)
            if not variant:
                return True, "master playlist OK (no variant listed)"
            vstatus, vraw, verr = http_fetch(variant, headers, timeout=timeout, attempts=1)
            vtext = vraw.decode("utf-8", "replace")
            if vstatus == 200 and vtext.lstrip().startswith("#EXTM3U"):
                return True, "master+variant OK"
            last = f"variant HTTP {vstatus or verr}: {_short(vtext, 90)}"
        elif status == 200:
            last = f"non-HLS response via worker: {_short(text, 90)}"
        else:
            last = f"worker HTTP {status or err}: {_short(text or err, 110)}"
        if attempt < attempts - 1:
            time.sleep(1.5 * (attempt + 1))
    return False, last


def process_target(target: dict, proxy_base: str, timeout: int = 20) -> dict:
    """استخراج + تحقق لقناة واحدة. يُرجع dict فيه ok/stream_url/error/proxy_url."""
    slug = target["slug"]
    ref = target.get("ref") or DEFAULT_REF
    res = {"target": target, "ok": False, "stream_url": "", "proxy_url": "", "error": "", "detail": "",
           "token_exp": 0, "refreshed": False}

    page_url = PLAYER_BASE + urllib.parse.quote(slug, safe="")
    page_headers = {
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
        "Referer": WIDE_ORIGIN + "/",
    }
    status, raw, err = http_fetch(page_url, page_headers, timeout=timeout, attempts=3, backoff=1.5)
    if status != 200:
        res["error"] = f"player page HTTP {status or err}"
        return res
    stream = extract_stream_url(raw.decode("utf-8", "replace"))
    if not stream:
        res["error"] = "streamUrl not found in player page"
        return res
    host = (urllib.parse.urlparse(stream).hostname or "").lower()
    if not (host == "hdm1.net" or host.endswith(".hdm1.net")):
        res["error"] = f"unexpected stream host: {host}"
        return res

    # (1) التحقق من الرابط كما هو
    ok, detail = verify_stream(stream, ref, proxy_base, attempts=3)
    # (2) عند الفشل: تجديد الـ token عبر refresh_token.php وإعادة التحقق
    if not ok:
        for _ in range(2):
            new_tok = refresh_via_api(slug, token_from_url(stream))
            if not new_tok:
                break
            stream = replace_token(stream, new_tok)
            ok, detail = verify_stream(stream, ref, proxy_base, attempts=2)
            if ok:
                res["refreshed"] = True
                break
    if not ok:
        res["error"] = "verification failed: " + detail
        return res

    res.update({
        "ok": True, "stream_url": stream, "detail": detail, "token_exp": token_expiry(stream),
        "proxy_url": "{proxy}?u=" + urllib.parse.quote(stream, safe="") + "&ref=" + urllib.parse.quote(ref, safe=""),
    })
    return res


# ---------------------------------------------------------------------------
# تعديل channels.js نصيًا مع الحفاظ على التنسيق والتعليقات
# ---------------------------------------------------------------------------
def _skip_js(text: str, i: int) -> int:
    """يتخطى نصًا حرفيًا أو تعليقًا يبدأ عند i ويعيد الفهرس بعد نهايته."""
    n = len(text)
    c = text[i]
    if c in "\"'`":
        q = c
        i += 1
        while i < n:
            if text[i] == "\\":
                i += 2
                continue
            if text[i] == q:
                return i + 1
            i += 1
        return i
    if c == "/" and i + 1 < n:
        if text[i + 1] == "/":
            j = text.find("\n", i + 2)
            return n if j < 0 else j
        if text[i + 1] == "*":
            j = text.find("*/", i + 2)
            return n if j < 0 else j + 2
    return i


def _in_comment(text: str, pos: int) -> bool:
    i = 0
    while i < pos:
        c = text[i]
        if c in "\"'`":
            j = _skip_js(text, i)
            if j > pos:
                return False  # داخل نص وليس تعليقًا
            i = j
            continue
        if c == "/" and i + 1 < len(text) and text[i + 1] in "/*":
            j = _skip_js(text, i)
            if i < pos < j:
                return True
            i = j
            continue
        i += 1
    return False


def match_pair(text: str, start: int, open_ch: str, close_ch: str) -> int:
    """فهرس القوس المغلق المقابل لـ open_ch في start (يتجاهل النصوص والتعليقات)."""
    depth = 0
    i = start
    n = len(text)
    while i < n:
        c = text[i]
        if c in "\"'`":
            i = _skip_js(text, i)
            continue
        if c == "/" and i + 1 < n and text[i + 1] in "/*":
            i = _skip_js(text, i)
            continue
        if c == open_ch:
            depth += 1
        elif c == close_ch:
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def find_entry_span(text: str, name: str) -> tuple[int, int] | None:
    """مدى كتلة المدخل { name: "<name>", ... } في channels.js (أول ظهور غير معلّق)."""
    pat = re.compile(r"\{\s*name\s*:\s*([\"'])" + re.escape(name) + r"\1")
    for m in pat.finditer(text):
        if _in_comment(text, m.start()):
            continue
        start = m.start()
        end = match_pair(text, start, "{", "}")
        if end > start:
            return start, end
    return None


def _scan_top_level(block: str, on_word):
    """يمر على الكلمات المفتاحية على المستوى الأعلى لكتلة المدخل (depth == 1)."""
    i, n, depth = 0, len(block), 0
    while i < n:
        c = block[i]
        if c in "\"'`":
            i = _skip_js(block, i)
            continue
        if c == "/" and i + 1 < n and block[i + 1] in "/*":
            i = _skip_js(block, i)
            continue
        if c in "{[(":
            depth += 1
        elif c in "}])":
            depth -= 1
        elif depth == 1 and (c.isalpha() or c in "_$"):
            m = re.match(r"[A-Za-z0-9_$]+", block[i:])
            word = m.group(0)
            j = i + len(word)
            k = on_word(word, i, j)
            i = k if isinstance(k, int) and k > i else j
            continue
        i += 1


def _skip_ws(block: str, k: int) -> int:
    while k < len(block) and block[k] in " \t\r\n":
        k += 1
    return k


def find_servers_array(block: str) -> tuple[int, int] | None:
    """(فهرس '[' ، فهرس ']') لمصفوفة servers على المستوى الأعلى للكتلة."""
    found: list[tuple[int, int]] = []

    def on_word(word: str, _i: int, j: int):
        if word != "servers" or found:
            return None
        k = _skip_ws(block, j)
        if k < len(block) and block[k] == ":":
            k = _skip_ws(block, k + 1)
            if k < len(block) and block[k] == "[":
                close = match_pair(block, k, "[", "]")
                if close > k:
                    found.append((k, close))
        return None

    _scan_top_level(block, on_word)
    return found[0] if found else None


def top_level_string_field(block: str, field: str) -> tuple[int, int, str] | None:
    """(بداية المفتاح، نهاية القيمة، القيمة الخام) لحقل نصي على المستوى الأعلى."""
    found: list[tuple[int, int, str]] = []

    def on_word(word: str, i: int, j: int):
        if word != field or found:
            return None
        k = _skip_ws(block, j)
        if k < len(block) and block[k] == ":":
            k = _skip_ws(block, k + 1)
            if k < len(block) and block[k] in "\"'":
                vend = _skip_js(block, k)
                if vend > k + 1:
                    found.append((i, vend, block[k + 1:vend - 1]))
        return None

    _scan_top_level(block, on_word)
    return found[0] if found else None


def server_item_spans(block: str, arr_open: int, arr_close: int) -> list[tuple[int, int]]:
    spans: list[tuple[int, int]] = []
    i = arr_open + 1
    while i < arr_close:
        c = block[i]
        if c in "\"'`":
            i = _skip_js(block, i)
            continue
        if c == "/" and i + 1 < arr_close and block[i + 1] in "/*":
            i = _skip_js(block, i)
            continue
        if c == "{":
            end = match_pair(block, i, "{", "}")
            if end < 0:
                break
            spans.append((i, end))
            i = end + 1
            continue
        i += 1
    return spans


def _item_is_wide(item_text: str) -> bool:
    if re.search(r"name\s*:\s*([\"'])" + re.escape(SERVER_NAME) + r"\1", item_text, re.I):
        return True
    return ("cdn.hdm1.net" in item_text) or ("wideiptv.top" in item_text)


def _remove_field(block: str, key_start: int, value_end: int) -> str:
    n = len(block)
    j = value_end
    while j < n and block[j] in " \t":
        j += 1
    if j < n and block[j] == ",":
        j += 1
        while j < n and block[j] in " \t":
            j += 1
        return block[:key_start] + block[j:]
    i = key_start
    while i > 0 and block[i - 1] in " \t":
        i -= 1
    if i > 0 and block[i - 1] == ",":
        return block[:i - 1] + block[value_end:]
    return block[:key_start] + block[value_end:]


def _js_escape(s: str) -> str:
    return str(s).replace("\\", "\\\\").replace('"', '\\"')


def _new_entry_text(target: dict, item_text: str) -> str:
    groups = json.dumps(list(target.get("groups") or ["french"]), ensure_ascii=False)
    icon = _js_escape(target.get("icon") or "tv")
    return ('{ name: "%s", groups: %s, icon: "%s", servers: [\n  %s,\n] },'
            % (_js_escape(target["channel"]), groups, icon, item_text))


def _insert_new_entry(text: str, entry: str) -> str:
    # إدراج قبل إغلاق مصفوفة CHANNELS  (آخر  "];"  في الملف)
    m = None
    for m in re.finditer(r"^\s*\];\s*$", text, re.M):
        pass
    if m is not None:
        pos = m.start()
        # تجنّب سطر فارغ مكرر: نُدرج المدخل ثم سطر الإغلاق
        return text[:pos].rstrip("\n") + "\n" + entry + "\n" + text[pos:].lstrip("\n")
    raise ValueError("could not locate the end of CHANNELS array in channels.js")


def patch_channel(text: str, target: dict, proxy_url: str) -> tuple[str, str]:
    """إضافة/تحديث سيرفر WideIPTV داخل مدخل القناة. يُرجع (النص الجديد، الإجراء)."""
    name = target["channel"]
    item = '{ name: "%s", url: "%s", type: "hls" }' % (SERVER_NAME, proxy_url)
    span = find_entry_span(text, name)
    if not span:
        return _insert_new_entry(text, _new_entry_text(target, item)), "added-channel"

    start, end = span
    block = text[start:end + 1]
    arr = find_servers_array(block)
    if arr:
        arr_open, arr_close = arr
        for a, b in server_item_spans(block, arr_open, arr_close):
            if _item_is_wide(block[a:b + 1]):
                if block[a:b + 1] == item:
                    return text, "unchanged"
                new_block = block[:a] + item + block[b + 1:]
                return text[:start] + new_block + text[end + 1:], "updated-server"
        # إدراج السيرفر الجديد أول عناصر المصفوفة
        p = arr_open + 1
        while p < arr_close and block[p] in " \t\r\n":
            p += 1
        inner = block[arr_open + 1:p]
        if p >= arr_close:  # مصفوفة فارغة
            if "\n" in inner:
                line_start = block.rfind("\n", 0, arr_open) + 1
                base_indent = block[line_start:arr_open]
                if base_indent.strip():  # المفتاح ليس في أول السطر
                    base_indent = re.match(r"[ \t]*", base_indent).group(0)
                new_block = (block[:arr_open + 1] + "\n" + base_indent + "  " + item + ",\n"
                             + base_indent + block[arr_close:])
            else:
                new_block = block[:arr_open + 1] + item + block[arr_close:]
        elif "\n" in inner:
            ws = inner[inner.rfind("\n") + 1:]
            new_block = block[:p] + item + ",\n" + ws + block[p:]
        else:
            new_block = block[:p] + item + ", " + block[p:]
        return text[:start] + new_block + text[end + 1:], "added-server"

    # مدخل بصيغة url مفردة → تحويل إلى servers مع إبقاء السيرفر القديم كاحتياط
    url_field = top_level_string_field(block, "url")
    type_field = top_level_string_field(block, "type")
    if not url_field:
        # مدخل بلا url (مثل فتح في تبويب) → نضيف servers فقط
        servers_text = "servers: [ %s ]" % item
        stripped = block[:-1].rstrip()
        sep = "" if stripped.endswith(("{", ",")) else ","
        new_block = stripped + sep + " " + servers_text + " }"
        return text[:start] + new_block + text[end + 1:], "added-server"

    old_url = url_field[2]
    old_type = type_field[2] if type_field and type_field[2] else "hls"
    new_block = block
    if type_field:
        new_block = _remove_field(new_block, type_field[0], type_field[1])
    url_field2 = top_level_string_field(new_block, "url")
    if not url_field2:
        return text, "failed"
    new_block = _remove_field(new_block, url_field2[0], url_field2[1])
    old_server = '{ name: "Server 1", url: "%s", type: "%s" }' % (old_url, _js_escape(old_type))
    servers_text = "servers: [ %s, %s ]" % (item, old_server)
    stripped = new_block[:-1].rstrip()
    sep = "" if stripped.endswith(("{", ",")) else ","
    new_block = stripped + sep + " " + servers_text + " }"
    return text[:start] + new_block + text[end + 1:], "converted-to-servers"


# ---------------------------------------------------------------------------
# التشغيل الرئيسي
# ---------------------------------------------------------------------------
def write_summary(rows: list[dict], ok_count: int, fail_count: int, dry: bool) -> None:
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if not path:
        return
    lines = [
        "## تحديث روابط WideIPTV الفرنسية" + (" (تجربة بدون كتابة)" if dry else ""),
        "",
        f"- الوقت (UTC): {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')}",
        f"- ناجحة: **{ok_count}** — فاشلة: **{fail_count}**",
        "",
        "| القناة | Slug | الحالة | الإجراء | التفاصيل |",
        "|---|---|---|---|---|",
    ]
    for r in rows:
        st = "OK" if r["ok"] else "FAIL"
        detail = r.get("detail") if r["ok"] else r.get("error", "")
        lines.append("| %s | %s | %s | %s | %s |" % (
            str(r["target"]["channel"]).replace("|", "/"), r["target"]["slug"], st,
            r.get("action", "-"), str(detail or "").replace("|", "/").replace("\n", " ")[:160]))
    try:
        with open(path, "a", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
    except OSError:
        pass


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="تحديث روابط WideIPTV الفرنسية داخل channels.js")
    ap.add_argument("--dry-run", action="store_true", help="فحص فقط بدون كتابة channels.js")
    ap.add_argument("--only", default="", help="قنوات محددة مفصولة بفواصل (slug أو اسم القناة)")
    ap.add_argument("--fr-html", default="", help="مسار/رابط fr.html (افتراضيًا fr.html المحلي ثم النسخة المنشورة)")
    ap.add_argument("--no-fr-html", action="store_true", help="عدم دمج القنوات من fr.html")
    ap.add_argument("--workers", type=int, default=4, help="عدد الخيوط المتوازية (افتراضي 4)")
    args = ap.parse_args(argv)

    started = time.time()
    proxy_base = detect_proxy_base()
    print(f"[fr-streams] proxy: {proxy_base}")
    if not CHANNELS_JS.exists():
        print(f"[fr-streams] ERROR: channels.js not found at {CHANNELS_JS}")
        return 2
    targets = load_targets(args.fr_html or None, merge_fr_html=not args.no_fr_html)
    if args.only.strip():
        wanted = {x.strip().lower() for x in args.only.replace(" ", ",").split(",") if x.strip()}
        targets = [t for t in targets if t["slug"].lower() in wanted or t["name"].lower() in wanted
                   or t["channel"].lower() in wanted]
    if not targets:
        print("[fr-streams] ERROR: no targets matched")
        return 2
    print(f"[fr-streams] targets: {len(targets)}  ({datetime.now(timezone.utc).strftime('%H:%M:%S')} UTC)")

    # 1) استخراج + تحقق بالتوازي
    results: dict[str, dict] = {}
    workers = max(1, min(int(args.workers or 4), 8))
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        futs = {pool.submit(process_target, t, proxy_base): t for t in targets}
        for fut in concurrent.futures.as_completed(futs):
            t = futs[fut]
            try:
                res = fut.result()
            except Exception as e:  # لا نُسقط الدفعة كلها بسبب قناة
                res = {"target": t, "ok": False, "error": f"exception: {type(e).__name__}: {e}",
                       "detail": "", "proxy_url": ""}
            results[t["slug"]] = res

    # 2) تعديل channels.js بالترتيب
    text = CHANNELS_JS.read_text(encoding="utf-8")
    original = text
    rows: list[dict] = []
    ok_count = fail_count = 0
    for t in targets:
        res = results.get(t["slug"]) or {"target": t, "ok": False, "error": "no result"}
        row = dict(res)
        if res["ok"]:
            try:
                text, action = patch_channel(text, t, res["proxy_url"])
                row["action"] = action
            except Exception as e:
                row["action"] = "patch-error"
                row["ok"] = False
                row["error"] = f"channels.js patch failed: {type(e).__name__}: {e}"
        if row["ok"]:
            ok_count += 1
            exp = row.get("token_exp") or 0
            exp_txt = datetime.fromtimestamp(exp, timezone.utc).strftime("%H:%M:%S") if exp else "-"
            print(f"[OK]   {t['slug']:<14} -> {t['channel']}: {row['action']} ({row.get('detail', '')}; token exp {exp_txt} UTC)")
        else:
            fail_count += 1
            row["action"] = row.get("action") or "skipped"
            print(f"[FAIL] {t['slug']:<14} -> {t['channel']}: {row.get('error', 'unknown')}")
        rows.append(row)

    # 3) كتابة channels.js فقط عند وجود تغيير فعلي
    changed = text != original
    if changed and not args.dry_run:
        CHANNELS_JS.write_text(text, encoding="utf-8", newline="\n")
    print(f"[fr-streams] ok={ok_count} fail={fail_count} changed={'yes' if changed else 'no'}"
          f"{' (dry-run: not written)' if args.dry_run and changed else ''} "
          f"elapsed={time.time() - started:.1f}s")
    write_summary(rows, ok_count, fail_count, args.dry_run)

    if ok_count == 0:
        print("[fr-streams] ERROR: all targets failed — channels.js left untouched")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
