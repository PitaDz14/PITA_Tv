'use strict';

function decodeXmlEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(parseInt(d, 10)));
}

function resolveUrl(value, base) {
  const raw = String(value || '').trim();
  if (!raw) return raw;
  if (/^(data|blob|javascript):/i.test(raw)) return raw;
  try { return new URL(raw, base).href; } catch (e) { return raw; }
}

function localName(name) {
  const s = String(name || '');
  const i = s.indexOf(':');
  return (i >= 0 ? s.slice(i + 1) : s).toLowerCase();
}

// يعيد كتابة روابط MPD لتشير إلى دالة wrap(absUrl).
// يدعم BaseURL المتداخلة (مع إزالتها كما يفعل Worker)، SegmentTemplate (media/initialization)،
// SegmentURL (media/index)، Initialization/RepresentationIndex (sourceURL)، Location، UTCTiming، href.
function rewriteMpd(text, manifestUrl, wrap) {
  const src = String(text || '');
  const tokenRe = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[^>]+>|[^<]+/g;
  let out = '';
  const stack = [];
  const bases = []; // bases[d] = القاعدة الفعالة لأبناء العمق d
  let m;

  function baseFor(depth) {
    if (depth <= 0) return manifestUrl;
    for (let d = depth - 1; d >= 0; d--) {
      if (bases[d]) return bases[d];
    }
    return manifestUrl;
  }

  function rewriteAttrValue(tagLocal, attrLocal, rawValue, base) {
    const val = String(rawValue || '');
    if (!val || /^(data|blob|javascript):/i.test(val.trim())) return rawValue;
    const shouldRewrite =
      (tagLocal === 'segmenttemplate' && (attrLocal === 'media' || attrLocal === 'initialization')) ||
      ((tagLocal === 'initialization' || tagLocal === 'representationindex') && attrLocal === 'sourceurl') ||
      (tagLocal === 'segmenturl' && (attrLocal === 'media' || attrLocal === 'index')) ||
      (tagLocal === 'utctiming' && attrLocal === 'value' && /^https?:\/\//i.test(val.trim())) ||
      attrLocal === 'href';
    if (!shouldRewrite) return rawValue;
    return wrap(resolveUrl(val, base));
  }

  function rewriteOpenTag(token, base) {
    const tm = token.match(/^<\s*([^\s/>]+)/);
    if (!tm) return token;
    const tag = localName(tm[1]);
    const selfClose = /\/\s*>$/.test(token);
    let res = token.replace(/([\w:.-]+)(\s*=\s*)(["'])([\s\S]*?)\3/g, (full, name, eq, quote, val) => {
      const an = localName(name);
      const nv = rewriteAttrValue(tag, an, decodeXmlEntities(val), base);
      return name + eq + quote + nv + quote;
    });
    return res;
  }

  while ((m = tokenRe.exec(src))) {
    const token = m[0];
    if (token.startsWith('<!--') || token.startsWith('<?') || token.startsWith('<!')) { out += token; continue; }
    if (token.startsWith('<![CDATA[')) { out += token; continue; }

    if (!token.startsWith('<')) {
      const top = stack[stack.length - 1];
      if (top && (top.tag === 'baseurl' || top.tag === 'location')) { top.buf += token; continue; }
      out += token; continue;
    }

    if (token.startsWith('</')) {
      const cm = token.match(/^<\/\s*([^\s>]+)/);
      const tag = cm ? localName(cm[1]) : '';
      // ابحث عن إطار مطابق
      let fi = stack.length - 1;
      while (fi >= 0 && stack[fi].tag !== tag) fi--;
      if (fi < 0) { out += token; continue; }
      const frame = stack[fi];
      stack.length = fi;
      if (tag === 'baseurl') {
        const resolved = resolveUrl(decodeXmlEntities(frame.buf), frame.base);
        if (resolved) bases[Math.max(0, frame.depth - 1)] = resolved;
        // لا نُخرج BaseURL (تم طيّه في القاعدة)
      } else if (tag === 'location') {
        out += wrap(resolveUrl(decodeXmlEntities(frame.buf), frame.base)) + token;
      } else {
        out += token;
      }
      continue;
    }

    // وسم افتتاحي
    const om = token.match(/^<\s*([^\s/>]+)/);
    if (!om) { out += token; continue; }
    const tag = localName(om[1]);
    const selfClose = /\/\s*>$/.test(token);
    const depth = stack.length;
    const inherited = baseFor(depth);

    if (tag === 'baseurl' && !selfClose) {
      stack.push({ tag, depth, base: inherited, buf: '' });
      continue; // لا نُخرجه
    }
    if (tag === 'location' && !selfClose) {
      stack.push({ tag, depth, base: inherited, buf: '' });
      out += token;
      continue;
    }
    if (!selfClose) {
      // القاعدة الافتراضية لهذا العنصر وأبنائه
      bases[depth] = inherited;
      stack.push({ tag, depth, base: inherited, buf: null });
    }
    out += rewriteOpenTag(token, inherited);
  }
  return out;
}

// يعيد كتابة قائمة HLS (master أو media): كل URI في الأسطر أو الوسوم (URI="...") إلى wrap(abs).
function rewritePlaylist(text, baseUrl, wrap) {
  const lines = String(text || '').split(/\r?\n/);
  return lines.map((line) => {
    const t = line.trim();
    if (!t) return line;
    if (t.startsWith('#')) {
      if (!/URI="/i.test(line)) return line;
      return line.replace(/(URI=")([^"]+)(")/gi, (full, pre, uri, post) => {
        if (/^(data|skd):/i.test(uri)) return full;
        return pre + wrap(resolveUrl(decodeXmlEntities(uri), baseUrl)) + post;
      });
    }
    return wrap(resolveUrl(t, baseUrl));
  }).join('\n');
}

function parseAttrs(str) {
  const out = {};
  const re = /([\w:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
  let m;
  while ((m = re.exec(String(str || '')))) {
    out[localName(m[1])] = decodeXmlEntities(m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : ''));
  }
  return out;
}

// يستخرج معلومات أول SegmentTemplate/SegmentList مع BaseURL الفعالة (للاستخدام في الفحص).
function extractSegmentInfo(text, manifestUrl) {
  const src = String(text || '');
  const tokenRe = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[^>]+>|[^<]+/g;
  const stack = [];
  const bases = [];
  let m;
  let template = null;
  let segList = null;
  let segBase = null;
  let location = null;
  let firstRep = null;

  function baseFor(depth) {
    for (let d = depth - 1; d >= 0; d--) if (bases[d]) return bases[d];
    return manifestUrl;
  }
  while ((m = tokenRe.exec(src))) {
    const token = m[0];
    if (token.startsWith('<!--') || token.startsWith('<?') || token.startsWith('<!')) continue;
    if (!token.startsWith('<')) {
      const top = stack[stack.length - 1];
      if (top && (top.tag === 'baseurl' || top.tag === 'location')) top.buf = (top.buf || '') + token;
      continue;
    }
    if (token.startsWith('</')) {
      const cm = token.match(/^<\/\s*([^\s>]+)/);
      const tag = cm ? localName(cm[1]) : '';
      let fi = stack.length - 1;
      while (fi >= 0 && stack[fi].tag !== tag) fi--;
      if (fi < 0) continue;
      const frame = stack[fi]; stack.length = fi;
      if (tag === 'baseurl') {
        const resolved = resolveUrl(decodeXmlEntities(frame.buf), frame.base);
        if (resolved) bases[Math.max(0, frame.depth - 1)] = resolved;
      } else if (tag === 'location') {
        const loc = resolveUrl(decodeXmlEntities(frame.buf), frame.base);
        if (loc && !location) location = loc;
      }
      continue;
    }
    const om = token.match(/^<\s*([^\s/>]+)/);
    if (!om) continue;
    const tag = localName(om[1]);
    const selfClose = /\/\s*>$/.test(token);
    const depth = stack.length;
    const inherited = baseFor(depth);
    const attrStr = token.replace(/^<\s*[^\s/>]+/, '').replace(/\/?>$/, '');
    const attrs = parseAttrs(attrStr);

    if (tag === 'baseurl' && !selfClose) { stack.push({ tag, depth, base: inherited, buf: '' }); continue; }
    if (!selfClose) {
      bases[depth] = inherited;
      stack.push({ tag, depth, base: inherited, buf: null });
    }
    if (tag === 'representation' && !firstRep) firstRep = attrs;
    if (tag === 'segmenttemplate' && !template) {
      template = Object.assign({}, attrs, { base: inherited, index: m.index });
    }
    if (tag === 'segmentlist' && !segList) {
      segList = Object.assign({}, attrs, { base: inherited, index: m.index, urls: [], init: null });
    }
    if (tag === 'initialization' && segList && !segList.init) {
      segList.init = { sourceURL: attrs.sourceurl || '', base: inherited };
    }
    if (tag === 'segmenturl' && segList) {
      segList.urls.push({ media: attrs.media || '', index: attrs.index || '', base: inherited });
    }
  }
  return { template, segList, firstRep, location };
}

module.exports = { decodeXmlEntities, resolveUrl, rewriteMpd, rewritePlaylist, parseAttrs, extractSegmentInfo, localName };
