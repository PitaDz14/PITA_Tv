'use strict';
/*
 * التقاط رابط البث من صفحة elahmad.ru/tv واحدة:
 *   - يفتح الصفحة في Chrome الحقيقي (نفس ملف التعريف المحفوظ).
 *   - يستمع لردود POST إلى elahmad.ru/tv/... ويفكّ حقولها المشفّرة (AES-CBC).
 *   - يستمع أيضًا لطلبات m3u8/MPD الصريحة التي يطلبها مشغّل الصفحة نفسه.
 *   - يحاول النقر تلقائيًا على مربع Turnstile إن ظهر (وإلا يتركه للمستخدم).
 */
const { sleep } = require('./cdp');
const {
  extractHardKeys, extractCandidatesFromJson, extractPlainMediaUrls,
  mediaKind, isDummyUrl, isHttpUrl,
} = require('./decrypt');

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const AD_HOST_RE = /doubleclick|googlesyndication|google-analytics|googletagmanager|googleadservices|e-planning|taboola|criteo|vidoomy|pahtag|ccgateway|crwdcntrl|cloudflareinsights|gstatic|facebook\.com|tiktok\.com|adsterra|popads|propellerads|onclickads|mgid\.com|zergnet|exoclick|juicyads|hilltopads|a-ads\.com|adsrvr|pubmatic|rubiconproject|smartadserver|googletagservices|amazon-adsystem|adnxs\.com|sharethrough|teads\.tv/i;

function hostOf(u) {
  try { return new URL(u).hostname; } catch (e) { return ''; }
}

function isAdUrl(u) {
  return AD_HOST_RE.test(u || '');
}

function decodeHtml(buf, contentType) {
  const utf8 = new TextDecoder('utf-8').decode(buf);
  const metaWin = /charset\s*=\s*["']?\s*windows-1256/i.test(utf8.slice(0, 3000)) || /charset\s*=\s*["']?\s*windows-1256/i.test(contentType || '');
  if (metaWin || utf8.includes('\uFFFD')) {
    try { return new TextDecoder('windows-1256').decode(buf); } catch (e) { /* ignore */ }
  }
  return utf8;
}

async function fetchPageHints(pageUrl, timeoutMs) {
  const out = { hardKeys: [], htmlCandidates: [], htmlLength: 0, ok: false, error: '' };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs || 9000);
  try {
    const r = await fetch(pageUrl, {
      headers: { 'User-Agent': BROWSER_UA, 'Accept-Language': 'ar,en;q=0.9' },
      redirect: 'follow', signal: ctl.signal,
    });
    if (!r.ok) { out.error = 'HTTP ' + r.status; return out; }
    const buf = Buffer.from(await r.arrayBuffer());
    const html = decodeHtml(buf, r.headers.get('content-type') || '');
    out.ok = true;
    out.htmlLength = html.length;
    out.hardKeys = extractHardKeys(html);
    out.htmlCandidates = extractPlainMediaUrls(html).slice(0, 6).map((u) => ({ url: u, kind: mediaKind(u) || 'hls', source: 'html', field: '' }));
  } catch (e) {
    out.error = String(e && e.message || e).slice(0, 120);
  } finally {
    clearTimeout(timer);
  }
  return out;
}

// محاولة النقر على مربع التحقق داخل حاوية Turnstile (النقر في يسار الحاوية منتصفها رأسيًا).
async function autoClickTurnstile(page) {
  try {
    const raw = await page.evaluate(`(function(){var c=document.getElementById('turnstile-container');if(!c)return null;var r=c.getBoundingClientRect();if(r.width<20||r.height<10)return null;return JSON.stringify({x:r.left,y:r.top,w:r.width,h:r.height});})()`);
    if (!raw) return false;
    const rect = JSON.parse(raw);
    const baseX = Math.min(34, rect.w / 4);
    // مسار ماوس قصير + انحراف بسيط يحاكي نقرة بشرية أكثر من قفزة مباشرة.
    const x = Math.round(rect.x + baseX + (Math.random() * 4));
    const y = Math.round(rect.y + rect.h / 2 + (Math.random() * 5 - 2.5));
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(x - 14), y: Math.round(y - 7) });
    await sleep(90);
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(110);
    await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await sleep(70 + Math.round(Math.random() * 40));
    await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    return true;
  } catch (e) {
    return false;
  }
}

