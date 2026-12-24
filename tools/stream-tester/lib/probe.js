'use strict';

const http = require('http');
const https = require('https');
const { normalizeClearKeys, normalizeHex, normalizeUuidHex } = require('./keys');
const { resolveUrl, extractSegmentInfo, localName, decodeXmlEntities } = require('./mpd');

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const SITE_ORIGIN = 'https://pitadz14.github.io';
const SITE_REFERER = 'https://pitadz14.github.io/PITA_Tv/';
const DEFAULT_PROXY_BASE = 'https://pita-proxy.khaled26101992.workers.dev/';

function normalizeProxyBase(value) {
  const s = String(value == null ? '' : value).trim();
  if (!s) return DEFAULT_PROXY_BASE;
  if (!/^https?:\/\//i.test(s)) return '';
  return s.replace(/[?&]+$/, '');
}

function isWorkerUrl(u, base) {
  const b = String(base || '').replace(/\/+$/, '');
  const s = String(u || '');
  return s === b || s.startsWith(b + '?') || s.startsWith(b + '/?') || s.startsWith(b + '&');
}

function makeModeUrl(url, mode, proxyBase) {
  if (mode !== 'worker') return url;
  if (isWorkerUrl(url, proxyBase)) return url;
  const b = String(proxyBase).replace(/\/+$/, '');
  return b + (b.includes('?') ? '&' : '?') + 'u=' + encodeURIComponent(url);
}

function modeHeaders(mode, proxyBase, target, opts) {
  const isWorker = mode === 'worker' || isWorkerUrl(target, proxyBase);
  const h = {
    'User-Agent': CHROME_UA,
    'Accept': '*/*',
    'Accept-Encoding': 'identity',
    'Accept-Language': 'ar,en;q=0.8'
  };
  if (opts && opts.range) h.Range = opts.range;
  if (isWorker) {
    h['Origin'] = SITE_ORIGIN;
    h['Referer'] = SITE_REFERER;
  } else {
    // كأن الطلب صادر من الموقع المنشور (لاختبار CORS كما سيراه المتصفح)
    h['Origin'] = SITE_ORIGIN;
    h['Referer'] = SITE_REFERER;
  }
  return h;
}

function httpRequest(urlStr, opts) {
  opts = opts || {};
  const timeout = opts.timeout || 20000;
  const maxBytes = opts.maxBytes || 320 * 1024;
  const maxRedirects = opts.maxRedirects == null ? 5 : opts.maxRedirects;
  const start = Date.now();

  return new Promise((resolve, reject) => {
    let redirects = 0;

    function go(u) {
      let parsed;
      try { parsed = new URL(u); } catch (e) { return reject(new Error('رابط غير صالح')); }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return reject(new Error('بروتوكول غير مدعوم'));
      const lib = parsed.protocol === 'http:' ? http : https;
      const headers = Object.assign({}, opts.headers || {});
      if (opts.range && !Object.keys(headers).some((k) => k.toLowerCase() === 'range')) headers.Range = opts.range;

      let settled = false;
      let req = null;
      let resRef = null;
      let firstByteAt = 0;
      let timer = null;

      function finish(fn, val) {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        try { if (resRef) resRef.destroy(); } catch (e) { /* ignore */ }
        try { if (req) req.destroy(); } catch (e) { /* ignore */ }
        fn(val);
      }

      timer = setTimeout(() => {
        const err = new Error('انتهت المهلة (' + Math.round(timeout / 1000) + ' ث)');
        err.code = 'ETIMEDOUT';
        finish(reject, err);
      }, timeout);

      try {
        req = lib.request(parsed, { method: opts.method || 'GET', headers }, (res) => {
          resRef = res;
          if (!firstByteAt) firstByteAt = Date.now();

          if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < maxRedirects) {
            let next = null;
            try { next = new URL(res.headers.location, parsed).href; } catch (e) { /* ignore */ }
            redirects++;
            try { res.resume(); } catch (e) { /* ignore */ }
            if (next) {
              settled = true; // يمنع معالجة هذا الطلب فقط؛ الـ Promise يُحلّ عبر go(next)
              if (timer) clearTimeout(timer);
              try { req.destroy(); } catch (e) { /* ignore */ }
              settled = false;
              go(next);
              return;
            }
          }

          const chunks = [];
          let size = 0;
          let truncated = false;
          const contentLength = parseInt(res.headers['content-length'] || '0', 10) || 0;

          function done(err) {
            if (settled) return;
            if (err && !chunks.length) return finish(reject, err);
            const body = Buffer.concat(chunks);
            finish(resolve, {
              ok: res.statusCode >= 200 && res.statusCode < 300,
              status: res.statusCode,
              statusText: res.statusMessage || '',
              headers: res.headers,
              body,
              finalUrl: parsed.href,
              requestedUrl: u,
              ms: Date.now() - start,
              firstByteMs: firstByteAt ? firstByteAt - start : 0,
              bytesRead: body.length,
              totalBytes: contentLength || body.length,
              truncated
            });
          }

          res.on('data', (chunk) => {
            if (settled) return;
            chunks.push(chunk);
            size += chunk.length;
            if (size >= maxBytes) {
              truncated = true;
              try { res.destroy(); } catch (e) { /* ignore */ }
              done(null);
            }
          });
          res.on('end', () => done(null));
          res.on('close', () => { if (!settled) done(null); });
          res.on('error', (e) => done(e));
        });
      } catch (e) {
        return finish(reject, e);
      }
      req.on('error', (e) => finish(reject, e));
      req.end();
    }

    go(urlStr);
  });
}

