'use strict';
/*
 * أدوات فكّ تشفير ردود elahmad.ru/tv واستخراج روابط البث منها.
 * المصدر يستعمل AES-CBC (CryptoJS) بصيغة Base64، ومفتاح/IV بصيغة Hex،
 * وأحيانًا يضع المفتاح والـ IV داخل الصفحة نفسها بدل الرد (مثل arabic-tv-online.php).
 */
const crypto = require('crypto');

const DUMMY_RE = /gmswf|cdn\.jsdelivr\.net\/gh\/gmswf|\/hls@main\/master\.m3u8|githubusercontent[^"']*\/0\.m3u8|\/0\.m3u8(?:\?|$)/i;
const MEDIA_RE = /\.(?:m3u8|mpd|flv)(?:[?#]|$)|[?&](?:type|format|extension)=(?:hls|m3u8|mpd)/i;

function isDummyUrl(url) {
  return typeof url === 'string' && DUMMY_RE.test(url);
}

function isHttpUrl(url) {
  return typeof url === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(url.trim());
}

function mediaKind(url) {
  if (typeof url !== 'string') return null;
  const u = url.trim();
  if (!/^https?:\/\//i.test(u)) return null;
  if (/\.m3u8(?:[?#]|$)/i.test(u) || /[?&](?:type|format|extension)=(?:hls|m3u8)(?:&|$)/i.test(u)) return 'hls';
  if (/\.mpd(?:[?#]|$)/i.test(u) || /[?&](?:type|format|extension)=mpd(?:&|$)/i.test(u)) return 'mpd';
  if (/\.flv(?:[?#]|$)/i.test(u)) return 'flv';
  return null;
}

function decodeAes(link, keyHex, ivHex) {
  if (typeof link !== 'string' || typeof keyHex !== 'string' || typeof ivHex !== 'string') return null;
  const cipherBuf = Buffer.from(link.trim(), 'base64');
  if (!cipherBuf.length) return null;
  const key = /^[0-9a-f]+$/i.test(keyHex) ? Buffer.from(keyHex, 'hex') : Buffer.from(keyHex, 'utf8');
  const iv = /^[0-9a-f]+$/i.test(ivHex) ? Buffer.from(ivHex, 'hex') : Buffer.from(ivHex, 'utf8');
  if (![16, 24, 32].includes(key.length) || iv.length !== 16) return null;
  try {
    const dc = crypto.createDecipheriv('aes-' + (key.length * 8) + '-cbc', key, iv);
    const out = Buffer.concat([dc.update(cipherBuf), dc.final()]);
    return out.toString('utf8').replace(/^\uFEFF/, '').trim();
  } catch (e) {
    return null;
  }
}

// يستخرج أزواج (key, iv) المكتوبة داخل HTML/سكربتات الصفحة.
function extractHardKeys(text) {
  const pairs = [];
  const seen = new Set();
  if (typeof text !== 'string' || !text) return pairs;
  const add = (key, iv) => {
    if (!/^[0-9a-f]{32,64}$/i.test(key) || !/^[0-9a-f]{32}$/i.test(iv)) return;
    const k = key.toLowerCase() + ':' + iv.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    pairs.push({ key: key.toLowerCase(), iv: iv.toLowerCase() });
  };
  // my_crypt(link, "key", "iv") / my_crypt_new(...)
  for (const m of text.matchAll(/my_crypt(?:_new)?\s*\([^,()]{1,80},\s*["']([0-9a-fA-F]{32,64})["']\s*,\s*["']([0-9a-fA-F]{32})["']/g)) {
    add(m[1], m[2]);
  }
  // requestStream / radiant_new style: my_crypt(a.link_1, "key", "iv")
  for (const m of text.matchAll(/["']([0-9a-fA-F]{64})["']\s*,\s*["']([0-9a-fA-F]{32})["']/g)) {
    add(m[1], m[2]);
  }
  return pairs.slice(0, 6);
}

function looksLikeBase64(s) {
  return typeof s === 'string' && s.length >= 24 && s.length <= 4096 && /^[A-Za-z0-9+/=\s]+$/.test(s) && !/^https?:/i.test(s);
}

/*
 * يفكّ كل الحقول النصية في رد JSON ويُعيد الروابط المرشّحة.
 * يدعم:
 *   - الردود التي تحمل key/iv خاصّين بها (watchtv / glarb / radiant / shahid...)
 *   - الردود التي تعتمد مفتاحًا ثابتًا في الصفحة (arabic-tv-online...)
 *   - الروابط الصريحة غير المشفّرة.
 */
function extractCandidatesFromJson(data, hardKeys) {
  const out = [];
  const seen = new Set();
  const push = (url, field, source) => {
    if (typeof url !== 'string') return;
    const u = url.trim();
    if (!isHttpUrl(u) || isDummyUrl(u) || seen.has(u)) return;
    seen.add(u);
    out.push({ url: u, field: field || '', source: source || 'json' });
  };
  if (!data || typeof data !== 'object') return out;
  const pairs = [];
  if (typeof data.key === 'string' && typeof data.iv === 'string') pairs.push({ key: data.key, iv: data.iv });
  for (const hk of (hardKeys || [])) pairs.push(hk);
  // ترتيب الحقول: link_4 ثم link_1 ثم link_5 ثم البقية
  const keys = Object.keys(data).sort((a, b) => {
    const rank = (k) => (/^link_4$/i.test(k) ? 0 : /^link_1$/i.test(k) ? 1 : /^link_5$/i.test(k) ? 2 : /^link/i.test(k) ? 3 : 9);
    return rank(a) - rank(b);
  });
  for (const k of keys) {
    const v = data[k];
    if (typeof v !== 'string') continue;
    if (isHttpUrl(v) && !isDummyUrl(v) && (MEDIA_RE.test(v) || /^https?:\/\//i.test(v))) {
      // روابط الصفحات/الصور ليست بثًا
      if (!/\.(?:js|css|png|jpe?g|gif|svg|webp|ico|woff2?)(?:[?#]|$)/i.test(v) && !/^https?:\/\/(?:www\.)?elahmad\.ru\//i.test(v)) push(v, k, 'json-plain');
      continue;
    }
    if (!looksLikeBase64(v)) continue;
    for (const p of pairs) {
      const dec = decodeAes(v, p.key, p.iv);
      if (dec && isHttpUrl(dec) && !isDummyUrl(dec)) {
        push(dec, k, 'json-aes');
        break;
      }
    }
  }
  return out;
}

// يبحث عن روابط m3u8/mpd/flv صريحة داخل نص (HTML/JS/JSON غير قابل للتحليل)
function extractPlainMediaUrls(text) {
  const out = [];
  if (typeof text !== 'string') return out;
  for (const m of text.matchAll(/https?:\/\/[^\s"'<>\\]+/g)) {
    let u = m[0].replace(/&amp;/g, '&').replace(/\\\//g, '/');
    if (!isHttpUrl(u) || isDummyUrl(u)) continue;
    if (!MEDIA_RE.test(u)) continue;
    if (/\.(?:js|css|png|jpe?g|gif|svg|webp|ico)(?:[?#]|$)/i.test(u)) continue;
    if (!out.includes(u)) out.push(u);
  }
  return out;
}

module.exports = {
  DUMMY_RE,
  MEDIA_RE,
  isDummyUrl,
  isHttpUrl,
  mediaKind,
  decodeAes,
  extractHardKeys,
  extractCandidatesFromJson,
  extractPlainMediaUrls,
};