async function capturePage(browser, item, opts) {
  const o = opts || {};
  const settleMs = Number.isFinite(o.settleMs) ? o.settleMs : 900;
  const timeoutMs = Math.max(5, o.timeoutSec || 35) * 1000;
  // في CI لا يوجد مستخدم يضغط يدويًا؛ نسمح بعدة نقرات تلقائية متباعدة بدل نقرة واحدة.
  const aggressiveTurnstile = o.aggressiveTurnstile === true || process.env.ELAHMAD_TURNSTILE_AGGRESSIVE === '1';
  const result = {
    key: item.key,
    pageUrl: item.pageUrl,
    postCandidates: [],
    mediaSeen: [],
    htmlCandidates: [],
    candidates: [],
    posts: [],
    hardKeys: 0,
    turnstileSeen: false,
    turnstilePending: false,
    autoClicked: 0,
    timedOut: false,
    error: null,
    elapsedMs: 0,
    finalState: null,
  };
  const hints = await fetchPageHints(item.pageUrl, o.hintTimeoutMs || 9000);
  result.hardKeys = hints.hardKeys.length;
  result.htmlCandidates = hints.htmlCandidates;
  if (!hints.ok && hints.error) result.hintError = hints.error;

  let page;
  try {
    page = await browser.newPage();
  } catch (e) {
    result.error = 'newPage: ' + String(e && e.message || e).slice(0, 180);
    return result;
  }
  await page.send('Page.bringToFront').catch(() => {});
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }).catch(() => {});
  await page.send('Page.addScriptToEvaluateOnNewDocument', {
    source: "Object.defineProperty(navigator,'webdriver',{get:function(){return undefined;}});window.chrome=window.chrome||{runtime:{}};",
  }).catch(() => {});

  const reqs = new Map();
  const respMeta = new Map();
  const pending = new Set();
  const postSeen = new Set();
  const mediaSeenSet = new Set();

  const addPost = (url, kind, field, source) => {
    if (!isHttpUrl(url) || isDummyUrl(url) || postSeen.has(url)) return;
    postSeen.add(url);
    result.postCandidates.push({ url, kind: kind || mediaKind(url) || 'hls', field: field || '', source: source || 'post' });
  };

  page.onEvent((m) => {
    if (m.method === 'Network.requestWillBeSent') {
      const p = m.params;
      const rq = p.request;
      if (!rq || !rq.url) return;
      reqs.set(p.requestId, { url: rq.url, method: rq.method, ts: Date.now() });
      if (/^https?:\/\//i.test(rq.url) && !isAdUrl(rq.url)) {
        const k = mediaKind(rq.url);
        if (k && !mediaSeenSet.has(rq.url) && result.mediaSeen.length < 40) {
          mediaSeenSet.add(rq.url);
          result.mediaSeen.push({ url: rq.url, kind: k, source: 'network', field: '', t: Date.now() });
        }
      }
    } else if (m.method === 'Network.responseReceived') {
      const p = m.params;
      respMeta.set(p.requestId, {
        status: p.response && p.response.status,
        mimeType: p.response && p.response.mimeType,
        url: p.response && p.response.url,
      });
    } else if (m.method === 'Network.loadingFinished') {
      const id = m.params.requestId;
      const rq = reqs.get(id);
      if (!rq || rq.method !== 'POST') return;
      const rs = respMeta.get(id);
      let host = '', pathname = '';
      try {
        const u = new URL((rs && rs.url) || rq.url);
        host = u.hostname.toLowerCase();
        pathname = u.pathname;
      } catch (e) { return; }
      if ((host !== 'www.elahmad.ru' && host !== 'elahmad.ru') || !pathname.startsWith('/tv/')) return;
      const p = (async () => {
        try {
          const b = await page.send('Network.getResponseBody', { requestId: id });
          let body = b && b.body ? b.body : '';
          if (b && b.base64Encoded) body = Buffer.from(body, 'base64').toString('utf8');
          const rec = { url: pathname, status: rs ? rs.status : 0, fields: [], candidates: [] };
          let json = null;
          try { json = JSON.parse(body); } catch (e) { /* not JSON */ }
          if (json && typeof json === 'object') {
            rec.fields = Object.keys(json).slice(0, 12);
            if (json.error) rec.error = String(json.error).slice(0, 140);
            const cs = extractCandidatesFromJson(json, hints.hardKeys);
            for (const c of cs) {
              addPost(c.url, mediaKind(c.url) || 'hls', c.field, 'post ' + pathname);
              rec.candidates.push({ field: c.field, host: hostOf(c.url), source: c.source });
            }
          } else {
            rec.isJson = false;
            for (const u of extractPlainMediaUrls(body)) addPost(u, mediaKind(u) || 'hls', '', 'post-plain ' + pathname);
          }
          if (result.posts.length < 12) result.posts.push(rec);
        } catch (e) { /* body not available */ }
      })();
      pending.add(p);
      p.finally(() => pending.delete(p));
    }
  });

  const started = Date.now();
  let candidateAt = 0;
  let lastClickAt = 0;
  let lastState = {};
  try {
    await page.navigate(item.pageUrl);
    for (;;) {
      const elapsed = Date.now() - started;
      if (elapsed >= timeoutMs) { result.timedOut = true; break; }
      let st = {};
      try {
        const raw = await page.evaluate("(function(){var c=document.getElementById('turnstile-container');var e=document.getElementById('error-message');var v=document.querySelector('video');return JSON.stringify({tc:!!c,err:e?String(e.textContent||'').slice(0,140):'',video:v?{rs:v.readyState,w:v.videoWidth||0}:null});})()");
        st = JSON.parse(raw);
      } catch (e) { st = {}; }
      lastState = st;
      if (st.tc) result.turnstileSeen = true;
      const hasMedia = result.mediaSeen.length > 0;
      const hasPost = result.postCandidates.length > 0;
      if ((hasMedia || hasPost) && !candidateAt) candidateAt = Date.now();
      if (candidateAt && Date.now() - candidateAt >= settleMs) break;
      // في ملف التعريف المُدفأ يمرّ التحقق تلقائيًا خلال ثوانٍ قليلة؛ لا نتدخّل إلا إذا طال الانتظار.
      // محليًا: نقرة واحدة فقط بعد 9 ثوانٍ (ويبقى بإمكان المستخدم النقر يدويًا).
      // في وضع CI: حتى 8 نقرات متباعدة 5 ثوانٍ لأن لا أحد يستطيع النقر هناك.
      if (!candidateAt && st.tc && timeoutMs >= 15000) {
        const shouldClick = aggressiveTurnstile
          ? (elapsed > 5000 && result.autoClicked < 8 && Date.now() - lastClickAt >= 5000)
          : (elapsed > 9000 && !result.autoClicked);
        if (shouldClick) {
          if (await autoClickTurnstile(page)) { result.autoClicked++; lastClickAt = Date.now(); }
        }
      }
      await sleep(350);
    }
  } catch (e) {
    result.error = String(e && e.message || e).slice(0, 200);
  }
  if (pending.size) {
    await Promise.race([Promise.allSettled([...pending]), sleep(1200)]);
  }
  result.elapsedMs = Date.now() - started;
  result.turnstilePending = !result.postCandidates.length && !result.mediaSeen.length && !!(result.turnstileSeen || lastState.tc);
  result.finalState = { turnstile: !!lastState.tc, error: lastState.err || '', video: lastState.video || null };
  await page.close().catch(() => {});

  const seen = new Set();
  const add = (c) => {
    if (!c || !c.url || seen.has(c.url) || isDummyUrl(c.url) || !isHttpUrl(c.url)) return;
    seen.add(c.url);
    result.candidates.push(c);
  };
  for (const c of result.postCandidates) add(c);
  for (const c of result.mediaSeen) add(c);
  for (const c of result.htmlCandidates) add(c);
  result.candidates = result.candidates.slice(0, 10);
  return result;
}

module.exports = { capturePage, fetchPageHints, autoClickTurnstile, hostOf, BROWSER_UA };
