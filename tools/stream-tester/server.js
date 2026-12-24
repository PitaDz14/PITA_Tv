'use strict';

/* ==========================================================================
   PITA Stream Tester — سيرفر محلي (بدون أي مكتبات خارجية)
   --------------------------------------------------------------------------
   • يقدّم واجهة GUI محلية (public/) على http://127.0.0.1:8799
   • /api/probe        فحص الرابط مباشرةً وعبر Cloudflare Worker (TS / HLS / MPD / FLV)
   • /api/relay        وسيط محلي للمعاينة (يتجاوز CORS ويكتب روابط MPD/HLS نحوه)
   • /api/site/info    قراءة القنوات وإعدادات ClearKey الحالية من ملفات المشروع
   • /api/site/add     إضافة إعداد MPD + سيرفر/قناة إلى dash-channels.js و channels.js
   • /api/site/remove  حذف سيرفر أُضيف من الأداة (اختياري)
   التشغيل:  node server.js [--port=8799] [--no-open]
   ملاحظة: الكتابة في ملفات المشروع تتم فقط عند الضغط على زر "حفظ في المشروع"
           مع أخذ نسخة احتياطية في tools/stream-tester/backups.
   ========================================================================== */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');

const probe = require('./lib/probe');
const { rewriteMpd, rewritePlaylist, resolveUrl } = require('./lib/mpd');
const { normalizeClearKeys, keyPairs } = require('./lib/keys');

const TOOL_DIR = __dirname;
const PUBLIC_DIR = path.join(TOOL_DIR, 'public');
const BACKUPS_DIR = path.join(TOOL_DIR, 'backups');
const ROOT = path.resolve(process.env.STREAM_TESTER_ROOT || path.join(TOOL_DIR, '..', '..'));
const VERSION = '1.0.0';

const argv = process.argv.slice(2);
const NO_OPEN = argv.includes('--no-open') || process.env.PITA_TESTER_NO_OPEN === '1';
const PORT_ARG = argv.find((a) => /^--port=\d+$/.test(a));
let PORT = PORT_ARG ? parseInt(PORT_ARG.split('=')[1], 10) : (parseInt(process.env.PORT, 10) || 8799);
const HOST = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.map': 'application/json; charset=utf-8'
};

/* ------------------------------- helpers -------------------------------- */

function sendJson(res, status, data) {
  const body = Buffer.from(JSON.stringify(data));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, limit) {
  limit = limit || 512 * 1024;
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('الطلب أكبر من الحد المسموح.')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text) return resolve({});
      try { resolve(JSON.parse(text)); } catch (e) { reject(new Error('JSON غير صالح.')); }
    });
    req.on('error', reject);
  });
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function safeDecode(s) {
  try { return decodeURIComponent(String(s || '')); } catch (e) { return String(s || ''); }
}

/* ---------------------------- static serving ---------------------------- */

function serveFile(res, filePath, cacheable) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': cacheable ? 'public, max-age=300' : 'no-store'
    });
    res.end(data);
  });
}

function handleStatic(req, res, pathname) {
  if (pathname === '/' || pathname === '/index.html') {
    return serveFile(res, path.join(PUBLIC_DIR, 'index.html'), false);
  }
  const clean = safeDecode(pathname);
  if (clean.startsWith('/vendor/')) {
    const name = path.basename(clean);
    if (!/^[a-zA-Z0-9._-]+$/.test(name)) { res.writeHead(404); res.end(); return; }
    return serveFile(res, path.join(ROOT, 'vendor', name), true);
  }
  if (clean.startsWith('/site/')) {
    const name = path.basename(clean);
    if (!['dash-channels.js', 'clearkey-player.js', 'channels.js'].includes(name)) { res.writeHead(404); res.end(); return; }
    return serveFile(res, path.join(ROOT, name), false);
  }
  // ملفات الواجهة (public/)
  const file = path.join(PUBLIC_DIR, path.normalize(clean).replace(/^([/\\])+/, ''));
  if (!file.startsWith(PUBLIC_DIR + path.sep) && file !== PUBLIC_DIR) { res.writeHead(403); res.end('Forbidden'); return; }
  if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  return serveFile(res, file, false);
}

/* ------------------------------ relay API ------------------------------- */
/* يمرّر manifest/mpd/hls ويكتب كل الروابط الداخلية إلى /api/relay نفسه،
   والمقاطع (TS/fMP4…) تمرّر كتيار مع دعم Range. يعمل مع الوضع direct و worker. */

function relayHeaders(extraRange) {
  const h = {
    'User-Agent': probe.CHROME_UA,
    'Accept': '*/*',
    'Accept-Encoding': 'identity',
    'Accept-Language': 'ar,en;q=0.8',
    // كأن الطلب صادر من الموقع المنشور (بعض CDN يشترط Referer/Origin)
    'Origin': probe.SITE_ORIGIN,
    'Referer': probe.SITE_REFERER
  };
  if (extraRange) h.Range = extraRange;
  return h;
}