async function requestMode(url, mode, ctx, opts) {
  opts = opts || {};
  const target = makeModeUrl(url, mode, ctx.proxyBase);
  const headers = modeHeaders(mode, ctx.proxyBase, target, opts);
  const r = await httpRequest(target, Object.assign({}, opts, { headers }));
  r.viaTarget = target;
  return r;
}

function corsInfo(headers) {
  const acao = String((headers && headers['access-control-allow-origin']) || '');
  const clean = acao.replace(/\/$/, '');
  const siteOk = acao === '*' || clean === SITE_ORIGIN;
  return { acao, siteOk, present: !!acao };
}

function authHeaders(headers) {
  const out = {};
  for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'server', 'location']) {
    if (headers && headers[h]) out[h] = headers[h];
  }
  return out;
}

function snippet(body) {
  try {
    return String(body || '').replace(/[^\x20-\x7E\u0600-\u06FF]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
  } catch (e) { return ''; }
}

function sniffBytes(buf) {
  const b = Buffer.from(buf || []);
  if (!b.length) return 'فارغ';
  const head4 = b.subarray(0, 4).toString('latin1');
  if (b.length >= 8) {
    const box = b.subarray(4, 8).toString('latin1');
    if (['ftyp', 'styp', 'moof', 'sidx', 'moov', 'mfra', 'free', 'mdat', 'emsg', 'prft', 'uuid'].includes(box)) return 'fMP4 (' + box + ')';
  }
  if (b.length >= 3 && b.subarray(0, 3).toString('latin1') === 'FLV') return 'FLV';
  if (b[0] === 0x47 && (b.length < 189 || b[188] === 0x47)) return 'MPEG-TS';
  if (head4 === 'ID3\u0004' || head4.slice(0, 3) === 'ID3') return 'ID3';
  if (b.subarray(0, 7).toString('latin1') === '#EXTM3U') return 'HLS (m3u8)';
  const txt = b.subarray(0, 60).toString('utf8').trim().toLowerCase();
  if (txt.startsWith('<!doctype') || txt.startsWith('<html') || txt.startsWith('<head')) return 'HTML';
  if (txt.startsWith('<?xml') || txt.startsWith('<mpd')) return 'XML/MPD';
  if (b.length >= 4 && b.readUInt32BE(0) === 0x1a45dfa3) return 'WebM/Matroska';
  return 'بيانات (' + b.subarray(0, 8).toString('hex') + ')';
}

function tsSyncInfo(buf) {
  const b = Buffer.from(buf || []);
  const total = Math.floor(b.length / 188);
  if (total < 1) return { syncOk: false, packets: total, syncPackets: 0 };
  let sync = 0;
  for (let i = 0; i < total; i++) if (b[i * 188] === 0x47) sync++;
  return { syncOk: sync >= Math.max(1, Math.ceil(total * 0.8)), packets: total, syncPackets: sync };
}

function parseTagAttrs(str) {
  const out = {};
  const re = /([A-Za-z0-9-]+)=("([^"]*)"|[^,]*)/g;
  let m;
  while ((m = re.exec(String(str || '')))) {
    out[m[1].toUpperCase()] = m[3] !== undefined ? m[3] : m[2];
  }
  return out;
}

