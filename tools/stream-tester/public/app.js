/* PITA Stream Tester — واجهة المستخدم (Vanilla JS بدون أي مكتبات خارجية) */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var DEFAULT_PROXY = 'https://pita-proxy.khaled26101992.workers.dev/';

  var state = {
    site: null,
    probe: null,
    probeUrl: '',
    probeKeys: '',
    probeBusy: false,
    health: null,
    playSeq: 0,
    statsTimer: 0,
    genAuto: { id: true, title: true, channelName: true, serverName: true },
    chFilter: '',
    lastPlayedKind: ''
  };

  /* ------------------------------ عناصر الصفحة ------------------------------ */
  var el = {};
  [
    'urlInput', 'keysInput', 'proxyInput', 'timeoutSelect', 'btnProbe', 'btnPreviewTop', 'btnPaste', 'btnClear',
    'probeMsg', 'samplesBox', 'recSection', 'recBox', 'recIcon', 'recLabel', 'recDetail', 'btnUseRec',
    'resDirectBody', 'resDirectBadge', 'resWorkerBody', 'resWorkerBadge',
    'prevMode', 'prevType', 'btnPlay', 'btnStop', 'video', 'videoOverlay', 'videoOverlayText', 'videoStats', 'previewLog',
    'genKindServer', 'genKindChannel', 'wrapChannelExisting', 'wrapChannelNew', 'wrapServerName',
    'genChannelSearch', 'genChannelSelect', 'genNewChannelName', 'genGroups', 'genIcon', 'groupsList',
    'genServerName', 'genId', 'genIdWarn', 'genTitle', 'genManifest', 'genKeys', 'genDirect', 'genBump', 'genOverwrite',
    'snippetDash', 'snippetChannels', 'btnSaveSite', 'genResult',
    'siteSummary', 'verChips', 'dashTable', 'dashCount', 'channelsTable', 'channelsCount', 'channelFilter', 'onlyServers', 'btnRefreshSite',
    'healthChip', 'healthDot', 'rootChip', 'toolVersion', 'serverDown'
  ].forEach(function (id) { el[id] = $(id); });

  /* --------------------------------- أدوات --------------------------------- */
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(2) + ' MB';
  }
  function fmtMs(ms) { return ms ? (ms >= 1000 ? (ms / 1000).toFixed(2) + 's' : Math.round(ms) + 'ms') : '—'; }
  function nowTime() { return new Date().toLocaleTimeString('en-GB', { hour12: false }); }
  function log(text, cls) {
    var line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = '[' + nowTime() + '] ' + text;
    el.previewLog.appendChild(line);
    el.previewLog.scrollTop = el.previewLog.scrollHeight;
    while (el.previewLog.childNodes.length > 300) el.previewLog.removeChild(el.previewLog.firstChild);
  }
  function showMsg(kind, text) {
    el.probeMsg.hidden = false;
    el.probeMsg.className = 'inline-msg ' + (kind || 'info');
    el.probeMsg.textContent = text;
  }
  function hideMsg() { el.probeMsg.hidden = true; el.probeMsg.textContent = ''; }
  function setBusy(btn, busy) {
    btn.classList.toggle('busy', !!busy);
    btn.disabled = !!busy;
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function setOverlay(text, isError) {
    if (text === null) { el.videoOverlay.classList.add('hidden'); return; }
    el.videoOverlay.classList.remove('hidden');
    el.videoOverlay.classList.toggle('error', !!isError);
    el.videoOverlayText.textContent = text;
  }

  /* ------------------------------ الخادم المحلي ------------------------------ */
  function loadHealth() {
    return fetch('/api/health').then(function (r) { return r.json(); }).then(function (h) {
      state.health = h;
      el.healthChip.className = 'chip ok';
      el.healthChip.lastChild.textContent = ' الخادم المحلي يعمل';
      el.rootChip.textContent = h.root;
      el.rootChip.title = 'مجلد المشروع: ' + h.root;
      el.toolVersion.textContent = 'v' + h.version;
      if (!el.proxyInput.value) el.proxyInput.value = h.proxyBase || DEFAULT_PROXY;
      if (!el.proxyInput.value) el.proxyInput.value = DEFAULT_PROXY;
      el.serverDown.hidden = true;
    }).catch(function () {
      el.healthChip.className = 'chip bad';
      el.healthChip.lastChild.textContent = ' الخادم غير متصل';
      el.serverDown.hidden = false;
      throw new Error('health failed');
    });
  }

  function refreshSite() {
    return fetch('/api/site/info').then(function (r) { return r.json(); }).then(function (site) {
      if (!site || !site.ok) {
        if (site && site.errors && site.errors.length) showMsg('err', site.errors.join(' | '));
      }
      applySite(site);
      return site;
    }).catch(function (e) {
      el.siteSummary.textContent = 'تعذّر قراءة حالة الموقع: ' + (e.message || e);
    });
  }

  function applySite(site) {
    state.site = site;
    if (!site) return;
    if (site.root) { el.rootChip.textContent = site.root; el.rootChip.title = 'مجلد المشروع: ' + site.root; }
    if (!el.proxyInput.value) el.proxyInput.value = site.proxyBase || DEFAULT_PROXY;

    // الإصدارات
    var v = site.versions || {};
    var chips = [];
    if (v.channels != null) chips.push('channels.js?v=' + v.channels);
    if (v.dash != null) chips.push('dash-channels.js?v=' + v.dash);
    if (v.clearkey != null) chips.push('clearkey-player.js?v=' + v.clearkey);
    if (v.cache != null) chips.push('sw.js: pita-tv-v' + v.cache);
    el.verChips.innerHTML = chips.map(function (c) { return '<span class="chip mono" dir="ltr">' + esc(c) + '</span>'; }).join('');

    var ckChannels = (site.channels || []).filter(function (c) { return c.clearkey; }).length;
    el.siteSummary.innerHTML =
      '<span class="stat-pill">القنوات: <b>' + (site.counts ? site.counts.channels : site.channels.length) + '</b></span>' +
      '<span class="stat-pill">قنوات فيها سيرفرات: <b>' + (site.counts ? site.counts.withServers : 0) + '</b></span>' +
      '<span class="stat-pill">قنوات ClearKey: <b>' + ckChannels + '</b></span>' +
      '<span class="stat-pill">إعدادات MPD في dash-channels: <b>' + (site.counts ? site.counts.dashIds : site.dashIds.length) + '</b></span>';

    renderSamples();
    renderGroupOptions();
    renderGenChannels();
    renderDashTable();
    renderChannelsTable();
    updateGenSnippets();
  }

  /* ------------------------------ عينات جاهزة ------------------------------ */
  function renderSamples() {
    var box = el.samplesBox;
    box.innerHTML = '';
    var ids = (state.site && state.site.dashIds) || [];
    if (!ids.length) { box.innerHTML = '<span class="muted">لا توجد إعدادات ClearKey في dash-channels.js.</span>'; return; }
    ids.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sample-chip' + (d.direct ? ' direct dir-badge' : '');
      b.title = d.direct ? 'direct: true — اتصال مباشر بدون Worker' : 'يمر عبر Cloudflare Worker';
      b.textContent = d.id + ' — ' + d.title;
      b.addEventListener('click', function () {
        fillProbeFields(d.manifest_url, d.keysText || (d.kid ? d.kid + ':' + d.key : ''), d.title, d.direct, d.id);
      });
      box.appendChild(b);
    });
  }

  function clearResults() {
    el.recSection.hidden = true;
    state.probe = null; state.probeUrl = '';
  }

  function fillProbeFields(url, keys, title, direct, suggestedId) {
    el.urlInput.value = url || '';
    el.keysInput.value = keys || '';
    hideMsg();
    clearResults();
    fillGeneratorFrom({ url: url, keys: keys, title: title, direct: !!direct, suggestedId: suggestedId });
    log('تمت تعبئة الحقول من: ' + (title || url));
  }

  function fillGeneratorFrom(data) {
    if (!data) return;
    if (el.genId && (state.genAuto.id || !el.genId.value)) {
      el.genId.value = uniqueId(data.suggestedId || deriveIdFromUrl(data.url, data.direct));
      state.genAuto.id = true;
    }
    if (state.genAuto.title || !el.genTitle.value) {
      el.genTitle.value = data.title || el.genId.value;
      state.genAuto.title = true;
    }
    if (state.genAuto.channelName || !el.genNewChannelName.value) {
      el.genNewChannelName.value = data.title || el.genTitle.value || el.genId.value;
      state.genAuto.channelName = true;
    }
    if (state.genAuto.serverName || !el.genServerName.value) {
      el.genServerName.value = data.direct ? 'Direct ClearKey' : 'ClearKey DASH';
      state.genAuto.serverName = true;
    }
    el.genManifest.value = data.url || '';
    el.genKeys.value = data.keys || '';
    el.genDirect.checked = !!data.direct;
    updateGenSnippets();
  }

  function sanitizeId(s) {
    var out = String(s || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-');
    if (out.length < 2) out = (out || 'ch') + '-ck';
    return out.slice(0, 36).replace(/[-_]+$/g, '') || 'ch-ck';
  }

  function uniqueId(base) {
    var id = sanitizeId(base);
    var existing = {};
    ((state.site && state.site.dashIds) || []).forEach(function (d) { existing[d.id] = true; });
    if (!existing[id]) return id;
    for (var i = 2; i < 1000; i++) {
      var cand = id + '-' + i;
      if (!existing[cand]) return cand;
    }
    return id + '-' + Date.now();
  }

  function deriveIdFromUrl(url, direct) {
    try {
      var u = new URL(url);
      var labels = u.hostname.replace(/^www\./i, '').split('.');
      var base = labels.length >= 2 ? labels[labels.length - 2] : labels[0];
      base = sanitizeId(base);
      if (direct) base += '-direct';
      return base;
    } catch (e) { return direct ? 'stream-direct' : 'stream-ck'; }
  }

  function deriveTitleFromUrl(url) {
    try {
      var u = new URL(url);
      return u.hostname.replace(/^www\./i, '') || 'ClearKey DASH';
    } catch (e) { return 'ClearKey DASH'; }
  }

  /* --------------------------------- الفحص --------------------------------- */
  function probeNow() {
    if (state.probeBusy) return Promise.resolve(null);
    var url = el.urlInput.value.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      showMsg('err', 'أدخل رابطًا صالحًا يبدأ بـ http:// أو https://');
      el.urlInput.focus();
      return Promise.resolve(null);
    }
    var keys = el.keysInput.value.trim();
    var proxy = el.proxyInput.value.trim() || DEFAULT_PROXY;
    var timeout = parseInt(el.timeoutSelect.value, 10) || 20000;
    state.probeBusy = true;
    setBusy(el.btnProbe, true);
    showMsg('info', 'جارٍ فحص الرابط مباشرةً وعبر Cloudflare Worker… (قد يستغرق حتى ' + Math.round((timeout * 2 + 5000) / 1000) + ' ثانية)');
    return fetch('/api/probe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url, clear_key: keys, proxy_base: proxy, timeout_ms: timeout })
    }).then(function (r) {
      return r.json().then(function (data) { return { status: r.status, data: data }; });
    }).then(function (res) {
      if (res.status !== 200 || !res.data.ok) throw new Error(res.data && res.data.error ? res.data.error : 'HTTP ' + res.status);
      var data = res.data;
      state.probe = data;
      state.probeUrl = url;
      state.probeKeys = keys;
      renderProbe(data);
      showMsg(res.data.summary && (res.data.summary.directOk || res.data.summary.workerOk) ? 'ok' : 'err',
        'انتهى الفحص — النوع: ' + (data.type || 'غير معروف') + ' — ' + (data.recommendation ? data.recommendation.label : ''));
      // تعبئة المولّد تلقائيًا إن كان فارغًا أو تلقائيًا
      var keysText = keys;
      if (!keysText && data.keys && data.keys.provided && data.keys.provided.length) {
        keysText = data.keys.provided.map(function (k) { return k.kid + ':' + k.key; }).join(', ');
      }
      fillGeneratorFrom({
        url: url,
        keys: keysText,
        title: state.genAuto.title || !el.genTitle.value ? deriveTitleFromUrl(url) : el.genTitle.value,
        direct: !!(data.recommendation && data.recommendation.prefer === 'direct'),
        suggestedId: deriveIdFromUrl(url, !!(data.recommendation && data.recommendation.prefer === 'direct'))
      });
      return data;
    }).catch(function (e) {
      showMsg('err', 'تعذّر الفحص: ' + (e.message || e));
      return null;
    }).then(function (data) {
      state.probeBusy = false;
      setBusy(el.btnProbe, false);
      return data;
    });
  }

  function badgeHtml(cls, text) { return '<span class="badge ' + cls + '">' + esc(text) + '</span>'; }
  function kv(label, valueHtml) { return '<dt>' + esc(label) + '</dt><dd>' + valueHtml + '</dd>'; }
  function tagsHtml(list, cls) {
    return (list || []).map(function (t) { return '<span class="tag ' + (cls || '') + '">' + esc(t) + '</span>'; }).join(' ');
  }
  function testLineHtml(t) {
    if (!t) return '<span class="muted">—</span>';
    if (t.error && !t.status) return '<span class="tag bad">فشل</span> ' + esc(t.error);
    var ok = t.ok ? '<span class="tag ok">✓ يعمل</span>' : '<span class="tag bad">✗ فشل</span>';
    var parts = ['HTTP ' + (t.status || '?'), fmtBytes(t.bytes), t.sniff || '', t.ms ? fmtMs(t.ms) : ''].filter(Boolean);
    var out = ok + ' <span class="muted">' + esc(parts.join(' • ')) + '</span>';
    if (t.error && t.status) out += '<br><span class="muted">' + esc(t.error) + '</span>';
    if (t.kid) out += '<br><span class="muted">KID من init:</span> <code dir="ltr">' + esc(t.kid) + '</code>';
    return out;
  }

  function renderResultCard(which, r) {
    var body = el[which + 'Body'];
    var badge = el[which + 'Badge'];
    if (!r) { body.innerHTML = '<span class="muted">—</span>'; badge.className = 'badge'; badge.textContent = '—'; return; }

    var badgeCls, badgeText;
    if (r.httpOk && r.ok) { badgeCls = 'ok'; badgeText = '✓ يعمل'; }
    else if (r.httpOk) { badgeCls = 'bad'; badgeText = '✗ فشل التحقق'; }
    else { badgeCls = 'bad'; badgeText = '✗ فشل'; }
    if (which === 'resWorker' && !r.httpOk && r.status === 403) { badgeCls = 'warn'; badgeText = 'محجوب (403)'; }
    badge.className = 'badge ' + badgeCls;
    badge.textContent = badgeText;

    var h = [];
    h.push('<dl class="kv">');
    h.push(kv('الحالة', (r.httpOk ? '<span class="tag ok">HTTP ' + esc(r.status) + '</span>' : '<span class="tag bad">' + esc(r.status ? 'HTTP ' + r.status + ' ' + (r.statusText || '') : 'فشل الاتصال') + '</span>') +
      ' <span class="muted">' + esc(fmtMs(r.ms) + ' • ' + fmtBytes(r.bytes) + (r.totalBytes && r.totalBytes !== r.bytes ? ' من ' + fmtBytes(r.totalBytes) : '')) + '</span>'));
    var c = r.cors || {};
    h.push(kv('CORS', c.present
      ? '<code dir="ltr">' + esc(c.acao) + '</code> ' + (c.siteOk ? '<span class="tag ok">يسمح للموقع</span>' : '<span class="tag bad">لا يسمح لـ pitadz14.github.io</span>')
      : '<span class="tag warn">لا يوجد Access-Control-Allow-Origin</span>'));
    if (r.contentType) h.push(kv('Content-Type', '<code dir="ltr">' + esc(r.contentType) + '</code>'));
    h.push(kv('النوع المكتشف', '<span class="tag ' + (r.kind && r.kind !== 'unknown' && r.kind !== 'html' ? 'ok' : 'warn') + '">' + esc(r.kind || 'unknown') + '</span>'));
    if (r.finalUrl && r.finalUrl !== r.requestedUrl) h.push(kv('العنوان النهائي', '<code dir="ltr">' + esc(r.finalUrl) + '</code>'));
    h.push('</dl>');

    var d = r.detail;
    if (r.kind === 'mpd' && d) {
      h.push('<div class="res-section-title">تفاصيل DASH / MPD</div><dl class="kv">');
      h.push(kv('نوع MPD', esc(d.mpdType || '—') + (d.duration ? ' • المدة: ' + esc(d.duration) : '') + (d.minUpdatePeriod ? ' • تحديث: ' + esc(d.minUpdatePeriod) : '')));
      h.push(kv('التمثيلات', esc(String(d.representations || 0)) + ' تمثيل' + (d.resolutions && d.resolutions.length ? ' <span class="res-tags">' + tagsHtml(d.resolutions) + '</span>' : '')));
      if (d.codecs && d.codecs.length) h.push(kv('الترميز', '<span class="res-tags">' + tagsHtml(d.codecs) + '</span>'));
      h.push(kv('أنظمة الحماية', d.drmKinds && d.drmKinds.length ? '<span class="res-tags">' + tagsHtml(d.drmKinds, d.drmKinds.some(function (k) { return k === 'ClearKey'; }) ? 'ok' : 'warn') + '</span>' : 'بدون ContentProtection'));
      h.push(kv('KID في MPD', d.defaultKidRaw ? '<code dir="ltr">' + esc(d.defaultKidRaw) + '</code>' : '<span class="muted">غير موجود (مثل StarzPlay — يُقرأ من init)</span>'));
      h.push(kv('KID من init', d.detectedKid ? '<code dir="ltr">' + esc(d.detectedKid) + '</code>' : '<span class="muted">—</span>'));
      var km = d.keyMatch;
      var kmHtml = km === true ? '<span class="tag ok">✓ المفتاح المُدخل يطابق KID</span>'
        : km === false ? '<span class="tag bad">✗ المفتاح المُدخل لا يطابق KID</span>'
          : '<span class="muted">لم يُتحقق (أدخل مفتاح ClearKey)</span>';
      h.push(kv('مطابقة المفتاح', kmHtml));
      h.push(kv('مقطع init', testLineHtml(d.initTest)));
      h.push(kv('أول مقطع', testLineHtml(d.segmentTest)));
      h.push('</dl>');
    }

    if (r.kind === 'hls' && d) {
      h.push('<div class="res-section-title">تفاصيل HLS</div><dl class="kv">');
      h.push(kv('نوع القائمة', d.master ? 'قائمة رئيسية (Master) — ' + (d.variants ? d.variants.length : 0) + ' مسار' : 'قائمة وسائط (Media)'));
      if (d.variants && d.variants.length) {
        h.push(kv('المسارات', d.variants.slice(0, 8).map(function (v) {
          return '<span class="tag">' + esc((v.resolution || '؟') + ' • ' + Math.round((v.bandwidth || 0) / 1000) + 'kbps' + (v.codecs ? ' • ' + v.codecs : '')) + '</span>';
        }).join(' ')));
      }
      if (d.media) {
        var med = d.media;
        h.push(kv('القائمة', esc(String(med.segments)) + ' مقطع • ' + (med.live ? 'مباشر (Live)' : 'مسجّل (VOD)') + (med.targetDuration ? ' • مدة المقطع ' + esc(med.targetDuration) + 'ث' : '') + (med.encryption && med.encryption.methods.length ? ' • تشفير: ' + tagsHtml(med.encryption.methods, 'warn') : ' • بدون تشفير')));
        if (med.variant) h.push(kv('الجودة المفحوصة', esc(med.variant.resolution || '—') + ' • ' + Math.round((med.variant.bandwidth || 0) / 1000) + ' kbps'));
      }
      if (d.variantCors) h.push(kv('CORS قائمة الجودة', d.variantCors.present ? '<code dir="ltr">' + esc(d.variantCors.acao) + '</code> ' + (d.variantCors.siteOk ? '<span class="tag ok">يسمح للموقع</span>' : '<span class="tag bad">ممنوع</span>') : '<span class="tag warn">غير موجود</span>'));
      h.push(kv('مقطع init/Map', testLineHtml(d.initTest)));
      h.push(kv('أول مقطع', testLineHtml(d.segmentTest)));
      h.push('</dl>');
    }

    if (r.kind === 'ts' && d) {
      h.push('<div class="res-section-title">تفاصيل MPEG-TS</div><dl class="kv">');
      h.push(kv('تزامن 0x47', d.syncOk ? '<span class="tag ok">✓ صالح</span> (' + esc(String(d.syncPackets)) + '/' + esc(String(d.packets)) + ' حزمة)' : '<span class="tag bad">✗ غير صالح</span>'));
      h.push(kv('أول البايتات', '<code dir="ltr">' + esc(d.firstBytesHex || '') + '</code>'));
      h.push('</dl>');
    }
    if (r.kind === 'flv' && d) {
      h.push('<div class="res-section-title">تفاصيل FLV</div><dl class="kv">');
      h.push(kv('التوقيع', d.signatureOk ? '<span class="tag ok">✓ FLV</span>' : '<span class="tag bad">✗ غير صالح</span>'));
      h.push(kv('النوع', esc(d.sniff || '')));
      h.push('</dl>');
    }

    if (r.error) h.push('<div class="res-error">⚠️ ' + esc(r.error) + '</div>');
    if (r.warnings && r.warnings.length) {
      h.push('<div class="res-warn"><b>ملاحظات:</b><ul>' + r.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>');
    }
    body.innerHTML = h.join('');
  }

  function renderProbe(data) {
    el.recSection.hidden = false;
    var rec = data.recommendation || {};
    el.recBox.className = 'rec-banner ' + (rec.mode === 'none' ? 'bad' : (rec.mode === 'direct-local' || rec.mode === 'either' ? 'warn' : 'good'));
    el.recIcon.textContent = rec.mode === 'none' ? '❌' : (rec.mode === 'direct-local' ? '⚠️' : (rec.mode === 'either' ? '✅' : '✅'));
    el.recLabel.textContent = rec.label || '—';
    el.recDetail.textContent = rec.detail || '';
    renderResultCard('resDirect', data.direct);
    renderResultCard('resWorker', data.worker);
  }

  function applyProbeToGenerator() {
    var d = state.probe;
    if (!d) { showMsg('info', 'افحص رابطًا أولًا ثم اضغط «استخدم النتيجة في المولّد».'); return; }
    var keys = el.keysInput.value.trim();
    if (!keys && d.keys && d.keys.provided) keys = d.keys.provided.map(function (k) { return k.kid + ':' + k.key; }).join(', ');
    state.genAuto.id = true; state.genAuto.title = true; state.genAuto.channelName = true;
    fillGeneratorFrom({
      url: d.url, keys: keys,
      title: deriveTitleFromUrl(d.url),
      direct: !!(d.recommendation && d.recommendation.prefer === 'direct'),
      suggestedId: deriveIdFromUrl(d.url, !!(d.recommendation && d.recommendation.prefer === 'direct'))
    });
    el.genResult.hidden = true;
    el.genManifest.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* -------------------------------- المعاينة -------------------------------- */
  function guessKindFromUrl(url) {
    var s = String(url || '').toLowerCase();
    if (/\.m3u8(\?|#|$)/.test(s) || /m3u8/.test(s)) return 'hls';
    if (/\.mpd(\?|#|$)/.test(s) || /dash\+xml|\.mpd/.test(s)) return 'mpd';
    if (/\.flv(\?|#|$)/.test(s)) return 'flv';
    return 'ts';
  }

  function stopStats() {
    if (state.statsTimer) { clearInterval(state.statsTimer); state.statsTimer = 0; }
  }

  function startStats() {
    stopStats();
    var update = function () {
      var v = el.video;
      var buf = 0;
      try { if (v.buffered && v.buffered.length) buf = Math.max(0, v.buffered.end(v.buffered.length - 1) - v.currentTime); } catch (e) { buf = 0; }
      el.videoStats.textContent = 't=' + v.currentTime.toFixed(1) + 's  rs=' + v.readyState + '  paused=' + v.paused +
        '  ' + (v.videoWidth || 0) + 'x' + (v.videoHeight || 0) + '  buffer=' + buf.toFixed(1) + 's';
    };
    update();
    state.statsTimer = setInterval(update, 500);
  }

  // استبدال عنصر <video> بنسخة جديدة تمامًا عند الإيقاف: يضمن تنظيف جلسات MSE/EME
  // (Shaka ClearKey / hls.js / mpegts.js) وعدم تعارض مشغّل جديد مع بقايا المشغّل السابق.
  function resetVideoElement() {
    var old = el.video;
    if (!old || !old.parentNode) return;
    try { old.pause(); old.removeAttribute('src'); old.load(); } catch (e) { /* ignore */ }
    var fresh = document.createElement('video');
    fresh.id = 'video';
    fresh.controls = true;
    fresh.muted = true;
    fresh.playsInline = true;
    fresh.setAttribute('playsinline', '');
    fresh.setAttribute('webkit-playsinline', '');
    fresh.preload = 'none';
    old.parentNode.replaceChild(fresh, old);
    el.video = fresh;
    bindVideoEvents();
  }

  function stopPreview(showIdleText) {
    state.playSeq++;
    stopStats();
    var p = state.player || {};
    if (p.hls) { try { p.hls.destroy(); } catch (e) { /* ignore */ } }
    if (p.mpegts) { try { p.mpegts.pause(); p.mpegts.unload(); p.mpegts.detachMediaElement(); p.mpegts.destroy(); } catch (e) { /* ignore */ } }
    if (p.ck) { try { p.ck.destroy(); } catch (e) { /* ignore */ } }
    if (p.shaka) { try { p.shaka.destroy(); } catch (e) { /* ignore */ } }
    state.player = {};
    state.lastPlayedKind = '';
    state.wasPlaying = false;
    resetVideoElement();
    el.btnStop.disabled = true;
    el.videoStats.textContent = '—';
    if (showIdleText !== false) setOverlay('اضغط «تشغيل المعاينة» لبدء التجربة');
  }

  function tryPlay() {
    var p;
    try { p = el.video.play(); } catch (e) { p = null; }
    if (p && p.catch) {
      p.catch(function (err) {
        if (err && err.name === 'NotAllowedError') {
          el.video.muted = true;
          try { var p2 = el.video.play(); if (p2 && p2.catch) p2.catch(function () {}); } catch (e) { /* ignore */ }
        } else if (err) {
          log('play(): ' + (err.message || err), 'w');
        }
      });
    }
  }

  function previewPlay() {
    var url = el.urlInput.value.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) { showMsg('err', 'أدخل رابطًا صالحًا أولًا.'); return Promise.resolve(); }
    var needProbe = !(state.probe && state.probeUrl === url && state.probeKeys === el.keysInput.value.trim());
    var pre = Promise.resolve(state.probe && state.probeUrl === url ? state.probe : null);
    if (needProbe && (el.prevMode.value === 'auto' || el.prevType.value === 'auto')) {
      setOverlay('جارٍ فحص الرابط قبل التشغيل…');
      pre = probeNow();
    }
    return pre.then(function (pdata) {
      if ((el.prevMode.value === 'auto' || el.prevType.value === 'auto') && (!pdata || pdata.url !== url)) {
        if (!pdata) { setOverlay('تعذّر فحص الرابط — راجع الرسالة أعلاه', true); return; }
      }
      stopPreview(false);
      var mySeq = state.playSeq;
      var CK = window.PitaClearKeyPlayer;
      var proxy = el.proxyInput.value.trim() || DEFAULT_PROXY;
      var keysObj = CK ? CK.normalizeClearKeys(el.keysInput.value) : {};
      var keysText = Object.keys(keysObj).map(function (k) { return k + ':' + keysObj[k]; }).join(', ');

      var mode = el.prevMode.value;
      if (mode === 'auto') {
        var rec = pdata && pdata.recommendation;
        if (rec && rec.prefer === 'direct') {
          mode = (pdata && pdata.direct && pdata.direct.cors && pdata.direct.cors.siteOk) ? 'direct-browser' : 'relay-direct';
        } else if (pdata && pdata.summary && pdata.summary.workerOk) {
          mode = 'relay-worker';
        } else {
          mode = 'relay-direct';
        }
      }
      var kind = el.prevType.value;
      if (kind === 'auto') {
        var ptype = pdata && pdata.type;
        kind = (ptype && ['ts', 'hls', 'mpd', 'flv'].indexOf(ptype) >= 0) ? ptype : guessKindFromUrl(url);
      }

      var finalUrl = url;
      if (mode === 'relay-direct') {
        finalUrl = location.origin + '/api/relay?mode=direct&url=' + encodeURIComponent(url) + '&proxy_base=' + encodeURIComponent(proxy);
      } else if (mode === 'relay-worker') {
        finalUrl = location.origin + '/api/relay?mode=worker&url=' + encodeURIComponent(url) + '&proxy_base=' + encodeURIComponent(proxy);
      }

      state.player = {};
      state.lastPlayedKind = kind;
      el.genResult.hidden = true;
      el.btnStop.disabled = false;
      setOverlay('جارٍ تحميل البث (' + kind.toUpperCase() + ')…');
      log('▶ تشغيل [' + kind + '] — ' + (mode === 'direct-browser' ? 'مباشر من المتصفح' : mode === 'relay-worker' ? 'وسيط محلي + Cloudflare Worker' : 'وسيط محلي → المصدر مباشرةً'));
      log('   ' + finalUrl.slice(0, 240));
      el.video.muted = true;
      el.video.controls = true;

      if (kind === 'hls') {
        if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({ enableWorker: true, lowLatencyMode: false, backBufferLength: 30 });
          state.player.hls = hls;
          hls.on(window.Hls.Events.MANIFEST_PARSED, function (ev, data) {
            if (mySeq !== state.playSeq) return;
            log('HLS: تم قراءة القائمة (' + ((data && data.levels) ? data.levels.length : 0) + ' مستوى)', 's');
            tryPlay();
          });
          hls.on(window.Hls.Events.ERROR, function (ev, data) {
            if (mySeq !== state.playSeq || !data) return;
            var detail = data.details || '';
            var code = data.response && data.response.code ? ' HTTP ' + data.response.code : '';
            if (data.fatal) {
              log('HLS خطأ قاتل: ' + data.type + ' / ' + detail + code, 'e');
              setOverlay('فشل تشغيل HLS: ' + detail + code, true);
              try { hls.destroy(); } catch (e) { /* ignore */ }
              if (state.player.hls === hls) state.player.hls = null;
            } else {
              log('HLS: ' + detail + code, 'w');
            }
          });
          hls.loadSource(finalUrl);
          hls.attachMedia(el.video);
        } else if (el.video.canPlayType('application/vnd.apple.mpegurl')) {
          el.video.src = finalUrl;
          tryPlay();
        } else {
          log('HLS غير مدعوم في هذا المتصفح', 'e');
          setOverlay('HLS غير مدعوم في هذا المتصفح', true);
        }
        return;
      }

      if (kind === 'ts' || kind === 'flv') {
        if (!window.mpegts) { log('مكتبة mpegts.js غير محمّلة', 'e'); setOverlay('مكتبة mpegts.js غير محمّلة', true); return; }
        var mt = window.mpegts.createPlayer({
          type: kind === 'flv' ? 'flv' : 'mpegts',
          isLive: true,
          hasAudio: true,
          hasVideo: true,
          url: finalUrl
        }, {
          enableWorker: false,
          enableStashBuffer: false,
          stashInitialSize: 128,
          liveBufferLatencyChasing: true,
          autoCleanupSourceBuffer: true,
          lazyLoad: false
        });
        state.player.mpegts = mt;
        mt.on(window.mpegts.Events.ERROR, function (type, detail, info) {
          if (mySeq !== state.playSeq) return;
          log('mpegts خطأ: ' + type + ' / ' + detail + (info && info.msg ? ' — ' + info.msg : ''), 'e');
          if (type === 'NetworkError' || type === 'MediaError' || (info && info.code === 404)) {
            setOverlay('فشل تشغيل البث: ' + detail, true);
          }
        });
        mt.on(window.mpegts.Events.LOADING_COMPLETE, function () {
          if (mySeq === state.playSeq) log('mpegts: اكتمل التحميل', 'w');
        });
        mt.attachMediaElement(el.video);
        mt.load();
        tryPlay();
        return;
      }

      if (kind === 'mpd') {
        if (!CK) { log('وحدة clearkey-player.js غير محمّلة', 'e'); setOverlay('وحدة clearkey-player.js غير محمّلة', true); return; }
        if (keysText) {
          CK.create({
            video: el.video,
            config: { title: 'معاينة', manifest_url: finalUrl, clear_key: keysText, direct: true },
            onLoaded: function (c) {
              if (mySeq !== state.playSeq) { try { c.destroy(); } catch (e) { /* ignore */ } return; }
              state.player.ck = c;
              log('DASH: تم تحميل الـ manifest — keySystem=' + (c.keySystem || '—') + ' • tracks=' + (c.tracks ? c.tracks.length : 0), 's');
              tryPlay();
            },
            onError: function (message) {
              if (mySeq !== state.playSeq) return;
              log('DASH خطأ أثناء التشغيل: ' + message, 'e');
              setOverlay('خطأ أثناء التشغيل: ' + message, true);
            }
          }).catch(function (e) {
            if (mySeq !== state.playSeq || (e && e.code === 'cancelled')) return;
            log('DASH فشل: ' + (e && (e.friendlyMessage || e.message) || e), 'e');
            setOverlay((e && (e.friendlyMessage || e.message)) || 'فشل تشغيل البث المشفّر', true);
          });
        } else {
          CK.loadShaka().then(function (shaka) {
            if (mySeq !== state.playSeq) return null;
            var player = new shaka.Player();
            state.player.shaka = player;
            player.addEventListener('error', function (ev) {
              if (mySeq !== state.playSeq) return;
              log('Shaka: ' + (ev && ev.detail && ev.detail.message ? ev.detail.message : 'خطأ'), 'e');
            });
            return player.attach(el.video).then(function () {
              player.configure({ streaming: { retryParameters: { maxAttempts: 2, baseDelay: 500, backoffFactor: 1.5, timeout: 20000 } } });
              return player.load(finalUrl);
            }).then(function () {
              if (mySeq !== state.playSeq) { try { player.destroy(); } catch (e) { /* ignore */ } return; }
              log('DASH (MPD بدون مفاتيح ClearKey): تم التحميل — إن كان مشفّرًا أضف المفتاح', 's');
              tryPlay();
            }).catch(function (err) {
              if (mySeq !== state.playSeq) return;
              log('Shaka فشل: ' + (err && (err.message || err.code) || err), 'e');
              setOverlay('فشل تشغيل MPD: ' + (err && (err.message || err.code) || err) + ' — إن كان البث مشفّرًا فأدخل مفتاح ClearKey.', true);
            });
          }).catch(function (err) {
            if (mySeq !== state.playSeq) return;
            log('تعذّر تحميل Shaka: ' + (err && err.message || err), 'e');
            setOverlay('تعذّر تحميل مكتبة Shaka Player', true);
          });
        }
        return;
      }

      log('نوع بث غير معروف: ' + kind, 'e');
      setOverlay('نوع بث غير معروف', true);
    });
  }

  function bindVideoEvents() {
    var v = el.video;
    v.addEventListener('playing', function () {
      if (!state.player || !state.lastPlayedKind) return;
      setOverlay(null);
      startStats();
      if (!state.wasPlaying) {
        state.wasPlaying = true;
        log('● يعمل الآن — ' + v.videoWidth + 'x' + v.videoHeight + ' • ' + (v.muted ? 'الصوت مكتوم (اضغط زر الصوت في المشغّل)' : 'الصوت يعمل'), 's');
      }
    });
    v.addEventListener('waiting', function () {
      if (state.lastPlayedKind) { state.wasPlaying = false; setOverlay('جارٍ إعادة التخزين المؤقت…'); log('… انتظار بيانات إضافية', 'w'); }
    });
    v.addEventListener('stalled', function () { if (state.lastPlayedKind) log('⚠ توقّف مؤقت في وصول البيانات (stalled)', 'w'); });
    v.addEventListener('ended', function () { if (state.lastPlayedKind) { log('انتهى البث', 'w'); setOverlay('انتهى البث'); stopStats(); } });
    v.addEventListener('error', function () {
      if (!state.lastPlayedKind) return;
      var err = v.error;
      var msg = err ? ('كود ' + err.code + (err.message ? ' — ' + err.message : '')) : 'خطأ غير معروف';
      log('عنصر الفيديو: ' + msg, 'e');
      setOverlay('تعذّر تشغيل الفيديو (' + msg + ')', true);
    });
  }

  /* ------------------------------- المولّد ------------------------------- */
  function normalizeKeysClient(raw) {
    var CK = window.PitaClearKeyPlayer;
    if (CK && CK.normalizeClearKeys) return CK.normalizeClearKeys(raw);
    return {};
  }

  function currentGenData() {
    var kind = el.genKindChannel.checked ? 'channel' : 'server';
    var keysObj = normalizeKeysClient(el.genKeys.value);
    return {
      kind: kind,
      id: el.genId.value.trim().toLowerCase(),
      title: el.genTitle.value.trim(),
      manifest_url: el.genManifest.value.trim(),
      clear_key_raw: el.genKeys.value.trim(),
      keysObj: keysObj,
      direct: el.genDirect.checked,
      channelName: el.genChannelSelect.value,
      newChannelName: el.genNewChannelName.value.trim(),
      serverName: el.genServerName.value.trim() || 'ClearKey DASH',
      groups: el.genGroups.value.split(/[\s,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
      icon: el.genIcon.value.trim()
    };
  }

  function buildSnippets(data) {
    var eol = '\n';
    var dash = [];
    var kids = Object.keys(data.keysObj);
    dash.push('  ' + data.id + ': {');
    dash.push('    title: ' + JSON.stringify(data.title || data.id) + ',');
    dash.push('    manifest_url: ' + JSON.stringify(data.manifest_url) + ',');
    dash.push('    clear_key: {');
    kids.forEach(function (kid, i) {
      dash.push('      ' + JSON.stringify(kid) + ': ' + JSON.stringify(data.keysObj[kid]) + (i < kids.length - 1 ? ',' : ''));
    });
    dash.push('    }' + (data.direct ? ',' : ''));
    if (data.direct) dash.push('    direct: true');
    dash.push('  },');

    var chLine;
    if (data.kind === 'channel') {
      var parts = ['name: ' + JSON.stringify(data.newChannelName || data.title || data.id), 'url: "ck:' + data.id + '"', 'type: "clearkey"'];
      var groups = data.groups.length ? data.groups : ['sports'];
      parts.push('groups: [' + groups.map(function (g) { return JSON.stringify(g); }).join(', ') + ']');
      if (data.icon) parts.push('icon: ' + JSON.stringify(data.icon));
      chLine = '  { ' + parts.join(', ') + ' },';
    } else {
      chLine = '  { name: ' + JSON.stringify(data.serverName) + ', url: "ck:' + data.id + '", type: "clearkey" },';
    }
    return { dash: dash.join(eol), channels: chLine };
  }

  function validateGen(data) {
    if (!/^[a-z0-9][a-z0-9_-]{1,40}$/.test(data.id)) return 'المعرّف يجب أن يكون بأحرف إنجليزية صغيرة/أرقام/شرطة سفلية (حرفان على الأقل).';
    if (['__proto__', 'constructor', 'prototype', 'manifest_url', 'clear_key'].indexOf(data.id) >= 0) return 'هذا المعرّف محجوز.';
    if (!/^https?:\/\/\S+$/i.test(data.manifest_url)) return 'رابط الـ MPD مفقود أو غير صالح.';
    if (!Object.keys(data.keysObj).length) return 'مفتاح ClearKey مفقود أو غير صالح — الصيغة المطلوبة kid:key (32 حرفًا hex لكل منهما).';
    if (data.kind === 'server' && !data.channelName) return 'اختر القناة الموجودة.';
    if (data.kind === 'channel' && !data.newChannelName) return 'أدخل اسم القناة الجديدة.';
    return '';
  }

  function updateGenSnippets() {
    var data = currentGenData();
    var err = validateGen(data);
    var idWarn = el.genIdWarn;
    var exists = false;
    if (state.site && data.id) exists = state.site.dashIds.some(function (d) { return d.id === data.id; });
    if (exists) {
      idWarn.textContent = '⚠️ المعرّف «' + data.id + '» موجود مسبقًا في dash-channels.js' + (el.genOverwrite.checked ? ' — سيتم استبداله.' : ' — غيّره أو فعّل «الكتابة فوق معرّف موجود».');
      idWarn.style.color = 'var(--orange)';
    } else if (data.id) {
      idWarn.textContent = '✓ معرّف جديد غير مستخدم.';
      idWarn.style.color = 'var(--green)';
    } else {
      idWarn.textContent = '';
    }

    if (err && (!data.id || !data.manifest_url || !data.keysObj || !Object.keys(data.keysObj).length)) {
      // اعرض ما أمكن توليده مع رسالة الخطأ
      var partial = buildSnippets({
        id: data.id || 'your_id', title: data.title || data.id || 'Title', manifest_url: data.manifest_url || 'https://.../manifest.mpd',
        keysObj: Object.keys(data.keysObj).length ? data.keysObj : { 'kid_hex_32': 'key_hex_32' }, direct: data.direct,
        kind: data.kind, newChannelName: data.newChannelName, serverName: data.serverName, groups: data.groups, icon: data.icon
      });
      el.snippetDash.textContent = '// ' + err + '\n' + partial.dash;
      el.snippetDash.classList.add('err');
      el.snippetChannels.textContent = '// ' + err + '\n' + partial.channels;
      el.snippetChannels.classList.add('err');
      el.btnSaveSite.disabled = true;
      return;
    }
    var snip = buildSnippets(data);
    el.snippetDash.textContent = snip.dash;
    el.snippetDash.classList.remove('err');
    el.snippetChannels.textContent = snip.channels;
    el.snippetChannels.classList.remove('err');
    el.btnSaveSite.disabled = false;
  }

  function renderGenChannels() {
    var sel = el.genChannelSelect;
    var prev = sel.value;
    var filter = (el.genChannelSearch.value || '').trim().toLowerCase();
    var list = ((state.site && state.site.channels) || []).filter(function (c) { return c.hasServers; });
    if (filter) list = list.filter(function (c) { return c.name.toLowerCase().indexOf(filter) >= 0; });
    sel.innerHTML = '';
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = list.length ? '— اختر القناة الموجودة —' : '— لا توجد قنوات مطابقة —';
    sel.appendChild(placeholder);
    if (!list.length) return;
    list.forEach(function (c) {
      var opt = document.createElement('option');
      opt.value = c.name;
      opt.textContent = c.name + ' (' + c.serversCount + ' سيرفر' + (c.clearkey ? ' • ClearKey' : '') + ')';
      sel.appendChild(opt);
    });
    if (prev && list.some(function (c) { return c.name === prev; })) sel.value = prev;
  }

  function renderGroupOptions() {
    var groups = (state.site && state.site.groups) || [];
    el.groupsList.innerHTML = groups.map(function (g) { return '<option value="' + esc(g) + '"></option>'; }).join('');
  }

  function updateGenKindUI() {
    var isChannel = el.genKindChannel.checked;
    el.wrapChannelExisting.hidden = isChannel;
    el.wrapChannelNew.hidden = !isChannel;
    el.wrapServerName.hidden = isChannel;
    if (isChannel && (state.genAuto.channelName || !el.genNewChannelName.value)) {
      el.genNewChannelName.value = el.genTitle.value || el.genId.value;
      state.genAuto.channelName = true;
    }
    updateGenSnippets();
  }

  function saveToSite() {
    var data = currentGenData();
    var err = validateGen(data);
    if (err) {
      showGenResult('err', '⚠️ ' + err);
      return;
    }
    var payload = {
      kind: data.kind,
      id: data.id,
      title: data.title || data.id,
      manifest_url: data.manifest_url,
      clear_key: el.genKeys.value.trim(),
      direct: data.direct,
      channelName: data.kind === 'server' ? data.channelName : data.newChannelName,
      newChannelName: data.newChannelName,
      serverName: data.serverName,
      groups: data.groups.length ? data.groups : ['sports'],
      icon: data.icon,
      overwrite: el.genOverwrite.checked,
      bump_versions: el.genBump.checked
    };
    setBusy(el.btnSaveSite, true);
    showGenResult('', 'جارٍ الحفظ في ملفات المشروع…');
    fetch('/api/site/add', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (j) { return { status: r.status, data: j }; });
    }).then(function (res) {
      var j = res.data || {};
      if (!j.ok) {
        var msg = '⚠️ ' + (j.error || ('فشل الحفظ (HTTP ' + res.status + ')'));
        if (res.status === 409) msg += ' — فعّل خيار «السماح بالكتابة فوق معرّف موجود» ثم أعد المحاولة.';
        showGenResult('err', msg);
        return;
      }
      var lines = [];
      lines.push('✅ تمت الإضافة بنجاح: <code>' + esc(data.id) + '</code>');
      var target = j.kind === 'server' ? 'سيرفر <b>' + esc(j.serverName) + '</b> داخل القناة <b>' + esc(j.channelName) + '</b>' : 'قناة جديدة <b>' + esc(j.channelName) + '</b>';
      lines.push('• أُضيف: ' + target + ' — الوضع: ' + (j.direct ? '<code>direct: true</code> (بدون Worker)' : 'عبر Cloudflare Worker'));
      if (j.serverLineAlreadyInChannel) lines.push('• السيرفر <code>ck:' + esc(data.id) + '</code> موجود مسبقًا داخل القناة — لم يُكرَّر، وتم تحديث إعداداته فقط.');
      lines.push('• الملفات المعدّلة: ' + (j.wrote || []).map(function (f) { return '<code>' + esc(f) + '</code>'; }).join(' + '));
      if (j.versions) {
        var vv = [];
        if (j.versions.index) {
          if (j.versions.index.channels != null) vv.push('index.html: channels.js?v=' + j.versions.index.channels);
          if (j.versions.index.dash != null) vv.push('index.html: dash-channels.js?v=' + j.versions.index.dash);
        }
        if (j.versions.watchDash) vv.push('watch-dash.html: dash-channels.js?v=' + j.versions.watchDash.dash);
        if (j.versions.cache) vv.push('sw.js: pita-tv-v' + j.versions.cache);
        if (vv.length) lines.push('• أرقام الإصدارات المحدّثة: ' + vv.map(esc).join(' | '));
      }
      if (j.validation) lines.push('• التحقق بعد التعديل: ' + esc(String(j.validation.channels)) + ' قناة و ' + esc(String(j.validation.dashIds)) + ' إعداد ClearKey — الملفات سليمة.');
      if (j.backupDir) lines.push('• نسخة احتياطية: <code dir="ltr">' + esc(j.backupDir) + '</code>');
      lines.push('<br>ℹ️ إن كنت سترفع الموقع إلى GitHub أعد رفع <code>dash-channels.js</code> و <code>channels.js</code> (وملفات الإصدارات إن تغيّرت).');
      var html = '<ul><li>' + lines.join('</li><li>') + '</li></ul>';
      showGenResult('ok', html, true);
      el.genOverwrite.checked = false;
      if (j.site) applySite(j.site);
      updateGenSnippets();
    }).catch(function (e) {
      showGenResult('err', '⚠️ تعذّر الاتصال بالخادم المحلي: ' + (e.message || e));
    }).then(function () {
      setBusy(el.btnSaveSite, false);
      updateGenSnippets();
    });
  }

  function showGenResult(kind, html, isHtml) {
    el.genResult.hidden = false;
    el.genResult.className = 'gen-result ' + (kind || '');
    if (el.genBump.disabled) el.genBump.disabled = false;
    el.genResult.innerHTML = isHtml ? html : esc(html);
    try { el.genResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* ignore */ }
  }

  /* ------------------------------ جداول الموقع ------------------------------ */
  function renderDashTable() {
    var rows = (state.site && state.site.dashIds) || [];
    el.dashCount.textContent = '(' + rows.length + ')';
    var h = '<thead><tr><th>المعرّف (id)</th><th>العنوان</th><th>الوضع</th><th>KID</th><th></th></tr></thead><tbody>';
    if (!rows.length) h += '<tr><td class="empty" colspan="5">لا توجد إعدادات ClearKey.</td></tr>';
    rows.forEach(function (d) {
      h += '<tr>' +
        '<td class="ltr">' + esc(d.id) + '</td>' +
        '<td>' + esc(d.title) + '</td>' +
        '<td>' + (d.direct ? '<span class="tag warn">direct (بدون Worker)</span>' : '<span class="tag ok">عبر Worker</span>') + '</td>' +
        '<td class="ltr" title="' + esc(d.kid) + '">' + esc((d.kid || '—').slice(0, 12)) + (d.kid ? '…' : '') + '</td>' +
        '<td><button type="button" class="mini-btn" data-fill-id="' + esc(d.id) + '">تعبئة</button></td>' +
        '</tr>';
    });
    h += '</tbody>';
    el.dashTable.innerHTML = h;
  }

  function renderChannelsTable() {
    var all = (state.site && state.site.channels) || [];
    var filter = (el.channelFilter.value || '').trim().toLowerCase();
    var only = el.onlyServers.checked;
    var rows = all.filter(function (c) {
      if (only && !(c.hasServers || c.clearkey)) return false;
      if (filter && c.name.toLowerCase().indexOf(filter) < 0 && c.url.toLowerCase().indexOf(filter) < 0) return false;
      return true;
    });
    el.channelsCount.textContent = '(' + rows.length + ' من ' + all.length + ')';
    var h = '<thead><tr><th>اسم القناة</th><th>النوع</th><th>السيرفرات</th><th>المجموعات</th><th></th></tr></thead><tbody>';
    if (!rows.length) h += '<tr><td class="empty" colspan="5">لا توجد قنوات مطابقة.</td></tr>';
    rows.forEach(function (c) {
      var typeTag = c.clearkey ? '<span class="tag ok">ClearKey</span>' : (c.hasServers ? '<span class="tag">سيرفرات</span>' : '<span class="tag">' + esc(c.type || '—') + '</span>');
      h += '<tr>' +
        '<td>' + esc(c.name) + (c.url.indexOf('ck:') === 0 ? ' <code dir="ltr">' + esc(c.url) + '</code>' : '') + '</td>' +
        '<td>' + typeTag + '</td>' +
        '<td>' + (c.hasServers ? esc(String(c.serversCount)) : '—') + (c.clearkey ? ' <span class="tag ok">فيه ClearKey</span>' : '') + '</td>' +
        '<td class="ltr">' + esc((c.groups || []).join(', ')) + '</td>' +
        '<td>' + (c.hasServers ? '<button type="button" class="mini-btn" data-pick-channel="' + esc(c.name) + '">➕ سيرفر</button>' : '') + '</td>' +
        '</tr>';
    });
    h += '</tbody>';
    el.channelsTable.innerHTML = h;
  }

  /* -------------------------------- الأحداث -------------------------------- */
  function bindEvents() {
    el.btnProbe.addEventListener('click', function () { probeNow(); });
    el.btnPreviewTop.addEventListener('click', function () { previewPlay(); });
    el.btnPlay.addEventListener('click', function () { previewPlay(); });
    el.btnStop.addEventListener('click', function () { stopPreview(true); log('⏹ تم إيقاف المعاينة'); });
    el.btnClear.addEventListener('click', function () {
      el.urlInput.value = ''; el.keysInput.value = '';
      hideMsg(); clearResults(); stopPreview(true);
      el.videoOverlay.classList.add('error');
      el.videoOverlayText.textContent = 'اضغط «تشغيل المعاينة» لبدء التجربة';
      el.videoOverlay.classList.remove('error');
      el.previewLog.innerHTML = '';
    });
    el.btnPaste.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (t) {
          if (t) { el.urlInput.value = t.trim(); clearResults(); }
        }).catch(function () { showMsg('info', 'المتصفح منع القراءة من الحافظة — الصق يدويًا بـ Ctrl+V داخل الحقل.'); el.urlInput.focus(); });
      } else { showMsg('info', 'الصق الرابط يدويًا بـ Ctrl+V داخل الحقل.'); el.urlInput.focus(); }
    });
    el.urlInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); probeNow(); } });
    el.keysInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); probeNow(); } });
    el.urlInput.addEventListener('input', function () {
      if (state.probe && state.probeUrl !== el.urlInput.value.trim()) { /* أبقِ النتيجة القديمة ظاهرة لكن لا تُستخدم */ }
    });
    el.btnUseRec.addEventListener('click', applyProbeToGenerator);

    // المولّد
    el.genKindServer.addEventListener('change', updateGenKindUI);
    el.genKindChannel.addEventListener('change', updateGenKindUI);
    el.genChannelSearch.addEventListener('input', renderGenChannels);
    ['genId', 'genTitle', 'genManifest', 'genKeys', 'genNewChannelName', 'genServerName'].forEach(function (id) {
      el[id].addEventListener('input', function () {
        if (id === 'genId') state.genAuto.id = false;
        if (id === 'genTitle') state.genAuto.title = false;
        if (id === 'genNewChannelName') state.genAuto.channelName = false;
        if (id === 'genServerName') state.genAuto.serverName = false;
        hideGenResultStale();
        updateGenSnippets();
      });
    });
    ['genDirect', 'genBump', 'genOverwrite', 'genGroups', 'genIcon'].forEach(function (id) {
      el[id].addEventListener('change', function () {
        if (id === 'genOverwrite' || id === 'genBump') hideGenResultStale();
        updateGenSnippets();
      });
    });
    el.genChannelSelect.addEventListener('change', function () { hideGenResultStale(); updateGenSnippets(); });
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = $(btn.getAttribute('data-copy'));
        var text = target ? target.textContent : '';
        var done = function () {
          var old = btn.textContent;
          btn.textContent = '✓ تم النسخ';
          setTimeout(function () { btn.textContent = old; }, 1300);
        };
        copyText(text).then(done, done);
      });
    });
    el.btnSaveSite.addEventListener('click', saveToSite);
    el.btnRefreshSite.addEventListener('click', function () { refreshSite(); });

    // جداول الموقع
    el.dashTable.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-fill-id]') : null;
      if (!btn) return;
      var id = btn.getAttribute('data-fill-id');
      var d = ((state.site && state.site.dashIds) || []).filter(function (x) { return x.id === id; })[0];
      if (d) fillProbeFields(d.manifest_url, d.keysText, d.title, d.direct, d.id);
    });
    el.channelsTable.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-pick-channel]') : null;
      if (!btn) return;
      var name = btn.getAttribute('data-pick-channel');
      el.genKindServer.checked = true;
      el.genChannelSearch.value = '';
      renderGenChannels();
      el.genChannelSelect.value = name;
      updateGenKindUI();
      el.genServerName.scrollIntoView({ behavior: 'smooth', block: 'center' });
      updateGenSnippets();
    });
    el.channelFilter.addEventListener('input', renderChannelsTable);
    el.onlyServers.addEventListener('change', renderChannelsTable);

    // المعاينة: إيقاف آمن عند مغادرة الصفحة
    window.addEventListener('beforeunload', function () { try { stopPreview(false); } catch (e) { /* ignore */ } });
  }

  function hideGenResultStale() {
    if (!el.genResult.hidden && el.genResult.classList.contains('ok')) {
      el.genResult.hidden = true;
    }
  }

  /* --------------------------------- بدء --------------------------------- */
  function init() {
    state.player = {};
    bindEvents();
    bindVideoEvents();
    updateGenKindUI();
    el.proxyInput.placeholder = DEFAULT_PROXY;
    loadHealth().catch(function () {});
    refreshSite();
    // للاختبار الآلي والتصحيح من الـ console
    window.__TESTER__ = {
      state: state, el: el,
      probeNow: probeNow, previewPlay: previewPlay, stopPreview: stopPreview,
      refreshSite: refreshSite, fillProbeFields: fillProbeFields, fillGeneratorFrom: fillGeneratorFrom,
      applyProbeToGenerator: applyProbeToGenerator, updateGenSnippets: updateGenSnippets, saveToSite: saveToSite
    };
    window.__TESTER_READY__ = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