function relayHandler(req, res, query) {
  const rawUrl = String(query.get('url') || '').trim();
  if (!/^https?:\/\//i.test(rawUrl)) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('رابط غير صالح');
    return;
  }
  const mode = query.get('mode') === 'worker' ? 'worker' : 'direct';
  const proxyBase = probe.normalizeProxyBase(query.get('proxy_base'));
  let target = mode === 'worker' ? probe.makeModeUrl(rawUrl, 'worker', proxyBase) : rawUrl;
  const reqRange = req.headers.range;

  const host = req.headers.host || (HOST + ':' + PORT);
  const relayBase = 'http://' + host + '/api/relay';
  const pbParam = proxyBase !== probe.DEFAULT_PROXY_BASE ? '&proxy_base=' + encodeURIComponent(proxyBase) : '';
  // حماية بدائل قوالب DASH ($Number$/$Time$/$Bandwidth$/$RepresentationID$/$$) من الترميز
  // حتى يستبدلها المشغّل (Shaka) بعد قراءة MPD، ثم تعود كما هي داخل رابط الوسيط.
  const wrap = (abs) => {
    const ph = [];
    const guarded = String(abs).replace(/\$[A-Za-z]+(?:%[^$]*)?\$|\$\$/g, (m) => {
      ph.push(m);
      return '__PITA_PH_' + (ph.length - 1) + '__';
    });
    const wrapped = relayBase + '?mode=' + mode + '&url=' + encodeURIComponent(guarded) + pbParam;
    return wrapped.replace(/__PITA_PH_(\d+)__/g, (m, n) => (ph[Number(n)] !== undefined ? ph[Number(n)] : m));
  };

  let aborted = false;
  let upstreamReq = null;
  res.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
      try { if (upstreamReq) upstreamReq.destroy(); } catch (e) { /* ignore */ }
    }
  });

  function fail(status, msg) {
    if (res.writableEnded || aborted) return;
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(msg || '');
  }

  function go(u, redirects) {
    let parsed;
    try { parsed = new URL(u); } catch (e) { return fail(400, 'رابط غير صالح'); }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return fail(400, 'بروتوكول غير مدعوم');
    const lib = parsed.protocol === 'http:' ? http : https;
    const headers = relayHeaders(reqRange);
    let currentUrl = u;

    let up = null;
    try {
      upstreamReq = lib.request(parsed, { method: 'GET', headers }, (upRes) => {
        up = upRes;
        if (aborted) { try { up.destroy(); } catch (e) { /* ignore */ } return; }

        if ([301, 302, 303, 307, 308].includes(up.statusCode) && up.headers.location && redirects < 6) {
          let next = null;
          try { next = new URL(up.headers.location, parsed).href; } catch (e) { /* ignore */ }
          try { up.resume(); } catch (e) { /* ignore */ }
          if (next) return go(next, redirects + 1);
        }

        // أخطاء HTTP: أمرّرها كما هي
        if (up.statusCode < 200 || up.statusCode >= 300) {
          res.writeHead(up.statusCode, {
            'Content-Type': String(up.headers['content-type'] || 'text/plain; charset=utf-8'),
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-store'
          });
          up.pipe(res);
          return;
        }
        const ct = String(up.headers['content-type'] || '');
        const decodedTarget = safeDecode(currentUrl);
        const urlHint = /\.(mpd|m3u8)(?:[?#]|$)/i.test(decodedTarget) || /dash\+xml|mpegurl/i.test(ct);
        const declaredLen = parseInt(up.headers['content-length'] || '0', 10) || 0;
        const MAX_MANIFEST = 8 * 1024 * 1024;

        let decided = false;
        let streaming = false;
        let manifestKind = '';
        const buf = [];
        let total = 0;

        function sendManifest() {
          let text = Buffer.concat(buf, total).toString('utf8');
          let kind = manifestKind;
          const trimmed = text.replace(/^\uFEFF/, '').trimStart();
          if (!kind) kind = /^#EXTM3U/.test(trimmed) ? 'hls' : (/<MPD[\s>]/i.test(trimmed.slice(0, 2000)) ? 'mpd' : '');
          if (!kind) { // ليس manifest فعلًا رغم التلميح: أرسله كما هو
            res.writeHead(200, {
              'Content-Type': ct || 'application/octet-stream',
              'Content-Length': Buffer.byteLength(text),
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-store'
            });
            res.end(text);
            return;
          }
          let out;
          try {
            out = kind === 'hls' ? rewritePlaylist(text, currentUrl, wrap) : rewriteMpd(text, currentUrl, wrap);
          } catch (e) {
            out = text;
          }
          const body = Buffer.from(out, 'utf8');
          res.writeHead(200, {
            'Content-Type': kind === 'hls' ? 'application/vnd.apple.mpegurl; charset=utf-8' : 'application/dash+xml; charset=utf-8',
            'Content-Length': body.length,
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-store'
          });
          res.end(body);
        }

        function flushRaw() {
          streaming = true;
          const outHeaders = {
            'Content-Type': ct || 'application/octet-stream',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-store'
          };
          if (up.headers['content-length']) outHeaders['Content-Length'] = up.headers['content-length'];
          if (up.headers['content-range']) outHeaders['Content-Range'] = up.headers['content-range'];
          if (up.headers['accept-ranges']) outHeaders['Accept-Ranges'] = up.headers['accept-ranges'];
          let status = up.statusCode;
          res.writeHead(status, outHeaders);
          if (buf.length) {
            const head = Buffer.concat(buf, total);
            res.write(head);
            buf.length = 0;
          }
          up.pipe(res);
        }

        function onData(chunk) {
          if (aborted) return;
          if (streaming) return; // pipe يتولى الباقي
          buf.push(chunk);
          total += chunk.length;
          if (decided) {
            if (total > MAX_MANIFEST) { try { up.destroy(); } catch (e) { /* ignore */ } sendManifest(); }
            return;
          }
          const headTxt = Buffer.concat(buf, total).subarray(0, 8192).toString('utf8').replace(/^\uFEFF/, '').trimStart();
          if (/^#EXTM3U/.test(headTxt)) {
            decided = true; manifestKind = 'hls';
            if (declaredLen && total >= declaredLen) { /* انتظر end */ }
            return;
          }
          if (/^<(\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)*<MPD[\s>]/i.test(headTxt)) {
            decided = true; manifestKind = 'mpd';
            return;
          }
          // نص يشبه بداية XML/تعليقات ولم نحصل على بيانات كافية بعد
          if (headTxt.length < 8) return;
          if (urlHint) {
            if (/^<|^#/.test(headTxt) && total < 65536) {
              if (/<html[\s>]/i.test(headTxt)) { decided = true; manifestKind = ''; flushRaw(); }
              return;
            }
            // قد يكون manifest قصيرًا بلا إعلان XML واضح
            if (/<MPD[\s>]/i.test(headTxt)) { decided = true; manifestKind = 'mpd'; return; }
          }
          decided = true;
          flushRaw();
        }

        up.on('data', onData);
        up.on('end', () => {
          if (aborted) return;
          if (!streaming && !res.writableEnded) {
            if (total <= MAX_MANIFEST) sendManifest();
            else { res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('manifest كبير جدًا'); }
          }
        });
        up.on('error', () => {
          if (!res.writableEnded) {
            if (!streaming) fail(502, 'انقطع الاتصال بالمصدر');
            else { try { res.end(); } catch (e) { /* ignore */ } }
          }
        });
      });
    } catch (e) {
      return fail(502, 'فشل الاتصال: ' + (e.message || e));
    }
    upstreamReq.setTimeout(30000, () => {
      try { upstreamReq.destroy(new Error('timeout')); } catch (e) { /* ignore */ }
    });
    upstreamReq.on('error', (e) => {
      if (aborted) return;
      // إذا كانت res قد بدأت بالبث نكتفي بإنهائها
      if (res.headersSent) { try { res.end(); } catch (er) { /* ignore */ } return; }
      fail(502, 'فشل الاتصال بالمصدر: ' + (e.message || e));
    });
    upstreamReq.end();
  }

  go(target, 0);
}

/* --------------------------- site files API ----------------------------- */

const SITE_FILES = {
  dash: path.join(ROOT, 'dash-channels.js'),
  channels: path.join(ROOT, 'channels.js'),
  index: path.join(ROOT, 'index.html'),
  watchDash: path.join(ROOT, 'watch-dash.html'),
  sw: path.join(ROOT, 'sw.js')
};

function evalSandbox(code, expr) {
  const sandbox = { window: {}, console: { log() {}, warn() {}, error() {} } };
  vm.createContext(sandbox);
  vm.runInContext(code + '\n;this.__result = (' + expr + ');', sandbox, { timeout: 3000 });
  return sandbox.__result;
}

function loadDashRegistry() {
  const text = fs.readFileSync(SITE_FILES.dash, 'utf8');
  return evalSandbox(text, 'window.PITA_DASH_CHANNELS');
}

function loadChannelsList() {
  const text = fs.readFileSync(SITE_FILES.channels, 'utf8');
  return evalSandbox(text, 'CHANNELS');
}

function readVersions() {
  const out = { channels: null, dash: null, clearkey: null, app: null, cache: null };
  try {
    const idx = fs.readFileSync(SITE_FILES.index, 'utf8');
    for (const name of ['channels', 'dash-channels', 'clearkey-player', 'app']) {
      const m = idx.match(new RegExp(escapeRegExp(name) + '\\.js\\?v=(\\d+)'));
      out[name === 'dash-channels' ? 'dash' : name === 'clearkey-player' ? 'clearkey' : name] = m ? parseInt(m[1], 10) : null;
    }
  } catch (e) { /* ignore */ }
  try {
    const sw = fs.readFileSync(SITE_FILES.sw, 'utf8');
    const m = sw.match(/CACHE_NAME\s*=\s*['"]pita-tv-v(\d+)['"]/);
    out.cache = m ? parseInt(m[1], 10) : null;
  } catch (e) { /* ignore */ }
  return out;
}

function siteInfo() {
  let registry = {};
  let channels = [];
  let errors = [];
  try { registry = loadDashRegistry() || {}; } catch (e) { errors.push('تعذّر قراءة dash-channels.js: ' + (e.message || e)); }
  try { channels = loadChannelsList() || []; } catch (e) { errors.push('تعذّر قراءة channels.js: ' + (e.message || e)); }

  const dashIds = Object.keys(registry).map((id) => {
    const c = registry[id] || {};
    const pairs = keyPairs(c.clear_key);
    return {
      id,
      title: String(c.title || id),
      manifest_url: String(c.manifest_url || ''),
      direct: !!c.direct,
      kid: (pairs[0] || {}).kid || '',
      key: (pairs[0] || {}).key || '',
      keysCount: pairs.length,
      keysText: pairs.map((p) => p.kid + ':' + p.key).join(', ')
    };
  });

  const groupSet = new Set();
  const channelList = channels.map((c) => {
    (c.groups || []).forEach((g) => groupSet.add(g));
    const servers = Array.isArray(c.servers) ? c.servers : [];
    return {
      name: String(c.name || ''),
      type: String(c.type || (String(c.url || '').startsWith('ck:') ? 'clearkey' : (c.servers ? 'servers' : ''))),
      url: String(c.url || ''),
      groups: (c.groups || []).map(String),
      serversCount: servers.length,
      hasServers: Array.isArray(c.servers) && servers.length > 0,
      servers: servers.map((s) => ({ name: String(s.name || ''), url: String(s.url || ''), type: String(s.type || '') })),
      clearkey: servers.some((s) => s.type === 'clearkey') || String(c.type || '') === 'clearkey' || String(c.url || '').startsWith('ck:')
    };
  });

  return {
    ok: errors.length === 0,
    errors,
    root: ROOT,
    toolVersion: VERSION,
    proxyBase: probe.DEFAULT_PROXY_BASE,
    versions: readVersions(),
    dashIds,
    channels: channelList,
    groups: Array.from(groupSet).sort(),
    counts: { channels: channelList.length, dashIds: dashIds.length, withServers: channelList.filter((c) => c.hasServers).length }
  };
}

/* -------------------------- generation helpers -------------------------- */

function buildDashEntry(id, data, eol) {
  const keys = normalizeClearKeys(data.clear_key);
  const kids = Object.keys(keys);
  const lines = [];
  lines.push('  ' + id + ': {');
  lines.push('    title: ' + JSON.stringify(String(data.title || id)) + ',');
  lines.push('    manifest_url: ' + JSON.stringify(String(data.manifest_url).trim()) + ',');
  lines.push('    clear_key: {');
  kids.forEach((kid, i) => {
    lines.push('      ' + JSON.stringify(kid) + ': ' + JSON.stringify(keys[kid]) + (i < kids.length - 1 ? ',' : ''));
  });
  lines.push('    }' + (data.direct ? ',' : ''));
  if (data.direct) lines.push('    direct: true');
  lines.push('  },');
  return lines.join(eol || '\n');
}

function buildChannelLine(data, eol) {
  const groups = (Array.isArray(data.groups) ? data.groups : String(data.groups || '').split(/[\s,]+/))
    .map((g) => String(g || '').trim()).filter(Boolean);
  const icon = String(data.icon || '').trim();
  const parts = [
    'name: ' + JSON.stringify(String(data.name || data.id)),
    'url: "ck:' + data.id + '"',
    'type: "clearkey"'
  ];
  if (groups.length) parts.push('groups: [' + groups.map((g) => JSON.stringify(g)).join(', ') + ']');
  if (icon) parts.push('icon: ' + JSON.stringify(icon));
  return '  { ' + parts.join(', ') + ' },';
}

function buildServerLine(data, eol) {
  return '  { name: ' + JSON.stringify(String(data.serverName || 'ClearKey') ) + ', url: "ck:' + data.id + '", type: "clearkey" },';
}

/* ------------------------- JS object text surgery ------------------------ */

// يبحث عن نهاية كائن/مصفوفة بدءًا من موضع فتح القوس، مع تجاهل النصوص والتعليقات.
function findMatching(text, openIdx) {
  const open = text[openIdx];
  const close = open === '{' ? '}' : ']';
  let depth = 0;
  let inStr = null;
  let esc = false;
  let lineComment = false;
  let blockComment = false;
  for (let i = openIdx; i < text.length; i++) {
    const ch = text[i];
    const nx = text[i + 1];
    if (lineComment) { if (ch === '\n') lineComment = false; continue; }
    if (blockComment) { if (ch === '*' && nx === '/') { blockComment = false; i++; } continue; }
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '/' && nx === '/') { lineComment = true; i++; continue; }
    if (ch === '/' && nx === '*') { blockComment = true; i++; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function removeDashEntry(text, id) {
  const re = new RegExp('(^|[\\r\\n])[ \\t]*' + escapeRegExp(id) + '\\s*:\\s*\\{', 'm');
  const m = re.exec(text);
  if (!m) return { text, removed: false };
  const braceIdx = text.indexOf('{', m.index + m[1].length);
  const end = findMatching(text, braceIdx);
  if (end < 0) throw new Error('تعذّر تحديد نهاية الإعداد الموجود ' + id);
  let start = m.index + m[1].length;
  let stop = end + 1;
  if (text[stop] === ',') stop++;
  // اقتطع الفراغ/الأسطر الفارغة التي قبل الكتلة وبعدها
  let before = text.slice(0, start).replace(/[ \t]*$/, '');
  let after = text.slice(stop);
  // إذا كانت الكتلة الأخيرة: أبقِ الفاصلة كما هي (مسموحة في JS) ونظّف الأسطر
  before = before.replace(/(\r?\n)[ \t]*\r?\n$/, '$1');
  after = after.replace(/^[ \t]*\r?\n/, '\n');
  return { text: before + after, removed: true };
}

function insertDashEntry(text, entry, eol) {
  const closeIdx = text.lastIndexOf('\n};');
  if (closeIdx < 0) throw new Error('لم أجد نهاية كائن PITA_DASH_CHANNELS في dash-channels.js');
  let before = text.slice(0, closeIdx).replace(/\s+$/, '');
  if (!before.endsWith(',') && !before.endsWith('{')) before += ',';
  const body = entry.split('\n').join(eol).replace(/,$/, '');
  return before + eol + eol + body + eol + '};' + text.slice(closeIdx + 3);
}

function findChannelBlock(text, channelName) {
  const re = new RegExp('^[ \\t]*\\{[ \\t]*name[ \\t]*:[ \\t]*"' + escapeRegExp(channelName) + '"', 'm');
  const m = re.exec(text);
  if (!m) return null;
  const braceIdx = text.indexOf('{', m.index);
  const end = findMatching(text, braceIdx);
  if (end < 0) return null;
  return { start: m.index, brace: braceIdx, end };
}

function addServerToChannelText(text, channelName, serverLine, eol, id) {
  const blk = findChannelBlock(text, channelName);
  if (!blk) throw new Error('لم أجد القناة «' + channelName + '» في channels.js');
  const blockText = text.slice(blk.brace, blk.end + 1);
  const sm = /servers\s*:\s*\[/.exec(blockText);
  if (!sm) throw new Error('القناة «' + channelName + '» لا تحتوي على مصفوفة servers في channels.js.');
  // تجنّب تكرار نفس السيرفر (ck:<id>) داخل القناة نفسها عند الكتابة فوق معرّف موجود
  if (id && new RegExp('url\\s*:\\s*["\']ck:' + escapeRegExp(id) + '["\']').test(blockText)) {
    return { text, changed: false, alreadyExists: true };
  }
  const openRel = sm.index + sm[0].length - 1;
  const openAbs = blk.brace + openRel;
  const closeAbs = findMatching(text, openAbs);
  if (closeAbs < 0) throw new Error('تعذّر تحديد نهاية مصفوفة servers للقناة «' + channelName + '».');
  const inner = text.slice(openAbs + 1, closeAbs);
  let newInner = inner.replace(/\s+$/, '');
  const trimmed = newInner.replace(/^\s+/, '');
  if (trimmed && !trimmed.endsWith(',')) newInner += ',';
  newInner += eol + serverLine + eol;
  return { text: text.slice(0, openAbs + 1) + newInner + text.slice(closeAbs), changed: true, alreadyExists: false };
}

function appendChannelText(text, channelLine, eol) {
  const closeIdx = text.lastIndexOf('\n];');
  if (closeIdx < 0) throw new Error('لم أجد نهاية مصفوفة CHANNELS في channels.js');
  let before = text.slice(0, closeIdx).replace(/\s+$/, '');
  if (!before.endsWith(',') && !before.endsWith('[')) before += ',';
  return before + eol + channelLine + eol + '];' + text.slice(closeIdx + 3);
}

// استبدال سطر قناة بسيط (سطر واحد) بنفس الاسم — يُستخدم عند الكتابة فوق معرّف قناة موجودة.
function replaceChannelLineText(text, channelName, newLine) {
  const re = new RegExp('^[ \\t]*\\{[ \\t]*name[ \\t]*:[ \\t]*"' + escapeRegExp(channelName) + '"[^\\r\\n]*\\}[ \\t]*,?[ \\t]*$', 'm');
  if (!re.test(text)) {
    throw new Error('القناة «' + channelName + '» ليست سطرًا بسيطًا في channels.js (قد تحتوي على servers) — غيّر اسم القناة الجديدة أو احذف القديمة يدويًا.');
  }
  return text.replace(re, () => newLine);
}

function bumpScriptVersion(html, scriptName) {
  const re = new RegExp('(' + escapeRegExp(scriptName) + '\\.js\\?v=)(\\d+)');
  let changed = null;
  const out = html.replace(re, (full, pre, n) => { changed = parseInt(n, 10) + 1; return pre + changed; });
  return { text: out, version: changed };
}

function bumpCacheVersion(sw) {
  let changed = null;
  const out = sw.replace(/(CACHE_NAME\s*=\s*['"]pita-tv-v)(\d+)(['"])/, (full, pre, n, post) => {
    changed = parseInt(n, 10) + 1;
    return pre + changed + post;
  });
  return { text: out, version: changed };
}

function backupFiles(files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = path.join(BACKUPS_DIR, stamp);
  fs.mkdirSync(dir, { recursive: true });
  const saved = [];
  for (const f of files) {
    if (fs.existsSync(f.path)) {
      fs.copyFileSync(f.path, path.join(dir, path.basename(f.path)));
      saved.push(path.basename(f.path));
    }
  }
  return { dir, saved };
}

function validateSiteFiles(expect) {
  const registry = loadDashRegistry();
  const channels = loadChannelsList();
  if (!registry || typeof registry !== 'object') throw new Error('dash-channels.js لا يعيد كائنًا صالحًا.');
  if (!Array.isArray(channels)) throw new Error('channels.js لا يعيد مصفوفة صالحة.');
  if (expect && expect.id && !registry[expect.id]) throw new Error('لم يظهر المعرّف ' + expect.id + ' في dash-channels.js بعد التعديل.');
  if (expect && expect.channelName && !channels.some((c) => c && c.name === expect.channelName)) {
    throw new Error('لم تظهر القناة «' + expect.channelName + '» في channels.js بعد التعديل.');
  }
  if (expect && expect.kind === 'server') {
    const ch = channels.find((c) => c && c.name === expect.channelName);
    const ok = ch && Array.isArray(ch.servers) && ch.servers.some((s) => s && s.url === 'ck:' + expect.id);
    if (!ok) throw new Error('لم يظهر السيرفر ck:' + expect.id + ' داخل القناة «' + expect.channelName + '».');
  }

  // فحص إضافي للتأكد من أن ملفات الموقع الجديدة تُنفَّذ كـ JS صحيح
  for (const key of ['dash', 'channels']) {
    const code = fs.readFileSync(SITE_FILES[key], 'utf8');
    try {
      new vm.Script(code, { filename: SITE_FILES[key] });
    } catch (e) {
      throw new Error('خطأ صياغة في ' + path.basename(SITE_FILES[key]) + ': ' + (e.message || e));
    }
  }
  return { dashIds: Object.keys(registry).length, channels: channels.length };
}

async function handleSiteAdd(req, res) {
  let body;
  try { body = await readBody(req); } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }

  const kind = body.kind === 'channel' ? 'channel' : 'server';
  const id = String(body.id || '').trim().toLowerCase();
  const manifestUrl = String(body.manifest_url || '').trim();
  const title = String(body.title || body.name || id).trim();
  const direct = body.direct === true || body.direct === 'true' || body.direct === 1;
  const overwrite = body.overwrite === true;
  const bumpVersions = body.bump_versions !== false;

  if (!/^[a-z0-9][a-z0-9_-]{1,40}$/.test(id)) {
    return sendJson(res, 400, { ok: false, error: 'المعرّف (id) يجب أن يكون بأحرف إنجليزية صغيرة/أرقام/شرطة سفلية بين 2 و41 حرفًا (مثل: starzplay4 أو bein4_aiv).' });
  }
  if (['__proto__', 'constructor', 'prototype', 'manifest_url', 'clear_key'].includes(id)) {
    return sendJson(res, 400, { ok: false, error: 'هذا المعرّف محجوز، اختر غيره.' });
  }
  if (!/^https?:\/\/\S+$/i.test(manifestUrl)) {
    return sendJson(res, 400, { ok: false, error: 'رابط MPD غير صالح (يجب أن يبدأ بـ http:// أو https://).' });
  }
  const keys = normalizeClearKeys(body.clear_key);
  if (!Object.keys(keys).length) {
    return sendJson(res, 400, { ok: false, error: 'أدخل مفتاح ClearKey بصيغة kid:key (32 حرفًا hex لكل منهما).' });
  }

  const channelName = String(body.channelName || '').trim();
  const serverName = String(body.serverName || 'ClearKey DASH').trim() || 'ClearKey DASH';
  const newChannelName = String(body.newChannelName || body.channelName || title || id).trim();
  const groups = kind === 'channel'
    ? (Array.isArray(body.groups) ? body.groups : String(body.groups || '').split(/[\s,]+/)).map((g) => String(g).trim()).filter(Boolean)
    : [];
  const icon = String(body.icon || '').trim();
  const groupsFinal = groups.length ? groups : ['sports'];

  if (kind === 'server' && !channelName) {
    return sendJson(res, 400, { ok: false, error: 'اختر القناة الموجودة التي ستُضاف إليها السيرفر.' });
  }
  if (kind === 'channel' && !newChannelName) {
    return sendJson(res, 400, { ok: false, error: 'أدخل اسم القناة الجديدة.' });
  }

  let dashText, channelsText, indexText, watchText, swText;
  try {
    dashText = fs.readFileSync(SITE_FILES.dash, 'utf8');
    channelsText = fs.readFileSync(SITE_FILES.channels, 'utf8');
    indexText = fs.existsSync(SITE_FILES.index) ? fs.readFileSync(SITE_FILES.index, 'utf8') : null;
    watchText = fs.existsSync(SITE_FILES.watchDash) ? fs.readFileSync(SITE_FILES.watchDash, 'utf8') : null;
    swText = fs.existsSync(SITE_FILES.sw) ? fs.readFileSync(SITE_FILES.sw, 'utf8') : null;
  } catch (e) {
    return sendJson(res, 500, { ok: false, error: 'تعذّر قراءة ملفات المشروع: ' + (e.message || e) });
  }

  const eolDash = dashText.includes('\r\n') ? '\r\n' : '\n';
  const eolCh = channelsText.includes('\r\n') ? '\r\n' : '\n';

  // التحقق من التكرار
  const registry = loadDashRegistry() || {};
  const channels = loadChannelsList() || [];
  const idExists = Object.prototype.hasOwnProperty.call(registry, id);
  if (idExists && !overwrite) {
    return sendJson(res, 409, { ok: false, error: 'المعرّف «' + id + '» موجود بالفعل في dash-channels.js. اختر معرّفًا جديدًا أو فعّل «الكتابة فوق المعرّف الموجود».', idExists: true });
  }
  const existingChannel = kind === 'channel' ? channels.find((c) => c && c.name === newChannelName) : null;
  if (kind === 'channel' && existingChannel) {
    const canReplace = overwrite && idExists && String(existingChannel.url || '') === 'ck:' + id;
    if (!canReplace) {
      return sendJson(res, 409, {
        ok: false,
        error: overwrite && idExists
          ? 'توجد قناة باسم «' + newChannelName + '» لكنها غير مرتبطة بالمعرّف «' + id + '» (رابطها: ' + (existingChannel.url || '—') + '). غيّر اسم القناة الجديدة أو احذف القناة القديمة يدويًا.'
          : 'توجد قناة بنفس الاسم «' + newChannelName + '» في channels.js بالفعل. غيّر الاسم أو فعّل «الكتابة فوق معرّف موجود» مع نفس المعرّف لاستبدالها.'
      });
    }
  }
  if (kind === 'server') {
    const blk = findChannelBlock(channelsText, channelName);
    if (!blk) return sendJson(res, 404, { ok: false, error: 'لم أجد القناة «' + channelName + '» في channels.js.' });
    const blockText = channelsText.slice(blk.brace, blk.end + 1);
    if (!/servers\s*:\s*\[/.test(blockText)) {
      return sendJson(res, 400, { ok: false, error: 'القناة «' + channelName + '» لا تحتوي على قائمة servers. اختر قناة أخرى أو أنشئ قناة جديدة.' });
    }
  }

  const data = {
    id, title: title || id, manifest_url: manifestUrl, clear_key: keys, direct,
    serverName, name: newChannelName, groups: groupsFinal, icon
  };
  const dashEntry = buildDashEntry(id, data, eolDash);
  let channelLine = '';
  let serverLine = '';
  if (kind === 'channel') channelLine = buildChannelLine(data, eolCh);
  else serverLine = buildServerLine(data, eolCh);

  // توليد المعاينة النصية قبل أي كتابة
  const snippetDash = dashEntry;
  const snippetChannels = kind === 'channel' ? channelLine : serverLine;

  try {
    // تعديل dash-channels.js
    let newDash = dashText;
    if (idExists) newDash = removeDashEntry(newDash, id).text;
    newDash = insertDashEntry(newDash, dashEntry, eolDash);

    // تعديل channels.js
    let newChannels = channelsText;
    let channelAlreadyExisted = false;
    if (kind === 'server') {
      const added = addServerToChannelText(newChannels, channelName, serverLine, eolCh, id);
      newChannels = added.text;
      channelAlreadyExisted = !!added.alreadyExists;
    } else if (existingChannel) {
      newChannels = replaceChannelLineText(newChannels, newChannelName, channelLine);
    } else {
      newChannels = appendChannelText(newChannels, channelLine, eolCh);
    }
    const channelChanged = newChannels !== channelsText;

    const writes = [{ path: SITE_FILES.dash, data: newDash }];
    if (channelChanged) writes.push({ path: SITE_FILES.channels, data: newChannels });

    const newVersions = {};
    if (bumpVersions) {
      if (indexText !== null) {
        let a = channelChanged ? bumpScriptVersion(indexText, 'channels') : { text: indexText, version: null };
        let b = bumpScriptVersion(a.text, 'dash-channels');
        const parts = {};
        if (a.version !== null) parts.channels = a.version;
        if (b.version !== null) parts.dash = b.version;
        if (Object.keys(parts).length) {
          writes.push({ path: SITE_FILES.index, data: b.text });
          newVersions.index = parts;
        }
      }
      if (watchText !== null) {
        const w = bumpScriptVersion(watchText, 'dash-channels');
        if (w.version !== null) { writes.push({ path: SITE_FILES.watchDash, data: w.text }); newVersions.watchDash = { dash: w.version }; }
      }
      if (swText !== null) {
        const s = bumpCacheVersion(swText);
        if (s.version !== null) { writes.push({ path: SITE_FILES.sw, data: s.text }); newVersions.cache = s.version; }
      }
    }

    const backup = backupFiles(writes);
    // كتابة مع إمكانية التراجع عند فشل التحقق
    const originals = new Map();
    for (const w of writes) {
      originals.set(w.path, fs.existsSync(w.path) ? fs.readFileSync(w.path) : null);
      fs.writeFileSync(w.path, w.data, 'utf8');
    }
    let validation;
    try {
      validation = validateSiteFiles({
        id,
        kind,
        channelName: kind === 'server' ? channelName : newChannelName
      });
    } catch (e) {
      for (const [p, orig] of originals) {
        try { if (orig === null) fs.unlinkSync(p); else fs.writeFileSync(p, orig); } catch (er) { /* ignore */ }
      }
      return sendJson(res, 422, {
        ok: false,
        error: 'فشل التحقق بعد التعديل وتم التراجع عن الكتابة: ' + (e.message || e),
        backupDir: backup.dir
      });
    }

    return sendJson(res, 200, {
      ok: true,
      kind,
      id,
      channelName: kind === 'server' ? channelName : newChannelName,
      serverName: kind === 'server' ? serverName : undefined,
      direct,
      overwrite: idExists,
      serverLineAlreadyInChannel: channelAlreadyExisted,
      wrote: writes.map((w) => path.basename(w.path)),
      backupDir: backup.dir,
      versions: bumpVersions ? newVersions : null,
      snippets: { dash: snippetDash, channels: snippetChannels },
      validation,
      site: siteInfo()
    });
  } catch (e) {
    return sendJson(res, 500, { ok: false, error: 'فشل تعديل الملفات: ' + (e.message || e) });
  }
}

/* -------------------------------- router -------------------------------- */

async function handleRequest(req, res) {
  const u = new URL(req.url, 'http://' + (req.headers.host || (HOST + ':' + PORT)));
  const pathname = u.pathname;

  if (pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true, name: 'PITA Stream Tester', version: VERSION, root: ROOT,
      proxyBase: probe.DEFAULT_PROXY_BASE, port: PORT,
      files: { dash: fs.existsSync(SITE_FILES.dash), channels: fs.existsSync(SITE_FILES.channels) }
    });
  }

  if (pathname === '/api/relay') {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Range, Content-Type'
      });
      res.end();
      return;
    }
    return relayHandler(req, res, u.searchParams);
  }

  if (pathname === '/api/probe') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'استعمل POST.' });
    let body;
    try { body = await readBody(req); } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
    try {
      const result = await probe.probeAll(body);
      return sendJson(res, 200, result);
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: String(e && e.message ? e.message : e) });
    }
  }

  if (pathname === '/api/site/info') {
    try { return sendJson(res, 200, siteInfo()); }
    catch (e) { return sendJson(res, 500, { ok: false, error: String(e.message || e) }); }
  }

  if (pathname === '/api/site/add') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'استعمل POST.' });
    return handleSiteAdd(req, res);
  }

  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, { ok: false, error: 'مسار API غير معروف.' });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405); res.end(); return;
  }
  return handleStatic(req, res, pathname);
}

/* -------------------------------- startup ------------------------------- */

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch (e) { /* ignore */ }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((e) => {
    if (!res.headersSent) sendJson(res, 500, { ok: false, error: String(e && e.message ? e.message : e) });
    else { try { res.end(); } catch (er) { /* ignore */ } }
  });
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE' && !process.env.PORT && !PORT_ARG && PORT < 8820) {
    PORT++;
    server.listen(PORT, HOST);
    return;
  }
  console.error('تعذّر تشغيل الخادم:', err && err.message ? err.message : err);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  const url = 'http://' + HOST + ':' + PORT + '/';
  console.log('==============================================================');
  console.log('  PITA Stream Tester v' + VERSION + ' — فاحص البث (TS / HLS / MPD)');
  console.log('  الواجهة:   ' + url);
  console.log('  المشروع:   ' + ROOT);
  console.log('  Worker:    ' + probe.DEFAULT_PROXY_BASE);
  console.log('  للإيقاف:   Ctrl+C أو أغلق هذه النافذة');
  console.log('==============================================================');
  if (!NO_OPEN) openBrowser(url);
});