function parseMediaPlaylist(text, baseUrl, warnings) {
  const lines = String(text || '').split(/\r?\n/);
  const media = {
    targetDuration: 0, mediaSequence: 0, segments: 0, live: true, endlist: false,
    encryption: { methods: [], first: null }, map: null, firstSegment: null
  };
  for (const raw of lines) {
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith('#EXT-X-TARGETDURATION:')) media.targetDuration = parseFloat(t.split(':')[1]) || 0;
    else if (t.startsWith('#EXT-X-MEDIA-SEQUENCE:')) media.mediaSequence = parseInt(t.split(':')[1], 10) || 0;
    else if (t.startsWith('#EXT-X-ENDLIST')) { media.live = false; media.endlist = true; }
    else if (t.startsWith('#EXT-X-MAP:')) {
      const a = parseTagAttrs(t.slice(t.indexOf(':') + 1));
      if (a.URI) media.map = resolveUrl(a.URI, baseUrl);
    } else if (t.startsWith('#EXT-X-KEY:')) {
      const a = parseTagAttrs(t.slice(t.indexOf(':') + 1));
      const method = String(a.METHOD || '').toUpperCase();
      if (method && method !== 'NONE') {
        if (!media.encryption.methods.includes(method)) media.encryption.methods.push(method);
        if (!media.encryption.first) {
          media.encryption.first = {
            method,
            keyFormat: a.KEYFORMAT || '',
            uri: a.URI ? resolveUrl(a.URI, baseUrl) : ''
          };
        }
      }
    } else if (!t.startsWith('#')) {
      media.segments++;
      if (!media.firstSegment) media.firstSegment = resolveUrl(t, baseUrl);
    }
  }
  if (!media.segments && warnings && !warnings.some((w) => /لا توجد مقاطع/.test(w))) {
    warnings.push('قائمة HLS لا تحتوي على مقاطع ظاهرة.');
  }
  return media;
}

async function testSegment(url, mode, ctx) {
  const out = { ok: false, status: 0, ms: 0, bytes: 0, contentType: '', sniff: '', url, error: null };
  try {
    const r = await requestMode(url, mode, ctx, { range: 'bytes=0-131071', maxBytes: 96 * 1024, timeout: Math.min(ctx.timeout, 20000) });
    out.status = r.status;
    out.ms = r.ms;
    out.bytes = r.bytesRead;
    out.contentType = String(r.headers['content-type'] || '');
    out.sniff = sniffBytes(r.body);
    out.url = r.finalUrl || url;
    if (r.status >= 200 && r.status < 300 && r.bytesRead > 0) {
      out.ok = true;
    } else {
      out.error = 'HTTP ' + r.status + (r.body.length ? ' — ' + snippet(r.body) : '');
    }
  } catch (e) {
    out.error = String(e && e.message ? e.message : e);
  }
  return out;
}

