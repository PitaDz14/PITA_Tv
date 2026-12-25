'use strict';
/*
 * استخراج قائمة صفحات elahmad.ru/tv المطلوبة في الموقع:
 *   - كل سيرفر يشير إلى watch-elahmad-popup.html أو watch-elahmad.html (مع url= أو page= أو id=+tpl=).
 *   - أي رابط https://www.elahmad.ru/tv/... في channels.js.
 *   - صفحات config/channels.json (قنوات الفجر ...).
 * المفتاح القياسي (key) هو: مسار الصفحة بعد /tv/ + الاستعلام مرتبًا، مثل: watchtv.php?id=alfajertv
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ELAHMAD_TV = 'https://www.elahmad.ru/tv/';
const TPL = {
  glarb: 'mobiletv/glarb.php?id=',
  radiant: 'radiant.php?id=',
  watchtv: 'watchtv.php?id=',
  algeria: 'algeria_live.php?id=',
  arabic: 'arabic-tv-online.php?id=',
  shahid: 'live/shahid_shaka.php?id=',
};

function cmpPair(a, b) {
  if (a[0] !== b[0]) return a[0] < b[0] ? -1 : 1;
  if (a[1] !== b[1]) return a[1] < b[1] ? -1 : 1;
  return 0;
}

function canonicalKeyFromPage(raw, base) {
  if (!raw || typeof raw !== 'string') return '';
  const s = raw.trim();
  if (!s) return '';
  let u;
  try { u = new URL(s, base || ELAHMAD_TV); } catch (e) { return ''; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  const host = u.hostname.toLowerCase();
  if (host !== 'www.elahmad.ru' && host !== 'elahmad.ru') return '';
  if (!u.pathname.startsWith('/tv/')) return '';
  let p = u.pathname.slice(4).replace(/^\/+/, '');
  if (!p || p.includes('..') || p.includes('//')) return '';
  const q = new URLSearchParams([...u.searchParams.entries()].sort(cmpPair)).toString();
  return p + (q ? '?' + q : '');
}

function pageKeyFromWrapper(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  let u;
  try { u = new URL(s, 'https://site.local/'); } catch (e) { return ''; }
  const file = (u.pathname.split('/').pop() || '').toLowerCase();
  if (file !== 'watch-elahmad-popup.html' && file !== 'watch-elahmad.html') return '';
  const q = u.searchParams;
  const direct = q.get('url') || q.get('src');
  if (direct) {
    const k = canonicalKeyFromPage(direct);
    if (k) return k;
  }
  const page = (q.get('page') || '').trim();
  if (page) {
    const full = /^https?:\/\//i.test(page) ? page : ELAHMAD_TV + page.replace(/^\/+/, '').replace(/^tv\//, '');
    const k = canonicalKeyFromPage(full);
    if (k) return k;
  }
  const id = (q.get('id') || '').trim();
  if (id) {
    const tpl = (q.get('tpl') || 'glarb').trim();
    return canonicalKeyFromPage(ELAHMAD_TV + (TPL[tpl] || TPL.glarb) + encodeURIComponent(id));
  }
  return '';
}

function pageKeyFromServerUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/watch-elahmad(?:-popup)?\.html/i.test(s)) {
    const k = pageKeyFromWrapper(s);
    if (k) return k;
  }
  if (/^https?:\/\/(www\.)?elahmad\.ru\/tv\//i.test(s)) return canonicalKeyFromPage(s);
  return '';
}

function scanChannels(projectRoot, opts) {
  const options = opts || {};
  const found = new Map();
  let seq = 0;
  let rawRefs = 0;

  function addRef(key, ref) {
    if (!key) return;
    rawRefs++;
    let it = found.get(key);
    if (!it) {
      it = {
        key,
        pageUrl: ELAHMAD_TV + key,
        refs: [],
        order: seq++,
        priority: 2,
      };
      found.set(key, it);
    }
    if (ref && !it.refs.some((r) => r.channel === ref.channel && r.serverName === ref.serverName && r.source === ref.source)) {
      it.refs.push(ref);
    }
  }

  // 1) channels.js المحلي + نسخة الموقع المنشور (قد تحمل قنوات مضافة من اللوحة)
  let channels = [];
  const channelSources = [];
  const channelsFile = path.join(projectRoot, 'channels.js');
  try {
    channelSources.push({ source: 'channels.js', text: fs.readFileSync(channelsFile, 'utf8'), orderBase: 0 });
  } catch (e) { /* ignore */ }
  if (typeof options.remoteChannelsText === 'string' && options.remoteChannelsText.length > 100) {
    channelSources.push({ source: 'remote/channels.js', text: options.remoteChannelsText, orderBase: 5000 });
  }
  for (const cs of channelSources) {
    let set = [];
    try {
      const sandbox = {};
      vm.runInNewContext(cs.text + '\n;this.__out = (typeof CHANNELS !== "undefined" ? CHANNELS : []);', sandbox, { timeout: 4000, filename: cs.source });
      set = Array.isArray(sandbox.__out) ? sandbox.__out : [];
    } catch (e) {
      set = [];
    }
    if (cs.source === 'channels.js') channels = set;
    set.forEach((ch, idx) => {
      if (!ch || typeof ch !== 'object') return;
      const groups = Array.isArray(ch.groups) ? ch.groups.map(String) : [];
      const baseRef = {
        channel: String(ch.name || ch.title || ''),
        title: String(ch.title || ch.name || ''),
        groups,
        source: cs.source,
        order: cs.orderBase + idx,
      };
      const servers = Array.isArray(ch.servers) && ch.servers.length
        ? ch.servers
        : (typeof ch.url === 'string' && ch.url ? [{ name: 'Server', url: ch.url, type: ch.type || '' }] : []);
      for (const srv of servers) {
        if (!srv || typeof srv !== 'object') continue;
        const key = pageKeyFromServerUrl(srv.url);
        if (!key) continue;
        addRef(key, { ...baseRef, serverName: String(srv.name || ''), serverType: String(srv.type || '') });
      }
    });
  }

  // 1.b) صفحات إضافية تُمرَّر يدويًا (--extra)
  (options.extraKeys || []).forEach((raw, i) => {
    const s = String(raw || '').trim();
    if (!s) return;
    const key = canonicalKeyFromPage(/^https?:\/\//i.test(s) ? s : ELAHMAD_TV + s.replace(/^\/+/, '').replace(/^tv\//, ''));
    if (!key) return;
    addRef(key, {
      channel: key,
      title: key,
      groups: [],
      source: 'manual',
      order: 20000 + i,
      serverName: 'extra',
      serverType: 'iframe',
    });
  });

  // 2) config/channels.json
  try {
    const cfgFile = path.join(projectRoot, 'config', 'channels.json');
    if (fs.existsSync(cfgFile)) {
      const arr = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
      if (Array.isArray(arr)) {
        arr.forEach((c, i) => {
          if (!c || typeof c !== 'object') return;
          const key = pageKeyFromServerUrl(c.url);
          if (!key) return;
          addRef(key, {
            channel: String(c.name || c.id || ''),
            title: String(c.name || ''),
            groups: ['palestinian'],
            source: 'config/channels.json',
            order: 10000 + i,
            serverName: 'config',
            serverType: 'crypt',
          });
        });
      }
    }
  } catch (e) { /* ignore config errors */ }

  const items = [];
  for (const it of found.values()) {
    const names = [];
    for (const r of it.refs) {
      if (r.channel && !names.includes(r.channel)) names.push(r.channel);
    }
    const groups = [];
    for (const r of it.refs) for (const g of r.groups || []) if (!groups.includes(g)) groups.push(g);
    const isAlfajer = /alfajertv/i.test(it.key);
    const isPal = groups.includes('palestinian');
    it.priority = isAlfajer ? 0 : (isPal ? 1 : 2);
    const siteRef = it.refs.find((r) => r.source === 'channels.js') || it.refs.find((r) => r.source === 'remote/channels.js') || it.refs[0];
    const label = (siteRef && siteRef.channel) || it.key;
    const serverNames = [...new Set(it.refs.map((r) => r.serverName).filter(Boolean))];
    items.push({
      key: it.key,
      pageUrl: it.pageUrl,
      label,
      channelNames: names,
      groups,
      priority: it.priority,
      order: it.order,
      refCount: it.refs.length,
      serverNames,
      sources: [...new Set(it.refs.map((r) => r.source))],
    });
  }
  items.sort((a, b) => (a.priority - b.priority) || (a.order - b.order) || a.key.localeCompare(b.key));

  const channelsWithElahmad = new Set();
  for (const it of found.values()) for (const r of it.refs) if (r.source === 'channels.js' || r.source === 'remote/channels.js') channelsWithElahmad.add(r.channel);
  return {
    items,
    stats: {
      totalPages: items.length,
      pageRefs: rawRefs,
      siteChannels: channelsWithElahmad.size,
      channelsTotal: channels.length,
      alfajerPages: items.filter((i) => i.priority === 0).length,
      palestinianPages: items.filter((i) => i.priority === 1).length,
    },
  };
}

module.exports = {
  ELAHMAD_TV,
  TPL,
  canonicalKeyFromPage,
  pageKeyFromWrapper,
  pageKeyFromServerUrl,
  scanChannels,
};
