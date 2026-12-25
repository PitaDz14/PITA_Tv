'use strict';
/*
 * التحقّق من رابط البث:
 *   1) fetch مباشر من جهاز المستخرج (معلوماتي: يكشف الروابط المرتبطة بـ IP الجهاز).
 *   2) fetch عبر وسيط PITA TV (المهم فعليًا): هو المسار الذي سيشغّل به الموقع الرابط.
 * الرابط يُعتبر صالحًا للنشر فقط إذا نجح عبر الوسيط (workerOk === true).
 */
const { isDummyUrl, mediaKind } = require('./decrypt');

const DEFAULT_WORKER = 'https://pita-proxy.khaled26101992.workers.dev/';
const SITE_ORIGIN = 'https://pitadz14.github.io';
const SITE_REFERER = 'https://pitadz14.github.io/PITA_Tv/';
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function fetchWithTimeout(url, options, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms || 20000);
  try {
    return await fetch(url, { ...(options || {}), signal: ctl.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}

function playlistCheck(text, kind) {
  if (typeof text !== 'string' || !text.trim()) return { ok: false, note: 'empty body' };
  if (isDummyUrl(text.slice(0, 500)) || /gmswf|githubusercontent/i.test(text.slice(0, 300))) return { ok: false, note: 'dummy playlist' };
  if (kind === 'mpd') {
    if (!/<MPD[\s>]/i.test(text)) return { ok: false, note: 'not MPD' };
    // بثوث MPD المحمية بـ Widevine/PlayReady لا تعمل في مشغّلنا (بلا ترخيص DRM) — لا نعرضها كخيار يشتغل ثم يفشل.
    if (/<ContentProtection\b/i.test(text) && /(?:edef8ba9|9a04f079|value=["'](?:cenc|cbcs)["'])/i.test(text)) {
      return { ok: false, note: 'mpd DRM protected (Widevine/PlayReady)' };
    }
    return { ok: true, note: 'mpd' };
  }
  if (!/^\s*#EXT(?:M3U|INF)/.test(text)) return { ok: false, note: 'not HLS playlist' };
  return { ok: true, note: 'hls' };
}

function proxyUrlFor(workerBase, url, kind) {
  const base = String(workerBase || DEFAULT_WORKER).replace(/\/+$/, '') + '/';
  const t = kind === 'mpd' ? 'mpd' : 'hls';
  return base + '?u=' + encodeURIComponent(url) + '&type=' + t;
}

async function verifyDirect(url, kind, ms) {
  const headers = { 'User-Agent': BROWSER_UA, Accept: '*/*' };
  const attempts = [
    headers,
    { ...headers, Referer: 'https://www.elahmad.ru/', Origin: 'https://www.elahmad.ru' },
  ];
  let last = { ok: false, status: 0, note: '' };
  for (let i = 0; i < attempts.length; i++) {
    try {
      const r = await fetchWithTimeout(url, { headers: attempts[i] }, ms || 18000);
      const body = await r.text();
      const chk = playlistCheck(body, kind);
      const finalUrl = r.url || url;
      last = {
        ok: r.ok && chk.ok,
        status: r.status,
        note: r.ok ? chk.note : ('HTTP ' + r.status),
        contentType: r.headers.get('content-type') || '',
        finalUrl: finalUrl !== url ? finalUrl : undefined,
        bytes: body.length,
      };
      if (last.ok) return last;
    } catch (e) {
      last = { ok: false, status: 0, note: String(e && e.message || e).slice(0, 120) };
    }
  }
  return last;
}

// محاكاة طلب المتصفح من موقعنا مباشرةً إلى الرابط (بلا وسيط): Origin + Referer الموقع + CORS.
// تفيد الروابط التي يرفضها وسيط Cloudflare لكنها تعمل من متصفح المستخدم (مثل games2.elahmad.store).
async function verifyBrowserDirect(url, kind, ms) {
  try {
    const r = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': BROWSER_UA, Accept: '*/*',
        Origin: SITE_ORIGIN, Referer: SITE_ORIGIN + '/',
      },
    }, ms || 18000);
    const body = await r.text();
    const chk = playlistCheck(body, kind);
    const acao = r.headers.get('access-control-allow-origin') || '';
    const corsOk = acao === '*' || acao === SITE_ORIGIN;
    return {
      ok: r.ok && chk.ok && corsOk,
      status: r.status,
      note: !r.ok ? ('HTTP ' + r.status) : (!chk.ok ? chk.note : (!corsOk ? 'no CORS header' : chk.note)),
      cors: acao || undefined,
    };
  } catch (e) {
    return { ok: false, status: 0, note: String(e && e.message || e).slice(0, 120) };
  }
}

async function verifyWorker(url, workerBase, kind, ms) {
  const wurl = proxyUrlFor(workerBase, url, kind);
  try {
    const r = await fetchWithTimeout(wurl, {
      headers: { 'User-Agent': BROWSER_UA, Accept: '*/*', Origin: SITE_ORIGIN, Referer: SITE_REFERER },
    }, ms || 25000);
    const body = await r.text();
    if (!r.ok) {
      return { ok: false, status: r.status, note: (body || '').replace(/\s+/g, ' ').slice(0, 160), proxyUrl: wurl };
    }
    const chk = playlistCheck(body, kind);
    return { ok: chk.ok, status: r.status, note: chk.note, bytes: body.length, contentType: r.headers.get('content-type') || '', proxyUrl: wurl };
  } catch (e) {
    return { ok: false, status: 0, note: String(e && e.message || e).slice(0, 160), proxyUrl: wurl };
  }
}

// يستنتج وقت انتهاء محتمل من طوابع زمنية موجودة في الرابط (مثل games2: token=...-exp-start)
function guessExpiry(url, nowMs) {
  try {
    const u = new URL(url);
    const now = Math.floor((nowMs || Date.now()) / 1000);
    const cands = [];
    for (const [, v] of u.searchParams) {
      // JWT مضغوط داخل المسار
      for (const part of String(v).split('/')) {
        if (/^[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}$/.test(part)) {
          try {
            const p = JSON.parse(Buffer.from(part.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
            if (p && Number.isFinite(p.exp) && p.exp > now) cands.push(p.exp);
          } catch (e) { /* ignore */ }
        }
      }
      // أرقام عشرية (Unix seconds) داخل token=...
      for (const m of String(v).matchAll(/(?:^|[^0-9])(1[0-9]{9})(?=$|[^0-9])/g)) {
        const n = Number(m[1]);
        if (n > now && n < now + 7 * 24 * 3600) cands.push(n);
      }
    }
    if (!cands.length) return null;
    return new Date(Math.max(...cands) * 1000).toISOString();
  } catch (e) {
    return null;
  }
}

/*
 * يجرّب قائمة مرشّحين بالترتيب حتى يجد رابطًا ينجح عبر الوسيط.
 * يُعيد { chosen, attempts } — chosen يحتوي الروابط والنتائج.
 */
async function verifyCandidates(candidates, opts) {
  const o = opts || {};
  const kindDefault = o.kind || 'hls';
  const attempts = [];
  let fallback = null;
  for (const c of candidates.slice(0, 8)) {
    const kind = c.kind || mediaKind(c.url) || kindDefault;
    const direct = await verifyDirect(c.url, kind, o.directTimeout);
    const browserDirect = await verifyBrowserDirect(c.url, kind, o.directTimeout);
    const worker = await verifyWorker(c.url, o.workerBase, kind, o.workerTimeout);
    const attempt = {
      url: c.url,
      kind,
      via: c.source || '',
      field: c.field || '',
      directOk: !!direct.ok,
      directStatus: direct.status || 0,
      directNote: direct.note || '',
      directBrowserOk: !!browserDirect.ok,
      directBrowserStatus: browserDirect.status || 0,
      directBrowserNote: browserDirect.note || '',
      directCors: browserDirect.cors || undefined,
      workerOk: !!worker.ok,
      workerStatus: worker.status || 0,
      workerNote: worker.note || '',
      finalUrl: direct.finalUrl || undefined,
      expiresAt: guessExpiry(c.url, Date.now()) || undefined,
      proxyUrl: worker.proxyUrl || undefined,
    };
    attempts.push(attempt);
    // 1) الأفضل: يعمل عبر وسيط PITA TV (نفس مسار الموقع الافتراضي).
    if (attempt.workerOk) return { chosen: attempt, attempts };
    // 2) بديل: يرفضه الوسيط لكنه يعمل مباشرة من متصفح الموقع مع CORS (يُشغَّل مباشرة ويُعلَّم directOnly).
    if (attempt.directBrowserOk && (!fallback || !fallback.directBrowserOk)) fallback = attempt;
    else if (!fallback) fallback = attempt;
  }
  return { chosen: fallback, attempts };
}

module.exports = {
  DEFAULT_WORKER,
  SITE_ORIGIN,
  SITE_REFERER,
  BROWSER_UA,
  fetchWithTimeout,
  playlistCheck,
  proxyUrlFor,
  verifyDirect,
  verifyBrowserDirect,
  verifyWorker,
  verifyCandidates,
  guessExpiry,
};