async function analyzeHls(text, baseUrl, mode, ctx) {
  const info = { kind: 'hls', master: false, variants: [], media: null, segmentTest: null, initTest: null, warnings: [] };
  const lines = String(text || '').split(/\r?\n/);
  const isMaster = lines.some((l) => /^#EXT-X-STREAM-INF/i.test(l.trim()));

  if (isMaster) {
    info.master = true;
    let pending = null;
    for (const raw of lines) {
      const t = raw.trim();
      if (!t) continue;
      if (/^#EXT-X-STREAM-INF/i.test(t)) {
        pending = parseTagAttrs(t.slice(t.indexOf(':') + 1));
      } else if (pending && !t.startsWith('#')) {
        info.variants.push({
          bandwidth: parseInt(pending.BANDWIDTH || '0', 10) || 0,
          resolution: pending.RESOLUTION || '',
          codecs: pending.CODECS || '',
          name: pending.NAME || '',
          url: resolveUrl(t, baseUrl)
        });
        pending = null;
      }
    }
    const best = info.variants.slice().sort((a, b) => b.bandwidth - a.bandwidth)[0];
    if (!best) {
      info.warnings.push('قائمة HLS الرئيسية لا تحتوي على مسارات (variants).');
      return info;
    }
    try {
      const vr = await requestMode(best.url, mode, ctx, { maxBytes: 512 * 1024, timeout: ctx.timeout });
      if (!vr.ok) {
        info.warnings.push('فشل جلب قائمة الجودة (' + (best.resolution || best.bandwidth) + '): HTTP ' + vr.status + ' ' + snippet(vr.body));
        return info;
      }
      const vt = vr.body.toString('utf8');
      if (!/^\s*#EXTM3U/.test(vt)) {
        info.warnings.push('قائمة الجودة لا تبدأ بـ #EXTM3U.');
        return info;
      }
      info.media = parseMediaPlaylist(vt, vr.finalUrl, info.warnings);
      info.media.variant = { bandwidth: best.bandwidth, resolution: best.resolution, codecs: best.codecs, name: best.name };
      info.variantCors = corsInfo(vr.headers);
      if (info.media.map) info.initTest = await testSegment(info.media.map, mode, ctx);
      if (info.media.firstSegment) info.segmentTest = await testSegment(info.media.firstSegment, mode, ctx);
    } catch (e) {
      info.warnings.push('فشل جلب قائمة الجودة: ' + (e.message || e));
    }
  } else {
    info.media = parseMediaPlaylist(text, baseUrl, info.warnings);
    if (info.media.map) info.initTest = await testSegment(info.media.map, mode, ctx);
    if (info.media.firstSegment) info.segmentTest = await testSegment(info.media.firstSegment, mode, ctx);
  }
  return info;
}

function substTemplate(tpl, vars) {
  return String(tpl || '').replace(/\$(Number|Time|Bandwidth|RepresentationID)(?:%0?(\d+)d)?\$/g, (m, name, width) => {
    const val = String(vars[name] != null ? vars[name] : '');
    if (name === 'Number' && width) return val.padStart(parseInt(width, 10), '0');
    return val;
  }).replace(/\$\$/g, '$');
}

function findTencKid(buf) {
  const b = Buffer.from(buf || []);
  const idx = b.indexOf(Buffer.from('tenc'));
  if (idx < 0 || idx + 28 > b.length) return '';
  return b.subarray(idx + 12, idx + 28).toString('hex');
}

function parseMpdDrm(text) {
  const kinds = [];
  const re = /<ContentProtection\b[^>]*>/gi;
  let m;
  while ((m = re.exec(text))) {
    const tag = m[0];
    const attrStr = tag.replace(/^<\s*[^\s/>]+/, '').replace(/\/?>$/, '');
    const attrs = {};
    const ar = /([\w:.-]+)\s*=\s*"([^"]*)"/g;
    let a;
    while ((a = ar.exec(attrStr))) attrs[localName(a[1])] = decodeXmlEntities(a[2]);
    const scheme = String(attrs.schemeiduri || '').toLowerCase();
    const value = String(attrs.value || '').toLowerCase();
    let kind = '';
    if (scheme.includes('edef8ba9-79d6-4ace-a3c8-27dcd51d21ed')) kind = 'Widevine';
    else if (scheme.includes('9a04f079-9840-4286-ab92-e65be0885f95')) kind = 'PlayReady';
    else if (scheme.includes('e2719d58-a985-b3c9-781a-b030af78d30e')) kind = 'ClearKey';
    else if (scheme.includes('mp4protection')) kind = 'CENC (' + (value || 'cenc') + ')';
    else if (/widevine/i.test(tag)) kind = 'Widevine';
    else if (/playready/i.test(tag)) kind = 'PlayReady';
    else if (/clearkey/i.test(tag)) kind = 'ClearKey';
    else kind = 'DRM';
    if (kind && !kinds.includes(kind)) kinds.push(kind);
  }
  return kinds;
}

function parseRepresentations(text) {
  const reps = [];
  const re = /<Representation\b[^>]*>/gi;
  let m;
  while ((m = re.exec(text))) {
    const attrStr = m[0].replace(/^<\s*[^\s/>]+/, '').replace(/\/?>$/, '');
    const attrs = {};
    const ar = /([\w:.-]+)\s*=\s*"([^"]*)"/g;
    let a;
    while ((a = ar.exec(attrStr))) attrs[localName(a[1])] = decodeXmlEntities(a[2]);
    reps.push({
      id: attrs.id || '',
      width: parseInt(attrs.width || '0', 10) || 0,
      height: parseInt(attrs.height || '0', 10) || 0,
      bandwidth: parseInt(attrs.bandwidth || '0', 10) || 0,
      codecs: attrs.codecs || '',
      mimeType: attrs.mimetype || ''
    });
  }
  return reps;
}

async function analyzeMpd(text, baseUrl, mode, ctx, keys) {
  const info = {
    kind: 'mpd', mpdType: '', duration: '', minUpdatePeriod: '', representations: 0,
    resolutions: [], codecs: [], drmKinds: [], defaultKidRaw: '', detectedKid: '',
    keyMatch: null, initTest: null, segmentTest: null, warnings: []
  };

  const tm = text.match(/<MPD\b[^>]*>/i);
  if (tm) {
    const attrs = {};
    const ar = /([\w:.-]+)\s*=\s*"([^"]*)"/g;
    let a;
    while ((a = ar.exec(tm[0]))) attrs[localName(a[1])] = decodeXmlEntities(a[2]);
    info.mpdType = attrs.type || 'static';
    info.duration = attrs.mediapresentationduration || '';
    info.minUpdatePeriod = attrs.minimumupdateperiod || '';
  }

  info.drmKinds = parseMpdDrm(text);
  const kidM = text.match(/(?:cenc:)?default_KID\s*=\s*"([^"]+)"/i);
  if (kidM) info.defaultKidRaw = kidM[1];

  const reps = parseRepresentations(text);
  info.representations = reps.length;
  const resSet = new Set();
  const codecSet = new Set();
  reps.forEach((r) => {
    if (r.width && r.height) resSet.add(r.width + 'x' + r.height);
    if (r.codecs) codecSet.add(r.codecs);
  });
  info.resolutions = Array.from(resSet).slice(0, 10);
  info.codecs = Array.from(codecSet).slice(0, 10);

  let segInfo;
  try { segInfo = extractSegmentInfo(text, baseUrl); } catch (e) { segInfo = { template: null, segList: null, firstRep: null }; }
  info.hasBaseUrl = /<BaseURL\b/i.test(text);
  info.hasSegmentTemplate = !!(segInfo && segInfo.template);
  info.hasSegmentList = !!(segInfo && segInfo.segList);

  let initUrl = '';
  let mediaUrl = '';
  const firstRep = (segInfo && segInfo.firstRep) || reps[0] || { id: '1', bandwidth: '0' };

  if (segInfo && segInfo.template) {
    const tpl = segInfo.template;
    if (tpl.initialization) initUrl = resolveUrl(substTemplate(tpl.initialization, { RepresentationID: firstRep.id, Bandwidth: firstRep.bandwidth }), tpl.base);
    if (tpl.media) {
      const startNumber = parseInt(tpl.startnumber || '1', 10) || 1;
      const after = text.slice(tpl.index, tpl.index + 6000);
      const sM = after.match(/<S\b[^>]*\bt\s*=\s*"(\d+)"/i);
      const firstTime = sM ? sM[1] : '0';
      const mediaRef = substTemplate(tpl.media, {
        Number: startNumber,
        Time: firstTime,
        Bandwidth: firstRep.bandwidth || 0,
        RepresentationID: firstRep.id || '1'
      });
      mediaUrl = resolveUrl(mediaRef, tpl.base);
    }
  } else if (segInfo && segInfo.segList) {
    const sl = segInfo.segList;
    if (sl.init && sl.init.sourceURL) initUrl = resolveUrl(sl.init.sourceURL, sl.init.base);
    if (sl.urls && sl.urls.length) {
      const u0 = sl.urls[0];
      mediaUrl = resolveUrl(u0.media || u0.index || '', u0.base);
    }
  } else {
    info.warnings.push('لم أجد SegmentTemplate/SegmentList في MPD (قد يكون SegmentBase أو بنية خاصة).');
  }

  if (initUrl) {
    try {
      const ir = await requestMode(initUrl, mode, ctx, { maxBytes: 400 * 1024, timeout: Math.min(ctx.timeout, 20000) });
      const kid = findTencKid(ir.body);
      info.initTest = {
        ok: ir.status >= 200 && ir.status < 300 && ir.bytesRead > 0,
        status: ir.status, ms: ir.ms, bytes: ir.bytesRead,
        contentType: String(ir.headers['content-type'] || ''),
        sniff: sniffBytes(ir.body), kid, url: ir.finalUrl || initUrl
      };
      if (!info.initTest.ok) info.warnings.push('فشل جلب مقطع التهيئة (init): HTTP ' + ir.status);
      else if (kid) info.detectedKid = kid;
    } catch (e) {
      info.initTest = { ok: false, error: String(e.message || e), url: initUrl };
      info.warnings.push('فشل جلب مقطع التهيئة: ' + (e.message || e));
    }
  } else {
    info.warnings.push('تعذّر تحديد رابط مقطع التهيئة (init) من MPD.');
  }

  if (mediaUrl) {
    info.segmentTest = await testSegment(mediaUrl, mode, ctx);
    info.segmentTest.firstUrl = mediaUrl;
    if (!info.segmentTest.ok) info.warnings.push('فشل جلب أول مقطع: ' + (info.segmentTest.error || 'خطأ'));
  } else {
    info.warnings.push('تعذّر تحديد رابط أول مقطع من MPD.');
  }

  const manifestKid = normalizeHex(info.defaultKidRaw);
  if (manifestKid && info.detectedKid && manifestKid !== info.detectedKid) {
    info.warnings.push('KID في MPD يختلف عن KID في مقطع التهيئة.');
  }
  if (!info.detectedKid && manifestKid) info.detectedKid = manifestKid;

  if (info.detectedKid && Object.keys(keys).length) {
    info.keyMatch = !!keys[info.detectedKid];
  }
  if (info.drmKinds.length && !Object.keys(keys).length) {
    info.warnings.push('البث مشفّر (' + info.drmKinds.join('/') + ') — أدخل مفتاح ClearKey للتحقق والتشغيل.');
  }
  if (info.keyMatch === false) {
    info.warnings.push('المفتاح المُدخل لا يطابق KID المكتشف (' + info.detectedKid + ').');
  }
  return info;
}

function baseResult(mode, label, requestedUrl) {
  return {
    via: mode, label, requestedUrl,
    finalUrl: '', httpOk: false, ok: false, status: 0, statusText: '',
    contentType: '', ms: 0, bytes: 0, totalBytes: 0, firstByteMs: 0,
    cors: { acao: '', siteOk: false, present: false },
    kind: 'unknown', error: null, warnings: [], detail: null
  };
}

async function probeOne(ctx, mode) {
  const label = mode === 'direct' ? 'مباشر (بدون Worker)' : 'عبر Cloudflare Worker';
  const out = baseResult(mode, label, mode === 'direct' ? ctx.url : makeModeUrl(ctx.url, 'worker', ctx.proxyBase));
  let r;
  try {
    r = await requestMode(ctx.url, mode, ctx, { maxBytes: 320 * 1024, timeout: ctx.timeout });
  } catch (e) {
    out.error = String(e && e.message ? e.message : e);
    return out;
  }

  out.status = r.status;
  out.statusText = r.statusText;
  out.finalUrl = r.finalUrl;
  out.contentType = String(r.headers['content-type'] || '');
  out.ms = r.ms;
  out.firstByteMs = r.firstByteMs;
  out.bytes = r.bytesRead;
  out.totalBytes = r.totalBytes;
  out.cors = corsInfo(r.headers);
  out.headers = authHeaders(r.headers);

  if (!r.ok) {
    out.error = 'HTTP ' + r.status + (r.statusText ? ' ' + r.statusText : '') + (r.body.length ? ' — ' + snippet(r.body) : '');
    out.httpOk = false;
    return out;
  }
  out.httpOk = true;

  const body = r.body;
  const text = body.toString('utf8');
  const headText = text.slice(0, 4096).replace(/^\uFEFF/, '').trimStart();
  const ct = out.contentType.toLowerCase();

  let kind = 'unknown';
  if (/^\s*#EXTM3U/.test(text)) kind = 'hls';
  else if (/<MPD[\s>]/i.test(text.slice(0, 8192))) kind = 'mpd';
  else if (body.length >= 3 && body.subarray(0, 3).toString('latin1') === 'FLV') kind = 'flv';
  else if (tsSyncInfo(body).syncOk && body.length >= 188) kind = 'ts';
  else if (/mpegurl/i.test(ct)) kind = 'hls';
  else if (/dash\+xml/i.test(ct)) kind = 'mpd';
  else if (/video\/mp2t|video\/mp2p/i.test(ct)) kind = 'ts';
  else if (/x-flv|video\/x-flv/i.test(ct)) kind = 'flv';
  else if (/^<!doctype|^<html/i.test(headText) || /text\/html/i.test(ct)) kind = 'html';

  out.kind = kind;

  if (kind === 'hls') {
    const info = await analyzeHls(text, r.finalUrl, mode, ctx);
    out.detail = info;
    out.warnings = info.warnings || [];
    const st = info.segmentTest || info.initTest;
    out.ok = !!(st ? st.ok : /^\s*#EXTM3U/.test(text));
    if (!out.ok && !out.error) out.error = 'تعذّر الوصول إلى مقاطع HLS.';
    return out;
  }

  if (kind === 'mpd') {
    const info = await analyzeMpd(text, r.finalUrl, mode, ctx, ctx.keys);
    out.detail = info;
    out.warnings = info.warnings || [];
    const st = info.segmentTest || info.initTest;
    out.ok = !!(st ? st.ok : true);
    if (!out.ok && !out.error) out.error = 'تعذّر الوصول إلى مقاطع DASH.';
    return out;
  }

  if (kind === 'ts') {
    const s = tsSyncInfo(body);
    out.detail = {
      kind: 'ts', syncOk: s.syncOk, packets: s.packets, syncPackets: s.syncPackets,
      firstBytesHex: body.subarray(0, 16).toString('hex'), sniff: sniffBytes(body)
    };
    out.ok = s.syncOk;
    if (!s.syncOk) out.error = 'البيانات لا تشبه بث MPEG-TS (تزامن 0x47 غير موجود).';
    return out;
  }

  if (kind === 'flv') {
    const sigOk = body.subarray(0, 3).toString('latin1') === 'FLV';
    out.detail = { kind: 'flv', signatureOk: sigOk, sniff: sniffBytes(body) };
    out.ok = sigOk;
    if (!sigOk) out.error = 'توقيع FLV غير صالح.';
    return out;
  }

  if (kind === 'html') {
    const titleM = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    out.detail = { kind: 'html', title: titleM ? titleM[1].trim().slice(0, 120) : '', sniff: sniffBytes(body) };
    out.error = 'الرابط يرجع صفحة HTML وليس بثًا مباشرًا' + (out.detail.title ? ' (' + out.detail.title + ')' : '') + '.';
    out.ok = false;
    return out;
  }

  out.detail = { kind: 'unknown', sniff: sniffBytes(body), firstBytesHex: body.subarray(0, 16).toString('hex') };
  out.error = 'نوع المحتوى غير معروف (' + (out.contentType || 'بدون Content-Type') + ' — ' + sniffBytes(body) + ').';
  out.ok = false;
  return out;
}

function buildRecommendation(type, direct, worker) {
  const dPlay = !!(direct && direct.httpOk && direct.ok);
  const wPlay = !!(worker && worker.httpOk && worker.ok);
  const dCors = !!(direct && direct.cors && direct.cors.siteOk);
  if (dPlay && dCors && !wPlay) {
    return {
      mode: 'direct', prefer: 'direct', label: 'مباشر فقط — استعمل direct: true',
      detail: 'الرابط يعمل مباشرةً ويسمح بـ CORS، لكنه لا يعمل عبر Worker (مثل StarzPlay). أضف direct: true في إعدادات القناة.',
      siteConfig: { direct: true, via: 'direct' }
    };
  }
  if (wPlay && (!dPlay || !dCors)) {
    return {
      mode: 'worker', prefer: 'worker', label: 'عبر Worker — الإعداد الافتراضي',
      detail: 'الرابط يعمل عبر Worker' + (dPlay ? ' (المباشر يعمل محليًا لكن CORS يمنع تشغيله من الموقع).' : (direct && direct.httpOk ? ' (المباشر فشل في المقاطع أو CORS).' : ' (المباشر محجوب/CORS).')),
      siteConfig: { direct: false, via: 'worker' }
    };
  }
  if (dPlay && wPlay && dCors) {
    return {
      mode: 'either', prefer: 'worker', label: 'يعمل بالطريقتين — الأفضل عبر Worker',
      detail: 'الرابط يعمل مباشرةً وعبر Worker. اترك direct غير مفعّل ليمر عبر Worker (أكثر أمانًا من CORS).',
      siteConfig: { direct: false, via: 'worker' }
    };
  }
  if (dPlay && !dCors && !wPlay) {
    return {
      mode: 'direct-local', prefer: 'direct', label: 'يعمل محليًا فقط — CORS ممنوع وWorker فشل',
      detail: 'يمكن فحصه/معاينته محليًا عبر وسيط الأداة، لكنه لن يعمل من الموقع مباشرةً (لا يوجد Access-Control-Allow-Origin) وفشل عبر Worker.',
      siteConfig: { direct: false, via: 'none' }
    };
  }
  return {
    mode: 'none', prefer: 'worker', label: 'لا يعمل حاليًا',
    detail: direct && direct.httpOk ? 'تم جلب الملف لكن فشل الوصول إلى المقاطع أو لا يوجد مفتاح صحيح.' : 'فشل الاتصال المباشر وعبر Worker. راجع الرابط أو الاتصال.',
    siteConfig: { direct: false, via: 'none' }
  };
}

async function probeAll(input) {
  const url = String(input && input.url ? input.url : '').trim();
  if (!/^https?:\/\//i.test(url)) throw new Error('أدخل رابطًا صالحًا يبدأ بـ http:// أو https://');
  const proxyBase = normalizeProxyBase(input.proxy_base);
  if (!proxyBase) throw new Error('عنوان Worker غير صالح.');
  const timeout = Math.max(5000, Math.min(60000, parseInt(input.timeout_ms, 10) || 20000));
  const keys = normalizeClearKeys(input.clear_key);
  const ctx = { url, keys, proxyBase, timeout };

  const direct = await probeOne(ctx, 'direct');
  const worker = await probeOne(ctx, 'worker');

  let type = 'unknown';
  for (const k of [direct.kind, worker.kind]) {
    if (k && k !== 'unknown' && k !== 'html') { type = k; break; }
  }
  if (type === 'unknown') type = direct.kind !== 'unknown' ? direct.kind : (worker.kind || 'unknown');

  const dDetail = direct.detail || {};
  const wDetail = worker.detail || {};
  let detectedKid = dDetail.detectedKid || wDetail.detectedKid || '';
  let keyMatch = dDetail.keyMatch !== null && dDetail.keyMatch !== undefined ? dDetail.keyMatch
    : (wDetail.keyMatch !== null && wDetail.keyMatch !== undefined ? wDetail.keyMatch : null);
  if (type !== 'mpd') { detectedKid = ''; keyMatch = null; }

  const recommendation = buildRecommendation(type, direct, worker);

  return {
    ok: true,
    url,
    type,
    proxyBase,
    keys: {
      provided: Object.keys(keys).map((kid) => ({ kid, key: keys[kid] })),
      count: Object.keys(keys).length,
      detectedKid: detectedKid || '',
      keyMatch
    },
    direct,
    worker,
    recommendation,
    summary: {
      directOk: !!(direct.httpOk && direct.ok),
      workerOk: !!(worker.httpOk && worker.ok),
      directCors: !!(direct.cors && direct.cors.siteOk),
      workerCors: !!(worker.cors && worker.cors.siteOk)
    }
  };
}

module.exports = {
  probeAll, httpRequest, makeModeUrl, modeHeaders, isWorkerUrl, normalizeProxyBase,
  DEFAULT_PROXY_BASE, SITE_ORIGIN, SITE_REFERER, CHROME_UA, sniffBytes, snippet, corsInfo
};
