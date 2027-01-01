/* ===== طبقة البيانات والبطاقات: channels.js يبقى ملف التحرير اليومي الوحيد ===== */
(function () {
  'use strict';
  var GENERAL = ['algerian', 'moroccan', 'egyptian', 'palestinian', 'tunisian', 'french', 'saudi', 'iraqi'];
  var SECTIONS = ['news', 'sports', 'sports_fr', 'sports_other', 'islamic', 'docs', 'movies', 'kids'];
  var GROUP_LABELS = {
    algerian: 'جزائرية', moroccan: 'مغربية', egyptian: 'مصرية', palestinian: 'فلسطينية',
    tunisian: 'تونسية', french: 'فرنسية', saudi: 'سعودية', iraqi: 'عراقية',
    news: 'أخبار', sports: 'رياضة', sports_fr: 'رياضة فرنسية', sports_other: 'رياضة أخرى',
    islamic: 'إسلامية', docs: 'وثائقية', movies: 'أفلام ومسلسلات', kids: 'أطفال', favs: 'المفضلة', history: 'آخر ما شاهدت'
  };
  var CATEGORIES = [
    { id: 'home', label: 'الرئيسية', icon: 'home' },
    { id: 'matches', label: 'جدول المباريات', icon: 'calendar' },
    { id: 'general', label: 'عامة', icon: 'tv' },
    { id: 'news', label: 'أخبار', icon: 'news' },
    { id: 'sports', label: 'رياضة', icon: 'ball' },
    { id: 'islamic', label: 'إسلامية', icon: 'mosque' },
    { id: 'docs', label: 'وثائقية', icon: 'film' },
    { id: 'movies', label: 'أفلام ومسلسلات', icon: 'popcorn' },
    { id: 'kids', label: 'أطفال', icon: 'smile' },
    { id: 'favs', label: 'المفضلة', icon: 'heart' },
    { id: 'history', label: 'سجل المشاهدة', icon: 'history' }
  ];
  var RAIL_ORDER = [
    { id: 'algerian', title: 'قنوات جزائرية', cat: 'general', sub: 'algerian' },
    { id: 'sports', title: 'رياضة', cat: 'sports' },
    { id: 'news', title: 'أخبار', cat: 'news' },
    { id: 'egyptian', title: 'قنوات مصرية', cat: 'general', sub: 'egyptian' },
    { id: 'saudi', title: 'قنوات سعودية', cat: 'general', sub: 'saudi' },
    { id: 'iraqi', title: 'قنوات عراقية', cat: 'general', sub: 'iraqi' },
    { id: 'islamic', title: 'إسلامية', cat: 'islamic' },
    { id: 'kids', title: 'أطفال', cat: 'kids' },
    { id: 'french', title: 'قنوات فرنسية', cat: 'general', sub: 'french' },
    { id: 'docs', title: 'وثائقية', cat: 'docs' },
    { id: 'movies', title: 'أفلام ومسلسلات', cat: 'movies' }
  ];
  var ICON_MAP = {
    globe: 'globe', 'globe-europe': 'globe', newspaper: 'news', futbol: 'ball', utensils: 'food',
    'theater-masks': 'theater', film: 'film', mosque: 'mosque', quran: 'book', flask: 'flask',
    child: 'smile', seedling: 'leaf', smile: 'smile', music: 'music', gem: 'gem', leaf: 'leaf',
    rocket: 'rocket', gamepad: 'game', dove: 'bird', moon: 'moon', tv: 'tv'
  };
  var errors = (window.__chErr || []).slice();
  var byId = Object.create(null);
  var byTitle = Object.create(null);
  var list = [];
  /* حالة PITA TV Control القادمة من الوركر: ترتيب القنوات داخل كل قسم.
     فارغة افتراضيًا = ترتيب channels.js كما هو تمامًا (fail-open). */
  var controlChannelOrder = Object.create(null);
  var customIndexCounter = 0;

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }
  function slugify(value) {
    var slug = normalizeText(value).replace(/\s+/g, '-');
    return slug || 'channel';
  }
  function q(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ') + "'"; }
  function expr(u) { return /^\{proxy\}/.test(u) ? 'PROXY_BASE + ' + q(u.slice(7)) : q(u); }
  function legacyOnclickOf(c) {
    var title = c.title || c.name;
    if (c.type === 'open') return 'window.open(' + q(c.url) + ", '_blank', 'noopener,noreferrer')";
    if (c.servers) {
      return 'playChannel(' + q(title) + ', [' + c.servers.map(function (s) {
        return '{name:' + q(s.name || '') + ',url:' + expr(s.url) + (s.type ? ',type:' + q(s.type) : '') + '}';
      }).join(',') + '])';
    }
    if (!c.url) return 'playFrench(' + q(title) + ", '')";
    return 'playChannel(' + q(title) + ', ' + expr(c.url) + (c.type ? ', ' + q(c.type) : '') + ')';
  }
  function validate(c, i) {
    var who = 'القناة رقم ' + (i + 1) + (c && c.name ? ' («' + c.name + '»)' : '');
    if (!c || typeof c !== 'object') return who + ': ليست سطر قناة صحيحاً';
    if (!c.name || typeof c.name !== 'string') return who + ': ينقصها name';
    if (!Array.isArray(c.groups) || !c.groups.length) return who + ': ينقصها groups';
    var bad = c.groups.filter(function (g) { return GENERAL.indexOf(g) < 0 && SECTIONS.indexOf(g) < 0; });
    if (bad.length) return who + ': مجموعة غير معروفة «' + bad.join('، ') + '»';
    if (c.servers) {
      if (!Array.isArray(c.servers) || !c.servers.length || c.servers.some(function (s) { return !s || typeof s.url !== 'string' || !s.url; }))
        return who + ': servers غير صحيحة (لكل سيرفر url)';
    } else if (c.url != null && typeof c.url !== 'string') return who + ': url يجب أن يكون نصاً بين علامتَي اقتباس';
    return null;
  }
  function initials(name) {
    var t = String(name || '').replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g, ' ').trim();
    if (!t) return 'TV';
    var parts = t.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).slice(0, 2).toUpperCase();
    return t.slice(0, 2).toUpperCase();
  }
  function svgIcon(name, className) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', className || 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + (ICON_MAP[name] || name || 'tv'));
    svg.appendChild(use);
    return svg;
  }
  function expandProxy(url) {
    return typeof url === 'string' && url.indexOf('{proxy}') === 0 ? PROXY_BASE + url.slice(7) : url;
  }
  function playById(id, trigger) {
    var meta = byId[id];
    if (!meta) return false;
    var c = meta.raw;
    var title = meta.title;
    window.__PITA_CURRENT_ID = id;
    window.__PITA_LAST_TRIGGER = trigger || document.activeElement || null;
    var triggerGroup = trigger && trigger.closest ? (trigger.closest('[data-group]') || {}).dataset : null;
    window.__PITA_CURRENT_GROUP = triggerGroup && meta.groups.indexOf(triggerGroup.group) > -1 ? triggerGroup.group : meta.groups[0];
    try {
      window.dispatchEvent(new CustomEvent('pita:channel-play', { detail: { id: id, title: title, trigger: window.__PITA_LAST_TRIGGER } }));
    } catch (e) { /* ignore */ }
    if (c.type === 'open') {
      window.open(c.url, '_blank', 'noopener,noreferrer');
      return true;
    }
    if (Array.isArray(c.servers)) {
      window.playChannel(title, c.servers.map(function (s) {
        return { name: s.name || '', url: expandProxy(s.url), type: s.type };
      }));
      return true;
    }
    if (!c.url) {
      window.playFrench(title, '');
      return true;
    }
    window.playChannel(title, expandProxy(c.url), c.type);
    return true;
  }
  function makeAvatar(meta, group) {
    var av = document.createElement('span');
    av.className = 'channel-avatar';
    av.setAttribute('aria-hidden', 'true');
    if (group) av.style.setProperty('--accent', 'var(--g-' + group + ', var(--green))');
    if (meta.logo) {
      var img = document.createElement('img');
      img.src = meta.logo;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = function () { av.textContent = initials(meta.name); };
      av.appendChild(img);
    } else if (meta.icon) {
      av.appendChild(svgIcon(meta.icon));
    } else {
      av.textContent = initials(meta.name);
    }
    return av;
  }
  function makeCard(meta, group) {
    group = group || meta.groups[0];
    var card = document.createElement('article');
    card.className = 'channel-card' + (GENERAL.indexOf(group) > -1 ? ' ' + group : '');
    card.style.setProperty('--accent', 'var(--g-' + group + ', var(--green))');
    card.dataset.id = meta.id;
    card.dataset.group = group;
    card.dataset.title = meta.title;
    card.dataset.name = meta.name;
    card.dataset.serverCount = String(meta.serverCount);

    var main = document.createElement('button');
    main.type = 'button';
    main.className = 'card-main';
    main.setAttribute('aria-label', 'تشغيل ' + meta.name);
    main.addEventListener('click', function () { playById(meta.id, main); });

    var top = document.createElement('span');
    top.className = 'card-top';
    top.appendChild(makeAvatar(meta, group));
    var badges = document.createElement('span');
    badges.className = 'card-badges';
    if (meta.serverCount > 1) {
      var serverBadge = document.createElement('span');
      serverBadge.className = 'card-badge';
      serverBadge.appendChild(svgIcon('server'));
      serverBadge.appendChild(document.createTextNode(meta.serverCount + ' سيرفرات'));
      badges.appendChild(serverBadge);
    } else if (meta.type === 'open') {
      var openBadge = document.createElement('span');
      openBadge.className = 'card-badge';
      openBadge.textContent = 'نافذة خارجية';
      badges.appendChild(openBadge);
    } else {
      var liveBadge = document.createElement('span');
      liveBadge.className = 'card-badge live';
      liveBadge.textContent = 'مباشر';
      badges.appendChild(liveBadge);
    }
    top.appendChild(badges);

    var name = document.createElement('span');
    name.className = 'channel-name';
    name.textContent = meta.name;

    var metaLine = document.createElement('span');
    metaLine.className = 'channel-meta';
    var groupLabel = document.createElement('span');
    groupLabel.textContent = GROUP_LABELS[group] || group;
    var hint = document.createElement('span');
    hint.className = 'play-hint';
    hint.appendChild(svgIcon('play'));
    hint.appendChild(document.createTextNode('تشغيل'));
    metaLine.appendChild(groupLabel);
    metaLine.appendChild(hint);

    main.appendChild(top);
    main.appendChild(name);
    main.appendChild(metaLine);

    var fav = document.createElement('button');
    fav.type = 'button';
    fav.className = 'fav-btn';
    fav.dataset.favId = meta.id;
    fav.setAttribute('aria-label', 'إضافة ' + meta.name + ' إلى المفضلة');
    fav.setAttribute('aria-pressed', 'false');
    fav.appendChild(svgIcon('heart'));

    card.appendChild(main);
    card.appendChild(fav);
    return card;
  }
  function railHead(title, count, onMore) {
    var head = document.createElement('div');
    head.className = 'rail-head';
    var titleWrap = document.createElement('div');
    titleWrap.className = 'rail-title';
    var h = document.createElement('h3');
    h.textContent = title;
    var c = document.createElement('span');
    c.className = 'rail-count';
    c.textContent = count + ' قناة';
    titleWrap.appendChild(h);
    titleWrap.appendChild(c);
    head.appendChild(titleWrap);

    var tools = document.createElement('div');
    tools.className = 'rail-tools';
    if (onMore) {
      var more = document.createElement('button');
      more.type = 'button';
      more.className = 'rail-more';
      more.textContent = 'عرض الكل';
      more.addEventListener('click', onMore);
      tools.appendChild(more);
    }
    ['prev', 'next'].forEach(function (dir) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-arrow';
      btn.dataset.dir = dir;
      btn.setAttribute('aria-label', dir === 'next' ? 'تمرير الصف إلى القنوات التالية' : 'تمرير الصف إلى القنوات السابقة');
      btn.appendChild(svgIcon('chevron'));
      btn.addEventListener('click', function () {
        var track = head.parentElement && head.parentElement.querySelector('.rail-track');
        if (!track) return;
        var amount = Math.max(280, track.clientWidth * 0.82);
        var rtl = document.documentElement.dir === 'rtl';
        var delta = dir === 'next' ? (rtl ? -amount : amount) : (rtl ? amount : -amount);
        track.scrollBy({ left: delta, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      tools.appendChild(btn);
    });
    head.appendChild(tools);
    return head;
  }
  function makeRail(title, items, group, onMore, totalCount) {
    var wrap = document.createElement('section');
    wrap.className = 'rail';
    wrap.dataset.rail = group;
    wrap.appendChild(railHead(title, totalCount == null ? items.length : totalCount, onMore));
    var track = document.createElement('div');
    track.className = 'rail-track';
    track.setAttribute('aria-label', title);
    items.forEach(function (meta) { track.appendChild(makeCard(meta, group)); });
    wrap.appendChild(track);
    return wrap;
  }
  function buildHomeRails() {
    var host = document.getElementById('home-rails');
    if (!host) return;
    host.textContent = '';
    RAIL_ORDER.forEach(function (rail) {
      var items = orderedForGroup(rail.id);
      if (!items.length) return;
      host.appendChild(makeRail(rail.title, items.slice(0, 18), rail.id, function () {
        window.filterCategory(rail.cat || rail.id);
        if (rail.sub) window.filterSub(rail.sub);
      }, items.length));
    });
  }
  function uniqueCount(groups) {
    return list.filter(function (meta) {
      return groups.some(function (g) { return meta.groups.indexOf(g) > -1; });
    }).length;
  }
  function categoryCount(id) {
    if (id === 'home') return list.length;
    if (id === 'general') return uniqueCount(GENERAL);
    if (id === 'sports') return uniqueCount(['sports', 'sports_fr', 'sports_other']);
    if (id === 'matches') return null;
    if (id === 'favs' || id === 'history') return 0;
    return uniqueCount([id]);
  }
  function buildNav(host) {
    if (!host) return;
    host.textContent = '';
    var seenCat = {};
    CATEGORIES.forEach(function (cat) {
      if (seenCat[cat.id]) return; seenCat[cat.id] = 1;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-item' + (cat.id === 'home' ? ' active' : '');
      btn.dataset.cat = cat.id;
      if (cat.id === 'home') btn.setAttribute('aria-current', 'page');
      btn.appendChild(svgIcon(cat.icon));
      var label = document.createElement('span');
      label.textContent = cat.label;
      btn.appendChild(label);
      var count = categoryCount(cat.id);
      if (count !== null) {
        var small = document.createElement('small');
        small.dataset.navCount = cat.id;
        small.textContent = (countsSettled || cat.id === 'favs' || cat.id === 'history') ? String(count) : '—';
        btn.appendChild(small);
      }
      host.appendChild(btn);
    });
  }
  /* v2.56: العدّادات لا تظهر إلا بعد استقرار حالة اللوحة، فلا تتقلب
     بين عدد القنوات الكامل ثم العدد بعد إخفاء الموقوفة. قبل ذلك تبقى «—». */
  var countsSettled = false;
  function settleCounts() {
    if (countsSettled) return;
    countsSettled = true;
    refreshCountsAndNav();
  }
  function updateCounts() {
    document.querySelectorAll('[data-section-count]').forEach(function (el) {
      var n = el.dataset.sectionCount === 'general' ? uniqueCount(GENERAL) : uniqueCount([el.dataset.sectionCount]);
      if (countsSettled) el.textContent = n ? n + ' قناة' : (el.dataset.sectionCount === 'movies' ? '0 قناة' : '');
      var grid = document.getElementById(el.dataset.sectionCount === 'general' ? 'general-grid' : 'grid-' + el.dataset.sectionCount);
      if (grid) grid.hidden = !n;
      if (el.dataset.sectionCount === 'movies') {
        var moviesEmpty = document.getElementById('movies-empty');
        if (moviesEmpty) moviesEmpty.hidden = n > 0;
      } else if (grid && el.dataset.sectionCount !== 'general') {
        // إخفاء/إظهار متناظر: قناة مخصصة قد تملأ قسمًا كان فارغًا
        var head = el.closest('.section-head');
        if (head) head.hidden = !n;
      }
    });
    document.querySelectorAll('#generalSubNav .sub-btn').forEach(function (btn) {
      var n = uniqueCount([btn.dataset.sub]);
      var small = btn.querySelector('small') || document.createElement('small');
      if (countsSettled) small.textContent = String(n);
      btn.appendChild(small);
    });
    if (!countsSettled) return;
    var statChannels = document.getElementById('statChannels');
    if (statChannels) statChannels.textContent = String(list.length);
    var statServers = document.getElementById('statServers');
    if (statServers) {
      statServers.textContent = String(list.reduce(function (sum, meta) { return sum + Math.max(0, meta.serverCount - 1); }, 0));
    }
    var sideCount = document.getElementById('sideChannelCount');
    if (sideCount) sideCount.textContent = list.length + ' قناة';
  }
  function refreshCountsAndNav() {
    updateCounts();
    document.querySelectorAll('[data-nav-count]').forEach(function (el) {
      var n = categoryCount(el.dataset.navCount);
      if (countsSettled && n !== null && el.dataset.navCount !== 'favs' && el.dataset.navCount !== 'history') el.textContent = String(n);
    });
  }
  /* كل المعرّفات المقبولة لقناة واحدة في بيانات التحكم: مفتاح المراقبة
     (قنوات الملف)، مفتاح التحكم الثابت (المخصصة)، ومعرّف البطاقة. */
  function channelIdentifiers(meta) {
    var ids = [];
    [meta.monitorChannelKey, meta.controlKey, meta.altChannelKey, meta.id]
      .concat(meta.mergedControlKeys || []).forEach(function (k) {
      if (k && ids.indexOf(k) < 0) ids.push(k);
    });
    return ids;
  }
  function orderKeysForGroup(group) {
    if (Array.isArray(controlChannelOrder[group])) return controlChannelOrder[group];
    // قبول مفتاح «general» الجامع بديلًا عن كل مجموعة عامة على حدة
    if (GENERAL.indexOf(group) > -1 && Array.isArray(controlChannelOrder.general)) return controlChannelOrder.general;
    return [];
  }
  /* قنوات قسم واحد بترتيب العرض: المذكورة في channelOrder أولًا بترتيبها،
     ثم البقية بترتيب الملف (المخصصة بعد قنوات الملف بترتيب وصولها).
     لا إسقاط ولا تكرار مهما كانت القائمة، وقائمة فارغة = ترتيب الملف. */
  function orderedForGroup(group) {
    var items = list.filter(function (meta) { return meta.groups.indexOf(group) > -1; });
    var keys = orderKeysForGroup(group);
    if (!keys.length) return items;
    var byKey = Object.create(null);
    items.forEach(function (meta) {
      channelIdentifiers(meta).forEach(function (k) { if (!byKey[k]) byKey[k] = meta; });
    });
    var seen = Object.create(null);
    var out = [];
    keys.forEach(function (k) {
      var meta = byKey[k];
      if (meta && !seen[meta.id]) { seen[meta.id] = true; out.push(meta); }
    });
    items.forEach(function (meta) {
      if (!seen[meta.id]) { seen[meta.id] = true; out.push(meta); }
    });
    return out;
  }
  /* إعادة ترتيب بطاقات الشبكات فعليًا في DOM حتى يطابق العرض channelOrder.
     الشبكة العامة تجمع المجموعات العامة وتُصفّى بـ hidden، لذا يكفي أن
     يكون تسلسل كل مجموعة داخلها صحيحًا. بلا أي ترتيب عام نعيد ترتيب
     الملف الأصلي حرفيًا. */
  function reorderGrids() {
    var rankCache = Object.create(null);
    function rankOf(group, id) {
      if (!rankCache[group]) {
        var ranks = Object.create(null);
        orderedForGroup(group).forEach(function (meta, i) { ranks[meta.id] = i; });
        rankCache[group] = ranks;
      }
      var r = rankCache[group][id];
      return r == null ? Number.MAX_SAFE_INTEGER : r;
    }
    function sortGrid(grid, groupOfCard, useFileOrder) {
      if (!grid) return;
      var cards = Array.prototype.slice.call(grid.querySelectorAll(':scope > .channel-card[data-id]'));
      if (cards.length < 2) return;
      var decorated = cards.map(function (card, pos) {
        var meta = byId[card.dataset.id];
        var group = groupOfCard(card);
        return {
          card: card,
          pos: pos,
          rank: useFileOrder ? 0 : rankOf(group, card.dataset.id),
          index: meta ? meta.index : Number.MAX_SAFE_INTEGER,
          groupPos: meta ? meta.groups.indexOf(group) : 0
        };
      });
      decorated.sort(function (a, b) {
        return a.rank - b.rank || a.index - b.index || a.groupPos - b.groupPos || a.pos - b.pos;
      });
      decorated.forEach(function (item) { grid.appendChild(item.card); });
    }
    var generalHasOrder = GENERAL.some(function (g) { return orderKeysForGroup(g).length > 0; });
    sortGrid(document.getElementById('general-grid'), function (card) { return card.dataset.group; }, !generalHasOrder);
    SECTIONS.forEach(function (g) {
      sortGrid(document.getElementById('grid-' + g), function () { return g; }, false);
    });
  }

  if (typeof CHANNELS === 'undefined' || !Array.isArray(CHANNELS)) {
    errors.push('ملف channels.js لم يُحمَّل أو فيه خطأ في الكتابة (قوس أو فاصلة ناقصة).');
  } else {
    var slugCounts = Object.create(null);
    var channelKeyCounts = Object.create(null);
    CHANNELS.forEach(function (c, i) {
      // مفتاح القناة للمراقبة يُحسب لكل قناة بترتيب الملف (حتى غير الصالحة)
      // ليطابق عدّ الوركر عند تكرار الاسم والمجموعات.
      var monChannelKey = '';
      if (c && typeof c.name === 'string' && c.name.trim()) {
        var monBase = monitorChannelBase(c.name, c.groups);
        channelKeyCounts[monBase] = (channelKeyCounts[monBase] || 0) + 1;
        monChannelKey = monitorChannelKey(c.name, c.groups, channelKeyCounts[monBase]);
      }
      // v2.32: قناة بلا سيرفرات (servers: [] بعد حذف سيرفرها من اللوحة،
      // كالعيون) تُخفى بصمت — لا شريط خطأ أحمر ولا بطاقة.
      if (Array.isArray(c.servers) && !c.servers.length && !c.url) return;
      var err = validate(c, i);
      if (err) { errors.push(err); return; }
      // مفاتيح سيرفرات المراقبة v3.2: ثابتة لا تعتمد على الرابط، وعدّ التكرار
      // بين السيرفرات القابلة للفحص فقط ليطابق الوركر حرفيًا.
      var monServerKeys = [];
      (function () {
        var occ = channelKeyCounts[monitorChannelBase(c.name, c.groups)] || 1;
        var seenSrv = Object.create(null);
        var srvs = Array.isArray(c.servers) && c.servers.length
          ? c.servers : (c.url ? [{ name: '', url: c.url, type: c.type }] : []);
        srvs.forEach(function (sv, svi) {
          var t = String((sv && sv.type) || c.type || '').toLowerCase();
          if (['hls', 'ts', 'tsaac', 'flv', 'mpd'].indexOf(t) < 0 && sv && typeof sv.url === 'string') {
            if (/\.mpd(?:[?#]|$)/i.test(sv.url) || /[?&]extension=mpd(?:&|$)/i.test(sv.url)) t = 'mpd';
            else if (/\.m3u8(?:[?#]|$)/i.test(sv.url)) t = 'hls';
            else if (/\.flv(?:[?#]|$)/i.test(sv.url)) t = 'flv';
          }
          var eligible = sv && typeof sv.url === 'string' && sv.url
            && (t === 'hls' || t === 'ts' || t === 'tsaac' || t === 'flv' || t === 'mpd')
            && !/\.html(?:[?#]|$)/i.test(sv.url);
          // v2.5: سيرفر صفحة/iframe أصلي مفتاحه الموضعي نفسه في اللوحة
          // s-<channelKey>-<index> حتى يعمل تعطيله وحذفه من العرض وتعديله.
          if (!eligible) { monServerKeys.push('s-' + monChannelKey + '-' + svi); return; }
          var sn = monitorNormalizeName(sv.name || '');
          seenSrv[sn] = (seenSrv[sn] || 0) + 1;
          monServerKeys.push(monitorServerKey(c.name, c.groups, occ, sv.name || '', seenSrv[sn]));
        });
      })();
      var title = c.title || c.name;
      var baseSlug = slugify(title);
      slugCounts[baseSlug] = (slugCounts[baseSlug] || 0) + 1;
      var id = slugCounts[baseSlug] > 1 ? baseSlug + '-' + slugCounts[baseSlug] : baseSlug;
      var meta = {
        id: id,
        index: i,
        name: c.name,
        title: title,
        groups: c.groups.slice(),
        icon: c.icon || '',
        logo: c.logo || '',
        type: c.type || '',
        serverCount: Array.isArray(c.servers) ? c.servers.length : 1,
        monitorChannelKey: monChannelKey,
        controlKey: monChannelKey,
        altChannelKey: '',
        custom: false,
        monitorServerKeys: monServerKeys,
        serverControlKeys: monServerKeys.map(function () { return ''; }),
        serverOrigIndex: monServerKeys.map(function (_, si) { return si; }),
        legacyOnclick: legacyOnclickOf(c),
        searchText: normalizeText([c.name, title].concat(c.groups.map(function (g) { return GROUP_LABELS[g] || g; })).join(' ')),
        raw: c
      };
      list.push(meta);
      byId[id] = meta;
      if (!byTitle[title]) byTitle[title] = meta;
      c.groups.forEach(function (g) {
        var host = document.getElementById(GENERAL.indexOf(g) > -1 ? 'general-grid' : 'grid-' + g);
        if (host) host.appendChild(makeCard(meta, g));
      });
    });
    buildHomeRails();
  }

  buildNav(document.getElementById('sideNav'));
  buildNav(document.getElementById('topNav'));
  updateCounts();

  window.__PITA_META = {
    GENERAL: GENERAL,
    SECTIONS: SECTIONS,
    GROUP_LABELS: GROUP_LABELS,
    CATEGORIES: CATEGORIES,
    list: list,
    byId: byId,
    byTitle: byTitle,
    normalizeText: normalizeText,
    initials: initials,
    svgIcon: svgIcon,
    makeAvatar: makeAvatar,
    makeCard: makeCard,
    makeRail: makeRail,
    playById: playById,
    orderedForGroup: orderedForGroup
  };
  /* ===== مراقبة السيرفرات: إخفاء المعطّلة بقرار خالد من الخزنة =====
     مبدأ fail-open: أي فشل أو تأخر في جلب القائمة يعني ظهور كل السيرفرات
     كما كانت، دون كسر الصفحة. المفتاح بصمة FNV-1a نفسها في الوركر. */
  function monitorServerKey(channel, groups, channelOccurrence, server, serverOccurrence) {
    var s = monitorChannelBase(channel, groups) + '\n' + (Number(channelOccurrence) || 1)
      + '\n' + monitorNormalizeName(server) + '\n' + (Number(serverOccurrence) || 1);
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return 'm' + h.toString(16).padStart(8, '0');
  }
  /* مفتاح القناة الكاملة: الاسم المطبّع + المجموعات مرتبة + رقم التكرار،
     دون اعتماد على الرابط. نفس الدوال حرفيًا في الوركر. */
  function monitorNormalizeName(name) {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }
  function monitorChannelBase(name, groups) {
    var g = Array.isArray(groups) ? groups.map(function (x) { return String(x); }).sort() : [];
    return monitorNormalizeName(name) + '\n' + g.join(',');
  }
  function monitorChannelKey(name, groups, occurrence) {
    var s = monitorChannelBase(name, groups) + '\n' + (Number(occurrence) || 1);
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return 'c' + h.toString(16).padStart(8, '0');
  }
  /* ===== PITA TV Control: دمج بيانات الوركر (قنوات مخصصة + ترتيب) =====
     العقد: {ok, enabled, disabled, disabledChannels, overrides,
     customChannels:[{key,name,groups,icon,servers:[{id,name,url,type}]}],
     extraServers:{channelKey:[{id,name,url,type:'iframe'}]},
     identityOverrides:{channelKey:{name,logo,icon}},
     serverNames:{serverKey:name}, serverUrlOverrides:{serverKey:url},
     channelOrder:{group:[channelKeys]},
     serverOrder:{channelKey:[serverKeysOrNames]}}
     سيرفر iframe المضاف رابطه كما هو دون تشفير بطلب خالد، ويُدمج في
     قناته قبل الترتيب وإخفاءات المراقبة حتى يبقى ظاهرًا إن عُطّلت
     سيرفراتها الأصلية كلها، ويختفي وحده إن عُطّل من اللوحة.
     الحقول الجديدة اختيارية: غيابها أو فسادها يعني الموقع كما هو اليوم
     تمامًا (fail-open)، وكل حقل فاسد يُتجاهل وحده دون إسقاط البقية. */
  function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function cleanOrderList(v) {
    if (!Array.isArray(v)) return null;
    var out = [];
    v.slice(0, 2000).forEach(function (entry) {
      var s = '';
      if (typeof entry === 'string') s = entry.trim();
      else if (typeof entry === 'number' && isFinite(entry)) s = String(entry);
      else if (isPlainObject(entry)) {
        var raw = entry.key != null ? entry.key : (entry.id != null ? entry.id : entry.name);
        if (typeof raw === 'string') s = raw.trim();
      }
      if (s) out.push(s);
    });
    return out;
  }
  function cleanOrderMap(v) {
    if (!isPlainObject(v)) return null;
    var out = Object.create(null);
    Object.keys(v).slice(0, 64).forEach(function (k) {
      var listForKey = cleanOrderList(v[k]);
      if (listForKey) out[k] = listForKey;
    });
    return out;
  }
  function cleanKeyList(v) {
    var cleaned = cleanOrderList(v);
    return cleaned || [];
  }
  /* رابط سيرفر مخصص: «?c=…» أو «?u=…» يعني عبر وسيط خالد، و{proxy}
     يبقى كما في channels.js، والباقي كما هو (https أو صفحة محلية). */
  function normalizeControlUrl(url) {
    if (typeof url !== 'string') return '';
    var u = url.trim();
    if (!u || /^(javascript|data|vbscript):/i.test(u)) return '';
    if (u.charAt(0) === '?') return '{proxy}' + u;
    return u;
  }
  /* قيمة التجاوز: رمز الخزنة وحده (عقد v3.2) أو «?c=…» أو رابط كامل. */
  function overrideUrl(value) {
    if (typeof value !== 'string') return '';
    var v = value.trim();
    if (!v || /^(javascript|data|vbscript):/i.test(v)) return '';
    if (v.indexOf('{proxy}') === 0) return v;
    if (v.charAt(0) === '?') return '{proxy}' + v;
    if (/^[A-Za-z0-9._~-]+$/.test(v)) return '{proxy}?c=' + v;
    return v;
  }
  function sanitizeCustomServers(cc) {
    var rawServers = Array.isArray(cc.servers) ? cc.servers : [];
    var servers = [];
    var serverKeys = [];
    rawServers.slice(0, 50).forEach(function (s) {
      if (typeof s === 'string') s = { url: s };
      if (!isPlainObject(s)) return;
      var url = normalizeControlUrl(s.url);
      if (!url) return;
      servers.push({
        name: typeof s.name === 'string' ? s.name.trim() : '',
        url: url,
        type: typeof s.type === 'string' ? s.type.trim().toLowerCase() : ''
      });
      var sk = typeof s.key === 'string' ? s.key.trim() : (typeof s.id === 'string' ? s.id.trim() : '');
      serverKeys.push(sk);
    });
    if (!servers.length && typeof cc.url === 'string') {
      var single = normalizeControlUrl(cc.url);
      if (single) {
        servers.push({
          name: typeof cc.serverName === 'string' ? cc.serverName.trim() : '',
          url: single,
          type: typeof cc.type === 'string' ? cc.type.trim().toLowerCase() : ''
        });
        serverKeys.push('');
      }
    }
    return { servers: servers, serverKeys: serverKeys };
  }
  /* دمج القنوات المخصصة في list/byId وبطاقات الأقسام، بمفتاحها الثابت
     معرّفًا للبطاقة حتى تعمل المفضلة والسجل والبحث والبطل كما لقنوات
     الملف. المكرر أو الناقص يُتخطى وحده. يعيد عدد المضافة. */

  /* v2.18: إزالة تكرار القنوات عند الدمج. بعد دمج قنوات اللوحة في
     channels.js كانت نسخة اللوحة ونسخة الملف تُعرضان معًا (المغربية
     13 بدل 8). الآن قناة اللوحة المطابقة لقناة موجودة — بالاسم
     المطبّع وقسم مشترك، أو برابط سيرفر واحد مشترك — تُدمج فيها:
     بطاقة واحدة وسيرفرات مجمعة دون حذف أي سيرفر. */
  function dedupeNormUrl(url) {
    var u = String(url || '').trim();
    u = u.replace(/^https:\/\/pita-proxy\.khaled26101992\.workers\.dev\//i, '{proxy}');
    try { u = decodeURIComponent(u); } catch (e) { /* يبقى كما هو */ }
    return u.replace(/\/+$/, '').toLowerCase();
  }
  function metaServerList(meta) {
    var c = meta.raw || {};
    if (Array.isArray(c.servers) && c.servers.length) return c.servers;
    return c.url ? [{ name: 'Server 0', url: c.url, type: c.type || '' }] : [];
  }
  function findDuplicateChannel(name, groups, servers) {
    var nameNorm = normalizeText(name);
    var urls = Object.create(null);
    (servers || []).forEach(function (sv) {
      var n = dedupeNormUrl(sv && sv.url);
      if (n) urls[n] = true;
    });
    var byUrl = null;
    for (var i = 0; i < list.length; i++) {
      var meta = list[i];
      var sameName = nameNorm && normalizeText(meta.name) === nameNorm;
      var sharedGroup = (meta.groups || []).some(function (g) {
        return groups.indexOf(g) > -1;
      });
      if (sameName && sharedGroup) return meta;
      if (!byUrl && Object.keys(urls).length) {
        var hit = metaServerList(meta).some(function (sv) {
          return !!urls[dedupeNormUrl(sv && sv.url)];
        });
        if (hit) byUrl = meta;
      }
    }
    return byUrl;
  }
  function mergeIntoExistingChannel(meta, key, groups, icon, logo, servers, serverKeys) {
    var c = meta.raw;
    var merged = metaServerList(meta).slice();
    var monKeys = (meta.monitorServerKeys || []).slice();
    var ctlKeys = (meta.serverControlKeys || []).slice();
    var origIndex = (meta.serverOrigIndex || []).slice();
    while (monKeys.length < merged.length) monKeys.push('');
    while (ctlKeys.length < merged.length) ctlKeys.push('');
    while (origIndex.length < merged.length) origIndex.push(origIndex.length);
    var nextOrig = origIndex.length
      ? Math.max.apply(null, origIndex.concat([merged.length - 1])) + 1 : merged.length;
    var seenUrls = Object.create(null);
    merged.forEach(function (sv) { seenUrls[dedupeNormUrl(sv.url)] = true; });
    (servers || []).forEach(function (sv, si) {
      var n = dedupeNormUrl(sv.url);
      if (!n || seenUrls[n]) return; // نفس السيرفر موجود أصلًا، لا تكرار
      seenUrls[n] = true;
      merged.push(sv);
      monKeys.push('');
      ctlKeys.push((serverKeys || [])[si] || '');
      origIndex.push(nextOrig++);
    });
    var newGroups = groups.filter(function (g) { return meta.groups.indexOf(g) < 0; });
    meta.groups = meta.groups.concat(newGroups);
    if (!meta.icon && icon) meta.icon = icon;
    if (!meta.logo && logo) meta.logo = logo;
    meta.raw = Object.assign({}, c, {
      groups: meta.groups.slice(), icon: meta.icon, logo: meta.logo, servers: merged
    });
    delete meta.raw.url;
    if (meta.raw.type === 'open') meta.raw.type = '';
    meta.type = meta.raw.type || '';
    meta.serverCount = merged.length;
    meta.monitorServerKeys = monKeys;
    meta.serverControlKeys = ctlKeys;
    meta.serverOrigIndex = origIndex;
    meta.legacyOnclick = legacyOnclickOf(meta.raw);
    meta.searchText = normalizeText([meta.name, meta.title]
      .concat(meta.groups.map(function (g) { return GROUP_LABELS[g] || g; })).join(' '));
    if (key) {
      meta.mergedControlKeys = meta.mergedControlKeys || [];
      if (meta.mergedControlKeys.indexOf(key) < 0) meta.mergedControlKeys.push(key);
    }
    newGroups.forEach(function (g) {
      var host = document.getElementById(GENERAL.indexOf(g) > -1 ? 'general-grid' : 'grid-' + g);
      if (host) host.appendChild(makeCard(meta, g));
    });
    return meta;
  }
  function mergeCustomChannels(customChannels) {
    if (!Array.isArray(customChannels)) return 0;
    var knownKeys = Object.create(null);
    list.forEach(function (meta) {
      channelIdentifiers(meta).forEach(function (k) { knownKeys[k] = true; });
    });
    var added = 0;
    customChannels.slice(0, 500).forEach(function (cc) {
      if (!isPlainObject(cc)) return;
      var name = typeof cc.name === 'string' ? cc.name.trim() : '';
      if (!name) return;
      var key = typeof cc.key === 'string' ? cc.key.trim()
        : (typeof cc.id === 'string' ? cc.id.trim() : '');
      if (!key) key = 'custom-' + slugify(name);
      if (knownKeys[key]) return;
      var groups = [];
      (Array.isArray(cc.groups) ? cc.groups : []).forEach(function (g) {
        if (typeof g === 'string' && (GENERAL.indexOf(g) > -1 || SECTIONS.indexOf(g) > -1)
          && groups.indexOf(g) < 0) groups.push(g);
      });
      if (!groups.length) return;
      var title = typeof cc.title === 'string' && cc.title.trim() ? cc.title.trim() : name;
      var icon = typeof cc.icon === 'string' ? cc.icon.trim() : '';
      var logo = typeof cc.logo === 'string' ? cc.logo.trim() : '';
      if (logo && /^(javascript|data|vbscript):/i.test(logo)) logo = '';
      if (!logo && icon && (/^https?:\/\//i.test(icon) || icon.indexOf('/') > -1
        || /\.(png|jpe?g|svg|webp|gif)(?:[?#]|$)/i.test(icon))) {
        logo = icon;
        icon = '';
      }
      var raw;
      var serverKeys = [];
      if (cc.type === 'open' && typeof cc.url === 'string' && normalizeControlUrl(cc.url)) {
        raw = { name: name, title: title, groups: groups.slice(), icon: icon, logo: logo, type: 'open', url: normalizeControlUrl(cc.url) };
      } else {
        var sanitized = sanitizeCustomServers(cc);
        if (!sanitized.servers.length) return;
        serverKeys = sanitized.serverKeys;
        raw = { name: name, title: title, groups: groups.slice(), icon: icon, logo: logo, servers: sanitized.servers };
      }
      // v2.18: مطابقة لقناة موجودة (ملف أو مخصصة سابقة) تُدمج فيها
      // بدل بطاقة مكررة، بسيرفرات مجمعة دون حذف.
      var dupServers = Array.isArray(raw.servers) ? raw.servers
        : (raw.url ? [{ name: 'Server 0', url: raw.url, type: raw.type || '' }] : []);
      var dup = findDuplicateChannel(name, groups, dupServers);
      if (dup) {
        mergeIntoExistingChannel(dup, key, groups, icon, logo, dupServers, serverKeys);
        knownKeys[key] = true;
        added++;
        return;
      }
      var id = key;
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id) || byId[id]) {
        id = 'custom-' + slugify(key);
        if (byId[id]) id = id + '-' + monitorChannelKey(key, groups, 1).slice(1);
      }
      // مفاتيح مراقبة بنفس خوارزمية قنوات الملف حتى تعمل الإخفاءات
      // والتجاوزات وترتيب السيرفرات بالمفتاح على المخصصة أيضًا.
      var monServerKeys = [];
      var seenSrv = Object.create(null);
      (raw.servers || []).forEach(function (sv) {
        var t = String(sv.type || '').toLowerCase();
        if (['hls', 'ts', 'tsaac', 'flv', 'mpd'].indexOf(t) < 0) {
          if (/\.mpd(?:[?#]|$)/i.test(sv.url) || /[?&]extension=mpd(?:&|$)/i.test(sv.url)) t = 'mpd';
          else if (/\.m3u8(?:[?#]|$)/i.test(sv.url)) t = 'hls';
          else if (/\.flv(?:[?#]|$)/i.test(sv.url)) t = 'flv';
        }
        var eligible = (t === 'hls' || t === 'ts' || t === 'tsaac' || t === 'flv' || t === 'mpd') && !/\.html(?:[?#]|$)/i.test(sv.url);
        if (!eligible) { monServerKeys.push(''); return; }
        var sn = monitorNormalizeName(sv.name || '');
        seenSrv[sn] = (seenSrv[sn] || 0) + 1;
        monServerKeys.push(monitorServerKey(name, groups, 1, sv.name || '', seenSrv[sn]));
      });
      var meta = {
        id: id,
        index: 1000000 + (customIndexCounter++),
        name: name,
        title: title,
        groups: groups.slice(),
        icon: icon,
        logo: logo,
        type: raw.type || '',
        serverCount: Array.isArray(raw.servers) ? raw.servers.length : 1,
        monitorChannelKey: key,
        controlKey: key,
        altChannelKey: monitorChannelKey(name, groups, 1),
        custom: true,
        monitorServerKeys: monServerKeys,
        serverControlKeys: serverKeys,
        serverOrigIndex: monServerKeys.map(function (_, si) { return si; }),
        legacyOnclick: legacyOnclickOf(raw),
        searchText: normalizeText([name, title].concat(groups.map(function (g) { return GROUP_LABELS[g] || g; })).join(' ')),
        raw: raw
      };
      list.push(meta);
      byId[id] = meta;
      if (!byTitle[title]) byTitle[title] = meta;
      channelIdentifiers(meta).forEach(function (k) { knownKeys[k] = true; });
      groups.forEach(function (g) {
        var host = document.getElementById(GENERAL.indexOf(g) > -1 ? 'general-grid' : 'grid-' + g);
        if (host) host.appendChild(makeCard(meta, g));
      });
      added++;
    });
    return added;
  }
  /* دمج سيرفرات مضافة من لوحة التحكم في قنوات الملف بمفتاح القناة
     الثابت. الفاسد أو المكرر يُتخطى وحده، ولا لمس لبقية القنوات. */
  function mergeExtraServers(extraServers) {
    if (!isPlainObject(extraServers)) return 0;
    var byChannelKey = Object.create(null);
    list.forEach(function (meta) {
      channelIdentifiers(meta).forEach(function (k) {
        if (!byChannelKey[k]) byChannelKey[k] = meta;
      });
    });
    var added = 0;
    Object.keys(extraServers).slice(0, 1000).forEach(function (channelKey) {
      var meta = byChannelKey[channelKey];
      var rawList = extraServers[channelKey];
      if (!meta || !Array.isArray(rawList)) return;
      var c = meta.raw;
      var servers = Array.isArray(c.servers) ? c.servers.slice()
        : (c.url ? [{ name: 'Server 0', url: c.url, type: c.type || '' }] : []);
      var monKeys = (meta.monitorServerKeys || []).slice();
      var ctlKeys = (meta.serverControlKeys || []).slice();
      var origIndex = (meta.serverOrigIndex || []).slice();
      while (monKeys.length < servers.length) monKeys.push('');
      while (ctlKeys.length < servers.length) ctlKeys.push('');
      while (origIndex.length < servers.length) origIndex.push(origIndex.length);
      var nextOrig = origIndex.length
        ? Math.max.apply(null, origIndex.concat([servers.length - 1])) + 1 : servers.length;
      var changed = false;
      rawList.slice(0, 50).forEach(function (entry) {
        if (!isPlainObject(entry)) return;
        var id = typeof entry.id === 'string' ? entry.id.trim()
          : (typeof entry.key === 'string' ? entry.key.trim() : '');
        var url = normalizeControlUrl(entry.url);
        if (!id || !(/^(?:https?:\/\/|\{proxy\})/i.test(url))) return;
        if (ctlKeys.indexOf(id) >= 0) return;
        var normUrl = url.replace(/\/+$/, '').toLowerCase();
        if (servers.some(function (x) { return String(x.url || '').replace(/\/+$/, '').toLowerCase() === normUrl; })) return;
        servers.push({
          name: typeof entry.name === 'string' && entry.name.trim() ? entry.name.trim() : 'Server',
          url: url,
          type: typeof entry.type === 'string' && entry.type.trim()
            ? entry.type.trim().toLowerCase() : 'iframe'
        });
        monKeys.push('');
        ctlKeys.push(id);
        origIndex.push(nextOrig++);
        changed = true;
        added++;
      });
      if (!changed) return;
      meta.raw = Object.assign({}, c, { servers: servers });
      delete meta.raw.url;
      if (meta.raw.type === 'open') meta.raw.type = '';
      meta.type = meta.raw.type || '';
      meta.serverCount = servers.length;
      meta.monitorServerKeys = monKeys;
      meta.serverControlKeys = ctlKeys;
      meta.serverOrigIndex = origIndex;
      meta.legacyOnclick = legacyOnclickOf(meta.raw);
    });
    return added;
  }
  /* ترتيب سيرفرات كل قناة: المذكورة أولًا بترتيبها (بالمفتاح أو الاسم)
     ثم البقية بترتيبها الأصلي، دون إسقاط أو تكرار. خريطة فارغة أو قناة
     غير مذكورة تعيد الترتيب الأصلي، لأن الحالة الواصلة كاملة دائمًا. */
  function applyServerOrder(serverOrder) {
    if (!isPlainObject(serverOrder)) return 0;
    var changed = 0;
    list.forEach(function (meta) {
      var c = meta.raw;
      if (!Array.isArray(c.servers) || c.servers.length < 2) return;
      var entries = null;
      channelIdentifiers(meta).forEach(function (k) {
        if (entries === null && Array.isArray(serverOrder[k])) entries = serverOrder[k];
      });
      var records = c.servers.map(function (s, i) {
        return {
          server: s,
          monKey: (meta.monitorServerKeys || [])[i] || '',
          ctlKey: (meta.serverControlKeys || [])[i] || '',
          orig: (meta.serverOrigIndex || [])[i] != null ? meta.serverOrigIndex[i] : i,
          pos: i
        };
      });
      var base = records.slice().sort(function (a, b) { return a.orig - b.orig || a.pos - b.pos; });
      var ordered = base;
      if (entries && entries.length) {
        var used = Object.create(null);
        var placed = [];
        entries.forEach(function (entry) {
          var normalizedEntry = monitorNormalizeName(entry);
          for (var bi = 0; bi < base.length; bi++) {
            if (used[bi]) continue;
            var r = base[bi];
            if (entry === r.monKey || entry === r.ctlKey || entry === r.server.name
              || (r.server.name && normalizedEntry === monitorNormalizeName(r.server.name))) {
              used[bi] = true;
              placed.push(r);
              break;
            }
          }
        });
        base.forEach(function (r, bi) { if (!used[bi]) placed.push(r); });
        ordered = placed;
      }
      var differs = ordered.some(function (r, i) { return r !== records[i]; });
      if (!differs) return;
      meta.raw = Object.assign({}, c, { servers: ordered.map(function (r) { return r.server; }) });
      meta.monitorServerKeys = ordered.map(function (r) { return r.monKey; });
      meta.serverControlKeys = ordered.map(function (r) { return r.ctlKey; });
      meta.serverOrigIndex = ordered.map(function (r) { return r.orig; });
      meta.legacyOnclick = legacyOnclickOf(meta.raw);
      changed++;
    });
    return changed;
  }
  function applyMonitorDisabled(disabledKeys, disabledChannelKeys, overrides, iframeDisabledKeys) {
    disabledKeys = cleanKeyList(disabledKeys);
    disabledChannelKeys = cleanKeyList(disabledChannelKeys);
    iframeDisabledKeys = cleanKeyList(iframeDisabledKeys);
    overrides = isPlainObject(overrides) ? overrides : {};
    var hasServers = !!disabledKeys.length || !!iframeDisabledKeys.length;
    var hasChannels = !!disabledChannelKeys.length;
    var hasOverrides = !!Object.keys(overrides).length;
    if (!hasServers && !hasChannels && !hasOverrides) return 0;
    var disabled = Object.create(null);
    disabledKeys.forEach(function (k) { disabled[k] = true; });
    var iframeDisabled = Object.create(null);
    iframeDisabledKeys.forEach(function (k) { iframeDisabled[k] = true; });
    var disabledChannels = Object.create(null);
    disabledChannelKeys.forEach(function (k) { disabledChannels[k] = true; });
    function serverDisabled(meta, si) {
      var monKey = (meta.monitorServerKeys || [])[si];
      var ctlKey = (meta.serverControlKeys || [])[si];
      // v2.59: سيرفر iframe/صفحة (كنوافذ Alkass) لا يُفحص كبث، فلا
      // يُحذف بقائمة تعطيل المراقبة ولا تُخفى قناته بسببه؛ لا يختفي
      // إلا بتعطيل خالد اليدوي له من اللوحة (iframeDisabled).
      var srv = meta.raw && Array.isArray(meta.raw.servers) ? meta.raw.servers[si] : null;
      var srvType = String((srv && srv.type) || '').toLowerCase();
      var isPage = srvType === 'iframe' || srvType === 'page'
        || (srv && /\.html(?:[?#]|$)/i.test(String(srv.url || '')))
        || /^s-/.test(String(monKey || ''));
      if (isPage) return !!(iframeDisabled[monKey] || iframeDisabled[ctlKey]);
      return !!(disabled[monKey] || disabled[ctlKey]
        || iframeDisabled[monKey] || iframeDisabled[ctlKey]);
    }
    function serverOverride(meta, si) {
      var value = overrides[(meta.monitorServerKeys || [])[si]];
      if (value == null) value = overrides[(meta.serverControlKeys || [])[si]];
      return overrideUrl(value);
    }
    var hiddenChannels = 0;
    // سجل أسماء القنوات المخفية بالمراقبة: تبويب مباريات اليوم يعرض
    // سببًا واضحًا (زر معطّل «متوقفة حاليًا») بدل اختفاء زر «شاهد» بصمت.
    var hiddenNames = window.__PITA_HIDDEN_CHANNEL_NAMES ||
      (window.__PITA_HIDDEN_CHANNEL_NAMES = []);
    function markHidden(meta) {
      [meta.name, meta.title].forEach(function (n) {
        if (n && hiddenNames.indexOf(n) < 0) hiddenNames.push(n);
      });
    }
    for (var idx = list.length - 1; idx >= 0; idx--) {
      var meta = list[idx];
      var c = meta.raw;
      // قناة معطّلة كاملة بقرار خالد: تختفي مهما كان نوعها وحالة سيرفراتها
      if (channelIdentifiers(meta).some(function (k) { return disabledChannels[k]; })) {
        markHidden(meta);
        list.splice(idx, 1);
        delete byId[meta.id];
        if (byTitle[meta.title] === meta) delete byTitle[meta.title];
        hiddenChannels++;
        continue;
      }
      if (Array.isArray(c.servers)) {
        var kept = [];
        var keptMonKeys = [];
        var keptCtlKeys = [];
        var keptOrigIndex = [];
        var overrideApplied = false;
        c.servers.forEach(function (s, si) {
          if (serverDisabled(meta, si)) return;
          var url = serverOverride(meta, si);
          if (url) {
            overrideApplied = true;
            kept.push(Object.assign({}, s, { url: url }));
          } else {
            kept.push(s);
          }
          keptMonKeys.push((meta.monitorServerKeys || [])[si] || '');
          keptCtlKeys.push((meta.serverControlKeys || [])[si] || '');
          keptOrigIndex.push((meta.serverOrigIndex || [])[si] != null ? meta.serverOrigIndex[si] : si);
        });
        if (!kept.length) {
          markHidden(meta);
          list.splice(idx, 1);
          delete byId[meta.id];
          if (byTitle[meta.title] === meta) delete byTitle[meta.title];
          hiddenChannels++;
          continue;
        }
        if (kept.length !== c.servers.length || overrideApplied) {
          meta.raw = Object.assign({}, c, { servers: kept });
          meta.serverCount = kept.length;
          meta.monitorServerKeys = keptMonKeys;
          meta.serverControlKeys = keptCtlKeys;
          meta.serverOrigIndex = keptOrigIndex;
          meta.legacyOnclick = legacyOnclickOf(meta.raw);
        }
      } else if (c.url && serverDisabled(meta, 0)) {
        markHidden(meta);
        list.splice(idx, 1);
        delete byId[meta.id];
        if (byTitle[meta.title] === meta) delete byTitle[meta.title];
        hiddenChannels++;
      } else if (c.url && serverOverride(meta, 0)) {
        meta.raw = Object.assign({}, c, { url: serverOverride(meta, 0) });
        meta.legacyOnclick = legacyOnclickOf(meta.raw);
      }
    }
    // إخفاء بطاقات القنوات التي لم يبقَ لها سيرفر، من كل الشبكات والرفوف
    var alive = Object.create(null);
    list.forEach(function (m) { alive[m.id] = true; });
    document.querySelectorAll('.channel-card[data-id]').forEach(function (card) {
      if (!alive[card.dataset.id]) card.remove();
    });
    document.querySelectorAll('.rail').forEach(function (rail) {
      var gid = rail.dataset.rail;
      var n = (gid === 'favs' || gid === 'history')
        ? rail.querySelectorAll('.channel-card').length
        : list.filter(function (m) { return m.groups.indexOf(gid) > -1; }).length;
      var count = rail.querySelector('.rail-count');
      if (count) count.textContent = n + ' قناة';
      rail.hidden = !n;
    });
    // شارة عدد السيرفرات على البطاقات المتبقية تعكس العدد بعد الإخفاء
    document.querySelectorAll('.channel-card[data-id]').forEach(function (card) {
      var meta = byId[card.dataset.id];
      if (!meta) return;
      card.dataset.serverCount = String(meta.serverCount);
      var badge = card.querySelector('.card-badge');
      if (!badge || meta.type === 'open') return;
      var label = meta.serverCount > 1 ? meta.serverCount + ' سيرفرات' : 'مباشر';
      badge.classList.toggle('live', meta.serverCount <= 1);
      var textNode = null;
      badge.childNodes.forEach(function (node) { if (node.nodeType === 3) textNode = node; });
      if (textNode) textNode.textContent = label; else badge.textContent = label;
    });
    countsSettled = true;
    refreshCountsAndNav();
    if (window.__PITA_RENDER_PERSONAL) window.__PITA_RENDER_PERSONAL();
    try {
      window.dispatchEvent(new CustomEvent('pita:monitor-applied'));
    } catch (e) { /* ignore */ }
    return hiddenChannels;
  }
  /* تجاوزات الاسم والشعار من لوحة التحكم بمفتاح القناة الثابت: الاسم
     الجديد يظهر في البطاقات والبحث والمفضلة والسجل والمشغل، والأصلي
     يبقى في البحث أيضًا. لا تغيير في معرّف البطاقة أو المفتاح أو
     الترتيب، فالمفضلة والسجل لا ينكسران. الفاسد يُتجاهل وحده. */
  function cleanIdentityOverrides(v) {
    if (!isPlainObject(v)) return null;
    var out = Object.create(null);
    Object.keys(v).slice(0, 2000).forEach(function (k) {
      var entry = v[k];
      if (!isPlainObject(entry)) return;
      var clean = {};
      if (typeof entry.name === 'string' && entry.name.trim())
        clean.name = entry.name.trim().slice(0, 120);
      if (typeof entry.logo === 'string' && entry.logo.trim()) {
        var logo = entry.logo.trim();
        if (/^https?:\/\//i.test(logo)) clean.logo = logo;
        else if (logo.indexOf('/control/logo/') === 0) clean.logo = PROXY_BASE + logo.slice(1);
      }
      if (typeof entry.icon === 'string' && entry.icon.trim())
        clean.icon = entry.icon.trim().slice(0, 30);
      if (clean.name || clean.logo || clean.icon) out[k] = clean;
    });
    return out;
  }
  function applyIdentityOverrides(overrides) {
    if (!isPlainObject(overrides)) return 0;
    var changed = 0;
    list.forEach(function (meta) {
      var entry = null;
      channelIdentifiers(meta).forEach(function (k) {
        if (!entry && overrides[k]) entry = overrides[k];
      });
      if (!entry) return;
      if (!meta.originalName) meta.originalName = meta.name;
      if (entry.name && entry.name !== meta.name) {
        meta.name = entry.name;
        meta.title = entry.name;
        meta.raw = Object.assign({}, meta.raw, { name: entry.name, title: entry.name });
        meta.searchText = normalizeText([entry.name, meta.originalName]
          .concat(meta.groups.map(function (g) { return GROUP_LABELS[g] || g; })).join(' '));
        if (!byTitle[entry.name]) byTitle[entry.name] = meta;
        changed++;
      }
      if (entry.logo) {
        meta.logo = entry.logo;
        meta.icon = '';
        meta.raw = Object.assign({}, meta.raw, { logo: entry.logo, icon: '' });
        changed++;
      } else if (entry.icon) {
        meta.icon = entry.icon;
        meta.logo = '';
        meta.raw = Object.assign({}, meta.raw, { icon: entry.icon, logo: '' });
        changed++;
      }
      document.querySelectorAll('.channel-card[data-id="' + meta.id + '"]').forEach(function (card) {
        card.dataset.title = meta.title;
        card.dataset.name = meta.name;
        var nameEl = card.querySelector('.channel-name');
        if (nameEl) nameEl.textContent = meta.name;
        var main = card.querySelector('.card-main');
        if (main) main.setAttribute('aria-label', 'تشغيل ' + meta.name);
        var fav = card.querySelector('.fav-btn');
        if (fav) fav.setAttribute('aria-label', 'إضافة ' + meta.name + ' إلى المفضلة');
        var avatar = card.querySelector('.channel-avatar');
        if (avatar) {
          var fresh = makeAvatar(meta, card.dataset.group);
          avatar.replaceWith(fresh);
        }
      });
    });
    return changed;
  }
  /* تطبيق رد الوركر كاملًا. enabled:false يوقف إخفاءات المراقبة كما في
     v3.2، لكنه لا يحذف قنوات مخصصة ولا ترتيبًا أضافهما خالد من التحكم؛
     إيقافهما يكون بحقلي controlEnabled/customEnabled إن أرسلهما الوركر،
     أو بإفراغ القوائم. لا حقل صالحًا = لا لمس للصفحة إطلاقًا. */
  /* أقسام جديدة أنشأها خالد من لوحة التحكم: تُسجَّل في SECTIONS
     وCATEGORIES ويُبنى لها قسم وشبكة وزر رصيف سفلي، فتظهر في شريط
     الأقسام والقائمة الجانبية والرصيف كأي قسم أصلي. الفاسد أو المكرر
     يُتجاهل وحده (fail-open)، والقسم بلا قناة ظاهرة يبقى عدّاده صفرًا
     ورأسه مخفيًا، والوركر لا يرسله أصلًا إن فرغ من القنوات الظاهرة. */
  function registerCustomSections(sections) {
    if (!Array.isArray(sections)) return 0;
    var added = 0;
    sections.slice(0, 50).forEach(function (sec) {
      if (!isPlainObject(sec)) return;
      var key = typeof sec.key === 'string' ? sec.key.trim() : '';
      var label = typeof sec.label === 'string' ? sec.label.trim().slice(0, 60) : '';
      if (!/^sec-[a-z0-9][a-z0-9-]*$/.test(key) || !label) return;
      if (SECTIONS.indexOf(key) > -1 || GENERAL.indexOf(key) > -1) return;
      // v2.11: قسم مخصص باسم قسم أصلي أو مكرر لا يُسجَّل حتى لا يتكرر الشريط الجانبي
      var normLabel = normalizeText(label);
      if (CATEGORIES.some(function (c) { return normalizeText(c.label) === normLabel; })) return;
      if (document.getElementById(key)) return;
      SECTIONS.push(key);
      GROUP_LABELS[key] = label;
      var favsAt = CATEGORIES.findIndex(function (c) { return c.id === 'favs'; });
      var cat = { id: key, label: label, icon: 'tv' };
      if (favsAt > -1) CATEGORIES.splice(favsAt, 0, cat); else CATEGORIES.push(cat);
      var main = document.querySelector('main');
      var favsSection = document.getElementById('favs');
      if (main) {
        var section = document.createElement('section');
        section.id = key;
        section.className = 'category-section';
        section.setAttribute('aria-labelledby', key + 'Heading');
        var head = document.createElement('div');
        head.className = 'section-head';
        var wrap = document.createElement('div');
        var h2 = document.createElement('h2');
        h2.id = key + 'Heading';
        h2.tabIndex = -1;
        h2.textContent = label;
        wrap.appendChild(h2);
        var count = document.createElement('span');
        count.className = 'count';
        count.dataset.sectionCount = key;
        head.appendChild(wrap);
        head.appendChild(count);
        var grid = document.createElement('div');
        grid.className = 'channels-grid';
        grid.id = 'grid-' + key;
        section.appendChild(head);
        section.appendChild(grid);
        if (favsSection && favsSection.parentNode === main) main.insertBefore(section, favsSection);
        else main.appendChild(section);
      }
      var bottom = document.getElementById('bottomNav');
      if (bottom && !bottom.querySelector('[data-cat="' + key + '"]')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bn-item';
        btn.dataset.cat = key;
        var bubble = document.createElement('span');
        bubble.className = 'bn-bubble';
        bubble.appendChild(svgIcon('tv'));
        var text = document.createElement('span');
        text.textContent = label;
        btn.appendChild(bubble);
        btn.appendChild(text);
        var favsBtn = bottom.querySelector('[data-cat="favs"]');
        if (favsBtn) bottom.insertBefore(btn, favsBtn); else bottom.appendChild(btn);
      }
      added++;
    });
    if (added) {
      var active = document.querySelector('#topNav .nav-item.active, #sideNav .nav-item.active');
      var activeCat = active ? active.dataset.cat : 'home';
      buildNav(document.getElementById('sideNav'));
      buildNav(document.getElementById('topNav'));
      document.querySelectorAll('#sideNav .nav-item, #topNav .nav-item').forEach(function (btn) {
        var on = btn.dataset.cat === activeCat;
        btn.classList.toggle('active', on);
        if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
      });
    }
    return added;
  }
  /* أسماء سيرفرات معدّلة من اللوحة بمفتاح السيرفر الثابت، وروابط
     صريحة غير مشفرة من محرر اللوحة (protect:false). الفاسد يُتجاهل
     وحده، والمفتاح الموضعي s-<channelKey>-<index> لغير القابلة للفحص. */
  function cleanServerNames(v) {
    if (!isPlainObject(v)) return null;
    var out = Object.create(null);
    Object.keys(v).slice(0, 4000).forEach(function (k) {
      if (typeof v[k] === 'string' && v[k].trim()) out[k] = v[k].trim().slice(0, 80);
    });
    return out;
  }
  function cleanServerUrlOverrides(v) {
    if (!isPlainObject(v)) return null;
    var out = Object.create(null);
    Object.keys(v).slice(0, 4000).forEach(function (k) {
      var url = normalizeControlUrl(v[k]);
      if (url && /^(?:https?:\/\/|\{proxy\})/i.test(url)) out[k] = url;
    });
    return out;
  }
  function applyServerNamesAndUrls(serverNames, serverUrlOverrides) {
    var changed = 0;
    list.forEach(function (meta) {
      var c = meta.raw;
      if (!Array.isArray(c.servers)) return;
      var touched = false;
      var servers = c.servers.map(function (srv, si) {
        var keys = [(meta.monitorServerKeys || [])[si] || '',
          (meta.serverControlKeys || [])[si] || ''];
        channelIdentifiers(meta).forEach(function (ck) {
          keys.push('s-' + ck + '-' + ((meta.serverOrigIndex || [])[si] != null
            ? meta.serverOrigIndex[si] : si));
        });
        var name = null, url = null;
        keys.forEach(function (k) {
          if (!k) return;
          if (name == null && serverNames && serverNames[k]) name = serverNames[k];
          if (url == null && serverUrlOverrides && serverUrlOverrides[k])
            url = serverUrlOverrides[k];
        });
        if (name == null && url == null) return srv;
        touched = true;
        var next = Object.assign({}, srv);
        if (name != null) next.name = name;
        if (url != null) next.url = url;
        return next;
      });
      if (!touched) return;
      meta.raw = Object.assign({}, c, { servers: servers });
      meta.legacyOnclick = legacyOnclickOf(meta.raw);
      changed++;
    });
    return changed;
  }
  /* v2.22: أقسام قناة معدّلة من اللوحة: تظهر في الأقسام المختارة فقط،
     وتُحذف بطاقتها من قسم أزاله خالد وبقيت في البقية. الفاسد يُتجاهل. */
  function cleanGroupOverrides(v) {
    if (!isPlainObject(v)) return null;
    var out = Object.create(null);
    Object.keys(v).slice(0, 2000).forEach(function (k) {
      var groups = [];
      (Array.isArray(v[k]) ? v[k] : []).forEach(function (g) {
        if (typeof g === 'string' && g.trim()
          && (GENERAL.indexOf(g) > -1 || SECTIONS.indexOf(g) > -1)
          && groups.indexOf(g) < 0) groups.push(g);
      });
      if (groups.length) out[k] = groups;
    });
    return out;
  }
  function applyGroupOverrides(groupOverrides) {
    if (!isPlainObject(groupOverrides)) return 0;
    var changed = 0;
    list.forEach(function (meta) {
      var wanted = null;
      channelIdentifiers(meta).forEach(function (k) {
        if (!wanted && Array.isArray(groupOverrides[k])) wanted = groupOverrides[k];
      });
      if (!wanted || !wanted.length) return;
      var same = wanted.length === meta.groups.length
        && wanted.every(function (g) { return meta.groups.indexOf(g) > -1; });
      if (same) return;
      document.querySelectorAll('.channel-card[data-id="' + meta.id + '"]').forEach(function (card) {
        if (wanted.indexOf(card.dataset.group) < 0) card.remove();
      });
      wanted.forEach(function (g) {
        var host = document.getElementById(GENERAL.indexOf(g) > -1 ? 'general-grid' : 'grid-' + g);
        if (!host) return;
        var exists = host.querySelector('.channel-card[data-id="' + meta.id + '"][data-group="' + g + '"]');
        if (!exists) host.appendChild(makeCard(meta, g));
      });
      meta.groups = wanted.slice();
      meta.raw = Object.assign({}, meta.raw, { groups: wanted.slice() });
      meta.searchText = normalizeText([meta.name, meta.title]
        .concat(wanted.map(function (g) { return GROUP_LABELS[g] || g; })).join(' '));
      changed++;
    });
    return changed;
  }

  /* v2.30: ترتيب أقسام المحرر البصري في اللوحة يصل الموقع: شريط
     الأقسام والقائمة والرصيف السفلي وأقسام العامة وصفوف الرئيسية
     تتبع ترتيب خالد، وhome/matches/favs/history ثابتة أماكنها.
     قائمة فارغة أو فاسدة = ترتيب الموقع الأصلي حرفيًا. */
  function applySectionOrder(sectionOrder) {
    if (!Array.isArray(sectionOrder) || sectionOrder.length < 2) return 0;
    var rank = Object.create(null);
    sectionOrder.slice(0, 100).forEach(function (g, i) {
      if (typeof g === 'string' && g.trim() && rank[g] == null) rank[g] = i;
    });
    if (Object.keys(rank).length < 2) return 0;
    function r(g, fallback) {
      if (rank[g] != null) return rank[g];
      var members = g === 'general' ? GENERAL
        : g === 'sports' ? ['sports', 'sports_fr', 'sports_other'] : null;
      if (members) {
        var best = null;
        members.forEach(function (m) { if (rank[m] != null && (best == null || rank[m] < best)) best = rank[m]; });
        if (best != null) return best;
      }
      return 1000 + fallback;
    }
    [GENERAL, SECTIONS].forEach(function (arr) {
      var sorted = arr.map(function (g, i) { return { g: g, i: i }; })
        .sort(function (a, b) { return r(a.g, a.i) - r(b.g, b.i) || a.i - b.i; })
        .map(function (x) { return x.g; });
      arr.splice.apply(arr, [0, arr.length].concat(sorted));
    });
    var fixedHead = ['home', 'matches'], fixedTail = ['favs', 'history'];
    var movable = CATEGORIES.filter(function (c) {
      return fixedHead.indexOf(c.id) < 0 && fixedTail.indexOf(c.id) < 0;
    }).map(function (c, i) { return { c: c, i: i }; })
      .sort(function (a, b) { return r(a.c.id, a.i) - r(b.c.id, b.i) || a.i - b.i; })
      .map(function (x) { return x.c; });
    var rebuilt = CATEGORIES.filter(function (c) { return fixedHead.indexOf(c.id) > -1; })
      .concat(movable, CATEGORIES.filter(function (c) { return fixedTail.indexOf(c.id) > -1; }));
    CATEGORIES.splice.apply(CATEGORIES, [0, CATEGORIES.length].concat(rebuilt));
    var rails = RAIL_ORDER.map(function (rail, i) { return { rail: rail, i: i }; })
      .sort(function (a, b) { return r(a.rail.id, a.i) - r(b.rail.id, b.i) || a.i - b.i; })
      .map(function (x) { return x.rail; });
    RAIL_ORDER.splice.apply(RAIL_ORDER, [0, RAIL_ORDER.length].concat(rails));
    var active = document.querySelector('#topNav .nav-item.active, #sideNav .nav-item.active');
    var activeCat = active ? active.dataset.cat : 'home';
    buildNav(document.getElementById('sideNav'));
    buildNav(document.getElementById('topNav'));
    document.querySelectorAll('#sideNav .nav-item, #topNav .nav-item').forEach(function (btn) {
      var on = btn.dataset.cat === activeCat;
      btn.classList.toggle('active', on);
      if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
    var subNav = document.getElementById('generalSubNav');
    if (subNav) {
      Array.prototype.slice.call(subNav.querySelectorAll('[data-sub]'))
        .map(function (btn, i) { return { btn: btn, i: i }; })
        .sort(function (a, b) { return r(a.btn.dataset.sub, a.i) - r(b.btn.dataset.sub, b.i) || a.i - b.i; })
        .forEach(function (x) { subNav.appendChild(x.btn); });
    }
    var bottom = document.getElementById('bottomNav');
    if (bottom) {
      var btns = Array.prototype.slice.call(bottom.querySelectorAll('[data-cat]'));
      var head = btns.filter(function (b) { return fixedHead.indexOf(b.dataset.cat) > -1; });
      var tail = btns.filter(function (b) { return fixedTail.indexOf(b.dataset.cat) > -1; });
      var mid = btns.filter(function (b) {
        return fixedHead.indexOf(b.dataset.cat) < 0 && fixedTail.indexOf(b.dataset.cat) < 0;
      }).map(function (btn, i) { return { btn: btn, i: i }; })
        .sort(function (a, b) { return r(a.btn.dataset.cat, a.i) - r(b.btn.dataset.cat, b.i) || a.i - b.i; })
        .map(function (x) { return x.btn; });
      head.concat(mid, tail).forEach(function (btn) { bottom.appendChild(btn); });
    }
    return 1;
  }
  function applyControl(d) {
    if (!isPlainObject(d) || d.ok === false) return null;
    var monitorEnabled = d.enabled !== false && d.monitorEnabled !== false;
    var controlEnabled = d.controlEnabled !== false && d.customEnabled !== false;
    var hasSections = controlEnabled && Array.isArray(d.sections);
    var hasCustom = controlEnabled && Array.isArray(d.customChannels);
    var hasExtra = controlEnabled && isPlainObject(d.extraServers);
    var channelOrder = controlEnabled ? cleanOrderMap(d.channelOrder) : null;
    var sectionOrder = controlEnabled && Array.isArray(d.sectionOrder) ? d.sectionOrder : null;
    var serverOrder = controlEnabled ? cleanOrderMap(d.serverOrder) : null;
    var identityOverrides = controlEnabled ? cleanIdentityOverrides(d.identityOverrides) : null;
    var serverNames = controlEnabled ? cleanServerNames(d.serverNames) : null;
    var groupOverrides = controlEnabled && isPlainObject(d.groupOverrides) ? d.groupOverrides : null;
    var serverUrlOverrides = monitorEnabled ? cleanServerUrlOverrides(d.serverUrlOverrides) : null;
    // v2.22: حذف/استبدال iframe اليدوي يطبق دائمًا ولو توقفت المراقبة.
    var iframeUrlOverrides = controlEnabled ? cleanServerUrlOverrides(d.iframeUrlOverrides) : null;
    if (iframeUrlOverrides && Object.keys(iframeUrlOverrides).length) {
      serverUrlOverrides = Object.assign({}, serverUrlOverrides || {}, iframeUrlOverrides);
    }
    var iframeDisabled = controlEnabled && Array.isArray(d.iframeDisabled)
      ? cleanKeyList(d.iframeDisabled) : [];
    var hasMonitor = monitorEnabled
      && (Array.isArray(d.disabled) || Array.isArray(d.disabledChannels) || isPlainObject(d.overrides));
    if (!hasSections && !hasCustom && !hasExtra && !channelOrder && !serverOrder && !sectionOrder && !identityOverrides
      && !serverNames && !serverUrlOverrides && !groupOverrides && !iframeDisabled.length && !hasMonitor) return null;
    var addedSections = hasSections ? registerCustomSections(d.sections) : 0;
    var added = hasCustom ? mergeCustomChannels(d.customChannels) : 0;
    var addedExtra = hasExtra ? mergeExtraServers(d.extraServers) : 0;
    var identityChanged = identityOverrides ? applyIdentityOverrides(identityOverrides) : 0;
    var groupsChanged = groupOverrides ? applyGroupOverrides(cleanGroupOverrides(groupOverrides)) : 0;
    var serverNamesChanged = (serverNames || serverUrlOverrides)
      ? applyServerNamesAndUrls(serverNames, serverUrlOverrides) : 0;
    if (serverOrder) applyServerOrder(serverOrder);
    if (channelOrder) controlChannelOrder = channelOrder;
    var sectionOrderApplied = sectionOrder ? applySectionOrder(sectionOrder) : 0;
    var hidden = (hasMonitor || iframeDisabled.length)
      ? applyMonitorDisabled(hasMonitor ? (d.disabled || []) : [],
          hasMonitor ? (d.disabledChannels || []) : [],
          hasMonitor && isPlainObject(d.overrides) ? d.overrides : {},
          iframeDisabled)
      : 0;
    reorderGrids();
    buildHomeRails();
    countsSettled = true;
    refreshCountsAndNav();
    var notified = false;
    try {
      window.dispatchEvent(new CustomEvent('pita:control-applied'));
      notified = true;
    } catch (e) { /* متصفح قديم: نكتفي بإعادة رسم المفضلة والسجل */ }
    if (!notified && window.__PITA_RENDER_PERSONAL) window.__PITA_RENDER_PERSONAL();
    if (window.__PITA_SYNC_FAVORITES) window.__PITA_SYNC_FAVORITES();
    return { added: added, addedExtra: addedExtra, hidden: hidden,
      identityChanged: identityChanged, addedSections: addedSections,
      serverNamesChanged: serverNamesChanged, groupsChanged: groupsChanged,
      sectionOrderApplied: sectionOrderApplied };
  }
  window.__PITA_MONITOR = { key: monitorServerKey, channelKey: monitorChannelKey, channelBase: monitorChannelBase, apply: applyMonitorDisabled };
  window.__PITA_CONTROL = {
    apply: applyControl,
    orderedForGroup: orderedForGroup,
    mergeCustomChannels: mergeCustomChannels,
    mergeExtraServers: mergeExtraServers,
    applyServerOrder: applyServerOrder,
    applyIdentityOverrides: applyIdentityOverrides,
    applyServerNamesAndUrls: applyServerNamesAndUrls,
    applyGroupOverrides: applyGroupOverrides,
    registerCustomSections: registerCustomSections,
    applySectionOrder: applySectionOrder
  };
  (function fetchControlStatus() {
    if (typeof fetch !== 'function') { settleCounts(); return; }
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 2500) : null;
    fetch('https://pita-proxy.khaled26101992.workers.dev/monitor/status', {
      cache: 'default',
      signal: controller ? controller.signal : undefined
    }).then(function (r) {
      if (!r.ok) return null;
      return r.json();
    }).then(function (d) {
      if (timer) clearTimeout(timer);
      if (d) {
        try { applyControl(d); }
        catch (e) { console.error('[PITA control] apply failed, site unchanged where possible', e); }
      }
      settleCounts();
    }).catch(function () {
      if (timer) clearTimeout(timer);
      /* fail-open: الموقع كما هو تمامًا دون أي دمج */
      settleCounts();
    });
    /* مهلة أمان: العدّادات تظهر حتمًا ولو علّق الطلب */
    setTimeout(settleCounts, 3000);
  })();

  window.__PITA_UPDATE_NAV_COUNTS = function (favs, history) {
    document.querySelectorAll('[data-nav-count="favs"]').forEach(function (el) { el.textContent = String(favs || 0); });
    document.querySelectorAll('[data-nav-count="history"]').forEach(function (el) { el.textContent = String(history || 0); });
    var favCount = document.getElementById('favCount');
    if (favCount) {
      favCount.textContent = String(favs || 0);
      favCount.hidden = !favs;
    }
  };

  if (errors.length) {
    console.error('[channels.js]', errors);
    var bar = document.createElement('div');
    bar.className = 'channels-error';
    bar.setAttribute('role', 'alert');
    var text = document.createElement('p');
    text.textContent = 'أخطاء في channels.js:\n' + errors.map(function (e) { return '• ' + e; }).join('\n');
    var dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.textContent = 'إخفاء';
    dismiss.addEventListener('click', function () { bar.remove(); });
    bar.appendChild(text);
    bar.appendChild(dismiss);
    document.body.appendChild(bar);
  }
})();


// Category Filtering
    var currentCategory = 'home';
    var currentSub = 'algerian';
    var categoryBeforeSearch = 'home';
    var searchActive = false;

    function prefersReducedMotion() {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    function pitaStorageGet(key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    }
    function pitaStorageSet(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    }
    function pitaStorageRemove(key) {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
    var navPillFrame = 0;
    function placeNavPill(host) {
      if (!host) return;
      var pill = host.querySelector(':scope > .nav-pill');
      var btn = host.querySelector(':scope > .nav-item.active');
      if (!pill) return;
      if (!btn || !btn.offsetWidth || getComputedStyle(host).display === 'none') { pill.style.opacity = '0'; return; }
      pill.style.top = btn.offsetTop + 'px';
      pill.style.left = btn.offsetLeft + 'px';
      pill.style.width = btn.offsetWidth + 'px';
      pill.style.height = btn.offsetHeight + 'px';
      pill.style.opacity = '1';
    }
    function scheduleNavPills() {
      cancelAnimationFrame(navPillFrame);
      navPillFrame = requestAnimationFrame(function () {
        placeNavPill(document.getElementById('sideNav'));
        placeNavPill(document.getElementById('topNav'));
      });
    }
    function centreActiveNavItem(selector) {
      var btn = document.querySelector(selector);
      if (!btn) return;
      requestAnimationFrame(function () {
        var host = btn.parentElement;
        if (host && host.scrollWidth > host.clientWidth) {
          var hostRect = host.getBoundingClientRect();
          var btnRect = btn.getBoundingClientRect();
          var delta = (btnRect.left + btnRect.width / 2) - (hostRect.left + hostRect.width / 2);
          var target = host.scrollLeft + delta;
          try { host.scrollTo({ left: target, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); }
          catch (e) { host.scrollLeft = target; }
        }
        scheduleNavPills();
      });
    }
    function syncNavigation(catId) {
      document.querySelectorAll('[data-cat]').forEach(function (btn) {
        var on = btn.dataset.cat === catId;
        btn.classList.toggle('active', on);
        if (on && (btn.classList.contains('nav-item') || btn.classList.contains('bn-item'))) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      });
      scheduleNavPills();
      if (window.innerWidth > 760 && window.innerWidth <= 1023) centreActiveNavItem('#topNav .nav-item.active');
      if (window.innerWidth <= 760) centreActiveNavItem('#bottomNav .bn-item.active');
    }
    function initSlidingNav() {
      ['sideNav', 'topNav'].forEach(function (id) {
        var host = document.getElementById(id);
        if (!host || host.querySelector(':scope > .nav-pill')) return;
        var pill = document.createElement('span');
        pill.className = 'nav-pill no-transition';
        pill.setAttribute('aria-hidden', 'true');
        host.insertBefore(pill, host.firstChild);
        placeNavPill(host);
        requestAnimationFrame(function () { pill.classList.remove('no-transition'); });
      });
      scheduleNavPills();
      window.addEventListener('resize', scheduleNavPills);
      window.addEventListener('load', scheduleNavPills);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleNavPills);
      setTimeout(scheduleNavPills, 350);
    }
    function makeDragScrollable(el) {
      if (!el) return;
      var drag = null;
      var suppressClick = false;
      el.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, moved: false };
      });
      el.addEventListener('pointermove', function (e) {
        if (!drag || drag.id !== e.pointerId) return;
        var dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 6) return;
        if (!drag.moved) {
          drag.moved = true;
          el.classList.add('is-dragging');
          try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
        el.scrollLeft = drag.left - dx;
        e.preventDefault();
      });
      function endDrag(e) {
        if (!drag || (e && drag.id !== e.pointerId)) return;
        suppressClick = drag.moved;
        drag = null;
        el.classList.remove('is-dragging');
        if (suppressClick) setTimeout(function () { suppressClick = false; }, 0);
      }
      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);
      el.addEventListener('click', function (e) {
        if (!suppressClick) return;
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }, true);
    }
    function closeSearchPanel() {
      document.body.classList.remove('search-open');
      var toggle = document.getElementById('searchToggle');
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'فتح البحث');
      }
      var suggestions = document.getElementById('searchSuggestions');
      if (suggestions) suggestions.hidden = true;
    }
    function openSearchPanel() {
      var input = document.getElementById('searchInput');
      if (window.innerWidth <= 760) {
        document.body.classList.add('search-open');
        var toggle = document.getElementById('searchToggle');
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'true');
          toggle.setAttribute('aria-label', 'إغلاق البحث');
        }
      }
      if (input) {
        input.focus();
        input.select();
        renderSearchSuggestions();
      }
    }
    var MATCH_LEADS = {
      live: 'حل احتياطي في وقت الذروة، لأنه يضم سيرفرات متعددة لأي مقابلة مهمة. لتجربة أفضل دون إعلانات، يجب فتح المصدر في متصفح Brave — مرّر داخل النافذة لأعلى/أسفل لتصفحه كاملًا.',
      sat: 'دليل القنوات الناقلة عبر السات مع النتائج والإحصائيات — مرّر داخل النافذة لأعلى/أسفل لتصفح الدليل كاملًا.',
      scores: 'نتائج مباريات اليوم حية: الجارية أولًا مع الدقيقة، واضغط أي مباراة لإحصائياتها.'
    };

    function activeMatchPane() {
      var tab = document.querySelector('.matches-tabs .sub-btn.active');
      return (tab && tab.getAttribute('data-match-tab')) || 'scores';
    }

    function matchesStageEl(pane) {
      return document.getElementById(pane === 'sat' ? 'matchesStageSat' : 'matchesStageLive');
    }

    function matchesFrameEl(pane) {
      return document.getElementById(pane === 'sat' ? 'matchesFrameSat' : 'matchesFrameLive');
    }

    function loadMatchesFrame(pane) {
      pane = pane || activeMatchPane();
      const frame = matchesFrameEl(pane);
      const stage = matchesStageEl(pane);
      if (!frame || !stage) return;
      if (!frame.getAttribute('src') && frame.dataset.src) {
        stage.classList.remove('is-ready');
        frame.src = frame.dataset.src;
        frame.addEventListener('load', function () { stage.classList.add('is-ready'); }, { once: true });
        setTimeout(function () { stage.classList.add('is-ready'); }, 10000);
      } else {
        stage.classList.add('is-ready');
      }
    }

    var MATCH_TITLES = {
      live: 'جدول البث الاحتياطي',
      sat: 'دليل السات والنتائج',
      scores: 'مباريات اليوم'
    };

    function syncMatchesExpandUi(expanded) {
      var btn = document.getElementById('matchesExpandBtn');
      var chrome = document.getElementById('matchesExpandChrome');
      var title = document.getElementById('matchesExpandTitle');
      var pane = activeMatchPane();
      var stage = matchesStageEl(pane);
      if (title) title.textContent = MATCH_TITLES[pane] || MATCH_TITLES.live;
      if (chrome) chrome.hidden = !expanded;
      if (btn) {
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        if (stage) btn.setAttribute('aria-controls', stage.id);
        var icon = btn.querySelector('i');
        var label = btn.querySelector('.matches-expand-label');
        if (icon) icon.className = expanded ? 'fas fa-compress' : 'fas fa-expand';
        if (label) label.textContent = expanded ? 'تصغير العرض' : 'تكبير العرض';
        btn.title = expanded ? 'العودة للصفحة السابقة' : 'تكبير عرض الصفحة';
      }
    }

    function setMatchesExpanded(on, opts) {
      var expanded = !!on;
      var was = document.body.classList.contains('matches-expanded');
      opts = opts || {};
      if (expanded) loadMatchesFrame();
      document.body.classList.toggle('matches-expanded', expanded);
      syncMatchesExpandUi(expanded);
      try {
        if (expanded && !was) history.pushState({ matchesExpand: true }, '');
        else if (!expanded && was && opts.clearHistory) history.replaceState(null, '');
        else if (!expanded && was && !opts.fromPopstate && history.state && history.state.matchesExpand) history.back();
      } catch (e) { /* ignore */ }
    }

    function expandMatchesView() {
      setMatchesExpanded(true);
    }

    function collapseMatchesView(fromPopstate) {
      if (!document.body.classList.contains('matches-expanded')) return;
      setMatchesExpanded(false, { fromPopstate: !!fromPopstate });
    }

    function toggleMatchesExpand() {
      if (document.body.classList.contains('matches-expanded')) collapseMatchesView();
      else expandMatchesView();
    }
    window.expandMatchesView = expandMatchesView;
    window.collapseMatchesView = collapseMatchesView;
    window.toggleMatchesExpand = toggleMatchesExpand;

    function switchMatchTab(pane) {
      pane = pane === 'sat' || pane === 'live' ? pane : 'scores';
      document.querySelectorAll('.matches-tabs .sub-btn').forEach(function (b) {
        var on = b.getAttribute('data-match-tab') === pane;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      document.querySelectorAll('.matches-stage').forEach(function (st) {
        var on = st.getAttribute('data-match-pane') === pane;
        st.hidden = !on;
        st.classList.toggle('is-active', on);
      });
      var lead = document.getElementById('matchesLead');
      if (lead) lead.textContent = MATCH_LEADS[pane] || MATCH_LEADS.scores;
      var backupNote = document.getElementById('matchesBackupNote');
      if (backupNote) backupNote.hidden = pane !== 'live';
      if (window.__pitaScoresTab) window.__pitaScoresTab(pane);
      var expandBtn = document.getElementById('matchesExpandBtn');
      if (expandBtn) expandBtn.hidden = pane === 'scores';
      if (pane !== 'scores') loadMatchesFrame(pane);
      if (document.body.classList.contains('matches-expanded')) syncMatchesExpandUi(true);
    }
    window.switchMatchTab = switchMatchTab;

    function activateSection(catId) {
      document.querySelectorAll('.category-section').forEach(function (sec) {
        sec.classList.toggle('active', sec.id === catId);
      });
    }
    function updateLocationHash(catId) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.delete('channel');
        url.hash = catId && catId !== 'home' && catId !== 'search' ? catId : '';
        history.replaceState(history.state, '', url.pathname + url.search + url.hash);
      } catch (e) { /* file:// وبعض المتصفحات القديمة */ }
    }
    function filterCategory(catId, opts) {
      opts = opts || {};
      var section = document.getElementById(catId);
      if (!section || !section.classList.contains('category-section')) catId = 'home';
      if (catId !== 'search' && searchActive) clearSearch(false);
      if (catId !== 'matches' && window.__pitaScoresLeave) window.__pitaScoresLeave();
      if (catId !== 'matches' && document.body.classList.contains('matches-expanded')) {
        setMatchesExpanded(false, { clearHistory: true });
      }
      currentCategory = catId;
      if (catId !== 'search') categoryBeforeSearch = catId;
      activateSection(catId);
      syncNavigation(catId);
      if (!opts.keepSearchPanel) closeSearchPanel();
      if (catId === 'matches') {
        if (activeMatchPane() === 'scores') { if (window.__pitaScoresTab) window.__pitaScoresTab('scores'); }
        else loadMatchesFrame();
      }
      if (!opts.keepHash) updateLocationHash(catId);
      if (!opts.noScroll) {
        try { window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); }
        catch (e) { window.scrollTo(0, 0); }
      }
      if (opts.focus) {
        var heading = section.querySelector('h1, h2');
        if (heading) {
          if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }
    }
    window.filterCategory = filterCategory;

    function filterSub(subClass) {
      currentSub = subClass;
      document.querySelectorAll('#generalSubNav .sub-btn').forEach(function (btn) {
        var on = btn.dataset.sub === subClass;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var generalGrid = document.getElementById('general-grid');
      if (generalGrid) generalGrid.hidden = false;
      document.querySelectorAll('#general-grid .channel-card').forEach(function (card) {
        card.hidden = card.dataset.group !== subClass;
      });
      var count = document.querySelector('[data-section-count="general"]');
      if (count) {
        var n = document.querySelectorAll('#general-grid .channel-card:not([hidden])').length;
        count.textContent = n + ' قناة';
      }
    }
    window.filterSub = filterSub;

    var recentSearches = pitaStorageGet('pita_recent_searches_v1', []);
    if (!Array.isArray(recentSearches)) recentSearches = [];
    recentSearches = recentSearches.filter(function (term) { return typeof term === 'string' && term.trim(); }).slice(0, 6);
    var searchTimer = null;

    function rememberSearch(term) {
      term = String(term || '').trim();
      if (term.length < 2) return;
      recentSearches = [term].concat(recentSearches.filter(function (item) {
        return window.__PITA_META.normalizeText(item) !== window.__PITA_META.normalizeText(term);
      })).slice(0, 6);
      pitaStorageSet('pita_recent_searches_v1', recentSearches);
    }
    function renderSearchSuggestions() {
      var box = document.getElementById('searchSuggestions');
      var input = document.getElementById('searchInput');
      if (!box || !input || input.value.trim() || !recentSearches.length) {
        if (box) box.hidden = true;
        return;
      }
      box.textContent = '';
      var label = document.createElement('p');
      label.textContent = 'عمليات بحث أخيرة';
      box.appendChild(label);
      recentSearches.forEach(function (term) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.appendChild(window.__PITA_META.svgIcon('history'));
        btn.appendChild(document.createTextNode(term));
        btn.addEventListener('click', function () {
          input.value = term;
          box.hidden = true;
          renderSearch(term, true);
        });
        box.appendChild(btn);
      });
      box.hidden = false;
    }
    function searchScore(meta, normalizedTerm, tokens) {
      var name = window.__PITA_META.normalizeText(meta.name);
      var title = window.__PITA_META.normalizeText(meta.title);
      if (name === normalizedTerm || title === normalizedTerm) return 100;
      if (name.indexOf(normalizedTerm) === 0 || title.indexOf(normalizedTerm) === 0) return 80;
      if (meta.searchText.indexOf(normalizedTerm) > -1) return 60;
      if (tokens.every(function (token) { return meta.searchText.indexOf(token) > -1; })) return 40;
      return 0;
    }
    function renderSearch(rawTerm, remember) {
      var term = String(rawTerm || '').trim();
      var input = document.getElementById('searchInput');
      var clear = document.getElementById('searchClear');
      if (clear) clear.hidden = !term;
      if (!term) {
        clearSearch(true);
        return;
      }
      if (!searchActive && currentCategory !== 'search') categoryBeforeSearch = currentCategory;
      searchActive = true;
      currentCategory = 'search';
      activateSection('search');
      syncNavigation('search');
      var suggestions = document.getElementById('searchSuggestions');
      if (suggestions) suggestions.hidden = true;

      var normalized = window.__PITA_META.normalizeText(term);
      var tokens = normalized.split(' ').filter(Boolean);
      var results = window.__PITA_META.list
        .map(function (meta) { return { meta: meta, score: searchScore(meta, normalized, tokens) }; })
        .filter(function (item) { return item.score > 0; })
        .sort(function (a, b) { return b.score - a.score || a.meta.index - b.meta.index; })
        .slice(0, 96);

      var grid = document.getElementById('search-grid');
      var empty = document.getElementById('searchEmpty');
      var metaEl = document.getElementById('searchMeta');
      if (grid) {
        grid.textContent = '';
        results.forEach(function (item) { grid.appendChild(window.__PITA_META.makeCard(item.meta, item.meta.groups[0])); });
      }
      if (empty) empty.hidden = results.length > 0;
      if (metaEl) {
        metaEl.textContent = results.length
          ? 'وجدنا ' + results.length + ' نتيجة عن «' + term + '».'
          : 'لا توجد نتائج عن «' + term + '».';
      }
      if (remember) rememberSearch(term);
      if (window.__PITA_SYNC_FAVORITES) window.__PITA_SYNC_FAVORITES();
      if (input && document.activeElement === input && window.innerWidth <= 760) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    function clearSearch(returnToPrevious) {
      var input = document.getElementById('searchInput');
      var clear = document.getElementById('searchClear');
      var grid = document.getElementById('search-grid');
      var empty = document.getElementById('searchEmpty');
      if (input) input.value = '';
      if (clear) clear.hidden = true;
      if (grid) grid.textContent = '';
      if (empty) empty.hidden = true;
      searchActive = false;
      closeSearchPanel();
      if (returnToPrevious) filterCategory(categoryBeforeSearch || 'home');
    }
    window.__PITA_CLEAR_SEARCH = clearSearch;
    /* بعد دمج التحكم: بطاقات مخصصة جديدة في الشبكة العامة تخضع لتصفية
       المجموعة الحالية، ونتائج بحث مفتوح تُعاد حتى تشمل المخصصة. */
    window.addEventListener('pita:control-applied', function () {
      filterSub(currentSub);
      if (searchActive) {
        var input = document.getElementById('searchInput');
        if (input && input.value.trim()) renderSearch(input.value, false);
      }
    });

    initSlidingNav();
    makeDragScrollable(document.getElementById('topNav'));
    makeDragScrollable(document.getElementById('bottomNav'));

    var searchInput = document.getElementById('searchInput');
    var searchForm = document.getElementById('searchForm');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(searchTimer);
        var term = searchInput.value;
        var clear = document.getElementById('searchClear');
        if (clear) clear.hidden = !term.trim();
        if (!term.trim()) {
          renderSearchSuggestions();
          searchTimer = setTimeout(function () { clearSearch(true); }, 120);
          return;
        }
        searchTimer = setTimeout(function () { renderSearch(term, false); }, 90);
      });
      searchInput.addEventListener('focus', renderSearchSuggestions);
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (searchInput.value) clearSearch(true);
          else closeSearchPanel();
        }
      });
    }
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var term = searchInput ? searchInput.value : '';
        renderSearch(term, true);
        closeSearchPanel();
        var first = document.querySelector('#search-grid .card-main');
        if (first) first.focus();
      });
    }
    ['searchClear', 'searchReset'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', function () { clearSearch(true); });
    });
    document.addEventListener('click', function (e) {
      var searchBox = document.getElementById('searchForm');
      if (searchBox && !searchBox.contains(e.target)) {
        var suggestions = document.getElementById('searchSuggestions');
        if (suggestions) suggestions.hidden = true;
      }
      var catBtn = e.target.closest && e.target.closest('[data-cat]');
      if (catBtn) {
        filterCategory(catBtn.dataset.cat);
        return;
      }
      var subBtn = e.target.closest && e.target.closest('[data-sub]');
      if (subBtn) {
        filterSub(subBtn.dataset.sub);
        return;
      }
      var actionBtn = e.target.closest && e.target.closest('[data-action]');
      if (actionBtn) {
        if (actionBtn.dataset.action === 'search') openSearchPanel();
      }
    });
    var searchToggle = document.getElementById('searchToggle');
    if (searchToggle) {
      searchToggle.addEventListener('click', function () {
        if (document.body.classList.contains('search-open')) closeSearchPanel();
        else openSearchPanel();
      });
    }
    document.addEventListener('keydown', function (e) {
      var modalEl = document.getElementById('videoModal');
      if (e.key === '/' && (!modalEl || modalEl.hidden) && !/input|textarea|select/i.test((e.target && e.target.tagName) || '') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openSearchPanel();
      }
    });

    document.querySelectorAll('.matches-tabs [data-match-tab]').forEach(function (b) {
      b.addEventListener('click', function () { switchMatchTab(b.getAttribute('data-match-tab')); });
    });

    /* تمرير نافذة المباريات كقارئ نصوص: عجلة الفأرة / سحب / لوحة مفاتيح */
    (function bindMatchesReaderScroll() {
      document.querySelectorAll('.matches-stage .matches-scroll-catcher').forEach(function (c) {
        c.hidden = false;
      });

      document.querySelectorAll('.matches-stage').forEach(function (stage) {
        var catcher = stage.querySelector('[data-matches-catcher]');
        var drag = null;

        stage.addEventListener('keydown', function (e) {
          var step = Math.max(120, Math.round(stage.clientHeight * 0.85));
          if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
            e.preventDefault();
            stage.scrollBy({ top: e.key === 'ArrowDown' ? 80 : step, behavior: 'smooth' });
          } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            stage.scrollBy({ top: e.key === 'ArrowUp' ? -80 : -step, behavior: 'smooth' });
          } else if (e.key === 'Home') {
            e.preventDefault();
            stage.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (e.key === 'End') {
            e.preventDefault();
            stage.scrollTo({ top: stage.scrollHeight, behavior: 'smooth' });
          }
        });

        if (!catcher) return;

        catcher.addEventListener('wheel', function (e) {
          stage.scrollTop += e.deltaY;
          e.preventDefault();
          e.stopPropagation();
        }, { passive: false });

        catcher.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          /* نقرة قصيرة → تفاعل مع الروابط داخل الإطار؛ سحب → تمرير */
          drag = { id: e.pointerId, y: e.clientY, top: stage.scrollTop, moved: false, t: Date.now() };
          try { catcher.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        });

        catcher.addEventListener('pointermove', function (e) {
          if (!drag || drag.id !== e.pointerId) return;
          var dy = e.clientY - drag.y;
          if (!drag.moved && Math.abs(dy) < 5) return;
          drag.moved = true;
          stage.classList.add('is-dragging');
          stage.scrollTop = drag.top - dy;
          e.preventDefault();
        });

        function endDrag(e) {
          if (!drag || (e && drag.id !== e.pointerId)) return;
          var wasDrag = drag.moved;
          var quickTap = !wasDrag && (Date.now() - drag.t) < 450;
          drag = null;
          stage.classList.remove('is-dragging');
          if (quickTap) {
            stage.classList.add('is-frame-interactive');
          }
        }
        catcher.addEventListener('pointerup', endDrag);
        catcher.addEventListener('pointercancel', endDrag);

        stage.addEventListener('mouseleave', function () {
          stage.classList.remove('is-frame-interactive', 'is-dragging');
          drag = null;
        });
        stage.addEventListener('focusout', function () {
          setTimeout(function () {
            if (!stage.contains(document.activeElement)) stage.classList.remove('is-frame-interactive');
          }, 0);
        });
      });
    })();

    var matchesExpandBtn = document.getElementById('matchesExpandBtn');
    if (matchesExpandBtn) matchesExpandBtn.addEventListener('click', toggleMatchesExpand);
    var matchesCollapseBtn = document.getElementById('matchesCollapseBtn');
    if (matchesCollapseBtn) matchesCollapseBtn.addEventListener('click', function () { collapseMatchesView(); });
    var matchesShrinkBtn = document.getElementById('matchesShrinkBtn');
    if (matchesShrinkBtn) matchesShrinkBtn.addEventListener('click', function () { collapseMatchesView(); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('matches-expanded')) {
        e.preventDefault();
        collapseMatchesView();
      }
    });
    window.addEventListener('popstate', function () {
      if (document.body.classList.contains('matches-expanded')) collapseMatchesView(true);
    });
    // Player Logic
    // رابط الوسيط HTTPS (Cloudflare Worker) — ضع هنا رابط الـ Worker الخاص بك بعد النشر
    // يمكن تغييره من dash-channels.js عبر window.PITA_PROXY_BASE (نفس العنوان الافتراضي).
    const PROXY_BASE = window.PITA_PROXY_BASE || 'https://pita-proxy.khaled26101992.workers.dev/';
    // الوسيط الثاني (خارج Cloudflare): خادم Docker على VPS/حاسوبك (مجلد docker/) — أو أي وسيط آخر.
    // يُستعمل للسيرفرات التي ترفض Cloudflare بخطأ 403، ولتحويل الصوت MP2→AAC. Cloudflare يبقى الأساس لباقي القنوات.
    // (الرابط الحالي هو وسيط Deno القديم وهو معلَّق ← استبدله برابط خادمك بعد تشغيله)
    // اجعلها true فقط إذا كان الوسيط الثاني هو خادم docker/ (ffmpeg موجود فيه)؛ عندها تُحوَّل القنوات ذات الصوت غير المدعوم تلقائيًا.
    const ALT_SUPPORTS_AAC = false;
    const ALT_BASE = 'https://comfortable-lamprey-2251.pitadz14.deno.net/';
    // سيرفرات تُرسَل مباشرة إلى الوسيط الثاني. فارغة مؤقتًا لأن الوسيط الثاني (Deno) معلَّق؛ بعد تشغيل خادمك أعدها:
    // const ALT_HOSTS = ['131.123.40.197', '185.149.233.33', 'duckdns.org'];
    const ALT_HOSTS = [];
    function needsAlt(url) {
      try { const h = new URL(url).hostname; return ALT_HOSTS.some((d) => h === d || h.endsWith('.' + d)); }
      catch (e) { return false; }
    }
    // ===== تشغيل بث TS المباشر (روابط تنتهي بـ .ts) عبر مكتبة mpegts.js =====
    let tsPlayer = null;
    function loadMpegts() {
      if (window.mpegts) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'vendor/mpegts.js';
        sc.onload = resolve;
        sc.onerror = reject;
        document.head.appendChild(sc);
      });
    }

    // ===== القنوات الفرنسية: الرابط داخل البطاقة نفسها، والتشغيل عبر المشغّل الحالي =====
    function frenchNotice(title, text, pageUrl) {
      srvReset();
      clearCastState();
      const modal = document.getElementById('videoModal');
      const container = document.getElementById('playerContainer');
      document.getElementById('modalTitle').textContent = title;
      document.getElementById('loadingSpinner').style.display = 'none';
      destroyTsPlayer();
      destroyHlsPlayer();
      destroyDashPlayer();
      destroyClearKeyPlayer();
      destroyCustomPlayerUi();
      const old = container.querySelector('iframe'); if (old) old.remove();
      container.querySelectorAll('.open-source-btn').forEach((b) => b.remove());
      if (!document.getElementById('playerElement')) {
        const d = document.createElement('div'); d.id = 'playerElement'; container.appendChild(d);
      }
      showPlayerMsg(text);
      if (pageUrl) {
        const a = document.createElement('a');
        a.className = 'open-source-btn centered';
        a.href = pageUrl; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = 'فتح صفحة المصدر في تبويب جديد ↗';
        container.appendChild(a);
      }
      modal.hidden = false;
      window.dispatchEvent(new CustomEvent('pita:modal-open'));
    }
    // playFrench(الاسم, رابط_البث, النوع): ضع الرابط المرخّص في الوسيط الثاني داخل onclick للبطاقة (النوع الاختياري: 'ts' لروابط .ts)
    function playFrench(name, url, type) {
      url = (url || '').trim();
      if (!/^https?:\/\//i.test(url)) { frenchNotice(name, 'هذه القناة غير مفعّلة بعد: لا يوجد رابط بث مُعدّ لها.'); return; }
      playChannel(name, url, type);
    }

    // ===== رسالة خطأ واضحة فوق المشغّل + تشخيص تلقائي لسبب فشل بثّ TS =====
    function clearPlayerMsg() {
      const m = document.getElementById('playerMsg');
      if (m) m.remove();
    }
    function showPlayerMsg(text, retryAction) {
      clearPlayerMsg();
      const container = document.getElementById('playerContainer');
      if (!container) return;
      const m = document.createElement('div');
      m.id = 'playerMsg';
      m.className = 'player-msg';
      m.setAttribute('role', 'status');
      const span = document.createElement('span');
      span.textContent = text;
      m.appendChild(span);
      if (typeof retryAction === 'function') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'إعادة المحاولة';
        btn.addEventListener('click', function () { clearPlayerMsg(); retryAction(); });
        m.appendChild(btn);
      }
      container.appendChild(m);
    }
    function printable(u8) {
      return new TextDecoder().decode(u8).replace(/[^\x20-\x7E؀-ۿ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
    }
    // يطلب البث مرة أخرى عبر الوسيط ويقرأ أول بايتات منه ليعرف: هل هو HLS؟ TS سليم؟ أم خطأ من السيرفر؟
    async function diagnoseTsFailure(title, origUrl, proxied, t, d, info, mediaInfo, fallbackDone, usedAlt, type, att) {
      if (srvStale(att)) return;                                  // أُلغيت المحاولة (تحويل/قناة جديدة/إغلاق)
      if (!document.getElementById('tsVideo')) return;           // أُغلقت النافذة
      try { if (tsPlayer) tsPlayer.unload(); } catch (e) { }       // نحرّر اتصال المشغّل أولًا (بعض السيرفرات تسمح باتصال واحد)
      let note;
      try {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), 12000);
        const r = await fetch(proxied, { signal: ac.signal });
        const reader = r.body ? r.body.getReader() : null;
        const first = reader ? (await reader.read()).value || new Uint8Array(0) : new Uint8Array(0);
        try { ac.abort(); } catch (e) { }
        clearTimeout(timer);
        const txt = printable(first.subarray(0, 600));
        if (srvStale(att)) return;
        if (!r.ok && r.status === 403 && !usedAlt && proxied.startsWith(PROXY_BASE) && /^http:\/\//i.test(origUrl)) {
          showPlayerMsg('السيرفر يرفض Cloudflare (403) — أجرّب الوسيط الثاني تلقائيًا…');
          playEngine(title, origUrl, type || 'ts', fallbackDone, true);
          return;
        }
        if (!r.ok) {
          note = 'السيرفر ردّ بخطأ HTTP ' + r.status + (txt ? ' — ' + txt : '') +
            '. (403/404/458/884 غالبًا: السيرفر يرفض عناوين Cloudflare أو الاشتراك منتهٍ أو الاتصالات ممتلئة)';
        } else if (/^#EXTM3U/.test(txt) && !fallbackDone) {
          showPlayerMsg('الرابط قائمة HLS وليس TS — أبدّل المشغّل تلقائيًا…');
          playEngine(title, origUrl, 'hls', true, usedAlt);
          return;
        } else if (first[0] === 0x47) {
          const codecs = mediaInfo ? ' (فيديو: ' + (mediaInfo.videoCodec || '؟') + ' / صوت: ' + (mediaInfo.audioCodec || '؟') + ')' : '';
          note = 'البثّ يصل سليمًا لكن المتصفح لا يستطيع فك ترميزه' + codecs +
            '. السبب الغالب: ترميز صوت غير مدعوم في المتصفح (MP2 أو AC3/EAC3) أو فيديو HEVC — جرّب نسخة أخرى من القناة.';
        } else {
          note = 'الرد ليس بثًّا صالحًا: ' + (txt || '(فارغ)') + ' — [' + (r.headers.get('Content-Type') || 'بدون نوع') + ']';
        }
      } catch (e) {
        note = e.name === 'AbortError'
          ? 'لم يصل أي ردّ من الوسيط/السيرفر خلال 12 ثانية — قد يكون الاتصال محجوزًا بتشغيل آخر لنفس القناة، أو السيرفر بطيء.'
          : 'تعذّر الاتصال بالوسيط/السيرفر (' + e.message + ').';
      }
      if (srvStale(att)) return;
      if (srvFail(att, 'ts-diagnose', note)) return;              // سيرفر آخر متاح ⇒ تحويل تلقائي بدل عرض الرسالة
      showPlayerMsg('⚠ ' + note + '  [' + (d || t) + (info && info.msg ? ': ' + String(info.msg).slice(0, 80) : '') + ']', function () { playEngine(title, origUrl, type, fallbackDone, usedAlt); });
    }
    function destroyTsPlayer() {
      try {
        if (tsPlayer) {
          tsPlayer.pause(); tsPlayer.unload();
          tsPlayer.detachMediaElement(); tsPlayer.destroy();
        }
      } catch (e) { }
      tsPlayer = null;
      const v = document.getElementById('tsVideo');
      if (v) v.remove();
    }

    // ===== تشغيل MPD/DASH عبر dash.js — تُحمَّل عند أول حاجة فقط =====
    let dashPlayer = null;
    let dashLoading = null;
    function loadDash() {
      if (window.dashjs) return Promise.resolve();
      if (dashLoading) return dashLoading;
      dashLoading = new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/npm/dashjs@4.7.4/dist/dash.all.min.js';
        sc.onload = resolve;
        sc.onerror = (e) => { dashLoading = null; reject(e); };
        document.head.appendChild(sc);
      });
      return dashLoading;
    }
    function destroyDashPlayer() {
      try { if (dashPlayer) dashPlayer.reset(); } catch (e) { }
      dashPlayer = null;
      const v = document.getElementById('dashVideo');
      if (v) {
        v.onerror = null;
        try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { }
        v.remove();
      }
    }

    // ===== تشغيل DASH المشفّر بـ ClearKey عبر Shaka Player (clearkey-player.js) =====
    // الإعدادات في dash-channels.js والرابط في channels.js بشكل: url: "ck:<id>", type: "clearkey"
    let clearKeyCtl = null;
    function destroyClearKeyPlayer() {
      try { if (clearKeyCtl) clearKeyCtl.destroy(); } catch (e) { }
      clearKeyCtl = null;
      const v = document.getElementById('ckVideo');
      if (v) {
        try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { }
        v.remove();
      }
    }

    // ===== v2.65: مشغّل أيقوني بروح يوتيوب + مخزون أمان واسترداد ذاتي =====
    // طبقة تحكم فوق عنصر الفيديو نفسه (HLS/TS/DASH/ClearKey)؛ إطار المصدر يبقى بعناصره.
    // رموز فقط: لا نص إلا اسم القناة وLIVE وأسماء داخل القوائم عند فتحها.
    let pitaUiCleanup = null;
    function destroyCustomPlayerUi() {
      if (pitaUiCleanup) { try { pitaUiCleanup(); } catch (e) { } pitaUiCleanup = null; }
      document.querySelectorAll('.pita-ui').forEach((e) => e.remove());
    }
    const PITA_ICONS = {
      play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
      pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
      volume: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
      mute: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7z"/></svg>',
      list: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h12v2H3z"/></svg>',
      layers: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5-2-1-8 4-8-4-2 1z"/></svg>',
      gear: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L14.9 3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4L6.4 11a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/></svg>',
      pip: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 7h-8v6h8V7zM21 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 12H3V7h6v8h10V7h2v10z"/></svg>',
      expand: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>'
    };
    function attachCustomPlayer(video, title, opts) {
      opts = opts || {};
      destroyCustomPlayerUi();
      const container = document.getElementById('playerContainer');
      if (!container || !video) return null;
      video.controls = false;
      video.removeAttribute('controls');
      const ui = document.createElement('div');
      ui.className = 'pita-ui';
      ui.innerHTML =
        '<div class="pita-ui-shade"></div>' +
        '<div class="pita-ui-top"><span class="pita-ui-logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '<span class="pita-ui-name"></span></div>' +
        '<button type="button" class="pita-ui-big" aria-label="تشغيل">' + PITA_ICONS.play + '</button>' +
        '<div class="pita-ui-menu" hidden></div>' +
        '<div class="pita-ui-bottom">' +
          '<div class="pita-ui-bar" role="slider" aria-label="موضع البث" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" tabindex="0">' +
            '<div class="pita-ui-buffered"></div><div class="pita-ui-played"></div><div class="pita-ui-dot"></div></div>' +
          '<div class="pita-ui-row">' +
            '<button type="button" class="pita-ui-btn" data-act="play" aria-label="تشغيل أو إيقاف">' + PITA_ICONS.play + '</button>' +
            '<span class="pita-ui-volwrap"><button type="button" class="pita-ui-btn" data-act="mute" aria-label="الصوت">' + PITA_ICONS.volume + '</button>' +
            '<input class="pita-ui-vol" type="range" min="0" max="100" value="100" aria-label="مستوى الصوت"></span>' +
            '<button type="button" class="pita-ui-live" data-act="live" aria-label="القفز إلى البث الحي"><b></b>LIVE</button>' +
            '<span class="pita-ui-spacer"></span>' +
            '<button type="button" class="pita-ui-btn" data-act="channels" aria-label="القنوات">' + PITA_ICONS.list + '</button>' +
            '<button type="button" class="pita-ui-btn" data-act="servers" aria-label="السيرفرات">' + PITA_ICONS.layers + '</button>' +
            '<button type="button" class="pita-ui-btn" data-act="quality" aria-label="الجودة" hidden>' + PITA_ICONS.gear + '</button>' +
            '<button type="button" class="pita-ui-btn" data-act="pip" aria-label="صورة داخل صورة">' + PITA_ICONS.pip + '</button>' +
            '<button type="button" class="pita-ui-btn" data-act="full" aria-label="ملء الشاشة">' + PITA_ICONS.expand + '</button>' +
          '</div></div>';
      ui.querySelector('.pita-ui-name').textContent = title || '';
      container.appendChild(ui);
      const $ = (s) => ui.querySelector(s);
      const big = $('.pita-ui-big'), playBtn = $('[data-act="play"]'), muteBtn = $('[data-act="mute"]');
      const vol = $('.pita-ui-vol'), liveBtn = $('.pita-ui-live'), menu = $('.pita-ui-menu');
      const bar = $('.pita-ui-bar'), played = $('.pita-ui-played'), buffered = $('.pita-ui-buffered'), dot = $('.pita-ui-dot');
      let hideTimer = null, qualityPick = null, qualityCurrent = null;
      let lastTime = -1, lastProgressAt = Date.now(), stallTries = 0, everPlayed = false, waitingSince = 0;
      const alive = () => video.isConnected && ui.isConnected;
      function show() {
        ui.classList.remove('pita-ui-hidden');
        clearTimeout(hideTimer);
        if (!video.paused) hideTimer = setTimeout(() => { if (alive() && !video.paused && menu.hidden) ui.classList.add('pita-ui-hidden'); }, 3000);
      }
      function syncPlay() {
        const icon = video.paused ? PITA_ICONS.play : PITA_ICONS.pause;
        playBtn.innerHTML = icon;
        big.innerHTML = icon;
        big.classList.toggle('show', video.paused);
        show();
      }
      function syncVol() {
        muteBtn.innerHTML = (video.muted || video.volume === 0) ? PITA_ICONS.mute : PITA_ICONS.volume;
        if (document.activeElement !== vol) vol.value = String(Math.round((video.muted ? 0 : video.volume) * 100));
      }
      function seekWindow() {
        try {
          if (video.seekable && video.seekable.length) {
            return { start: video.seekable.start(0), end: video.seekable.end(video.seekable.length - 1) };
          }
        } catch (e) { }
        return null;
      }
      function liveEdge() {
        if (typeof opts.liveEdge === 'function') { const v = opts.liveEdge(); if (isFinite(v) && v > 0) return v; }
        const w = seekWindow(); return w ? w.end : NaN;
      }
      function jumpLive() {
        const edge = liveEdge();
        if (isFinite(edge)) { try { video.currentTime = Math.max(0, edge - 1); } catch (e) { } }
        const p = video.play(); if (p && p.catch) p.catch(() => { });
        show();
      }
      function paintBar() {
        const w = seekWindow();
        let pct = 100, bufPct = 100;
        if (w && w.end > w.start) {
          pct = Math.min(100, Math.max(0, (video.currentTime - w.start) / (w.end - w.start) * 100));
          try {
            if (video.buffered.length) {
              const bEnd = video.buffered.end(video.buffered.length - 1);
              bufPct = Math.min(100, Math.max(0, (bEnd - w.start) / (w.end - w.start) * 100));
            }
          } catch (e) { }
        }
        played.style.width = pct + '%';
        buffered.style.width = bufPct + '%';
        dot.style.insetInlineStart = pct + '%';
        bar.setAttribute('aria-valuenow', String(Math.round(pct)));
        const edge = liveEdge();
        liveBtn.classList.toggle('behind', isFinite(edge) && edge - video.currentTime > 45);
      }
      // حارس تجمّد المشغّل: فجوة مخزون تُقفز، ثم استرداد المحرك، ثم إعلان الفشل للتحويل التلقائي
      function stallGuard() {
        if (!alive() || !everPlayed || video.paused || video.ended) { lastProgressAt = Date.now(); return; }
        const now = Date.now();
        if (Math.abs(video.currentTime - lastTime) > 0.05) {
          lastTime = video.currentTime; lastProgressAt = now; stallTries = 0; waitingSince = 0; return;
        }
        if (now - lastProgressAt < 7000) return;
        lastProgressAt = now;
        stallTries++;
        let jumped = false;
        try {
          for (let i = 0; i < video.buffered.length; i++) {
            const s = video.buffered.start(i), e = video.buffered.end(i);
            if (s > video.currentTime + 0.3 && s - video.currentTime < 20 && e - s > 1) {
              video.currentTime = s + 0.1; jumped = true; break;
            }
          }
        } catch (e) { }
        if (!jumped && typeof opts.recover === 'function') {
          try { opts.recover(stallTries); } catch (e) { }
        }
        const p = video.play(); if (p && p.catch) p.catch(() => { });
        if (stallTries >= 4 && typeof opts.onStallFatal === 'function') {
          stallTries = 0;
          try { opts.onStallFatal(); } catch (e) { }
        }
      }
      const tick = setInterval(() => { if (!alive()) { clearInterval(tick); return; } paintBar(); stallGuard(); syncServersBtn(); }, 1000);
      function syncServersBtn() {
        const head = document.getElementById('serversBtn');
        const btn = $('[data-act="servers"]');
        if (btn) btn.hidden = !head || head.style.display === 'none';
      }
      syncServersBtn();
      function togglePlay() {
        if (video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => { }); }
        else video.pause();
        show();
      }
      let downX = 0, downY = 0;
      ui.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; show(); });
      ui.addEventListener('pointermove', show);
      ui.addEventListener('click', (e) => {
        if (Math.abs(e.clientX - downX) > 12 || Math.abs(e.clientY - downY) > 12) return; // سحب تغيير قناة لا نقرة
        if (e.target.closest('button,input,.pita-ui-bar,.pita-ui-menu')) return;
        togglePlay();
      });
      ui.addEventListener('dblclick', (e) => {
        if (e.target.closest('button,input,.pita-ui-bar,.pita-ui-menu')) return;
        const f = document.getElementById('modalFullscreen'); if (f) f.click();
      });
      big.addEventListener('click', togglePlay);
      playBtn.addEventListener('click', togglePlay);
      muteBtn.addEventListener('click', () => { video.muted = !video.muted; syncVol(); show(); });
      vol.addEventListener('input', () => {
        video.volume = Number(vol.value) / 100;
        video.muted = Number(vol.value) === 0;
        syncVol(); show();
      });
      liveBtn.addEventListener('click', jumpLive);
      $('[data-act="channels"]').addEventListener('click', () => {
        const t = document.getElementById('theaterRailToggle'); if (t) t.click(); show();
      });
      $('[data-act="servers"]').addEventListener('click', () => {
        const t = document.getElementById('serversBtn'); if (t) t.click(); show();
      });
      $('[data-act="pip"]').addEventListener('click', () => {
        const t = document.getElementById('modalPip');
        if (t && !t.hidden) { t.click(); return; }
        if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => { });
        else if (video.requestPictureInPicture) video.requestPictureInPicture().catch(() => { });
      });
      $('[data-act="full"]').addEventListener('click', () => {
        const t = document.getElementById('modalFullscreen'); if (t) t.click();
      });
      $('[data-act="quality"]').addEventListener('click', () => { menu.hidden = !menu.hidden; show(); });
      bar.addEventListener('click', (e) => {
        const w = seekWindow(); if (!w || w.end <= w.start) return;
        const r = bar.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const rtl = getComputedStyle(bar).direction === 'rtl';
        try { video.currentTime = w.start + (rtl ? 1 - ratio : ratio) * (w.end - w.start); } catch (err) { }
        paintBar(); show();
      });
      const onPlaying = () => { everPlayed = true; lastProgressAt = Date.now(); syncPlay(); };
      const onWaiting = () => { if (!waitingSince) waitingSince = Date.now(); show(); };
      video.addEventListener('playing', onPlaying);
      video.addEventListener('pause', syncPlay);
      video.addEventListener('play', syncPlay);
      video.addEventListener('waiting', onWaiting);
      video.addEventListener('volumechange', syncVol);
      syncPlay(); syncVol(); paintBar();
      pitaUiCleanup = () => {
        clearInterval(tick); clearTimeout(hideTimer);
        video.removeEventListener('playing', onPlaying);
        video.removeEventListener('pause', syncPlay);
        video.removeEventListener('play', syncPlay);
        video.removeEventListener('waiting', onWaiting);
        video.removeEventListener('volumechange', syncVol);
        ui.remove();
      };
      return {
        // قائمة جودة: تظهر الأيقونة فقط عند وجود نسخ متعددة فعلًا
        setQualities(levels, current, pick) {
          const btn = $('[data-act="quality"]');
          if (!btn) return;
          if (!Array.isArray(levels) || levels.length < 2) { btn.hidden = true; menu.hidden = true; return; }
          btn.hidden = false;
          qualityPick = pick; qualityCurrent = current;
          menu.textContent = '';
          const auto = document.createElement('button');
          auto.type = 'button';
          auto.innerHTML = '<span>Auto</span><span>' + (current === -1 ? '✓' : '') + '</span>';
          auto.addEventListener('click', () => { if (qualityPick) qualityPick(-1); menu.hidden = true; });
          menu.appendChild(auto);
          levels.forEach((lv) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.innerHTML = '<span></span><span>' + (current === lv.value ? '✓' : '') + '</span>';
            b.firstChild.textContent = lv.label;
            b.addEventListener('click', () => { if (qualityPick) qualityPick(lv.value); menu.hidden = true; });
            menu.appendChild(b);
          });
        },
        show: show,
        destroy: destroyCustomPlayerUi
      };
    }

    // ===== تشغيل HLS (روابط m3u8) عبر مكتبة hls.js — بديل JW Player =====
    // تُحمَّل المكتبة عند أول تشغيل فقط (لا تُثقل الصفحة الرئيسية)، وفي Safari/iOS بدون MSE نستخدم التشغيل الأصلي.
    let hlsPlayer = null;
    let hlsLoading = null;
    function loadHls() {
      if (window.Hls) return Promise.resolve();
      if (hlsLoading) return hlsLoading;
      hlsLoading = new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'vendor/hls.min.js?v=1.7.4';
        sc.onload = resolve;
        sc.onerror = (e) => { hlsLoading = null; reject(e); };
        document.head.appendChild(sc);
      });
      return hlsLoading;
    }
    function destroyHlsPlayer() {
      try { if (hlsPlayer) hlsPlayer.destroy(); } catch (e) { }
      hlsPlayer = null;
      const v = document.getElementById('hlsVideo');
      if (v) {
        v.onerror = null;
        try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { }   // يقطع اتصال التشغيل الأصلي (Safari)
        v.remove();
      }
    }
    // يحاول التشغيل بالصوت؛ إن منعه المتصفح يشغّل بلا صوت؛ وإن مُنع كليًا ينتظر ضغطة المشاهد دون اعتباره فشلًا
    function hlsAutoplay(video, att, spinner) {
      const p = video.play();
      if (!p || !p.catch) return;
      p.catch((err) => {
        if (!err || err.name !== 'NotAllowedError' || !video.isConnected) return;
        video.muted = true;
        const p2 = video.play();
        const blocked = () => { srvDisarm(att); spinner.style.display = 'none'; };
        if (p2 && p2.then) {
          p2.then(() => {
            showPlayerMsg('🔇 بدأ البث بلا صوت (سياسة المتصفح) — اضغط زر الصوت في المشغّل.');
            setTimeout(() => { if (video.isConnected && video.muted) clearPlayerMsg(); }, 4000);
          }).catch(blocked);
        } else blocked();
      });
    }
    // أخطاء تعني أن المتصفح لا يدعم ترميز البث أصلًا: إعادة المحاولة عبثية
    const HLS_CODEC_DEAD = { bufferIncompatibleCodecsError: 1, bufferAddCodecError: 1, manifestIncompatibleCodecsError: 1 };

    // أي رابط http://...m3u8 أو ...ts يمرّ تلقائياً عبر الوسيط ليعمل على HTTPS — لا حاجة لأي تعديل إضافي
    function autoProxy(url, force, useAlt, aac) {
      // قناة اشتراك محمية: ch:المعرّف  ← الرابط الحقيقي محفوظ في سرّ الـ Worker وليس في هذا الملف
      if (/^ch:/i.test(url)) return PROXY_BASE + '?c=' + encodeURIComponent(url.slice(3));
      if (aac && /^https?:\/\//i.test(url)) return ALT_BASE + '?aac=1&u=' + encodeURIComponent(url);
      return (/^http:\/\//i.test(url) && (force || /\.m3u8/i.test(url) || /\.ts(\?|#|$)/i.test(url)))
        ? ((useAlt || needsAlt(url)) ? ALT_BASE : PROXY_BASE) + '?u=' + encodeURIComponent(url)
        : url;
    }

    // ===== قنوات elahmad.ru/tv: تُعرض صفحة القناة الرسمية كما هي داخل إطار (iframe) — بلا سحب لروابط البث =====
    // (أُلغي الاستخراج عبر الـ Worker لأن الموقع صار يقدّم فيديو mp4 مسجّلًا بدل البث المباشر.)
    // أي قناة رابطها يبدأ بـ https://www.elahmad.ru/tv تمرّ تلقائيًا من هنا (لا حاجة لتعديل بطاقاتها).
    // ===== إرسال البث الحالي إلى Web Video Caster (المخطط الرسمي wvc-x-callback) =====
    let castState = null;
    function syncCastButton() {
      var btn = document.getElementById('modalCast');
      if (!btn) return;
      btn.disabled = !castState;
      btn.classList.toggle('ready', !!castState);
      btn.title = castState ? 'إرسال «' + castState.title + '» إلى Web Video Caster' : 'Web Video Caster';
    }
    function setCastState(title, url, type) {
      if (!url || typeof url !== 'string') { castState = null; syncCastButton(); return; }
      var kind = type === 'mpd' || /\.mpd(\?|#|$)/i.test(url) ? 'mpd'
        : (type === 'ts' || type === 'tsaac' || /\.ts(\?|#|$)/i.test(url) ? 'ts'
        : (type === 'hls' || /m3u8/i.test(url) || /^ch:/i.test(url) ? 'hls' : 'page'));
      var absolute = url;
      try { absolute = new URL(url, window.location.href).href; } catch (e) { /* keep original */ }
      castState = { title: title || 'PITA DZ TV', url: absolute, kind: kind };
      syncCastButton();
    }
    function clearCastState() { castState = null; syncCastButton(); }
    function buildWvcUrl() {
      if (!castState) return '';
      var params = new URLSearchParams();
      params.set('title', castState.title);
      params.set('url', castState.url);
      params.set('secure_uri', 'true');
      if (castState.kind === 'hls') params.set('mime_type', 'application/vnd.apple.mpegurl');
      if (castState.kind === 'mpd') params.set('mime_type', 'application/dash+xml');
      if (castState.kind === 'ts') params.set('mime_type', 'video/mp2t');
      try {
        var streamUrl = new URL(castState.url);
        var proxyUrl = new URL(PROXY_BASE);
        if (streamUrl.hostname === proxyUrl.hostname) {
          params.append('header', 'Referer: ' + window.location.origin + window.location.pathname);
          params.append('header', 'Origin: ' + window.location.origin);
        }
        params.set('poster', new URL('logo.svg', window.location.href).href);
      } catch (e) { /* optional headers/poster */ }
      return 'wvc-x-callback://open?' + params.toString();
    }
    window.__PITA_CAST_TO_WVC = function () {
      if (!castState) return { ok: false, reason: 'unavailable' };
      var link = buildWvcUrl();
      window.__PITA_LAST_WVC_URL = link;
      var ua = navigator.userAgent || '';
      var isAndroid = /Android/i.test(ua);
      var isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (!isAndroid && !isIos) return { ok: false, reason: 'desktop', url: link };
      var fallbackTimer = null;
      function cancelFallback() {
        if (fallbackTimer) clearTimeout(fallbackTimer);
        document.removeEventListener('visibilitychange', onVisibility);
      }
      function onVisibility() { if (document.hidden) cancelFallback(); }
      document.addEventListener('visibilitychange', onVisibility);
      if (isAndroid) {
        fallbackTimer = setTimeout(function () {
          cancelFallback();
          if (!document.hidden) window.location.href = 'https://play.google.com/store/apps/details?id=com.instantbits.cast.webvideo';
        }, 1900);
      }
      window.location.href = link;
      return { ok: true, reason: isAndroid ? 'android' : 'ios', url: link };
    };

    const ELAHMAD_PREFIX = 'https://www.elahmad.ru/tv';
    function isElahmadPage(u) { return typeof u === 'string' && u.indexOf(ELAHMAD_PREFIX + '/') === 0; }

    // v2.38: سيرفرات elahmad المكتوبة عبر الوسيط watch-elahmad-popup.html?url=...
    // تُعرض بإطار مباشر لصفحة المصدر كما في okbob. التحويل عند التشغيل فقط؛ channels.js لا يُمس.
    // استثناء مثبت بالفحص 2026-12-25: صفحتا /tv/live/channel.php (المجد وأخواتها)
    // و/tv/live/alkass-net.php ترسلان X-Frame-Options: SAMEORIGIN فيمنع المتصفح
    // عرضهما في إطار وتظهر أيقونة ملف مكسور؛ تبقيان على وسيط النافذة وحدهما.
    function unwrapElahmadPopup(u) {
      if (typeof u !== 'string') return null;
      var m = u.match(/(?:^|\/)watch-elahmad-popup\.html\?(.+)$/);
      if (!m) return null;
      try {
        var inner = new URLSearchParams(m[1]).get('url');
        if (!isElahmadPage(inner)) return null;
        if (/\/tv\/live\/(channel|alkass-net)\.php(?:\?|$)/.test(inner)) return null;
        return inner;
      } catch (e) { return null; }
    }

    // ===== نوع السيرفر 'capture': التقاط رابط HLS من صفحة خارجية عبر الـ Worker (?mode=capture) =====
    // كل تشغيل = التقاط جديد خاص بهذا المشاهد؛ الرابط الملتقط يبقى في متغيّر محلي فقط (لا تخزين) ويُهمَل عند إغلاق البطاقة.
    // إن لم يُعثر على رابط بث في الصفحة (أو فشل التحقق) نعرض الصفحة نفسها في إطار كما في قنوات elahmad.
    // الاستعمال: playChannel('الاسم', 'https://صفحة-خارجية', 'capture')  أو  {name:'Server 2', url:'…', type:'capture'}
    let captureCtl = null;
    function captureCancel() { if (captureCtl) { try { captureCtl.abort(); } catch (e) {} captureCtl = null; } }

    async function playCaptured(title, pageUrl) {
      fillTheaterRail(title);
      const seq = ++playSeq;
      const modal = document.getElementById('videoModal');
      const spinner = document.getElementById('loadingSpinner');

      document.getElementById('modalTitle').textContent = title;
      destroyTsPlayer();
      clearPlayerMsg();
      destroyHlsPlayer();
      destroyDashPlayer();
      destroyClearKeyPlayer();
      const __pc = document.getElementById('playerContainer');
      if (__pc) __pc.classList.remove('matches-mode');
      const __oldIf = __pc && __pc.querySelector('iframe');
      if (__oldIf) __oldIf.remove();
      if (!document.getElementById('playerElement')) {
        const d = document.createElement('div'); d.id = 'playerElement'; __pc.appendChild(d);
      }
      spinner.style.display = 'block';
      modal.hidden = false;
      window.dispatchEvent(new CustomEvent('pita:modal-open'));
      showPlayerMsg('جاري التقاط رابط البث…');

      captureCancel();
      const ctl = new AbortController();
      captureCtl = ctl;
      let streamUrl = '';
      let ok = false;
      const timer = setTimeout(() => ctl.abort(), 30000);
      try {
        const r = await fetch(PROXY_BASE + '?mode=capture&u=' + encodeURIComponent(pageUrl), { signal: ctl.signal, cache: 'no-store' });
        const data = r.ok ? await r.json() : null;
        if (data && data.ok && data.url) {
          // الرابط الملتقط يمرّ عبر نفس الـ Worker (قد يكون مربوطًا بعنوان IP الذي جُلب منه)
          streamUrl = PROXY_BASE + '?u=' + encodeURIComponent(data.url) + '&type=hls';
          const check = await fetch(streamUrl, { signal: ctl.signal, cache: 'no-store' });
          const body = check.ok ? await check.text() : '';
          ok = check.ok && /^\s*#EXTM3U/.test(body);
        }
      } catch (e) {
        console.error('Capture error:', e);
        ok = false;
      } finally {
        clearTimeout(timer);
      }

      if (captureCtl === ctl) captureCtl = null;
      if (seq !== playSeq || modal.hidden) return;   // أغلق المشاهد البطاقة أو بدّل القناة

      if (ok) playEngine(title, streamUrl, 'hls');
      else { console.error('تعذّر التقاط رابط بث من الصفحة؛ عرض الصفحة في إطار'); playEngine(title, pageUrl, 'iframe'); }
    }

    // =====================================================================
    // نظام تعدد السيرفرات + التحويل التلقائي (Auto Failover)
    // ---------------------------------------------------------------------
    // الفكرة: بطاقات القنوات القديمة لا تتغيّر إطلاقاً (playChannel('الاسم', 'الرابط', 'النوع') كما هي).
    // لإضافة سيرفرات بديلة لقناة، أضف سطراً في CHANNEL_SERVERS مفتاحه اسم القناة تماماً كما كُتب
    // في أول وسيط لـ playChannel. رابط البطاقة نفسه يبقى «Server 1» تلقائياً، وما تضيفه يأتي بعده.
    //
    //   const CHANNEL_SERVERS = {
    //     'Bein1': [
    //       { name: 'Server 2', url: 'https://example.com/bein1-b.m3u8', type: 'hls' },
    //       { name: 'Server 3', url: 'https://example.com/embed/bein1',  type: 'iframe' }
    //     ]
    //   };
    //
    // أنواع type المسموحة: 'hls' | 'ts' | 'tsaac' | 'iframe' | 'auto' (أو احذفه ليُكتشف النوع تلقائياً كما في النظام القديم).
    // روابط http:// و ch: و elahmad تمرّ كما هي عبر نفس آليات الـ Proxy/الـ Worker الحالية (autoProxy).
    // طريقة بديلة (قائمة كاملة داخل البطاقة نفسها):
    //   onclick="playChannel('اسم', [{name:'Server 1',url:'...',type:'hls'},{name:'Server 2',url:'...'}])"
    // =====================================================================
    const CHANNEL_SERVERS = {
    };
    const SRV_START_TIMEOUT = 25000;    // أقصى انتظار لبدء تشغيل HLS/TS قبل اعتبار السيرفر فاشلاً (مللي ثانية)
    const SRV_IFRAME_TIMEOUT = 15000;   // أقصى انتظار لحدث تحميل الإطار الخارجي (iframe)
    const SRV_SWITCH_DELAY = 800;       // مهلة قصيرة تُعرض فيها رسالة «جارٍ التحويل…» قبل السيرفر التالي
    const SRV_MAX_SWITCH_CYCLES = 3;    // سقف التحويلات المتتالية دون استقرار = عدد السيرفرات × 3
    const SRV_STABLE_MS = 60000;        // بعد دقيقة تشغيل مستقر يُصفَّر عدّاد التحويلات
    let SRV = null;                     // جلسة القناة الحالية (null = لا قناة مفتوحة)
    let srvNoteTimer = null;

    function srvEl(id) { return document.getElementById(id); }

    function srvNormalize(list) {
      const out = [];
      (Array.isArray(list) ? list : []).forEach((s) => {
        if (typeof s === 'string') s = { url: s };
        if (!s || typeof s.url !== 'string' || !s.url.trim()) return;
        const t = String(s.type || '').toLowerCase();
        out.push({ name: (s.name && String(s.name).trim()) || '', url: s.url.trim(), type: (t && t !== 'auto') ? t : undefined });
      });
      return out;
    }

    // يبني قائمة السيرفرات: (أ) مصفوفة/كائن servers مباشرة، أو (ب) رابط البطاقة = Server 1 + ما في CHANNEL_SERVERS
    function srvBuild(title, url, type) {
      let list;
      if (Array.isArray(url)) list = srvNormalize(url);
      else if (url && typeof url === 'object' && Array.isArray(url.servers)) list = srvNormalize(url.servers);
      else {
        list = [{ name: '', url: url, type: type }];                 // المسار القديم: يُمرَّر كما هو دون أي تعديل
        const extra = Object.prototype.hasOwnProperty.call(CHANNEL_SERVERS, title) ? CHANNEL_SERVERS[title] : null;
        srvNormalize(Array.isArray(extra) ? extra : (extra && extra.servers)).forEach((s) => {
          if (s.url === String(url).trim()) { if (s.name) list[0].name = s.name; return; }   // نفس رابط البطاقة: لا نكرره
          list.push(s);
        });
      }
      const seenUrl = new Set();
      list = list.filter((s) => { const k = s.url.replace(/\/+$/, '').toLowerCase(); if (seenUrl.has(k)) return false; seenUrl.add(k); return true; });
      list.forEach((s, i) => { if (!s.name) s.name = 'Server ' + (i + 1); });
      const seenName = new Set();
      list.forEach((s, i) => {
        if (!seenName.has(s.name)) { seenName.add(s.name); return; }
        let n = i; while (seenName.has('Server ' + n)) n++;
        s.name = 'Server ' + n; seenName.add(s.name);
      });
      return list;
    }

    // نوع السيرفر لأغراض العرض فقط (لا يؤثر على منطق التشغيل)
    function srvKind(s) {
      const u = String(s.url);
      if (s.type === 'iframe') return 'iframe';
      if (s.type === 'clearkey' || /^ck:/i.test(u)) return 'clearkey';
      if (s.type === 'capture') return 'hls';
      if (s.type === 'mpd' || /\.mpd(?:[?#]|$)/i.test(u) || /[?&]extension=mpd(?:&|$)/i.test(u)) return 'mpd';
      if (s.type === 'hls' || /m3u8/i.test(u) || /^ch:/i.test(u)) return 'hls';
      if (s.type === 'flv' || /\.flv(\?|#|$)/i.test(u)) return 'flv';
      if (s.type === 'ts' || s.type === 'tsaac' || /\.ts(\?|#|$)/i.test(u)) return 'ts';
      return 'iframe';
    }
    function srvKindLabel(k) { return k === 'hls' ? 'HLS' : (k === 'mpd' ? 'MPD' : (k === 'clearkey' ? 'ClearKey' : (k === 'ts' ? 'TS' : (k === 'flv' ? 'FLV' : 'إطار')))); }

    // ---------- الواجهة ----------
    function srvNote(text, kind, action) {
      const n = srvEl('srvNote'); if (!n) return;
      clearTimeout(srvNoteTimer);
      if (!text) { n.style.display = 'none'; n.textContent = ''; return; }
      n.textContent = text; n.className = 'srv-note ' + (kind || ''); n.style.display = 'block';
      if (action && action.label && action.fn) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'srv-note-btn'; b.textContent = action.label;
        b.addEventListener('click', (e) => { e.stopPropagation(); action.fn(); });
        n.appendChild(document.createTextNode(' ')); n.appendChild(b);
      }
    }
    function srvNextAction(att) {
      const S = SRV; if (!S || S.servers.length < 2) return null;
      const next = (att.idx + 1) % S.servers.length;
      return { label: 'جرّب «' + S.servers[next].name + '»', fn: () => srvPick(next) };
    }
    function srvTriedCount(S) { let c = 0; for (let i = 0; i < S.servers.length; i++) if (S.tried[i]) c++; return c; }

    function srvUi() {
      const btn = srvEl('serversBtn'), panel = srvEl('serversPanel');
      if (!btn || !panel) return;
      const S = SRV;
      if (!S || S.servers.length < 2) {                      // قناة بسيرفر واحد: لا واجهة إضافية إطلاقاً
        btn.style.display = 'none'; panel.classList.remove('open'); panel.textContent = '';
        btn.setAttribute('aria-expanded', 'false'); return;
      }
      btn.style.display = 'inline-flex';
      btn.querySelector('.cnt').textContent = (S.idx + 1) + '/' + S.servers.length;
      btn.setAttribute('aria-expanded', S.panelOpen ? 'true' : 'false');
      panel.classList.toggle('open', !!S.panelOpen);
      panel.textContent = '';

      const head = document.createElement('div'); head.className = 'srv-head';
      const ttl = document.createElement('strong'); ttl.textContent = 'السيرفرات المتاحة (' + S.servers.length + ')';
      const auto = document.createElement('button');
      auto.type = 'button'; auto.className = 'srv-auto' + (S.auto ? ' on' : '');
      auto.setAttribute('role', 'switch'); auto.setAttribute('aria-checked', S.auto ? 'true' : 'false');
      auto.textContent = S.auto ? 'تحويل تلقائي: مفعّل' : 'تحويل تلقائي: متوقف';
      head.appendChild(ttl); head.appendChild(auto); panel.appendChild(head);

      let hasFrame = false;
      S.servers.forEach((s, i) => {
        const att = S.attempt, active = i === S.idx;
        const failed = active ? !!(att && att.failed) : !!S.failed[i];
        const loading = active && att && !att.failed && !att.playing;
        const kind = srvKind(s); if (kind === 'iframe') hasFrame = true;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'srv-item' + (active ? ' active' : '') + (failed ? ' failed' : '') + (loading ? ' loading' : '');
        b.dataset.i = String(i);
        if (active) b.setAttribute('aria-current', 'true');
        const dot = document.createElement('span'); dot.className = 'srv-dot';
        const nm = document.createElement('span'); nm.className = 'srv-name'; nm.textContent = s.name;
        const meta = document.createElement('span'); meta.className = 'srv-meta';
        const tag = document.createElement('span'); tag.className = 'srv-tag'; tag.textContent = srvKindLabel(kind);
        const st = document.createElement('span');
        if (failed) st.textContent = 'فشل';
        else if (loading) st.textContent = 'جارٍ التحميل…';
        else if (active) st.textContent = (kind === 'iframe' ? 'محمّل' : 'يعمل') + ' · ' + (S.by[i] === 'manual' ? 'اختيار يدوي' : 'اختيار تلقائي');
        if (failed && active) st.textContent += ' · ' + (S.by[i] === 'manual' ? 'يدوي' : 'تلقائي');
        meta.appendChild(tag); if (st.textContent) meta.appendChild(st);
        b.appendChild(dot); b.appendChild(nm); b.appendChild(meta);
        panel.appendChild(b);
      });
      if (S.allFailed) {
        const r = document.createElement('button'); r.type = 'button'; r.className = 'srv-retry';
        r.textContent = 'إعادة المحاولة من أول سيرفر'; panel.appendChild(r);
      }
      if (hasFrame) {
        const f = document.createElement('div'); f.className = 'srv-foot';
        f.textContent = 'ملاحظة: فشل روابط «إطار» الخارجية لا يمكن اكتشافه تلقائياً بسبب قيود المتصفح؛ التحويل لها يتم فقط عند تعذّر تحميل الإطار.';
        panel.appendChild(f);
      }
    }
    function srvPanel(open) { if (SRV) { SRV.panelOpen = open; srvUi(); } }

    // ---------- دورة حياة الجلسة ----------
    function srvReset() {
      const S = SRV;
      if (S) { clearTimeout(S.timer); if (S.attempt) { S.attempt.dead = true; clearTimeout(S.attempt.wd); } }
      SRV = null; srvNote(''); srvUi();
    }
    function srvStale(att) { return !!att && (att.dead || !SRV || SRV.attempt !== att); }

    function srvStart(idx, by) {
      const S = SRV; if (!S) return;
      clearTimeout(S.timer); S.timer = null;
      if (S.attempt) { S.attempt.dead = true; clearTimeout(S.attempt.wd); }   // أي مؤقت/حدث متأخر من المحاولة السابقة يُهمَل
      S.idx = idx; S.by[idx] = by; S.tried[idx] = true; S.failed[idx] = false; S.allFailed = false;
      const att = { S: S, idx: idx, dead: false, failed: false, playing: false, wd: null, okAt: 0 };
      S.attempt = att;
      srvUi();
      const s = S.servers[idx];
      playEngine(S.title, s.url, s.type);   // المحرّك القديم نفسه: يُنظّف المشغّل السابق ثم يُهيّئ المصدر الجديد
    }

    // مؤقت «لم يبدأ التشغيل»: يُفعَّل فقط للقنوات متعددة السيرفرات
    function srvArm(att, ms, probe) {
      if (!att || !SRV || SRV.servers.length < 2) return;
      // v2.57: Alkass بطيئة البدء عند خالد (7 و8 خصوصًا)؛ لا انتظار
      // 25 ثانية: 8 ثوانٍ ثم انتقال تلقائي للسيرفر التالي.
      if (/alkass|الكأس/i.test(String(SRV.title || ''))) ms = Math.min(ms, 8000);
      clearTimeout(att.wd);
      att.wd = setTimeout(() => {
        if (att.dead || att.playing || att.failed) return;
        try { if (probe && probe()) return; } catch (e) { }
        srvFail(att, 'timeout', 'لم يبدأ التشغيل خلال ' + Math.round(ms / 1000) + ' ثانية');
      }, ms);
    }
    function srvDisarm(att) { if (att) clearTimeout(att.wd); }

    function srvOk(att) {
      const S = SRV;
      if (!att || !S || att.dead || S.attempt !== att) return;
      clearTimeout(att.wd);
      if (att.playing) return;
      if (att.failed && S.timer) { clearTimeout(S.timer); S.timer = null; att.failed = false; }   // نجح متأخراً قبل التحويل: نلغي التحويل
      att.playing = true; att.okAt = Date.now();
      S.tried = []; S.tried[S.idx] = true; S.failed = []; S.allFailed = false;                       // نجاح = بداية دورة جديدة
      if (S.noteShown) {
        S.noteShown = false;
        srvNote('يعمل الآن: ' + S.servers[S.idx].name, 'ok');
        srvNoteTimer = setTimeout(() => srvNote(''), 2500);
      }
      srvUi();
    }

    // يُعيد true إذا تولّى النظام الأمر (تحويل/رسالة)، وfalse ليكمل المحرّك سلوكه القديم (قناة بسيرفر واحد)
    function srvFail(att, reason, detail) {
      if (!att) return false;
      if (srvStale(att)) return true;                      // محاولة قديمة: تجاهل كامل
      const S = SRV;
      if (S.servers.length < 2) return false;
      if (att.failed) {                                    // فشل واحد فقط لكل محاولة (التقارير المكررة تُهمَل)
        const sp = srvEl('loadingSpinner'); if (sp && S.timer) sp.style.display = 'block';   // المحرّك القديم يخفي المؤشر عند كل خطأ
        return true;
      }
      att.failed = true; clearTimeout(att.wd);
      S.failed[att.idx] = true;
      console.warn('[PITA servers] فشل', S.servers[att.idx].name, '—', reason, detail || '');
      if (att.okAt && Date.now() - att.okAt > SRV_STABLE_MS) S.switches = 0;
      if (!S.auto) {                                       // اختيار يدوي: لا تحويل تلقائي
        const sp = srvEl('loadingSpinner'); if (sp) sp.style.display = 'none';
        srvNote('تعذّر تشغيل «' + S.servers[att.idx].name + '».', 'err', srvNextAction(att));
        S.noteShown = true; S.panelOpen = true; srvUi(); return true;
      }
      srvAdvance(att, detail);
      return true;
    }

    // يختار أول سيرفر لم يُجرَّب في الدورة الحالية؛ وإذا لم يبقَ أحد يعرض رسالة الفشل الشامل
    function srvAdvance(att, detail) {
      const S = att.S, n = S.servers.length, sp = srvEl('loadingSpinner');
      let next = -1;
      if (S.switches < n * SRV_MAX_SWITCH_CYCLES) {
        for (let k = 1; k < n; k++) { const j = (att.idx + k) % n; if (!S.tried[j]) { next = j; break; } }
      }
      if (next < 0) {
        S.allFailed = true; S.noteShown = true; S.panelOpen = true;
        if (sp) sp.style.display = 'none';
        srvNote('تعذّر تشغيل القناة على جميع السيرفرات (' + n + ').' + (detail ? ' آخر خطأ: ' + detail : '') + ' اختر سيرفراً يدوياً أو أعد المحاولة.', 'err');
        srvUi(); return;
      }
      S.switches++; S.noteShown = true;
      if (sp) sp.style.display = 'block';
      srvNote('تعذّر «' + S.servers[att.idx].name + '» — جارٍ التحويل إلى «' + S.servers[next].name + '» (' + (srvTriedCount(S) + 1) + '/' + n + ')…', 'load');
      S.timer = setTimeout(() => { S.timer = null; if (SRV === S && S.attempt === att) srvStart(next, 'auto'); }, SRV_SWITCH_DELAY);
      srvUi();
    }

    // اختيار يدوي: يوقف التحويل التلقائي ويعتبر السيرفر المختار هو المفضّل الحالي
    function srvPick(i) {
      const S = SRV; if (!S || i < 0 || i >= S.servers.length) return;
      const att = S.attempt;
      if (i === S.idx && att && !att.failed && !S.allFailed) { srvPanel(false); return; }   // هو النشط ويعمل
      S.auto = false; S.switches = 0; S.tried = []; S.panelOpen = false; S.noteShown = true;
      srvNote('جارٍ تشغيل «' + S.servers[i].name + '»…', 'load');
      srvStart(i, 'manual');
    }
    function srvSetAuto(on) {
      const S = SRV; if (!S) return;
      S.auto = on;
      const att = S.attempt;
      if (on && att && att.failed && !S.timer) {          // السيرفر الحالي فاشل: نبدأ دورة تحويل جديدة منه
        S.tried = []; S.tried[S.idx] = true; S.allFailed = false; S.switches = 0;
        srvAdvance(att, ''); return;
      }
      srvUi();
    }
    function srvRestart() {
      const S = SRV; if (!S) return;
      S.auto = true; S.tried = []; S.failed = []; S.allFailed = false; S.switches = 0; S.panelOpen = false; S.noteShown = true;
      srvNote('إعادة المحاولة من «' + S.servers[0].name + '»…', 'load');
      srvStart(0, 'auto');
    }

    // ---------- نقطة الدخول العامة: نفس توقيع playChannel القديم تماماً ----------
    function playChannel(title, url, type) {
      try { srvPlay(title, url, type); }
      catch (e) {                                           // أي عطل في طبقة السيرفرات ⇒ نرجع للمشغّل القديم مباشرة
        console.error('[PITA servers] fallback to legacy player', e);
        SRV = null;
        if (Array.isArray(url) && url[0]) { type = url[0].type; url = url[0].url; }
        playEngine(title, url, type);
      }
    }
    function srvPlay(title, url, type) {
      srvReset();                                           // يلغي أي جلسة/مؤقت/تحويل للقناة السابقة
      const servers = srvBuild(title, url, type);
      if (!servers.length) { frenchNotice(title, 'لا يوجد رابط بث مُعدّ لهذه القناة.'); return; }
      SRV = { title: title, servers: servers, idx: 0, auto: true, tried: [], failed: [], by: [], switches: 0,
              attempt: null, timer: null, allFailed: false, panelOpen: false, noteShown: false };
      srvStart(0, 'auto');                                  // يبدأ بالسيرفر الأول (الأساسي)
    }

    // شارة عدد السيرفرات على البطاقات + ربط أحداث الواجهة (تُستدعى مرة واحدة عند التهيئة)
    function srvInit() {
      const btn = srvEl('serversBtn'), panel = srvEl('serversPanel');
      if (!btn || !panel) return;
      btn.addEventListener('click', (e) => { e.stopPropagation(); if (SRV) srvPanel(!SRV.panelOpen); });
      panel.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = e.target.closest ? e.target : null; if (!t) return;
        const it = t.closest('.srv-item'); if (it) { srvPick(parseInt(it.dataset.i, 10)); return; }
        if (t.closest('.srv-auto')) { if (SRV) srvSetAuto(!SRV.auto); return; }
        if (t.closest('.srv-retry')) srvRestart();
      });
      document.addEventListener('click', () => { if (SRV && SRV.panelOpen) srvPanel(false); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && SRV && SRV.panelOpen) { e.stopImmediatePropagation(); srvPanel(false); }
      });
    }
    // حماية: أي استثناء داخل دوال النظام الجديد لا يجوز أن يوقف المحرّك القديم (يُسجَّل في الـ console فقط)
    [['srvArm', undefined], ['srvDisarm', undefined], ['srvOk', undefined], ['srvFail', false], ['srvStale', false], ['srvUi', undefined], ['srvNote', undefined]].forEach(function (p) {
      const f = window[p[0]];
      window[p[0]] = function () { try { return f.apply(this, arguments); } catch (e) { console.error('[PITA servers]', p[0], e); return p[1]; } };
    });
    const srvInitRaw = srvInit;
    srvInit = function () { try { srvInitRaw(); } catch (e) { console.error('[PITA servers] init', e); } };

    // الوسيط الثالث اختياري: 'hls' لقناة رابطها بدون .m3u8 في آخره
    let playSeq = 0;   // يميّز جلسة التشغيل الحالية (لإلغاء إعادة المحاولة إذا غيّر المستخدم القناة)

    var zapState = { group: 'sports', peers: [], index: -1 };
    var zapFocusFrame = 0;
    var zapPinned = false;

    function zapListEl() { return document.getElementById('theaterRailList'); }
    function zapActiveItem() {
      var list = zapListEl();
      return list ? list.querySelector('.theater-item.active') : null;
    }
    function updateZapPosition() {
      var pos = document.getElementById('theaterRailPosition');
      if (pos) pos.textContent = zapState.peers.length ? (zapState.index + 1) + ' / ' + zapState.peers.length : '— / —';
    }
    function centreZapItem(item, behavior) {
      var list = zapListEl();
      if (!list || !item) return;
      var top = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
      try { list.scrollTo({ top: Math.max(0, top), behavior: behavior || 'smooth' }); }
      catch (e) { list.scrollTop = Math.max(0, top); }
      scheduleZapFocus();
    }
    function updateZapFocus() {
      var list = zapListEl();
      if (!list) return;
      var rect = list.getBoundingClientRect();
      var centre = rect.top + rect.height / 2;
      var range = Math.max(120, rect.height * 0.42);
      list.querySelectorAll('.theater-item:not([hidden])').forEach(function (item) {
        var r = item.getBoundingClientRect();
        var distance = Math.abs((r.top + r.height / 2) - centre);
        var focus = Math.max(0, 1 - distance / range);
        item.style.setProperty('--focus', focus.toFixed(3));
      });
    }
    function scheduleZapFocus() {
      cancelAnimationFrame(zapFocusFrame);
      zapFocusFrame = requestAnimationFrame(updateZapFocus);
    }
    function filterZapList() {
      var list = zapListEl();
      var input = document.getElementById('theaterRailSearch');
      var api = window.__PITA_META;
      if (!list || !api) return;
      var term = api.normalizeText(input ? input.value : '');
      var visible = 0;
      list.querySelectorAll('.theater-item').forEach(function (item) {
        var meta = api.byId[item.dataset.id];
        var show = !term || (meta && api.normalizeText(meta.name + ' ' + meta.title).indexOf(term) > -1);
        item.hidden = !show;
        if (show) visible++;
      });
      var empty = list.querySelector('.theater-rail-empty');
      if (empty) empty.hidden = visible > 0;
      scheduleZapFocus();
    }
    function fillTheaterRail(title) {
      const list = zapListEl();
      if (!list) return;
      const api = window.__PITA_META;
      const current = (api && api.byId[window.__PITA_CURRENT_ID]) || (api && api.byTitle[title]) || null;
      const wantedGroup = window.__PITA_CURRENT_GROUP;
      const group = current && current.groups.indexOf(wantedGroup) > -1 ? wantedGroup : ((current && current.groups[0]) || 'sports');
      const groupChanged = zapState.group !== group;
      const peers = api && api.orderedForGroup
        ? api.orderedForGroup(group)
        : (api ? api.list : []).filter(function (meta) { return meta.groups.indexOf(group) > -1; });
      zapState = {
        group: group,
        peers: peers,
        index: current ? peers.findIndex(function (meta) { return meta.id === current.id; }) : -1
      };
      const heading = document.getElementById('theaterRailTitle');
      const count = document.getElementById('theaterRailCount');
      const search = document.getElementById('theaterRailSearch');
      if (heading) heading.textContent = 'قنوات ' + ((api && api.GROUP_LABELS[group]) || group);
      if (count) count.textContent = peers.length + ' قناة في القسم نفسه';
      if (search && groupChanged) search.value = '';
      list.textContent = '';
      peers.forEach(function (meta, i) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theater-item' + (current && meta.id === current.id ? ' active' : '');
        btn.dataset.id = meta.id;
        btn.dataset.group = group;
        btn.dataset.index = String(i);
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', current && meta.id === current.id ? 'true' : 'false');
        if (current && meta.id === current.id) btn.setAttribute('aria-current', 'true');
        btn.setAttribute('aria-label', 'تشغيل ' + meta.name);

        const index = document.createElement('span');
        index.className = 'zap-index';
        index.textContent = String(i + 1).padStart(2, '0');
        btn.appendChild(index);
        btn.appendChild(api.makeAvatar(meta, group));

        const copy = document.createElement('span');
        copy.className = 'zap-copy';
        const nm = document.createElement('span');
        nm.className = 'nm';
        nm.textContent = meta.name;
        const sub = document.createElement('span');
        sub.className = 'meta';
        sub.textContent = (api.GROUP_LABELS[group] || group) + ' · ' +
          (meta.serverCount > 1 ? meta.serverCount + ' سيرفرات' : (meta.type === 'open' ? 'نافذة مستقلة' : 'بث مباشر'));
        copy.appendChild(nm);
        copy.appendChild(sub);
        btn.appendChild(copy);

        const equalizer = document.createElement('span');
        equalizer.className = 'zap-equalizer';
        equalizer.setAttribute('aria-hidden', 'true');
        equalizer.appendChild(document.createElement('i'));
        equalizer.appendChild(document.createElement('i'));
        equalizer.appendChild(document.createElement('i'));
        btn.appendChild(equalizer);
        btn.addEventListener('click', function () { api.playById(meta.id, btn); });
        list.appendChild(btn);
      });
      const empty = document.createElement('div');
      empty.className = 'theater-rail-empty';
      empty.textContent = peers.length ? 'لا قناة بهذا الاسم داخل القسم.' : 'لا قنوات مقترحة لهذا القسم.';
      empty.hidden = peers.length > 0;
      list.appendChild(empty);
      filterZapList();
      updateZapPosition();
      requestAnimationFrame(function () {
        var active = zapActiveItem();
        if (active && !active.hidden) centreZapItem(active, 'auto');
        scheduleZapFocus();
        var rail = document.getElementById('theaterRail');
        if (active && rail && rail.classList.contains('is-open') &&
            window.__PITA_LAST_TRIGGER && window.__PITA_LAST_TRIGGER.closest &&
            window.__PITA_LAST_TRIGGER.closest('#theaterRail')) {
          active.focus({ preventScroll: true });
        }
      });
    }

    function setTheaterRail(open) {
      const rail = document.getElementById('theaterRail');
      const toggle = document.getElementById('theaterRailToggle');
      if (!rail) return;
      rail.classList.toggle('is-open', !!open);
      rail.setAttribute('aria-hidden', open ? 'false' : 'true');
      const panel = rail.querySelector('.theater-rail-panel');
      if (panel) {
        if ('inert' in panel) panel.inert = !open;
        else if (open) panel.removeAttribute('inert');
        else panel.setAttribute('inert', '');
      }
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) requestAnimationFrame(function () {
        var active = zapActiveItem();
        if (active && !active.hidden) centreZapItem(active, 'smooth');
        scheduleZapFocus();
      });
    }
    function zapChannel(delta) {
      var api = window.__PITA_META;
      if (!api || !zapState.peers.length) return false;
      var next = (zapState.index + delta + zapState.peers.length) % zapState.peers.length;
      var meta = zapState.peers[next];
      return api.playById(meta.id, zapActiveItem() || document.getElementById('theaterRailToggle'));
    }
    window.__PITA_ZAP_CHANNEL = zapChannel;

    /* v2.40: تغيير القنوات بالسحب العمودي على الهاتف مثل TikTok.
       للأعلى = التالية في القسم الحالي، للأسفل = السابقة، مع التفاف عند الطرفين.
       إطار المصدر (elahmad) يبتلع اللمس داخل صفحته، لذا له شريطان على الحافتين
       لا يغطيان أزرار المصدر العلوية والسفلية؛ أما البث المباشر فيُسحب من المشغّل كله. */
    function swipeDecide(dy, dx, dt) {
      if (Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(dx) * 1.4) return 0;
      var flick = dt > 0 && Math.abs(dy) / dt > 0.45;
      if (Math.abs(dy) < 64 && !flick) return 0;
      return dy < 0 ? 1 : -1;
    }
    function swipeTarget(index, delta, len) {
      if (!len) return -1;
      return ((index + delta) % len + len) % len;
    }
    window.__PITA_SWIPE_DECIDE = swipeDecide;
    window.__PITA_SWIPE_TARGET = swipeTarget;
    (function setupSwipeZap() {
      var main = document.querySelector('.theater-main');
      var container = document.getElementById('playerContainer');
      if (!main || !container) return;
      var style = document.createElement('style');
      style.id = 'pita-swipe-style';
      style.textContent =
        '.pita-swipe-edge{display:none}' +
        '.pita-swipe-indicator{position:absolute;z-index:14;left:50%;top:50%;transform:translate(-50%,-50%) translateY(0);' +
        'max-width:82%;padding:12px 20px;border:1px solid rgba(53,208,127,.5);border-radius:999px;background:rgba(4,12,8,.88);' +
        'color:#fff;font:800 1rem/1.3 var(--head,sans-serif);text-align:center;pointer-events:none;opacity:0;transition:opacity .18s ease}' +
        '.pita-swipe-indicator.show{opacity:1}' +
        '@media (max-width:900px){' +
        '.video-container{touch-action:none}' +
        '.pita-swipe-edge{display:flex;align-items:center;justify-content:center;position:absolute;z-index:11;top:88px;bottom:68px;width:38px;' +
        'touch-action:none;color:rgba(255,255,255,.55);font-size:15px;text-shadow:0 1px 6px rgba(0,0,0,.9);-webkit-tap-highlight-color:transparent}' +
        '.pita-swipe-edge.start{inset-inline-start:0}.pita-swipe-edge.end{inset-inline-end:0}' +
        '.pita-swipe-edge.active{color:#53d07f}}';
      document.head.appendChild(style);
      var indicator = document.createElement('div');
      indicator.className = 'pita-swipe-indicator';
      indicator.setAttribute('aria-live', 'polite');
      main.appendChild(indicator);
      var edges = ['start', 'end'].map(function (side) {
        var el = document.createElement('div');
        el.className = 'pita-swipe-edge ' + side;
        el.setAttribute('aria-hidden', 'true');
        el.textContent = '⇅';
        main.appendChild(el);
        return el;
      });
      var hideTimer = null;
      function showIndicator(text, dy) {
        indicator.textContent = text;
        indicator.style.transform = 'translate(-50%,-50%) translateY(' + Math.max(-70, Math.min(70, dy * 0.35)) + 'px)';
        indicator.classList.add('show');
        clearTimeout(hideTimer);
      }
      function hideIndicator(delay) {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () { indicator.classList.remove('show'); }, delay || 0);
      }
      function targetName(delta) {
        var i = swipeTarget(zapState.index, delta, zapState.peers.length);
        return i > -1 && zapState.peers[i] ? zapState.peers[i].name : '';
      }
      function blocked(e) {
        var rail = document.getElementById('theaterRail');
        if (rail && rail.classList.contains('is-open')) return true;
        var panel = document.getElementById('serversPanel');
        if (panel && panel.classList.contains('open')) return true;
        return !!(e.target.closest && e.target.closest('button,a,input,select,textarea,.modal-header,.theater-rail,.srv-panel'));
      }
      var drag = null;
      function onDown(e) {
        if (e.pointerType !== 'touch' || window.innerWidth > 900 || drag) return;
        var modal = document.getElementById('videoModal');
        if (!modal || modal.hidden || blocked(e)) return;
        /* داخل إطار المصدر لا يصلنا اللمس؛ شريطا الحافة وحدهما يعملان هناك */
        var onEdge = e.target.classList && e.target.classList.contains('pita-swipe-edge');
        if (!onEdge && e.target.tagName === 'IFRAME') return;
        if (!onEdge) { /* لا نسرق لمس شريط تحكم المشغّل المباشر السفلي */
          var r = container.getBoundingClientRect();
          if (e.clientY > r.bottom - 56) return;
        }
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), edge: onEdge ? e.target : null };
        if (drag.edge) drag.edge.classList.add('active');
      }
      function onMove(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dy = e.clientY - drag.y, dx = e.clientX - drag.x;
        if (Math.abs(dy) < 14 || Math.abs(dy) < Math.abs(dx) * 1.4) return;
        e.preventDefault();
        var delta = dy < 0 ? 1 : -1;
        var name = targetName(delta);
        if (name) showIndicator((delta > 0 ? '▲ ' : '▼ ') + name, dy);
      }
      function onUp(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dy = e.clientY - drag.y, dx = e.clientX - drag.x, dt = Date.now() - drag.t;
        if (drag.edge) drag.edge.classList.remove('active');
        drag = null;
        var delta = swipeDecide(dy, dx, dt);
        if (!delta) { hideIndicator(0); return; }
        var name = targetName(delta);
        if (zapChannel(delta)) {
          if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) { /* ignore */ } }
          if (name) showIndicator(name, 0);
          hideIndicator(900);
        } else hideIndicator(0);
      }
      function onCancel(e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (drag.edge) drag.edge.classList.remove('active');
        drag = null;
        hideIndicator(0);
      }
      [container].concat(edges).forEach(function (el) {
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove, { passive: false });
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onCancel);
      });
    })();
    /* دمج التحكم أثناء فتح المشغّل: حدّث رفّ القسم بنفس الترتيب الجديد */
    window.addEventListener('pita:control-applied', function () {
      var modal = document.getElementById('videoModal');
      if (modal && !modal.hidden && zapState.peers.length) {
        var current = window.__PITA_META && window.__PITA_META.byId[window.__PITA_CURRENT_ID];
        fillTheaterRail(current ? current.title : '');
      }
    });

    (function setupTheaterRailUX() {
      const rail = document.getElementById('theaterRail');
      const panel = rail ? rail.querySelector('.theater-rail-panel') : null;
      const hot = document.getElementById('theaterHotzone');
      const toggle = document.getElementById('theaterRailToggle');
      const closeBtn = document.getElementById('theaterRailClose');
      const prevBtn = document.getElementById('theaterPrev');
      const nextBtn = document.getElementById('theaterNext');
      const search = document.getElementById('theaterRailSearch');
      const list = zapListEl();
      const dragHead = document.getElementById('theaterRailDrag');
      if (!rail) return;
      setTheaterRail(false);
      let hideTimer = null;
      function open(pinned) {
        clearTimeout(hideTimer);
        if (pinned) zapPinned = true;
        setTheaterRail(true);
      }
      function close() {
        clearTimeout(hideTimer);
        zapPinned = false;
        setTheaterRail(false);
      }
      function scheduleClose() {
        if (zapPinned) return;
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () { setTheaterRail(false); }, 320);
      }
      if (hot) {
        hot.addEventListener('mouseenter', function () { open(false); });
        hot.addEventListener('mouseleave', scheduleClose);
      }
      rail.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
      rail.addEventListener('mouseleave', scheduleClose);
      if (toggle) toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        if (rail.classList.contains('is-open') && zapPinned) close();
        else open(true);
      });
      if (closeBtn) closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        close();
        if (toggle) toggle.focus({ preventScroll: true });
      });
      if (prevBtn) prevBtn.addEventListener('click', function () { zapChannel(-1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { zapChannel(1); });
      if (search) {
        search.addEventListener('input', filterZapList);
        search.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && search.value) {
            e.preventDefault();
            e.stopPropagation();
            search.value = '';
            filterZapList();
          }
        });
      }
      if (list) {
        list.addEventListener('scroll', scheduleZapFocus, { passive: true });
        list.addEventListener('keydown', function (e) {
          var items = Array.prototype.slice.call(list.querySelectorAll('.theater-item:not([hidden])'));
          if (!items.length) return;
          var at = items.indexOf(document.activeElement);
          var target = null;
          if (e.key === 'ArrowDown') target = items[Math.min(items.length - 1, at + 1)];
          else if (e.key === 'ArrowUp') target = items[Math.max(0, at - 1)];
          else if (e.key === 'Home') target = items[0];
          else if (e.key === 'End') target = items[items.length - 1];
          if (!target) return;
          e.preventDefault();
          target.focus({ preventScroll: true });
          centreZapItem(target, 'smooth');
        });
      }
      document.addEventListener('pointerdown', function (e) {
        if (!rail.classList.contains('is-open')) return;
        if (rail.contains(e.target) || (toggle && toggle.contains(e.target))) return;
        var modal = document.getElementById('videoModal');
        if (modal && !modal.hidden && modal.contains(e.target)) close();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !rail.classList.contains('is-open')) return;
        var panelEl = document.getElementById('serversPanel');
        if (panelEl && panelEl.classList.contains('open')) return;
        if (search && document.activeElement === search && search.value) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
        if (toggle) toggle.focus({ preventScroll: true });
      }, true);
      if (dragHead && panel) {
        let drag = null;
        dragHead.addEventListener('pointerdown', function (e) {
          if (e.target.closest('button,input')) return;
          drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
          panel.style.transition = 'none';
          try { dragHead.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        });
        dragHead.addEventListener('pointermove', function (e) {
          if (!drag || drag.id !== e.pointerId) return;
          var dx = e.clientX - drag.x;
          var dy = e.clientY - drag.y;
          if (window.innerWidth <= 760) {
            panel.style.transform = 'translateY(' + Math.max(0, dy) + 'px)';
          } else {
            var rtl = document.documentElement.dir === 'rtl';
            var closing = rtl ? Math.max(0, dx) : Math.min(0, dx);
            panel.style.transform = 'translateX(' + closing + 'px)';
          }
        });
        function endDrag(e) {
          if (!drag || (e && drag.id !== e.pointerId)) return;
          var dx = e ? e.clientX - drag.x : 0;
          var dy = e ? e.clientY - drag.y : 0;
          var rtl = document.documentElement.dir === 'rtl';
          var shouldClose = window.innerWidth <= 760 ? dy > 76 : (rtl ? dx > 82 : dx < -82);
          drag = null;
          panel.style.transition = '';
          panel.style.transform = '';
          if (shouldClose) close();
        }
        dragHead.addEventListener('pointerup', endDrag);
        dragHead.addEventListener('pointercancel', endDrag);
      }
    })();

    function playEngine(title, url, type, _fallbackDone, _useAlt, _retry) {
      var unwrapped = unwrapElahmadPopup(url);
      if (unwrapped) { url = unwrapped; type = 'iframe'; }
      if (!type && isElahmadPage(url)) type = 'iframe';   // elahmad: الصفحة الرسمية في إطار، دون استخراج
      if (type === 'capture') { playCaptured(title, url); return; }
      captureCancel();   // أي التقاط جارٍ لقناة سابقة يُلغى
      const origUrl = url;
      const att = SRV ? SRV.attempt : null;   // محاولة السيرفر الحالية (نظام تعدد السيرفرات)
      const mySeq = ++playSeq;
      _retry = _retry || 0;
      const modal = document.getElementById('videoModal');
      const titleEl = document.getElementById('modalTitle');
      const container = document.getElementById('playerContainer');
      const spinner = document.getElementById('loadingSpinner');

      titleEl.textContent = title;
      container.classList.remove('matches-mode');
      container.classList.remove('fit-169');
      fillTheaterRail(title);
      var zapRail = document.getElementById('theaterRail');
      var keepZapOpen = !!((zapRail && zapRail.classList.contains('is-open')) ||
        (window.__PITA_LAST_TRIGGER && window.__PITA_LAST_TRIGGER.closest &&
        window.__PITA_LAST_TRIGGER.closest('#theaterRail')));
      setTheaterRail(keepZapOpen);
      if (/^ch:/i.test(url) && !type) type = 'hls'; // قناة محمية بدون نوع = HLS
      // قناة DASH مشفّرة بـ ClearKey: إعداداتها في dash-channels.js ويُشار إليها بـ url: "ck:<id>" مع type: "clearkey"
      const isClearKey = type === 'clearkey' || /^ck:/i.test(url);
      if (isClearKey) type = 'clearkey';
      // رابط يدل على HLS (…m3u8 في المسار أو في الاستعلام مثل extension=m3u8) يُعامل كـ HLS حتى لو كُتب له النوع 'ts'
      const looksHls = !isClearKey && /m3u8/i.test(url);
      if (looksHls && (type === 'ts' || type === 'tsaac')) type = 'hls';
      const isMpd = !isClearKey && (type === 'mpd' || /\.mpd(\?|#|$)/i.test(url) || /[?&]extension=mpd(?:&|$)/i.test(url));
      if (isMpd) type = 'mpd';
      const isFlv = !looksHls && !isMpd && !isClearKey && (type === 'flv' || /\.flv(\?|#|$)/i.test(url));
      const isTs = !looksHls && !isMpd && !isClearKey && (isFlv || type === 'ts' || type === 'tsaac' || /\.ts(\?|#|$)/i.test(url));
      destroyTsPlayer();
      destroyHlsPlayer();
      destroyDashPlayer();
      destroyClearKeyPlayer();
      destroyCustomPlayerUi();
      clearPlayerMsg();
      if (isClearKey) {
        clearCastState();   // بث ClearKey لا يُرسل إلى Web Video Caster
      } else {
        url = autoProxy(url, type === 'hls' || type === 'ts' || type === 'tsaac' || isFlv || isMpd, _useAlt, type === 'tsaac');
        setCastState(title, url, isTs ? 'ts' : type);
      }

      // تنظيف المحتوى السابق (إطار/أزرار)؛ مشغّلا TS وHLS نُظِّفا أعلاه
      const oldIframe = container.querySelector('iframe');
      if (oldIframe) oldIframe.remove();
      container.querySelectorAll('.open-source-btn').forEach((b) => b.remove());

      // عنصر حاجز يُحذف عند إنشاء مشغّل الفيديو أو الإطار، ويُعاد عند الإغلاق
      let playerDiv = document.getElementById('playerElement');
      if (!playerDiv) {
        playerDiv = document.createElement('div');
        playerDiv.id = 'playerElement';
        container.appendChild(playerDiv);
      }

      spinner.style.display = 'block';

      if (isTs) {
        playerDiv.remove();
        const video = document.createElement('video');
        video.id = 'tsVideo';
        video.controls = false; // v2.65: واجهة أيقونية خاصة
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('aria-label', 'مشغّل ' + title);
        video.setAttribute('aria-label', 'مشغّل ' + title);
        video.addEventListener('playing', () => { spinner.style.display = 'none'; srvOk(att); });
        container.appendChild(video);
        attachCustomPlayer(video, title, {
          recover: () => { try { if (tsPlayer) { tsPlayer.unload(); tsPlayer.load(); const p = tsPlayer.play(); if (p && p.catch) p.catch(() => { }); } } catch (e) { } },
          onStallFatal: () => { if (!srvFail(att, 'ts-stall', 'تجمّد البث')) playEngine(title, origUrl, type, _fallbackDone, _useAlt, _retry + 1); }
        });
        srvArm(att, SRV_START_TIMEOUT);
        loadMpegts().then(() => {
          if (!video.isConnected) return; // أُغلقت النافذة قبل تحميل المكتبة
          if (!window.mpegts || !mpegts.isSupported()) throw new Error('mpegts unsupported');
          tsPlayer = mpegts.createPlayer(
            { type: isFlv ? 'flv' : 'mpegts', isLive: true, url: url },
            {
              enableWorker: true,
              enableStashBuffer: true,               // v2.65: مخزون أمان يخفي التأخير القليل
              stashInitialSize: 512 * 1024,
              liveBufferLatencyChasing: true,
              liveBufferLatencyMaxLatency: 25,
              liveBufferLatencyMinRemain: 8,
              autoCleanupSourceBuffer: true,         // يمنع امتلاء مخزن MSE (سبب شائع لخطأ MediaMSEError)
              autoCleanupMaxBackwardDuration: 60,
              autoCleanupMinBackwardDuration: 30
            }
          );
          tsPlayer.attachMediaElement(video);
          let tsInfo = null;
          tsPlayer.on(mpegts.Events.MEDIA_INFO, (mi) => { tsInfo = mi; });
          tsPlayer.on(mpegts.Events.ERROR, (t, d, info) => {
            console.error('mpegts error', t, d, info);
            spinner.style.display = 'none';
            // أخطاء الترميز/الانقطاع المؤقت: نعيد التشغيل تلقائيًا حتى 3 مرات. أما رفض السيرفر (HTTP) فنشخّصه مباشرة.
            // صوت غير مدعوم في المتصفح (MP2 مثلًا) يظهر كـ MediaMSEError: نحوّله على الخادم إن كان متاحًا
            if (d === 'MediaMSEError' && type !== 'tsaac' && ALT_SUPPORTS_AAC) {
              showPlayerMsg('الصوت غير مدعوم في المتصفح — أحوّله إلى AAC على الخادم…');
              playEngine(title, origUrl, 'tsaac', _fallbackDone, _useAlt);
              return;
            }
            if (d !== 'HttpStatusCodeInvalid' && _retry === 0 && type !== 'tsaac') {
              // قد يكون البث FLV مكتوبًا ts أو العكس: جرّب النوع الآخر مرة.
              playEngine(title, origUrl, isFlv ? 'ts' : 'flv', _fallbackDone, _useAlt, 1);
              return;
            }
            if (d !== 'HttpStatusCodeInvalid' && _retry < 3) {
              showPlayerMsg('انقطع البث (' + (d || t) + ') — إعادة المحاولة ' + (_retry + 1) + '/3…');
              setTimeout(() => {
                if (mySeq === playSeq && document.getElementById('tsVideo')) playEngine(title, origUrl, type, _fallbackDone, _useAlt, _retry + 1);
              }, 1200);
              return;
            }
            diagnoseTsFailure(title, origUrl, url, t, d, info, tsInfo, _fallbackDone, _useAlt, type, att);
          });
          tsPlayer.load();
          const pr = tsPlayer.play();
          if (pr && pr.catch) pr.catch((err) => { if (err && err.name === 'NotAllowedError') srvDisarm(att); });   // المتصفح منع التشغيل التلقائي: ننتظر المستخدم بدل التحويل
        }).catch((e) => {
          console.error('TS player failed', e);
          if (srvFail(att, 'mpegts-load', 'تعذّر تحميل مشغّل TS')) return;
          spinner.style.display = 'none';
          showPlayerMsg('⚠ تعذّر تحميل مشغّل TS.', function () { playEngine(title, origUrl, type, _fallbackDone, _useAlt); });
        });
      } else if (isClearKey) {
        playerDiv.remove();
        const video = document.createElement('video');
        video.id = 'ckVideo';
        video.controls = false; // v2.65: واجهة أيقونية خاصة
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('webkit-playsinline', '');
        video.preload = 'auto';
        video.setAttribute('aria-label', 'مشغّل ' + title);
        container.appendChild(video);

        const staleCK = () => mySeq !== playSeq || !video.isConnected;
        let ckPlayed = false;
        let ckFailed = false;
        const failCK = (reason, detail) => {
          if (staleCK() || ckFailed) return;
          ckFailed = true;
          console.error('ClearKey error:', reason, detail);
          spinner.style.display = 'none';
          if (srvFail(att, reason, detail)) return;
          showPlayerMsg('⚠ ' + detail + ' — يمكنك إعادة المحاولة أو اختيار سيرفر آخر إن توفر.',
            function () { playEngine(title, origUrl, type, _fallbackDone, _useAlt); });
        };

        video.addEventListener('playing', () => {
          ckPlayed = true;
          spinner.style.display = 'none';
          srvOk(att);
        });
        video.addEventListener('waiting', () => { if (ckPlayed && !staleCK()) spinner.style.display = 'block'; });
        attachCustomPlayer(video, title, {
          onStallFatal: () => failCK('clearkey-stall', 'تجمّد البث المشفّر')
        });
        srvArm(att, SRV_START_TIMEOUT, () => video.paused && video.readyState >= 2);

        const CK = window.PitaClearKeyPlayer;
        if (!CK) {
          failCK('clearkey-module', 'وحدة تشغيل ClearKey غير محمّلة (clearkey-player.js)');
        } else {
          let ckConfig = null;
          try { ckConfig = CK.resolveConfig(origUrl); }
          catch (e) { failCK('clearkey-config', (e && (e.friendlyMessage || e.message)) || 'إعدادات القناة المشفّرة غير صالحة'); }
          if (ckConfig) {
            CK.create({
              video: video,
              config: ckConfig,
              proxyBase: PROXY_BASE,
              onError: (message) => { failCK('clearkey-error', message); }
            }).then((ctl) => {
              if (staleCK()) { try { ctl.destroy(); } catch (e) { } return; }
              clearKeyCtl = ctl;
              const pr = video.play();
              if (pr && pr.catch) pr.catch((err) => {
                if (!err || err.name !== 'NotAllowedError' || !video.isConnected) return;
                video.muted = true;
                const pr2 = video.play();
                const blocked = () => { srvDisarm(att); spinner.style.display = 'none'; };
                if (pr2 && pr2.then) {
                  pr2.then(() => {
                    showPlayerMsg('🔇 بدأ البث بلا صوت (سياسة المتصفح) — اضغط زر الصوت في المشغّل.');
                    setTimeout(() => { if (video.isConnected && video.muted) clearPlayerMsg(); }, 4000);
                  }).catch(blocked);
                } else blocked();
              });
            }).catch((e) => {
              if (staleCK()) return;
              const msg = (e && (e.friendlyMessage || e.message)) || 'تعذّر تشغيل البث المشفّر.';
              failCK((e && e.code) || 'clearkey-init', msg);
            });
          }
        }
      } else if (isMpd) {
        playerDiv.remove();
        const video = document.createElement('video');
        video.id = 'dashVideo';
        video.controls = false; // v2.65: واجهة أيقونية خاصة
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('webkit-playsinline', '');
        video.preload = 'auto';
        video.setAttribute('aria-label', 'مشغّل ' + title);
        container.appendChild(video);
        const staleDash = () => mySeq !== playSeq || !video.isConnected;
        let dashPlayed = false;
        const failDash = (reason, detail) => {
          if (staleDash()) return;
          console.error('MPD error:', reason, detail);
          spinner.style.display = 'none';
          if (srvFail(att, reason, detail)) return;
          showPlayerMsg('⚠ ' + detail + ' — يمكنك إعادة المحاولة أو اختيار سيرفر آخر إن توفر.',
            function () { playEngine(title, origUrl, type, _fallbackDone, _useAlt); });
        };
        video.addEventListener('playing', () => {
          dashPlayed = true;
          spinner.style.display = 'none';
          srvOk(att);
        });
        video.addEventListener('waiting', () => { if (dashPlayed && !staleDash()) spinner.style.display = 'block'; });
        const dashUi = attachCustomPlayer(video, title, {
          onStallFatal: () => failDash('mpd-stall', 'تجمّد بث MPD')
        });
        srvArm(att, SRV_START_TIMEOUT, () => video.paused && video.readyState >= 2);
        loadDash().then(() => {
          if (staleDash()) return;
          if (!window.dashjs || !dashjs.supportsMediaSource()) {
            failDash('mpd-unsupported', 'متصفحك لا يدعم تشغيل MPD/DASH (يلزم MSE) — جرّب Chrome أو Edge أو سيرفرًا آخر.');
            return;
          }
          const player = dashjs.MediaPlayer().create();
          dashPlayer = player;
          // تبديل جودة تلقائي حسب سرعة المشاهد، كما HLS.
          player.updateSettings({
            streaming: {
              abr: { autoSwitchBitrate: { video: true, audio: true } },
              buffer: {
                fastSwitchEnabled: true,
                bufferTimeAtTopQuality: 30,
                bufferTimeAtTopQualityLongForm: 45,
                stableBufferTime: 30,
                bufferToKeep: 30
              },
              retryAttempts: { MPD: 5, MediaSegment: 8, InitializationSegment: 5, IndexSegment: 5 },
              retryIntervals: { MPD: 1000, MediaSegment: 1000, InitializationSegment: 1000, IndexSegment: 1000 }
            }
          });
          player.on(dashjs.MediaPlayer.events.ERROR, (ev) => {
            if (player !== dashPlayer || staleDash()) return;
            const err = (ev && ev.error) || {};
            const msg = String(err.message || err.code || '');
            if (/drm|key|license|widevine|playready|fairplay|protection/i.test(msg)) {
              failDash('mpd-drm', 'هذا البث محمي DRM ولا يعمل دون ترخيص من صاحب الحق.');
            } else if (/codec|decode|incompatible/i.test(msg)) {
              failDash('mpd-codec', 'المتصفح لا يدعم ترميز هذا البث (قد يكون HEVC) — جرّب سيرفرًا آخر.');
            } else {
              failDash('mpd-error', 'تعذّر تشغيل MPD' + (msg ? ' (' + msg.slice(0, 80) + ')' : '') + ': المصدر لا يرد أو توكنه منتهٍ.');
            }
          });
          player.on(dashjs.MediaPlayer.events.STREAM_INITIALIZED, () => {
            try {
              const list = player.getBitrateInfoListFor('video') || [];
              if (dashUi) dashUi.setQualities(
                list.map((b, i) => ({ label: (b.height ? b.height + 'p' : Math.round(b.bitrate / 1000) + 'k'), value: i })),
                -1,
                (v) => {
                  player.updateSettings({ streaming: { abr: { autoSwitchBitrate: { video: v === -1 } } } });
                  if (v > -1) player.setQualityFor('video', v, true);
                });
            } catch (e) { }
          });
          player.initialize(video, url, true);
        }).catch((e) => {
          console.error('dash.js load failed', e);
          failDash('mpd-load', 'تعذّر تحميل مشغّل MPD/DASH.');
        });
      } else if (type === 'hls' || url.includes('.m3u8')) {
        playerDiv.remove();
        const video = document.createElement('video');
        video.id = 'hlsVideo';
        video.controls = false; // v2.65: واجهة أيقونية خاصة
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('webkit-playsinline', '');
        video.preload = 'auto';
        container.appendChild(video);

        const stale = () => mySeq !== playSeq || !video.isConnected;   // بدّل المشاهد القناة أو أغلق النافذة
        let everPlayed = false;
        const fail = (reason, detail) => {
          if (stale()) return;
          console.error('HLS error:', reason, detail);
          spinner.style.display = 'none';
          if (srvFail(att, reason, detail)) return;   // سيرفر آخر متاح ⇒ تحويل تلقائي
          showPlayerMsg('⚠ تعذّر تشغيل HLS: ' + (detail || reason) + ' — يمكنك إعادة المحاولة أو اختيار سيرفر آخر إن توفر.', function () { playEngine(title, origUrl, type, _fallbackDone, _useAlt); });
        };
        video.addEventListener('playing', () => {
          everPlayed = true;
          spinner.style.display = 'none';
          srvOk(att);
        });
        video.addEventListener('waiting', () => { if (everPlayed && !stale()) spinner.style.display = 'block'; });
        let hlsRef = null;
        const hlsUi = attachCustomPlayer(video, title, {
          liveEdge: () => (hlsRef && isFinite(hlsRef.liveSyncPosition) ? hlsRef.liveSyncPosition : NaN),
          recover: (attempt) => {
            if (!hlsRef) return;
            if (attempt % 2 === 0) { try { hlsRef.recoverMediaError(); } catch (e) { } }
            try { hlsRef.startLoad(); } catch (e) { }
          },
          onStallFatal: () => fail('hls-stall', 'تجمّد البث رغم محاولات الاسترداد')
        });

        // المتصفح منع التشغيل التلقائي (البث جاهز لكنه متوقف بانتظار المشاهد) ⇒ ليس فشلًا
        srvArm(att, SRV_START_TIMEOUT, () => video.paused && video.readyState >= 2);

        loadHls().then(() => {
          if (stale()) return;
          if (window.Hls && Hls.isSupported()) {
            // v2.65: مخزون أمان 30-45 ثانية لمقاطع خادمنا (4 ثوانٍ) بدل إعدادات شبه افتراضية
            // توقف الصورة عند تأخير قليل؛ التأخر عن الحي نحو 24 ثانية مقايضة مقصودة للسلاسة.
            const h = new Hls({
              backBufferLength: 30,
              liveDurationInfinity: true,
              lowLatencyMode: false,
              maxBufferLength: 45,
              maxMaxBufferLength: 90,
              maxBufferSize: 60 * 1000 * 1000,
              maxBufferHole: 0.5,
              liveSyncDurationCount: 6,
              liveMaxLatencyDurationCount: 12,
              startFragPrefetch: true,
              capLevelToPlayerSize: true,
              manifestLoadingTimeOut: 12000, manifestLoadingMaxRetry: 4,
              manifestLoadingRetryDelay: 1000, manifestLoadingMaxRetryTimeout: 8000,
              levelLoadingTimeOut: 12000, levelLoadingMaxRetry: 6,
              levelLoadingRetryDelay: 1000, levelLoadingMaxRetryTimeout: 8000,
              fragLoadingTimeOut: 20000, fragLoadingMaxRetry: 8,
              fragLoadingRetryDelay: 1000, fragLoadingMaxRetryTimeout: 8000
            });
            hlsPlayer = h;
            hlsRef = h;
            let mediaTries = 0, netTries = 0;
            const paintQualities = () => {
              if (!hlsUi || !h.levels) return;
              hlsUi.setQualities(
                h.levels.map((lv, i) => ({ label: (lv.height ? lv.height + 'p' : Math.round((lv.bitrate || 0) / 1000) + 'k'), value: i })),
                h.autoLevelEnabled ? -1 : h.currentLevel,
                (v) => { h.currentLevel = v; setTimeout(paintQualities, 300); });
            };
            h.on(Hls.Events.MANIFEST_PARSED, () => { paintQualities(); if (!stale()) hlsAutoplay(video, att, spinner); });
            h.on(Hls.Events.LEVEL_SWITCHED, paintQualities);
            // كل مقطع يُضاف بنجاح يعني أن البث سليم: نُصفّر عدّادات الإصلاح حتى تبقى متاحة لأعطال لاحقة
            h.on(Hls.Events.FRAG_BUFFERED, () => { mediaTries = 0; netTries = 0; const m = document.getElementById('playerMsg'); if (m && /إعادة الاتصال/.test(m.textContent)) clearPlayerMsg(); });
            h.on(Hls.Events.ERROR, (_e, d) => {
              if (!d || !d.fatal || h !== hlsPlayer || stale()) return;
              const code = d.response && d.response.code;
              const detail = d.details + (code ? ' / HTTP ' + code : '');
              if (HLS_CODEC_DEAD[d.details]) { fail('hls-codec', 'المتصفح لا يدعم ترميز هذا البث (' + d.details + ')'); return; }
              if (d.type === Hls.ErrorTypes.MEDIA_ERROR && mediaTries < 3) {
                // المحاولة الأولى: إصلاح مباشر؛ الثانية: تبديل ترميز الصوت ثم الإصلاح (توصية hls.js)
                if (mediaTries++ === 1) h.swapAudioCodec();
                h.recoverMediaError();
                return;
              }
              // v2.65: استرداد شبكة متكرر بفواصل متزايدة قبل إعلان الفشل أو تبديل السيرفر
              if (d.type === Hls.ErrorTypes.NETWORK_ERROR && everPlayed && netTries < 6 && !(code >= 400 && code < 500)) {
                const delay = Math.min(8000, 1000 * Math.pow(2, netTries));
                netTries++;
                showPlayerMsg('انقطع البث لحظيًا — إعادة الاتصال…');
                setTimeout(() => { if (h === hlsPlayer && !stale()) h.startLoad(); }, delay);
                return;
              }
              fail('hls-error', detail);
            });
            h.attachMedia(video);
            h.loadSource(url);
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = url;                                   // Safari/iOS: تشغيل HLS الأصلي
            video.onloadedmetadata = () => { if (!stale()) hlsAutoplay(video, att, spinner); };
            video.onerror = () => {
              const e = video.error;
              fail('hls-native', 'خطأ في التشغيل الأصلي' + (e ? ' (code ' + e.code + ')' : ''));
            };
          } else {
            fail('hls-unsupported', 'المتصفح لا يدعم تشغيل HLS');
          }
        }).catch((e) => {
          console.error('hls.js load failed', e);
          fail('hls-load', 'تعذّر تحميل مشغّل HLS');
        });
      } else {
        // Iframe fallback
        playerDiv.remove(); // Remove the div so iframe takes space

        const iframe = document.createElement('iframe');
        // صفحات elahmad: لا نضع sandbox إطلاقًا — سكربت unsandbox في صفحة المصدر
        // يكتشف وجود خاصية sandbox على وسم الـ iframe ويعرض نافذة تحذير
        // "The sandbox attribute is not allowed on the <iframe> tag" عند كل تشغيل،
        // وبعض صفحاتهم قد ترفض إكمال التشغيل داخل إطار مقيّد.
        // الثمن المقبول: قد تظهر نوافذ/إعلانات صفحة المصدر نفسها كما في موقعهم الأصلي.
        // صفحات elahmad: نضمن إرسال Referer (أصل موقعنا) صراحة — سكربت في صفحة المصدر
        // يعرض غطاء "Access Denied / Enable Referrer" ويعطّل المشاهدة إن كانت الصفحة
        // داخل إطار وكان document.referrer فارغًا (يحدث مع متصفحات/إعدادات تحجب الـ Referer).
        if (isElahmadPage(url)) {
          iframe.referrerPolicy = 'origin-when-cross-origin';
        }
        iframe.title = title;
        iframe.src = url;
        iframe.allow = isElahmadPage(url)
          ? 'autoplay; fullscreen; picture-in-picture; encrypted-media'
          : 'autoplay; fullscreen; picture-in-picture';
        iframe.allowFullscreen = true;
        // مطابقة إعدادات الموقع المرجعي لمضيف syria-player (بقية الـ iframes لا تتأثر)
        if (/^https?:\/\/([^\/]+\.)?syria-player\.info\//i.test(url)) {
          iframe.referrerPolicy = 'no-referrer';
          iframe.allow = 'autoplay; encrypted-media; fullscreen; screen-wake-lock';
          // تمت إزالة sandbox هنا: صفحة syria-player ترفض العمل داخل iframe مقيّد
        }
        // v2.43: صفحات SNRT/easybroadcast (القنوات المغربية) تضع الفيديو 16:9 أعلى
        // صفحة الإطار وبقيتها خلفية فارغة، ولا يمكن تنسيق داخل إطار موقع آخر.
        // الحل: حاوية الإطار نفسها 16:9 موسّطة عموديًا على الهاتف، فيملأ المشغّل
        // عرض الشاشة كاملًا دون قصّ ودون فراغ داكن أسفله.
        if (/^https?:\/\/([^\/]+\.)?easybroadcast\.io\//i.test(url)) {
          container.classList.add('fit-169');
        }
        iframe.onload = () => { spinner.style.display = 'none'; srvOk(att); };
        iframe.onerror = () => { srvFail(att, 'iframe-error', 'تعذّر تحميل صفحة الإطار'); };
        container.appendChild(iframe);
        srvArm(att, SRV_IFRAME_TIMEOUT);   // لا يمكن مراقبة محتوى الإطار الخارجي؛ نراقب فقط تأخر حدث التحميل
      }

      modal.hidden = false;
      window.dispatchEvent(new CustomEvent('pita:modal-open'));
    }

    function closeModal() {
      // v2.39: إغلاق المشغّل يخرج من ملء الشاشة كليًا (المسرح و/أو إطار المصدر المتداخل)،
      // وإلا بقيت شبكة القنوات في ملء شاشة بلا زر خروج ظاهر.
      (function exitAllFullscreen(tries) {
        if (!document.fullscreenElement || tries <= 0) return;
        var p;
        try { p = document.exitFullscreen(); } catch (e) { return; }
        if (p && p.then) p.then(function () { exitAllFullscreen(tries - 1); }, function () {});
        else setTimeout(function () { exitAllFullscreen(tries - 1); }, 60);
      })(4);
      try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
      srvReset();   // إيقاف مؤقتات/محاولات التحويل المرتبطة بالقناة
      captureCancel();   // إلغاء أي التقاط جارٍ؛ الرابط الملتقط لا يُحفظ في أي مكان
      const modal = document.getElementById('videoModal');
      const container = document.getElementById('playerContainer');
      const spinner = document.getElementById('loadingSpinner');

      // Hide spinner first
      if (spinner) {
        spinner.style.display = 'none';
      }

      destroyTsPlayer();
      destroyHlsPlayer();
      destroyDashPlayer();
      destroyClearKeyPlayer();
      destroyCustomPlayerUi();
      clearPlayerMsg();
      if (container) container.classList.remove('matches-mode');
      if (container) container.classList.remove('fit-169');

      container.querySelectorAll('.open-source-btn').forEach((b) => b.remove());
      // Remove iframe if exists
      const iframe = container.querySelector('iframe');
      if (iframe) {
        iframe.src = 'about:blank';
        iframe.remove();
      }
      const railList = document.getElementById('theaterRailList');
      if (railList) railList.textContent = '';
      const railSearch = document.getElementById('theaterRailSearch');
      if (railSearch) railSearch.value = '';
      zapPinned = false;
      clearCastState();
      setTheaterRail(false);


      // Clean up only the player div, not the entire container
      const oldPlayerDiv = document.getElementById('playerElement');
      if (oldPlayerDiv) {
        oldPlayerDiv.remove();
      }

      // Re-add fresh player div
      const playerDiv = document.createElement('div');
      playerDiv.id = 'playerElement';
      container.appendChild(playerDiv);

      const wasOpen = !modal.hidden;
      modal.hidden = true;
      if (wasOpen) window.dispatchEvent(new CustomEvent('pita:modal-close'));
    }

    window.__PITA_CLOSE_MODAL_RAW = closeModal;
    window.closeModal = closeModal;

    // Close modal on outside click
    document.getElementById('videoModal').addEventListener('click', function (e) {
      if (e.target === this) {
        closeModal();
      }
    });

    // Initialize
    filterCategory('home', { noScroll: true, keepHash: true });
    filterSub('algerian');
    srvInit();

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then((registration) => {
            console.log('Service Worker registered successfully:', registration.scope);
          })
          .catch((error) => {
            console.log('Service Worker registration failed:', error);
          });
      });
    }

/* ===== المفضلة والسجل والبطل وإدارة نافذة المشغل ===== */
(function () {
  'use strict';
  var metaApi = window.__PITA_META;
  if (!metaApi) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function validIds(value) {
    if (!Array.isArray(value)) return [];
    var seen = Object.create(null);
    return value.filter(function (id) {
      if (typeof id !== 'string' || !metaApi.byId[id] || seen[id]) return false;
      seen[id] = true;
      return true;
    });
  }
  /* معرّفات محفوظة لقنوات لم تصل بعد (مخصصة من الوركر، أو معطّلة مؤقتًا
     بالمراقبة) تبقى في القائمة وتظهر عند وصولها، بدل حذفها عند الإقلاع.
     العرض والعدّادات تصفّي بـ byId في كل مكان. */
  function storedIds(value) {
    if (!Array.isArray(value)) return [];
    var seen = Object.create(null);
    return value.filter(function (id) {
      if (typeof id !== 'string' || !id || seen[id]) return false;
      seen[id] = true;
      return true;
    }).slice(0, 500);
  }
  function migrateFavorites() {
    var stored = pitaStorageGet('pita_favorites_v2', null);
    if (Array.isArray(stored)) {
      pitaStorageRemove('pita_favs');
      return storedIds(stored);
    }
    var legacy = pitaStorageGet('pita_favs', []);
    var migrated = [];
    if (Array.isArray(legacy)) {
      var byLegacy = Object.create(null);
      metaApi.list.forEach(function (meta) { byLegacy[meta.legacyOnclick] = meta.id; });
      migrated = validIds(legacy.map(function (key) { return byLegacy[key]; }));
    }
    pitaStorageSet('pita_favorites_v2', migrated);
    pitaStorageRemove('pita_favs');
    return migrated;
  }
  function migrateHistory() {
    var stored = pitaStorageGet('pita_history_v2', null);
    var legacy = pitaStorageGet('pita_last', null);
    var history = [];
    if (Array.isArray(stored)) {
      var seen = Object.create(null);
      history = stored.filter(function (entry) {
        if (!entry || typeof entry.id !== 'string' || !entry.id || seen[entry.id]) return false;
        seen[entry.id] = true;
        return true;
      }).map(function (entry) {
        var meta = metaApi.byId[entry.id];
        return {
          id: entry.id,
          title: meta ? meta.title : (typeof entry.title === 'string' ? entry.title : entry.id),
          at: Number(entry.at) || 0
        };
      }).slice(0, 24);
    } else if (legacy && typeof legacy.t === 'string' && metaApi.byTitle[legacy.t]) {
      var meta = metaApi.byTitle[legacy.t];
      history = [{ id: meta.id, title: meta.title, at: Date.now() }];
      pitaStorageSet('pita_history_v2', history);
    }
    /* النسخة القديمة كانت تحفظ رابط البث نفسه؛ نحذفها بعد ترحيل الاسم فقط. */
    pitaStorageRemove('pita_last');
    return history;
  }

  var favorites = migrateFavorites();
  var watchHistory = migrateHistory();
  var featuredId = null;
  var featuredIsDefault = false;
  var playedSinceLoad = false;
  var sharedChannelId = null;
  var toastTimer = null;

  function showToast(message, duration) {
    var toast = $('#toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(function () { toast.hidden = true; }, duration || 3200);
  }
  window.__PITA_TOAST = showToast;

  var deferredInstallPrompt = null;
  function isInstalledDisplay() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function syncInstallButtons() {
    var installed = isInstalledDisplay();
    $$('.js-install-app').forEach(function (btn) {
      btn.hidden = installed;
      btn.classList.toggle('ready', !!deferredInstallPrompt);
    });
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    syncInstallButtons();
  });
  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    syncInstallButtons();
    showToast('تم تثبيت تطبيق PITA TV بنجاح.');
  });
  $$('.js-install-app').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      if (deferredInstallPrompt) {
        var promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        syncInstallButtons();
        try {
          await promptEvent.prompt();
          var choice = await promptEvent.userChoice;
          if (!choice || choice.outcome !== 'accepted') showToast('لم يتم التثبيت. يمكنك المحاولة لاحقًا من زر التثبيت أو قائمة المتصفح.', 5200);
        } catch (e) {
          showToast('تعذّر فتح نافذة التثبيت الآن. جرّب قائمة المتصفح ثم «تثبيت التطبيق».', 5600);
        }
        return;
      }
      var ua = navigator.userAgent || '';
      if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
        showToast('للتثبيت على آيفون: اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».', 6500);
      } else if (/Android/i.test(ua)) {
        showToast('للتثبيت: افتح قائمة Chrome ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 6500);
      } else {
        showToast('للتثبيت: اختر أيقونة التثبيت في شريط العنوان أو «تثبيت PITA TV» من قائمة المتصفح.', 6500);
      }
    });
  });
  syncInstallButtons();

  function isFavorite(id) { return favorites.indexOf(id) > -1; }
  function syncFavorites() {
    $$('.fav-btn[data-fav-id]').forEach(function (btn) {
      var meta = metaApi.byId[btn.dataset.favId];
      var on = isFavorite(btn.dataset.favId);
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (meta) btn.setAttribute('aria-label', (on ? 'إزالة ' : 'إضافة ') + meta.name + (on ? ' من المفضلة' : ' إلى المفضلة'));
    });
    var heroFav = $('#heroFav');
    if (heroFav && featuredId) {
      var heroOn = isFavorite(featuredId);
      heroFav.classList.toggle('on', heroOn);
      heroFav.setAttribute('aria-pressed', heroOn ? 'true' : 'false');
    }
    var modalFav = $('#modalFav');
    if (modalFav && window.__PITA_CURRENT_ID) {
      var modalOn = isFavorite(window.__PITA_CURRENT_ID);
      modalFav.classList.toggle('on', modalOn);
      modalFav.setAttribute('aria-pressed', modalOn ? 'true' : 'false');
      modalFav.setAttribute('aria-label', modalOn ? 'إزالة القناة من المفضلة' : 'إضافة القناة إلى المفضلة');
    }
    var visibleFavs = favorites.filter(function (id) { return !!metaApi.byId[id]; }).length;
    var visibleHistory = watchHistory.filter(function (entry) { return !!metaApi.byId[entry.id]; }).length;
    if (window.__PITA_UPDATE_NAV_COUNTS) window.__PITA_UPDATE_NAV_COUNTS(visibleFavs, visibleHistory);
    var favsCount = $('#favsCount');
    if (favsCount) favsCount.textContent = visibleFavs ? visibleFavs + ' قناة' : '';
  }
  window.__PITA_SYNC_FAVORITES = syncFavorites;

  function renderPersonal() {
    var favGrid = $('#favs-grid');
    var favEmpty = $('#favs-empty');
    if (favGrid) {
      favGrid.textContent = '';
      favorites.forEach(function (id) {
        var meta = metaApi.byId[id];
        if (meta) favGrid.appendChild(metaApi.makeCard(meta, 'favs'));
      });
    }
    if (favEmpty) favEmpty.hidden = favorites.some(function (id) { return !!metaApi.byId[id]; });

    var historyGrid = $('#history-grid');
    var historyEmpty = $('#history-empty');
    if (historyGrid) {
      historyGrid.textContent = '';
      watchHistory.forEach(function (entry) {
        var meta = metaApi.byId[entry.id];
        if (meta) historyGrid.appendChild(metaApi.makeCard(meta, 'history'));
      });
    }
    if (historyEmpty) historyEmpty.hidden = watchHistory.some(function (entry) { return !!metaApi.byId[entry.id]; });
    var clearHistory = $('#clearHistory');
    if (clearHistory) clearHistory.hidden = !watchHistory.some(function (entry) { return !!metaApi.byId[entry.id]; });

    var personal = $('#personal-rails');
    if (personal) {
      personal.textContent = '';
      var visibleHistoryMetas = watchHistory.map(function (entry) { return metaApi.byId[entry.id]; }).filter(Boolean);
      if (visibleHistoryMetas.length) {
        personal.appendChild(metaApi.makeRail(
          'تابع المشاهدة',
          visibleHistoryMetas.slice(0, 12),
          'history',
          function () { window.filterCategory('history'); },
          visibleHistoryMetas.length
        ));
      }
      var visibleFavMetas = favorites.map(function (id) { return metaApi.byId[id]; }).filter(Boolean);
      if (visibleFavMetas.length) {
        personal.appendChild(metaApi.makeRail(
          'مفضلتك',
          visibleFavMetas.slice(0, 12),
          'favs',
          function () { window.filterCategory('favs'); },
          visibleFavMetas.length
        ));
      }
    }
    syncFavorites();
  }
  function firstOrderedAlgerian() {
    var items = metaApi.orderedForGroup
      ? metaApi.orderedForGroup('algerian')
      : metaApi.list.filter(function (meta) { return meta.groups.indexOf('algerian') > -1; });
    return items[0] || metaApi.list[0] || null;
  }
  window.__PITA_RENDER_PERSONAL = function () {
    renderPersonal();
    if (featuredId && !metaApi.byId[featuredId] && metaApi.list.length) {
      var fallback = firstOrderedAlgerian();
      if (fallback) {
        setFeatured(fallback.id, 'اختيار PITA TV');
        featuredIsDefault = true;
      }
    }
  };
  /* بعد دمج التحكم تظهر المخصصة في المفضلة والسجل، ويتبع البطل الافتراضي
     أول القسم الجزائري بترتيبه الجديد أو القناة المُشاركة إن كانت مخصصة،
     ما لم يكن المشاهد قد شغّل قناة بنفسه منذ فتح الصفحة. */
  window.addEventListener('pita:control-applied', function () {
    watchHistory.forEach(function (entry) {
      var meta = metaApi.byId[entry.id];
      if (meta) entry.title = meta.title;
    });
    renderPersonal();
    if (playedSinceLoad) return;
    if (sharedChannelId && metaApi.byId[sharedChannelId]) {
      if (featuredId !== sharedChannelId) {
        setFeatured(sharedChannelId, 'قناة مُشاركة معك', 'اضغط «تشغيل الآن» لمشاهدة القناة التي وصلتك عبر الرابط.');
      }
      featuredIsDefault = false;
      return;
    }
    if (featuredIsDefault && watchHistory.length && metaApi.byId[watchHistory[0].id]) {
      setFeatured(watchHistory[0].id, 'آخر ما شاهدت', 'تابع من حيث توقفت، أو اكتشف قنوات قريبة من اختيارك الأخير.');
      featuredIsDefault = false;
      return;
    }
    if (featuredId && !metaApi.byId[featuredId]) {
      var fallback = firstOrderedAlgerian();
      if (fallback) {
        setFeatured(fallback.id, 'اختيار PITA TV');
        featuredIsDefault = true;
      }
      return;
    }
    if (featuredIsDefault) {
      var first = firstOrderedAlgerian();
      if (first && first.id !== featuredId) setFeatured(first.id, 'اختيار PITA TV');
    }
  });
  function toggleFavorite(id) {
    var meta = metaApi.byId[id];
    if (!meta) return;
    var index = favorites.indexOf(id);
    if (index > -1) {
      favorites.splice(index, 1);
      showToast('أُزيلت «' + meta.name + '» من المفضلة.');
    } else {
      favorites.unshift(id);
      showToast('أُضيفت «' + meta.name + '» إلى المفضلة.');
    }
    pitaStorageSet('pita_favorites_v2', favorites);
    renderPersonal();
  }
  function recordHistory(id) {
    var meta = metaApi.byId[id];
    if (!meta) return;
    watchHistory = [{ id: id, title: meta.title, at: Date.now() }].concat(
      watchHistory.filter(function (entry) { return entry.id !== id; })
    ).slice(0, 24);
    pitaStorageSet('pita_history_v2', watchHistory);
    renderPersonal();
  }

  function setFeatured(id, kicker, sub) {
    var meta = metaApi.byId[id] || metaApi.list[0];
    if (!meta) return;
    featuredId = meta.id;
    var title = $('#heroTitle');
    var metaEl = $('#heroMeta');
    var kickerEl = $('#heroKicker');
    var subEl = $('#heroSub');
    var avatar = $('#heroAvatar');
    if (title) title.textContent = meta.name;
    if (kickerEl) kickerEl.textContent = kicker || 'اختيار PITA TV';
    if (subEl && sub) subEl.textContent = sub;
    if (metaEl) {
      var groups = meta.groups.map(function (g) { return metaApi.GROUP_LABELS[g] || g; }).join(' · ');
      metaEl.textContent = groups + (meta.serverCount > 1 ? ' · ' + meta.serverCount + ' سيرفرات بديلة' : ' · بث مباشر');
    }
    if (avatar) {
      avatar.textContent = '';
      avatar.style.background = 'linear-gradient(145deg,color-mix(in srgb,var(--g-' + meta.groups[0] + ', var(--green)) 82%,#fff),var(--g-' + meta.groups[0] + ', var(--green)))';
      if (meta.logo) {
        var img = document.createElement('img');
        img.src = meta.logo;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.onerror = function () { avatar.textContent = metaApi.initials(meta.name); };
        avatar.appendChild(img);
      } else if (meta.icon) {
        avatar.appendChild(metaApi.svgIcon(meta.icon));
      } else {
        avatar.textContent = metaApi.initials(meta.name);
      }
    }
    syncFavorites();
  }

  document.addEventListener('click', function (e) {
    var fav = e.target.closest && e.target.closest('.fav-btn[data-fav-id]');
    if (!fav) return;
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(fav.dataset.favId);
  }, true);

  var heroPlay = $('#heroPlay');
  if (heroPlay) heroPlay.addEventListener('click', function () {
    if (featuredId) metaApi.playById(featuredId, heroPlay);
  });
  var heroFav = $('#heroFav');
  if (heroFav) heroFav.addEventListener('click', function () {
    if (featuredId) toggleFavorite(featuredId);
  });
  var clearHistory = $('#clearHistory');
  if (clearHistory) clearHistory.addEventListener('click', function () {
    watchHistory = [];
    pitaStorageSet('pita_history_v2', watchHistory);
    renderPersonal();
    showToast('تم مسح سجل المشاهدة من هذا الجهاز.');
  });

  var modal = $('#videoModal');
  var modalWasOpen = false;
  var modalHistoryPushed = false;
  var closingFromPopstate = false;
  var modalTrigger = null;

  function isModalOpen() { return !!(modal && !modal.hidden); }
  function updatePipButton() {
    var btn = $('#modalPip');
    var video = $('#playerContainer video');
    if (!btn) return;
    btn.hidden = !(video && document.pictureInPictureEnabled && typeof video.requestPictureInPicture === 'function');
  }
  function focusModal() {
    var close = $('#modalClose');
    if (close) close.focus({ preventScroll: true });
  }
  window.addEventListener('pita:channel-play', function (e) {
    var detail = e.detail || {};
    modalTrigger = detail.trigger || document.activeElement || null;
    if (detail.id) {
      playedSinceLoad = true;
      featuredIsDefault = false;
      recordHistory(detail.id);
      setFeatured(detail.id, 'آخر ما شاهدت', 'تابع من حيث توقفت، أو اكتشف قنوات قريبة من اختيارك الأخير.');
    }
    syncFavorites();
  });
  window.addEventListener('pita:modal-open', function () {
    document.body.style.overflow = 'hidden';
    if (!modalWasOpen) {
      modalWasOpen = true;
      try {
        if (!(history.state && history.state.pitaModal)) {
          history.pushState({ pitaModal: 1 }, '');
          modalHistoryPushed = true;
        }
      } catch (e) { /* ignore */ }
      requestAnimationFrame(focusModal);
    }
    syncFavorites();
    updatePipButton();
  });
  window.addEventListener('pita:modal-close', function () {
    document.body.style.overflow = '';
    var wasOpen = modalWasOpen;
    modalWasOpen = false;
    if (wasOpen && modalHistoryPushed && !closingFromPopstate && history.state && history.state.pitaModal) {
      modalHistoryPushed = false;
      try { history.back(); } catch (e) { /* ignore */ }
    } else if (closingFromPopstate) {
      modalHistoryPushed = false;
    }
    closingFromPopstate = false;
    if (wasOpen && modalTrigger && document.contains(modalTrigger)) {
      modalTrigger.focus({ preventScroll: true });
    }
    updatePipButton();
  });
  window.addEventListener('popstate', function () {
    if (isModalOpen()) {
      closingFromPopstate = true;
      if (typeof window.__PITA_CLOSE_MODAL_RAW === 'function') window.__PITA_CLOSE_MODAL_RAW();
    }
  });

  var modalClose = $('#modalClose');
  if (modalClose) modalClose.addEventListener('click', function () { window.closeModal(); });
  var modalFav = $('#modalFav');
  if (modalFav) modalFav.addEventListener('click', function () {
    if (window.__PITA_CURRENT_ID) toggleFavorite(window.__PITA_CURRENT_ID);
  });
  var modalShare = $('#modalShare');
  if (modalShare) modalShare.addEventListener('click', async function () {
    var meta = metaApi.byId[window.__PITA_CURRENT_ID];
    var url = new URL(window.location.href);
    url.hash = '';
    if (meta) url.searchParams.set('channel', meta.id);
    var shareData = {
      title: meta ? meta.name + ' — PITA DZ TV' : 'PITA DZ TV',
      text: meta ? 'شاهد ' + meta.name + ' مباشرة على PITA DZ TV' : 'PITA DZ TV',
      url: url.toString()
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        showToast('نُسخ رابط القناة.');
      } else {
        showToast('انسخ رابط الصفحة من شريط العنوان لمشاركة القناة.');
      }
    } catch (e) {
      if (!e || e.name !== 'AbortError') showToast('تعذّرت المشاركة الآن.');
    }
  });
  var modalCast = $('#modalCast');
  if (modalCast) modalCast.addEventListener('click', function () {
    var result = window.__PITA_CAST_TO_WVC ? window.__PITA_CAST_TO_WVC() : { ok: false, reason: 'unavailable' };
    if (result.ok) showToast('جارٍ فتح Web Video Caster…');
    else if (result.reason === 'desktop') showToast('إرسال البث إلى Web Video Caster يعمل من الهاتف بعد تثبيت التطبيق.');
    else showToast('لا يوجد رابط بث جاهز للإرسال في هذه القناة.');
  });
  async function lockLandscapeOrientation() {
    var touchDevice = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (!touchDevice || !screen.orientation || !screen.orientation.lock) return;
    try { await screen.orientation.lock('landscape'); } catch (e) { /* بعض المتصفحات تمنع قفل الاتجاه */ }
  }
  function unlockOrientation() {
    try {
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
    } catch (e) { /* ignore */ }
  }
  var theaterElement = $('.modal-content.theater');
  var controlsHideTimer = null;
  var suppressPlayerClick = false;
  function theaterPanelOpen() {
    var panel = $('#serversPanel');
    var rail = $('#theaterRail');
    return !!((panel && panel.classList.contains('open')) || (rail && rail.classList.contains('is-open')));
  }
  function scheduleControlsHide() {
    clearTimeout(controlsHideTimer);
    if (!theaterElement || !theaterElement.classList.contains('is-fullscreen')) return;
    controlsHideTimer = setTimeout(function () {
      if (!theaterElement.classList.contains('is-fullscreen')) return;
      var keyboardFocus = document.activeElement && document.activeElement.closest && document.activeElement.closest('.modal-header,.srv-panel,.theater-rail') && document.activeElement.matches(':focus-visible');
      if (theaterPanelOpen() || keyboardFocus) {
        scheduleControlsHide();
        return;
      }
      theaterElement.classList.add('controls-hidden');
    }, 2600);
  }
  function revealTheaterControls() {
    if (!theaterElement) return;
    theaterElement.classList.remove('controls-hidden');
    scheduleControlsHide();
  }
  function syncFullscreenUi() {
    if (!theaterElement) return;
    var active = document.fullscreenElement === theaterElement;
    theaterElement.classList.toggle('is-fullscreen', active);
    if (active) revealTheaterControls();
    else {
      clearTimeout(controlsHideTimer);
      theaterElement.classList.remove('controls-hidden');
    }
  }
  if (theaterElement) {
    ['pointermove', 'wheel', 'touchstart'].forEach(function (type) {
      theaterElement.addEventListener(type, revealTheaterControls, { passive: true });
    });
    theaterElement.addEventListener('pointerdown', function () {
      if (theaterElement.classList.contains('is-fullscreen') && theaterElement.classList.contains('controls-hidden')) suppressPlayerClick = true;
      revealTheaterControls();
    }, true);
    theaterElement.addEventListener('click', function (e) {
      if (!suppressPlayerClick) return;
      suppressPlayerClick = false;
      if (!e.target.closest('button,a,input,.srv-panel,.theater-rail')) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    theaterElement.addEventListener('focusin', revealTheaterControls);
    theaterElement.addEventListener('focusout', scheduleControlsHide);
  }
  document.addEventListener('fullscreenchange', function () {
    syncFullscreenUi();
    if (document.fullscreenElement) {
      lockLandscapeOrientation();
      // v2.39: إن أُغلق المشغّل وبقي ملء شاشة (خروج من إطار المصدر إلى المسرح) اخرج كليًا.
      var modal = document.getElementById('videoModal');
      if (modal && modal.hidden) {
        try { document.exitFullscreen(); } catch (e) { /* ignore */ }
      }
    } else unlockOrientation();
  });
  var modalFullscreen = $('#modalFullscreen');
  if (modalFullscreen) modalFullscreen.addEventListener('click', async function () {
    try {
      if (document.fullscreenElement) {
        unlockOrientation();
        await document.exitFullscreen();
      } else {
        var theater = $('.modal-content.theater');
        if (theater && theater.requestFullscreen) {
          await theater.requestFullscreen();
          syncFullscreenUi();
          if (theaterElement) {
            theaterElement.classList.add('is-fullscreen');
            revealTheaterControls();
          }
          await lockLandscapeOrientation();
        }
      }
    } catch (e) { showToast('ملء الشاشة غير متاح في هذا المتصفح.'); }
  });
  var modalPip = $('#modalPip');
  if (modalPip) modalPip.addEventListener('click', async function () {
    var video = $('#playerContainer video');
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (video && video.requestPictureInPicture) await video.requestPictureInPicture();
    } catch (e) { showToast('النافذة المصغرة غير متاحة لهذا البث.'); }
  });
  var playerContainer = $('#playerContainer');
  if (playerContainer && window.MutationObserver) {
    new MutationObserver(updatePipButton).observe(playerContainer, { childList: true, subtree: false });
  }

  document.addEventListener('keydown', function (e) {
    if (!isModalOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      window.closeModal();
      return;
    }
    if (e.key === 'Tab') {
      var focusable = $$('#videoModal button:not([hidden]):not([disabled]), #videoModal a[href], #videoModal video, #videoModal iframe')
        .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (/input|textarea|select/i.test((e.target && e.target.tagName) || '') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      if (window.__PITA_ZAP_CHANNEL) window.__PITA_ZAP_CHANNEL(e.key === 'PageDown' ? 1 : -1);
      return;
    }
    var key = String(e.key || '').toLowerCase();
    var video = $('#playerContainer video');
    if (key === 'f') { e.preventDefault(); if (modalFullscreen) modalFullscreen.click(); }
    else if (key === 'p') { e.preventDefault(); if (modalPip && !modalPip.hidden) modalPip.click(); }
    else if (key === 'c') { e.preventDefault(); var castBtn = $('#modalCast'); if (castBtn && !castBtn.disabled) castBtn.click(); }
    else if (key === 'm' && video) { e.preventDefault(); video.muted = !video.muted; }
    else if (key === 'k' && video) {
      e.preventDefault();
      if (video.paused) video.play().catch(function () { /* ignore */ });
      else video.pause();
    }
  });

  renderPersonal();
  var params = new URLSearchParams(window.location.search);
  var sharedId = params.get('channel');
  sharedChannelId = sharedId;
  var hashCategory = String(window.location.hash || '').replace(/^#/, '');
  if (sharedId && metaApi.byId[sharedId]) {
    setFeatured(sharedId, 'قناة مُشاركة معك', 'اضغط «تشغيل الآن» لمشاهدة القناة التي وصلتك عبر الرابط.');
    window.filterCategory('home', { noScroll: true, keepHash: true });
    showToast('القناة المُشاركة جاهزة في أعلى الصفحة.');
  } else if (watchHistory.length && metaApi.byId[watchHistory[0].id]) {
    setFeatured(watchHistory[0].id, 'آخر ما شاهدت', 'تابع من حيث توقفت، أو اكتشف قنوات قريبة من اختيارك الأخير.');
    if (hashCategory && document.getElementById(hashCategory)) window.filterCategory(hashCategory, { noScroll: true, keepHash: true });
  } else {
    var firstAlgerian = metaApi.list.find(function (meta) { return meta.groups.indexOf('algerian') > -1; }) || metaApi.list[0];
    if (firstAlgerian) {
      setFeatured(firstAlgerian.id, 'اختيار PITA TV');
      featuredIsDefault = true;
    }
    if (hashCategory && document.getElementById(hashCategory)) window.filterCategory(hashCategory, { noScroll: true, keepHash: true });
  }
  syncFavorites();
  updatePipButton();
})();



/* ===== مباريات اليوم v1.8: تبويب داخل قسم المباريات ===== */
(function () {
  'use strict';
  var API = 'https://pita-proxy.khaled26101992.workers.dev/live/';
  var pane = document.getElementById('liveScoresPane');
  if (!pane) return;
  var listEl = document.getElementById('liveScoresList');
  var msgEl = document.getElementById('liveScoresMsg');
  var searchEl = document.getElementById('liveScoresSearch');
  var filterEl = document.getElementById('liveScoresFilter');
  var updatedEl = document.getElementById('liveScoresUpdated');
  var namesLangEl = document.getElementById('liveScoresNamesLang');
  // v2.14 قرار خالد: لغة أسماء الأندية والدوريات خيار مستقل عن لغة
  // الواجهة، محفوظ في localStorage ويُستعاد عند كل دخول، افتراضيه العربية.
  var NAMES_LANG_KEY = 'pita_names_lang';
  var namesLang = 'ar';
  try {
    var savedNamesLang = localStorage.getItem(NAMES_LANG_KEY);
    if (savedNamesLang === 'ar' || savedNamesLang === 'en' || savedNamesLang === 'fr')
      namesLang = savedNamesLang;
  } catch (e) { /* تخزين غير متاح: الافتراضي العربية */ }
  if (namesLangEl) namesLangEl.value = namesLang;
  var LEAGUE_NAMES = {
    'esp.1': ['La Liga', 'La Liga'], 'eng.1': ['Premier League', 'Premier League'],
    'fra.1': ['Ligue 1', 'Ligue 1'], 'ita.1': ['Serie A', 'Serie A'],
    'ger.1': ['Bundesliga', 'Bundesliga'],
    'uefa.champions': ['UEFA Champions League', 'Ligue des champions'],
    'uefa.europa': ['UEFA Europa League', 'Ligue Europa'],
    'uefa.europa.conf': ['UEFA Conference League', 'Ligue Conférence'],
    'esp.copa_del_rey': ['Copa del Rey', 'Coupe du Roi'],
    'eng.fa': ['FA Cup', "Coupe d'Angleterre"],
    'eng.league_cup': ['League Cup', 'Coupe de la Ligue anglaise'],
    'fra.coupe_de_france': ['Coupe de France', 'Coupe de France'],
    'ita.coppa_italia': ['Coppa Italia', "Coupe d'Italie"],
    'ger.dfb_pokal': ['DFB-Pokal', "Coupe d'Allemagne"],
    'esp.super_cup': ['Supercopa de España', "Supercoupe d'Espagne"],
    'eng.charity': ['Community Shield', "Community Shield"],
    'fra.super_cup': ['Trophée des Champions', 'Trophée des Champions'],
    'ita.super_cup': ['Supercoppa Italiana', "Supercoupe d'Italie"],
    'ger.super_cup': ['DFL-Supercup', "Supercoupe d'Allemagne"],
    'uefa.super_cup': ['UEFA Super Cup', "Supercoupe de l'UEFA"],
    'ksa.1': ['Saudi Pro League', "Championnat d'Arabie saoudite"],
    'caf.champions': ['CAF Champions League', "Ligue des champions de la CAF"],
    'caf.confed': ['CAF Confederation Cup', 'Coupe de la Confédération'],
    'afc.champions': ['AFC Champions League', "Ligue des champions de l'AFC"],
    'ksa.kings.cup': ["King's Cup", "Coupe du Roi d'Arabie saoudite"],
    'afc.cup': ['AFC Cup', "Coupe de l'AFC"],
    'fifa.intercontinental_cup': ['FIFA Intercontinental Cup', 'Coupe intercontinentale'],
    'por.1': ['Primeira Liga', 'Championnat du Portugal'],
    'tur.1': ['Süper Lig', 'Championnat de Turquie'],
    'por.taca.portugal': ['Taça de Portugal', 'Coupe du Portugal'],
    'eng.2': ['Championship', 'Championship'],
    'caf.nations': ['Africa Cup of Nations', "Coupe d'Afrique des nations"],
    'fifa.world': ['FIFA World Cup', 'Coupe du monde'],
    'uefa.euro': ['UEFA Euro', "Championnat d'Europe"],
    'uefa.nations': ['UEFA Nations League', 'Ligue des nations'],
    'fifa.worldq.caf': ['World Cup Qualifiers — Africa', 'Éliminatoires Coupe du monde — Afrique'],
    'fifa.worldq.afc': ['World Cup Qualifiers — Asia', 'Éliminatoires Coupe du monde — Asie'],
    'fifa.worldq.uefa': ['World Cup Qualifiers — Europe', 'Éliminatoires Coupe du monde — Europe'],
    'caf.nations_qual': ['AFCON Qualifiers', "Éliminatoires de la CAN"],
    'afc.asian.cup': ['AFC Asian Cup', "Coupe d'Asie"],
    'global.gulf_cup': ['Gulf Cup', 'Coupe du Golfe'],
    'fifa.friendly': ['International Friendlies', 'Matchs amicaux internationaux'],
    'tsdb.4753': ['Algerian Ligue 1', "Championnat d'Algérie"],
    'tsdb.4520': ['Moroccan Botola', 'Botola marocaine'],
    'tsdb.4828': ['Tunisian Ligue 1', 'Championnat de Tunisie'],
    'tsdb.4829': ['Egyptian Premier League', "Championnat d'Égypte"],
    'tsdb.4663': ['Qatar Stars League', 'Championnat du Qatar'],
    'tsdb.5650': ['Saudi Super Cup', "Supercoupe d'Arabie saoudite"],
    'tsdb.4971': ['Emir of Qatar Cup', "Coupe de l'Émir du Qatar"],
    'tsdb.5185': ['Egyptian League Cup', "Coupe de la Ligue égyptienne"],
    'tsdb.5192': ['Qatar QSL Cup', 'Coupe QSL du Qatar'],
    'tsdb.4960': ['Turkish Cup', 'Coupe de Turquie']
  };
  var TEAM_FR = {
    'Algeria': 'Algérie', 'Morocco': 'Maroc', 'Tunisia': 'Tunisie',
    'Egypt': 'Égypte', 'Saudi Arabia': 'Arabie saoudite', 'Qatar': 'Qatar',
    'Iraq': 'Irak', 'Jordan': 'Jordanie', 'United Arab Emirates': 'Émirats arabes unis',
    'Kuwait': 'Koweït', 'Oman': 'Oman', 'Bahrain': 'Bahreïn', 'Libya': 'Libye',
    'Sudan': 'Soudan', 'Mauritania': 'Mauritanie', 'France': 'France',
    'Spain': 'Espagne', 'Germany': 'Allemagne', 'Italy': 'Italie',
    'Portugal': 'Portugal', 'England': 'Angleterre', 'Netherlands': 'Pays-Bas',
    'Belgium': 'Belgique', 'Croatia': 'Croatie', 'Argentina': 'Argentine',
    'Brazil': 'Brésil', 'Senegal': 'Sénégal', 'Nigeria': 'Nigéria',
    'Cameroon': 'Cameroun', 'Mali': 'Mali', "Ivory Coast": "Côte d'Ivoire",
    'Ghana': 'Ghana', 'MC Alger': 'MC Alger', 'CR Belouizdad': 'CR Belouizdad',
    'JS Kabylie': 'JS Kabylie', 'USM Alger': 'USM Alger',
    'Raja Casablanca': 'Raja Casablanca', 'Wydad Casablanca': 'Wydad Casablanca',
    'Club Africain': 'Club Africain', 'Esperance Sportive de Tunis': 'Espérance de Tunis',
    'Espérance de Tunis': 'Espérance de Tunis'
  };
  // v2.46: قاموس عربي احتياطي في الموقع نفسه؛ إن وصل الاسم لاتينيًا
  // من المصدر أو ملف المباريات (مثل Hull City) يظهر «هال سيتي» بالعربية.
  var TEAM_AR = {"Hull City": "هال سيتي", "Hammam-Sousse": "حمام سوسة", "Hammam Sousse": "حمام سوسة", "ES Hammam Sousse": "حمام سوسة", "Al-Khor SC": "الخور", "Al Khor": "الخور", "Al-Khor": "الخور", "Al-Waab": "الوعب", "Al Waab": "الوعب", "Union Touarga Sport": "اتحاد تواركة", "RCA Zemamra": "نهضة الزمامرة", "Moghreb Tétouan": "المغرب التطواني", "FAR Rabat": "الجيش الملكي", "Bolton Wanderers": "بولتون", "Leicester City": "ليستر سيتي", "Southampton": "ساوثهامبتون", "Norwich City": "نورويتش", "Middlesbrough": "ميدلزبره", "Sheffield Wednesday": "شيفيلد وينزداي", "Blackburn Rovers": "بلاكبيرن", "Stoke City": "ستوك سيتي", "Swansea City": "سوانزي", "Watford": "واتفورد", "Millwall": "ميلوول", "Preston North End": "بريستون", "Bristol City": "بريستول سيتي", "Queens Park Rangers": "كوينز بارك رينجرز", "QPR": "كوينز بارك رينجرز", "Derby County": "ديربي كاونتي", "Portsmouth": "بورتسموث", "Oxford United": "أكسفورد يونايتد", "Charlton Athletic": "تشارلتون", "Wrexham": "ريكسهام", "Birmingham City": "برمنغهام سيتي", "Ipswich": "إيبسويتش", "Brighton": "برايتون", "Tottenham": "توتنهام", "Wolverhampton": "وولفرهامبتون", "West Ham": "وست هام", "Leeds": "ليدز يونايتد", "Newcastle": "نيوكاسل", "Rennes": "رين", "Stade Rennais": "رين", "Strasbourg": "ستراسبورغ", "Nantes": "نانت", "Angers": "أنجيه", "Auxerre": "أوكسير", "Le Havre": "لوهافر", "Metz": "ميتز", "Paris FC": "باريس إف سي", "Lorient": "لوريان", "Olympique Lyonnais": "ليون", "Olympique de Marseille": "مارسيليا", "AS Monaco": "موناكو", "LOSC Lille": "ليل", "RC Lens": "لانس", "OGC Nice": "نيس", "Toulouse FC": "تولوز", "Stade Brestois": "بريست", "Atlético de Madrid": "أتلتيكو مدريد", "Real Betis Balompié": "ريال بيتيس", "RC Celta": "سيلتا فيغو", "RCD Mallorca": "مايوركا", "RCD Espanyol": "إسبانيول", "CA Osasuna": "أوساسونا", "Deportivo Alavés": "ألافيس", "UD Levante": "ليفانتي", "Elche CF": "إلتشي", "Girona FC": "جيرونا", "Getafe CF": "خيتافي", "Inter": "إنتر", "Milan": "ميلان", "SSC Napoli": "نابولي", "Juventus FC": "يوفنتوس", "SS Lazio": "لاتسيو", "AS Atalanta": "أتالانتا", "Bologna FC": "بولونيا", "ACF Fiorentina": "فيورنتينا", "Torino FC": "تورينو", "Udinese Calcio": "أودينيزي", "Genoa CFC": "جنوى", "Cagliari Calcio": "كالياري", "Parma Calcio": "بارما", "US Lecce": "ليتشي", "US Sassuolo": "ساسولو", "US Cremonese": "كريمونيزي", "Pisa SC": "بيزا", "Como 1907": "كومو", "FC Bayern München": "بايرن ميونخ", "Bayern München": "بايرن ميونخ", "Borussia Dortmund": "بوروسيا دورتموند", "Bayer 04 Leverkusen": "باير ليفركوزن", "VfL Wolfsburg": "فولفسبورغ", "VfB Stuttgart": "شتوتغارت", "RB Leipzig": "لايبزيغ", "Eintracht Frankfurt": "آينتراخت فرانكفورت", "SC Freiburg": "فرايبورغ", "TSG 1899 Hoffenheim": "هوفنهايم", "1. FSV Mainz 05": "ماينتس", "1. FC Köln": "كولن", "Hamburger SV": "هامبورغ", "FC St Pauli": "سانت باولي", "1. FC Heidenheim": "هايدنهايم", "FC Augsburg": "أوغسبورغ", "Werder Bremen": "فيردر بريمن", "Union Berlin": "يونيون برلين", "Hertha BSC": "هيرتا برلين", "Hannover 96": "هانوفر", "Fortuna Düsseldorf": "فورتونا دوسلدورف", "Mesaimeer": "مسيمير", "Al Kharitiyath": "الخريطيات", "Al Bidda": "البدع", "Al Markhiya": "المرخية", "Al Waab SC": "الوعب", "Al-Riyadh": "الرياض", "Al-Shabab": "الشباب", "Al-Qadsiah": "القادسية", "Al-Ettifaq": "الاتفاق", "Al-Fateh": "الفتح", "Al-Fayha": "الفيحاء", "Al-Hazem": "الحزم", "Al-Okhdood": "الأخدود", "Al-Kholood": "الخلود", "Al-Taawoun": "التعاون", "Al-Khaleej": "الخليج", "Al-Hilal": "الهلال", "Al-Nassr FC": "النصر", "Al-Ittihad": "الاتحاد", "MC El Bayadh": "مولودية البيض", "USM Khenchela": "اتحاد خنشلة", "ES Mostaganem": "ترجي مستغانم", "ASO Chlef": "أولمبي الشلف", "NC Magra": "نجم مقرة", "JS Saoura": "شبيبة الساورة", "US Souf": "الاتحاد السوفي", "Olympique de Béja": "الأولمبي الباجي", "JS Omrane": "شبيبة العمران", "JS Kairouan": "شبيبة القيروان", "US Tataouine": "اتحاد تطاوين", "EGS Gafsa": "قوافل قفصة", "AS Gabes": "مستقبل قابس", "Chabab Rif Al Hoceima": "شباب الريف الحسيمي", "Ittihad Khemisset": "اتحاد الخميسات", "Raja Club Athletic": "الرجاء", "Wydad Athletic Club": "الوداد", "AS FAR Rabat": "الجيش الملكي", "RSB Berkane": "نهضة بركان", "Fath Union Sport": "الفتح الرباطي", "Olympique Club de Safi": "أولمبيك آسفي", "Hassania Union Sport Agadir": "حسنية أكادير", "Ittihad Riadi Tanger": "اتحاد طنجة", "Difaa Hassani El Jadidi": "الدفاع الحسني الجديدي", "Youssoufia Berrechid": "يوسفية برشيد", "Chabab Mohammedia": "شباب المحمدية", "Mouloudia Club Oujda": "مولودية وجدة", "CODM Meknes": "النادي المكناسي", "Kawkab Athletic Club Marrakech": "الكوكب المراكشي", "Union Sportive Touarga": "اتحاد تواركة", "Al Ahly SC": "الأهلي", "Zamalek SC": "الزمالك", "Pyramids FC": "بيراميدز", "Al Masry SC": "المصري", "Ismaily SC": "الإسماعيلي", "Al Ittihad Alexandria Club": "الاتحاد السكندري", "ENPPI Club": "إنبي", "Ajax": "أياكس", "PSV Eindhoven": "آيندهوفن", "Feyenoord": "فينورد", "Celtic": "سلتيك", "Rangers": "رينجرز", "Club Brugge": "كلوب بروج", "Anderlecht": "أندرلخت", "Olympiacos": "أولمبياكوس", "Panathinaikos": "باناثينايكوس", "PAOK": "باوك", "Shakhtar Donetsk": "شاختار دونيتسك", "Dynamo Kyiv": "دينامو كييف", "Red Bull Salzburg": "سالزبورغ", "Slavia Prague": "سلافيا براغ", "Sparta Prague": "سبارتا براغ", "Fenerbahçe SK": "فنربخشة", "Galatasaray SK": "غلطة سراي", "Beşiktaş JK": "بشكتاش", "Trabzonspor": "طرابزون سبور"};
  // v2.57: أسماء ظهرت لاتينية في فيديو خالد + صيغها البديلة.
  Object.assign(TEAM_AR, {
    'Amal Tiznit': 'أمل تيزنيت', 'US Amal Tiznit': 'أمل تيزنيت',
    'Al Wasl': 'الوصل', 'Al-Wasl': 'الوصل', 'Al Wasl SC': 'الوصل',
    'Muaither SC': 'معيذر', 'Muaither': 'معيذر',
    'Umm-Salal': 'أم صلال', 'Umm Salal': 'أم صلال', 'Umm Salal SC': 'أم صلال',
    'IR Tanger': 'اتحاد طنجة', 'Ittihad Tanger': 'اتحاد طنجة',
    'Widad Temara': 'وداد تمارة', 'Wydad Temara': 'وداد تمارة',
    'CS Hammam-Lif': 'نادي حمام الأنف', 'CS Hammam Lif': 'نادي حمام الأنف',
    'Hammam-Lif': 'حمام الأنف', 'Al Sadd': 'السد', 'Al-Sadd': 'السد',
    'Al Duhail': 'الدحيل', 'Al-Duhail': 'الدحيل', 'Al Rayyan': 'الريان',
    'Al Arabi': 'العربي', 'Al-Arabi': 'العربي', 'Al Gharafa': 'الغرافة',
    'Al Ahli Doha': 'الأهلي القطري', 'Qatar SC': 'قطر',
    'Al Shamal': 'الشمال', 'Al Wakrah': 'الوكرة', 'Al Shahania': 'الشحانية',
    'Lusail SC': 'لوسيل', 'Al Kharaitiyat': 'الخريطيات',
    'Olympique Akbou': 'أولمبيك أقبو', 'CR Belouizdad': 'شباب بلوزداد',
    'MC Alger': 'مولودية الجزائر', 'USM Alger': 'اتحاد العاصمة',
    'JS Kabylie': 'شبيبة القبائل', 'ES Setif': 'وفاق سطيف',
    'CS Constantine': 'شباب قسنطينة', 'MC Oran': 'مولودية وهران',
    'Raja Casablanca': 'الرجاء', 'Wydad Casablanca': 'الوداد',
    'Club Africain': 'النادي الإفريقي', 'Esperance Sportive de Tunis': 'الترجي',
    'Etoile Sportive du Sahel': 'النجم الساحلي', 'CS Sfaxien': 'النادي الصفاقسي'
  });
  function normTeamKey(x) {
    return String(x || '').toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ')
      .replace(/\b(sc|fc|cf|club|sport|sports)\b/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  var TEAM_AR_NORM = {};
  Object.keys(TEAM_AR).forEach(function (k) { TEAM_AR_NORM[normTeamKey(k)] = TEAM_AR[k]; });
  function teamName(t) {
    if (!t) return '';
    if (namesLang === 'en') return t.nameEn || t.name || '';
    if (namesLang === 'fr') return TEAM_FR[t.nameEn] || t.nameEn || t.name || '';
    return TEAM_AR[t.nameEn] || TEAM_AR[t.name] ||
      TEAM_AR_NORM[normTeamKey(t.nameEn)] || TEAM_AR_NORM[normTeamKey(t.name)] ||
      t.name || t.nameEn || '';
  }
  function leagueName(m) {
    if (namesLang === 'ar') return m.leagueName || '';
    var pair = LEAGUE_NAMES[m.league];
    if (pair) return namesLang === 'fr' ? pair[1] : pair[0];
    return m.leagueName || '';
  }
  var timer = null;
  var retryTimer = null;
  var matches = [];
  var knownScores = {}; // v2.6
  // v2.49 قرار خالد: المباراة تنتقل بين الجارية/القادمة/المنتهية
  // بكامل بياناتها. كل تحديث دقيق يُدمج مع آخر نسخة معروفة للمباراة
  // نفسها: الجديد يفوز إن حضر، والغائب يُكمل من الذاكرة، فلا يضيع
  // عنوان البطولة ولا القنوات ولا المعلق ولا النتيجة ولا الشعار
  // عند تغير المصدر أو انتقال الحالة.
  var knownMatches = {};
  function matchKey(m) {
    return String(m.date || '').slice(0, 10) + '|' +
      String((m.home && (m.home.nameEn || m.home.name)) || '').toLowerCase().trim() + '|' +
      String((m.away && (m.away.nameEn || m.away.name)) || '').toLowerCase().trim();
  }
  function stateRankOf(st) { return st === 'post' ? 2 : (st === 'in' ? 1 : 0); }
  function mergeMatch(old, m) {
    if (!old) return m;
    ['league', 'leagueName', 'date', 'channel', 'channelExact',
     'channelSource', 'commentator', 'detail', 'postponed'].forEach(function (f) {
      if ((m[f] == null || m[f] === '') && old[f] != null && old[f] !== '') m[f] = old[f];
    });
    if (typeof m.priority !== 'number' && typeof old.priority === 'number')
      m.priority = old.priority;
    if (!/^\d+$/.test(String(m.id)) && /^\d+$/.test(String(old.id))) m.id = old.id;
    // القنوات الناقلة: اتحاد القديم والجديد بلا تكرار، فلا تختفي
    // قناة مؤكدة ظهرت في تحديث سابق (الفجر 1، NRT SPORT...).
    var seenCh = {}, union = [];
    (old.channels || []).concat(m.channels || [],
      String(old.channel || '').split(/\s*\+\s*/),
      String(m.channel || '').split(/\s*\+\s*/)).forEach(function (c) {
      var k = normChannelName(c);
      if (k && !seenCh[k]) { seenCh[k] = true; union.push(c); }
    });
    if (union.length) m.channels = union;
    ['home', 'away'].forEach(function (side) {
      if (!m[side]) { m[side] = old[side]; return; }
      if (!old[side]) return;
      ['name', 'nameEn', 'logo'].forEach(function (f) {
        if (!m[side][f] && old[side][f]) m[side][f] = old[side][f];
      });
      if (m[side].score == null && old[side].score != null)
        m[side].score = old[side].score;
    });
    // الحالة لا تتراجع أبدًا: منتهية لا تعود قادمة، وجارية لا تعود
    // قبل البداية، مهما قال مصدر متأخر.
    if (stateRankOf(old.state) > stateRankOf(m.state)) {
      m.state = old.state;
      if (!m.clock && old.clock) m.clock = old.clock;
    } else if (m.state === 'in' && !m.clock && old.clock) {
      m.clock = old.clock;
    }
    if (old.stats === true) m.stats = true;
    if (m.home && m.away && m.home.score != null && m.away.score != null &&
        m.state === 'post') {
      m.home.winner = Number(m.home.score) > Number(m.away.score);
      m.away.winner = Number(m.away.score) > Number(m.home.score);
    }
    return m;
  }
  var loaded = false;
  var loading = false;
  var loadFailed = false;
  var loadSeq = 0;
  var openStats = Object.create(null);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function timeAr(iso) {
    try {
      return new Intl.DateTimeFormat('ar-DZ', {
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Algiers'
      }).format(new Date(iso));
    } catch (e) { return ''; }
  }
  function normChannelName(s) {
    var n = String(s || '').toLowerCase().replace(/[_\-]+/g, ' ')
      .replace(/\bbe\s*in\b/g, 'bein').replace(/\bsports\b/g, 'sport')
      .replace(/\s+/g, ' ').trim();
    // v2.59: صيغ الكأس كلها اسم واحد: «الكأس 1» و«Al Kass 1» و
    // «Alkass Sports 1» و«Alkass One» و«Alkass 1 HD» هي Alkass 1
    // نفسها في الموقع، فلا يختفي زرها ولا تظهر مضمرة.
    var words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
    var am = n.match(/^(?:alkass|al kass|الكأس|الكاس)(?: sport)?\s+(?:hd\s*)?(\d|one|two|three|four|five|six|seven|eight)(?:\s+(?:hd|fhd|uhd|4k))?$/);
    if (am) return 'alkass ' + (words[am[1]] || am[1]);
    if (/^(?:alkass|al kass|الكأس|الكاس)(?: sport)?$/.test(n)) return 'alkass';
    // v2.61 تنويه خالد: On Time Sport 1 هي ON Sport نفسها، و
    // On Time Sport 2 هي ON Sport Max نفسها؛ اسم موحّد واحد فلا
    // شارة/زر مكرر ولا قناة خاطئة.
    if (/^(?:on ?time|one time) sport 1(?: hd)?$/.test(n) || n === 'on sport' || n === 'on sport 1') return 'on sport';
    if (/^(?:on ?time|one time) sport 2(?: hd)?$/.test(n) || n === 'on sport max') return 'on sport max';
    // v2.62: Plus قناة مستقلة لا تُوجَّه إلى 1 أو 2؛ والعامة بلا رقم
    // تبقى عامة ولا تتحول إلى On Time Sports 1.
    if (/^(?:on ?time|one time) sport plus(?: hd)?$/.test(n) || n === 'on sport plus') return 'on sport plus';
    if (/^(?:on ?time|one time) sport$/.test(n)) return 'on time sport';
    // لاحقة جودة فقط لا تغيّر القناة المرقمة (Alkass 1 HD = Alkass 1)
    n = n.replace(/^(.*\d)\s+(?:hd|fhd|uhd|4k)$/, '$1');
    return n;
  }
  function channelMeta(family) {
    var meta = window.__PITA_META;
    if (!meta || !family) return null;
    // تطبيع الاسمين قبل المطابقة: «MBC Action» تطابق «MBC_ACTION»
    // و«MBC-Action» ومسافات زائدة، فلا يختفي زر «شاهد» لاختلاف كتابة.
    var fam = normChannelName(family);
    if (!fam) return null;
    // v2.57 قرار خالد: زر «شاهد على X» يفتح X بالضبط أو لا يفتح شيئًا.
    // «Bein Sport» العامة بلا رقم لا توجّه لأي قناة مرقمة ولا Global،
    // واسم فيه رقم أو وصف (MAX/FR/Eng/News/Xtra) لا يطابق إلا نفسه
    // حرفيًا بعد التطبيع، فلا يفتح BEIN SPORT 4 MAX FR قناةً أخرى.
    if (/^be ?in sport$/.test(fam)) return null;
    // v2.62 قرار خالد: العائلة العامة بلا رقم مؤكد شارة فقط؛ لا زر
    // لقناة مرقمة ولا كل Alkass معًا.
    if (fam === 'alkass' || fam === 'on time sport') return null;
    var exactOnly = /\d/.test(fam) ||
      /\b(max|plus|fr|france|eng|english|news|global|xtra|usa|premium)\b/.test(fam);
    var candidates = [];
    meta.list.forEach(function (m, idx) {
      [m.name, m.title].forEach(function (raw) {
        var name = normChannelName(raw);
        if (name === fam || (!exactOnly && name.indexOf(fam + ' ') === 0)) {
          var suffix0 = name.slice(fam.length).trim();
          if (!exactOnly && suffix0 &&
              !/^(hd|4k|fhd|uhd)\b/.test(suffix0)) return;
          candidates.push({ meta: m, name: name, suffix: suffix0, idx: idx,
            literal: String(raw || '').trim().toLowerCase() === fam ? 0 : 1 });
        }
      });
    });
    if (!candidates.length) return null;
    // زر «شاهد» يفتح القناة المؤكدة باسمها الكامل أولًا (MBC Action)،
    // وإلا أول قناة رياضية من العائلة لا قناة الأخبار: المرقّمة أولًا
    // (الأصغر رقمًا)، ثم العامة، ثم بقية الرياضية، والإخبارية/غير
    // الرياضية أخيرًا ولا تُفتح إلا إن لم يوجد غيرها. ولا زر أصلًا
    // إن لم توجد قناة مطابقة في قائمة الموقع الظاهرة.
    function rank(c) {
      var suffix = c.suffix;
      if (!suffix) return [0, 0, c.idx]; // مطابقة تامة: الاسم الكامل المؤكد
      var num = suffix.match(/^(\d+)\b/);
      if (num) return [1, parseInt(num[1], 10), c.idx];
      if (/^(global|general|عام|العامة|hd|premium|sport|sports|action|رياضة|الرياضية)\b/.test(suffix) || !suffix)
        return [2, 0, c.idx];
      if (/(news|أخبار|اخبار|إخبارية|اخبارية|documentary|وثائق|movies?|أفلام|افلام|kids|أطفال|اطفال|music|موسيقى|drama|دراما|مسلسل)/.test(suffix))
        return [4, 0, c.idx];
      return [3, 0, c.idx];
    }
    candidates.sort(function (a, b) {
      var ra = rank(a), rb = rank(b);
      return ra[0] - rb[0] || a.literal - b.literal || ra[1] - rb[1] || ra[2] - rb[2];
    });
    return candidates[0].meta;
  }
  function channelHidden(family) {
    var names = window.__PITA_HIDDEN_CHANNEL_NAMES || [];
    if (!family || !names.length) return false;
    var fam = normChannelName(family);
    // v2.62: الشارة العامة ليست قناة متوقفة؛ لا زر «متوقفة حاليًا».
    if (fam === 'alkass' || fam === 'on time sport') return false;
    return names.some(function (n) {
      var name = normChannelName(n);
      // v2.59: الاسم المرقم لا يُحسب مخفيًا إلا بمطابقة تامة، فإخفاء
      // قناة لا يُضمر أختها المرقمة ولا قنوات الكأس العاملة.
      if (/\d/.test(fam)) return name === fam;
      return name === fam || name.indexOf(fam + ' ') === 0;
    });
  }
  // v2.45: مصدر المباراة قد يبقي الحالة NS/قبل البداية بعد انتهائها
  // (الشمال × الوكرة بقيت 16:30 رغم انتهائها). مباراة تجاوزت
  // 140 دقيقة من صافرتها وليست مؤجلة فهي منتهية دائمًا، في
  // الموقع نفسه حتى قبل نشر الوركر. النتيجة إن غابت تبقى «ضد».
  // v2.66: «مؤجلة» بدليل صريح فقط من المصدر (حقل postponed أو نص
  // الحالة)، لا لغياب النتيجة. مباراة لُعبت وانتهت ولم تصل نتيجتها
  // (أهلي × السويس بتروجيت 2027-01-01) تظهر «انتهت» لا مؤجلة كاذبة.
  function isPostponed(m) {
    return !!m && (m.postponed === true ||
      /مؤجلة|تأجلت|أُجلت|postpon/i.test(String(m.detail || '')));
  }
  function fixStaleState(m) {
    if (!m || m.state === 'post') return m;
    if (isPostponed(m)) return m;
    var t = new Date(m.date).getTime();
    // الجارية قد تمتد لوقت إضافي وركلات (كأس مصر): مهلتها أطول
    var limit = m.state === 'in' ? 180 : 140;
    if (isFinite(t) && Date.now() - t >= limit * 60000) {
      m.state = 'post'; m.clock = '';
      if (m.home && m.away && m.home.score != null && m.away.score != null) {
        m.home.winner = Number(m.home.score) > Number(m.away.score);
        m.away.winner = Number(m.away.score) > Number(m.home.score);
      }
    }
    return m;
  }
  function stateBadge(m) {
    fixStaleState(m);
    if (isPostponed(m))
      return '<span class="ls-state" style="color:#ff3b30;font-weight:800">مؤجلة</span>';
    if (m.state === 'in') {
      var clockAr = /[\u0600-\u06FF]/.test(String(m.clock || ''));
      return '<span class="ls-live"><i aria-hidden="true"></i>مباشر' +
        (m.clock ? ' <b' + (clockAr ? '' : ' dir="ltr"') + '>' + esc(m.clock) + '</b>' : '') + '</span>';
    }
    if (m.state === 'post') return '<span class="ls-state">انتهت</span>';
    return '<span class="ls-state ls-time">' + esc(timeAr(m.date)) + '</span>';
  }
  function scoreHtml(m) {
    fixStaleState(m);
    // مباريات المصدر الثاني/matches.json بلا نتيجة موثقة بعد: «ضد»
    // بدل «– - –» الغامضة، والحالة والوقت في الشارة (v2.0).
    if (isPostponed(m))
      return '<span class="ls-vs" style="color:#ff3b30;font-size:1.5em;font-weight:900;animation:pitaBlink 1s infinite">مؤجلة</span>' +
        '<style>@keyframes pitaBlink{0%,100%{opacity:1}50%{opacity:.25}}</style>';
    if (m.state === 'pre' || (m.home.score == null && m.away.score == null))
      return '<span class="ls-vs">ضد</span>';
    // v2.3: النتيجة عنصران مرنان يتبعان اتجاه الصفحة لا نصًا LTR
    // واحدًا؛ في RTL صاحب الأرض يمينًا فنتيجته يمينًا بجانبه، وفي
    // LTR يسارًا بجانبه، فلا تبدو النتيجة معكوسة (لقطة خالد:
    // الأهلي يمينًا والنصر يسارًا و«1 - 3» تُقرأ عكس الفريقين).
    return '<span class="ls-score" aria-label="' + esc(teamName(m.home)) + ' ' +
      esc(m.home.score == null ? '–' : m.home.score) + '، ' + esc(teamName(m.away)) + ' ' +
      esc(m.away.score == null ? '–' : m.away.score) + '"><b aria-hidden="true">' +
      esc(m.home.score == null ? '–' : m.home.score) +
      '</b><i aria-hidden="true">-</i><b aria-hidden="true">' +
      esc(m.away.score == null ? '–' : m.away.score) + '</b></span>';
  }
  function teamHtml(t, winner) {
    return '<span class="ls-team' + (winner ? ' ls-winner' : '') + '">' +
      (t.logo ? '<img class="ls-logo" src="' + esc(t.logo) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
      '<span>' + esc(teamName(t)) + '</span></span>';
  }

  // v2.15 قرار خالد: أولوية قنوات جدول البث للعربية وخصوصًا beIN
  // العربية (المرقمة ثم العامة)، ثم بقية العربية، ثم الفرنسية
  // ثانيةً، ثم بقية الأجنبية.
  // ترتيب دفاعي في الموقع نفسه للشارات وأزرار «شاهد على» معًا،
  // يعمل حتى قبل نشر الوركر الجديد، ولا يحذف أي مصدر.
  var ARABIC_FAMILIES = [
    /^alkass\b/i, /^thmanyah\b/i, /^ssc\b/i, /^on ?time\b|^on sport\b/i,
    /^الوطنية|^watania\b/i, /^mbc\b/i, /^ad sport|^abu dhabi sports?\b/i,
    /^ksa sports?\b/i, /^الشارقة الرياضية|^sharjah sports?\b/i,
    /^الجزائرية|^الأرضية الجزائرية|^الهداف|^tv6 alg/i,
    /^الأولى المغربية|^الاولى المغربية|^arryadia\b|^2m\b/i,
    /^starz ?play/i, /^العراقية الرياضية|^iraqia sports?\b/i,
    /^nile sport\b/i, /^al ahly tv\b/i, /^zamalek\b/i,
    /^dubai sports?\b/i, /^oman sports?\b/i, /^kuwait sports?\b/i,
    /^bahrain sports?\b/i, /^jordan sports?\b/i, /^الرياضية/i
  ];
  var FRENCH_FAMILIES = [
    /^be ?in sports? \d max fr\b/i, /^be ?in sports? \d fr\b/i,
    /^be ?in sports? (france|fr)\b/i, /^canal\+/i, /^rmc sport\b/i,
    /^ligue 1\+/i, /^eurosport\b.*\bfr\b/i, /^tf1\b/i,
    /^france [2345]\b/i, /^m6\b/i, /^w9\b/i, /^dazn\b.*\bfr\b/i
  ];
  function channelRank(name) {
    var n = String(name || '').trim();
    var low = n.toLowerCase();
    var beinForeign = /^be ?in\b/.test(low) && /\b(fr|france|usa?|eng|english|max fr)\b/.test(low);
    if (!beinForeign) {
      var num = low.match(/^be ?in sports? (\d{1,2})\b/);
      if (num) return [0, 0, parseInt(num[1], 10)];
      if (/^be ?in sports? news\b/.test(low)) return [1, 1, 0];
      if (/^be ?in\b/.test(low)) return [1, 0, 0];
    }
    for (var i = 0; i < ARABIC_FAMILIES.length; i++) {
      if (ARABIC_FAMILIES[i].test(n)) {
        var tail = n.match(/(\d{1,2})\s*(?:hd)?$/i);
        return [2, i, tail ? parseInt(tail[1], 10) : 0];
      }
    }
    if (/[\u0600-\u06ff]/.test(n)) return [2, ARABIC_FAMILIES.length, 0];
    // v2.15: الفرنسية ثانية بعد العربية وقبل بقية الأجنبية
    for (var j = 0; j < FRENCH_FAMILIES.length; j++) {
      if (FRENCH_FAMILIES[j].test(n)) {
        var ftail = n.match(/(\d{1,2})/);
        return [3, j, ftail ? parseInt(ftail[1], 10) : 0];
      }
    }
    return [4, 0, 0];
  }
  function sortChannels(list) {
    var seen = {};
    return (list || []).filter(function (c) {
      var k = String(c || '').trim().toLowerCase();
      if (!k || seen[k]) return false;
      seen[k] = true; return true;
    }).map(function (c, i) { return { c: c, i: i, r: channelRank(c) }; })
      .sort(function (a, b) {
        return a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.r[2] - b.r[2] || a.i - b.i;
      }).map(function (x) { return x.c; });
  }
  function matchHtml(m) {
    // كل مصادر المباراة لا واحدًا: شارة وزر «شاهد» لكل قناة موجودة
    // في الموقع، بترتيب v2.15: beIN العربية ثم بقية العربية، ثم
    // الفرنسية، ثم بقية الأجنبية (أول زر هو الأساسي المميز).
    // v2.60: اتحاد كل الحقول وفك «On Time Sports + الفجر 3»؛ كان
    // وجود m.channels يلغي m.channel فتضيع الفجر 3 من الشارة والزر
    // (بيراميدز×الزمالك 2026-12-27) حتى مع وركر أقدم.
    var rawChannels = [];
    (m.channels || []).concat([m.channelExact, m.channel]).forEach(function (value) {
      String(value || '').split(/\s*\+\s*/).forEach(function (part) {
        var c = part.trim();
        if (c && !rawChannels.some(function (x) {
          return normChannelName(x) === normChannelName(c);
        })) rawChannels.push(c);
      });
    });
    rawChannels = rawChannels.filter(function (c) {
      var n = c.trim().toLowerCase();
      if (/^be ?in sports?$/.test(n))
        return !rawChannels.some(function (x) { return /^be ?in sports? \d/i.test(x.trim()); });
      if (/^on ?time sports?$/.test(n))
        return !rawChannels.some(function (x) {
          return ['on sport', 'on sport max', 'on sport plus'].indexOf(normChannelName(x)) > -1;
        });
      if (/^(alkass|الكأس|الكاس)$/i.test(c.trim()))
        return !rawChannels.some(function (x) { return /^alkass \d$/.test(normChannelName(x)); });
      return true;
    });
    // v2.41: لا تُعرض Global كقناة ناقلة؛ إن كانت وحدها تُعرض
    // «Bein Sport» عامة بلا توجيه إليها، وإن وُجد غيرها تُحذف.
    var isGlobal = function (c) { return /^be ?in sports? (global|general)$/i.test(String(c || '').trim()); };
    if (rawChannels.some(isGlobal)) {
      var nonGlobal = rawChannels.filter(function (c) { return !isGlobal(c); });
      rawChannels = nonGlobal.length ? nonGlobal : ['Bein Sport'];
    }
    // v2.45: ترقيم Alkass التقديري (channelSource=auto) ليس مؤكدًا؛
    // لا مصدر يحدد رقم كل مباراة كأس QSL. يُعرض «الكأس» فقط وبلا
    // زر يوجه لقناة بعينها. الرقم المؤكد من LiveOnSat/اللوحة يبقى.
    if (m.channelSource === 'auto') {
      rawChannels = rawChannels.map(function (c) {
        return /^alkass\s*\d+$/i.test(String(c || '').trim()) ? 'الكأس' : c;
      });
    }
    rawChannels = rawChannels.map(function (c) {
      return /^alkass$/i.test(String(c || '').trim()) ? 'الكأس' : c;
    });
    // v2.51 قرار خالد: المباراة المنتهية بلا قنوات بث لأنها انتهت؛
    // تظهر بنتيجتها وبطولتها فقط، بلا شارات قنوات ولا أزرار «شاهد
    // على» ولا معلق. الجارية والقادمة بقنواتهما كما هما.
    fixStaleState(m);
    var finished = m.state === 'post';
    var shownChannels = finished ? [] : sortChannels(rawChannels);
    var key = m.league + ':' + m.id;
    // إحصائيات المصدر برقم مباراة رقمي فقط؛ مباريات الملف (كأس مصر)
    // بلا إحصائيات عند مصدرها فلا زر يفتح على فراغ
    var hasStats = m.stats !== false && /^\d+$/.test(String(m.id));
    var html = '<article class="ls-match' + (m.state === 'in' ? ' is-live' : '') + '" data-key="' + esc(key) + '">' +
      (hasStats
        ? '<button type="button" class="ls-main" data-stats="' + esc(key) + '" aria-expanded="' +
          (openStats[key] ? 'true' : 'false') + '" aria-label="إحصائيات ' + esc(m.home.name) + ' و' + esc(m.away.name) + '">'
        : '<div class="ls-main ls-main-plain">') +
      '<span class="ls-row">' + teamHtml(m.home, m.state === 'post' && m.home.winner) + scoreHtml(m) +
      teamHtml(m.away, m.state === 'post' && m.away.winner) + '</span>' +
      '<span class="ls-meta">' + stateBadge(m) +
      shownChannels.map(function (c) {
        return '<span class="ls-channel">' + esc(c) + '</span>';
      }).join('') +
      (!finished && m.commentator ? '<span class="ls-commentator" title="المعلق"><span class="ls-commentator-mic"><svg class="icon" aria-hidden="true"><use href="#i-mic"/></svg></span><span class="ls-commentator-label">المعلق</span><b>' + esc(m.commentator) + '</b></span>' : '') +
      (hasStats
        ? '<span class="ls-stats-btn' + (openStats[key] ? ' is-open' : '') + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-chart"/></svg>' +
          '<span>الإحصائيات</span><span class="ls-stats-chev" aria-hidden="true">▾</span></span>'
        : '') +
      '</span>' + (hasStats ? '</button>' : '</div>');
    var seenMeta = {};
    var watchBtns = [];
    shownChannels.forEach(function (c, i) {
      // v2.62 قرار خالد: «الكأس» العامة شارة فقط عند غياب الرقم
      // المؤكد؛ لا أزرار Alkass 1..8 معًا ولا تخمين رقم.
      if (c === 'الكأس' || normChannelName(c) === 'on time sport') return;
      // v2.57: لا رجوع لقناة المباراة العامة عند غياب المطابقة الدقيقة؛
      // ذلك كان يفتح Bein Sport 1 من زر BEIN SPORT 4 MAX FR.
      var meta = channelMeta(c);
      if (!meta) {
        // قناة موجودة في الموقع لكنها مخفية بتعطيل المراقبة بقرار
        // خالد: زر معطّل بسبب واضح بدل اختفاء الزر بصمت، ولا تُفتح.
        if (channelHidden(c) && !seenMeta['off:' + c]) {
          seenMeta['off:' + c] = true;
          watchBtns.push('<button type="button" class="btn btn-small ls-watch ls-watch-off" disabled ' +
            'aria-disabled="true" title="هذه القناة متوقفة حاليًا في الموقع">' +
            esc(c) + ' متوقفة حاليًا</button>');
        }
        return;
      }
      if (seenMeta[meta.id]) return;
      seenMeta[meta.id] = true;
      watchBtns.push('<button type="button" class="btn ' +
        (watchBtns.length ? '' : 'btn-primary ') + 'btn-small ls-watch" data-watch="' +
        esc(meta.id) + '" data-watch-name="' + esc(c) + '">شاهد على ' + esc(c) + '</button>');
    });
    if (watchBtns.length) html += '<div class="ls-watches">' + watchBtns.join('') + '</div>';
    if (hasStats) html += '<div class="ls-stats" id="ls-stats-' + esc(key.replace(/[^a-z0-9]/gi, '-')) + '"' +
      (openStats[key] ? '' : ' hidden') + '></div>';
    html += '</article>';
    return html;
  }
  function visibleMatches() {
    var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
    var f = filterEl ? filterEl.value : 'all';
    return matches.filter(function (m) {
      fixStaleState(m);
      if (f !== 'all' && m.state !== f) return false;
      if (!q) return true;
      var hay = (m.home.name + ' ' + m.away.name + ' ' + m.home.nameEn + ' ' + m.away.nameEn +
        ' ' + teamName(m.home) + ' ' + teamName(m.away) + ' ' + leagueName(m) +
        ' ' + m.leagueName + ' ' + (m.channel || '') + ' ' + (m.channelExact || '') + ' ' +
        ((m.channels || []).join(' ')) + ' ' + (m.commentator || '')).toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }
  // v2.57: تحديث ثابت بلا رفّة: لا استبدال كامل للقائمة كل دقيقة،
  // بل إعادة استعمال البطاقات غير المتغيرة (شعاراتها وإحصائياتها كما
  // هي)، واستبدال المتغيرة فقط، مع تثبيت موضع التمرير على أول بطاقة
  // ظاهرة فلا يقفز الجدول ولا تتداخل البطاقات لحظيًا.
  var lastListHtml = null;
  function articleSig(el) {
    var clone = el.cloneNode(true);
    var st = clone.querySelector('.ls-stats');
    if (st) st.innerHTML = '';
    clone.removeAttribute('data-sig');
    return clone.outerHTML;
  }
  function setListHtml(html) {
    if (html === lastListHtml) return;
    lastListHtml = html;
    var anchorKey = null, anchorTop = 0, scrollY0 = window.scrollY;
    var arts = listEl.querySelectorAll('.ls-match');
    for (var a = 0; a < arts.length; a++) {
      var r = arts[a].getBoundingClientRect();
      if (r.bottom > 90) { anchorKey = arts[a].getAttribute('data-key'); anchorTop = r.top; break; }
    }
    if (html.indexOf('ls-league') < 0) { listEl.innerHTML = html; return; }
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var oldSections = {}, oldArticles = {};
    listEl.querySelectorAll('.ls-league').forEach(function (sec) {
      oldSections[sec.getAttribute('data-group') || ''] = sec;
    });
    listEl.querySelectorAll('.ls-match').forEach(function (art) {
      oldArticles[art.getAttribute('data-key')] = art;
    });
    var usedSections = {}, usedArticles = {}, usedNodes = [];
    Array.prototype.slice.call(tpl.content.children).forEach(function (newSec) {
      var gk = newSec.getAttribute('data-group') || '';
      var sec = oldSections[gk] && !usedSections[gk] ? oldSections[gk] : newSec;
      usedSections[gk] = true;
      if (sec !== newSec) {
        var oldH = sec.querySelector('h3'), newH = newSec.querySelector('h3');
        if (oldH && newH && oldH.innerHTML !== newH.innerHTML) oldH.innerHTML = newH.innerHTML;
        Array.prototype.slice.call(newSec.querySelectorAll('.ls-match')).forEach(function (newArt) {
          var key = newArt.getAttribute('data-key');
          var old = oldArticles[key];
          var sig = articleSig(newArt);
          if (old && !usedArticles[key] &&
              (old.getAttribute('data-sig') || articleSig(old)) === sig) {
            usedArticles[key] = true; usedNodes.push(old);
            sec.appendChild(old);
          } else {
            if (old && !usedArticles[key]) {
              var oldStats = old.querySelector('.ls-stats');
              var newStats = newArt.querySelector('.ls-stats');
              if (oldStats && newStats && oldStats.innerHTML.trim()) {
                newStats.innerHTML = oldStats.innerHTML;
                newStats.hidden = oldStats.hidden;
              }
            }
            usedArticles[key] = true; usedNodes.push(newArt);
            newArt.setAttribute('data-sig', sig);
            sec.appendChild(newArt);
          }
        });
        Array.prototype.slice.call(sec.querySelectorAll('.ls-match')).forEach(function (art) {
          if (usedNodes.indexOf(art) < 0) art.remove();
        });
      } else {
        newSec.querySelectorAll('.ls-match').forEach(function (art) {
          usedArticles[art.getAttribute('data-key')] = true;
          art.setAttribute('data-sig', articleSig(art));
        });
      }
      listEl.appendChild(sec);
    });
    Array.prototype.slice.call(listEl.children).forEach(function (child) {
      if (child.classList && child.classList.contains('ls-league') &&
          !usedSections[child.getAttribute('data-group') || '']) child.remove();
      else if (!(child.classList && child.classList.contains('ls-league'))) child.remove();
    });
    if (anchorKey) {
      var now = listEl.querySelector('.ls-match[data-key="' + anchorKey.replace(/"/g, '') + '"]');
      if (now) {
        var delta = now.getBoundingClientRect().top - anchorTop;
        if (Math.abs(delta) > 1) window.scrollBy(0, delta);
        return;
      }
    }
    if (Math.abs(window.scrollY - scrollY0) > 1) window.scrollTo(window.scrollX, scrollY0);
  }
  function render() {
    if (!loaded) {
      // قبل أول جلب ناجح لا نعرض «لا مباريات» أبدًا: إما تحميل
      // واضح أو خطأ مع زر إعادة محاولة (خلل التحديث v1.9.6).
      setListHtml(loadFailed
        ? '<div class="empty-state ls-empty"><h3>تعذّر جلب مباريات اليوم الآن</h3>' +
          '<p>سنحاول مجددًا تلقائيًا بعد قليل.</p>' +
          '<button type="button" class="btn btn-primary btn-small" data-ls-retry>إعادة المحاولة</button></div>'
        : '<div class="empty-state ls-empty" role="status"><h3>جارٍ جلب مباريات اليوم…</h3></div>');
      return;
    }
    var vis = visibleMatches();
    if (!vis.length) {
      setListHtml('<div class="empty-state ls-empty"><h3>' +
        (matches.length ? 'لا مباراة مطابقة' : 'لا مباريات اليوم في الدوريات المتابعة') +
        '</h3><p>' + (matches.length ? 'جرّب كلمة أخرى أو غيّر الترشيح.' :
          'تظهر المباريات هنا فور إعلانها، وتُحدّث النتائج كل دقيقة.') + '</p></div>');
      return;
    }
    // v2.41 قرار خالد: الدوريات الكبرى أعلى القائمة دائمًا:
    // إسبانيا، إنجلترا، فرنسا، إيطاليا، ألمانيا وبطولات أوروبا
    // وكؤوسها، ثم العربية والمغاربية بأولويته، ثم البقية، وداخل
    // كل مجموعة بالوقت. ترتيب في الموقع نفسه لا يعتمد على الوركر.
    var LEAGUE_ORDER = [
      'esp.1', 'eng.1', 'fra.1', 'ita.1', 'ger.1',
      'uefa.champions', 'uefa.europa', 'uefa.europa.conf', 'uefa.super_cup',
      'esp.copa_del_rey', 'eng.fa', 'eng.league_cup', 'fra.coupe_de_france',
      'ita.coppa_italia', 'ger.dfb_pokal', 'esp.super_cup', 'eng.charity',
      'fra.super_cup', 'ita.super_cup', 'ger.super_cup', 'eng.2',
      'tsdb.4753', 'tsdb.4520', 'tsdb.4828', 'tsdb.4829', 'ksa.1',
      'tsdb.4663', 'caf.champions', 'caf.confed', 'afc.champions',
      'ksa.kings.cup', 'tsdb.5650', 'tsdb.4971', 'tsdb.5185', 'tsdb.5192',
      'afc.cup', 'caf.nations', 'fifa.world', 'uefa.euro', 'uefa.nations',
      'fifa.worldq.caf', 'caf.nations_qual', 'fifa.worldq.afc',
      'afc.asian.cup', 'global.gulf_cup', 'fifa.worldq.uefa',
      'fifa.intercontinental_cup', 'fifa.friendly'
    ];
    function leagueRank(m) {
      var i = LEAGUE_ORDER.indexOf(m.league);
      if (i > -1) return i;
      return 1000 + (typeof m.priority === 'number' ? m.priority : 500);
    }
    // v2.48 قرار خالد: الجدول حي؛ الجارية الآن أعلى الترتيب،
    // وبينها الهامة أولًا: برشلونة وريال مدريد في القمة، ثم
    // كبار أوروبا والدوريات الكبرى، ثم العربية المغاربية، ثم
    // البقية. والقادمة بالترتيب نفسه، والمنتهية أخيرًا.
    function stateRank(m) {
      return m.state === 'in' ? 0 : (m.state === 'post' ? 2 : 1);
    }
    var TOP_CLUBS = ['barcelona', 'real madrid', 'برشلونة', 'ريال مدريد'];
    var BIG5 = ['esp.1', 'eng.1', 'fra.1', 'ita.1', 'ger.1'];
    var ARAB_LEAGUES = ['tsdb.4753', 'tsdb.4520', 'tsdb.4828',
      'tsdb.4829', 'ksa.1', 'tsdb.4663', 'caf.champions', 'caf.confed',
      'afc.champions', 'ksa.kings.cup', 'tsdb.5650', 'tsdb.4971',
      'tsdb.5185', 'tsdb.5192', 'afc.cup', 'caf.nations'];
    // v2.58 ترتيب صارم بقرار خالد: داخل الجارية ثم القادمة ثم
    // المنتهية: برشلونة وريال مدريد، فالدوريات الكبرى الخمس
    // بترتيبها (إسبانيا، إنجلترا، فرنسا، إيطاليا، ألمانيا)،
    // فبطولات أوروبا وكؤوس الكبار، فالعربية المغاربية، فالبقية.
    // لا يرفع نادٍ كبير مجموعته فوق دوري أكبر منه.
    function tierRank(m) {
      var names = ((m.home && (m.home.nameEn || '') + ' ' + (m.home.name || '')) +
        ' ' + (m.away && (m.away.nameEn || '') + ' ' + (m.away.name || '')))
        .toLowerCase();
      for (var i = 0; i < TOP_CLUBS.length; i++)
        if (names.indexOf(TOP_CLUBS[i]) > -1) return 0;
      if (BIG5.indexOf(m.league) > -1) return 1;
      if (leagueRank(m) < 20) return 2;
      if (ARAB_LEAGUES.indexOf(m.league) > -1) return 3;
      return 4;
    }
    var groups = [];
    var byLeague = Object.create(null);
    vis.forEach(function (m) {
      var bucket = stateRank(m);
      var key = bucket + '|' + m.league;
      if (!byLeague[key]) {
        byLeague[key] = { name: leagueName(m), priority: leagueRank(m),
          bucket: bucket, live: 0, items: [] };
        groups.push(byLeague[key]);
      }
      if (m.state === 'in') byLeague[key].live++;
      byLeague[key].items.push(m);
    });
    groups.forEach(function (g) {
      g.items.sort(function (a, b) {
        return (tierRank(a) - tierRank(b)) ||
          String(a.date || '').localeCompare(String(b.date || ''));
      });
      g.best = g.items.length ? Math.min.apply(null, g.items.map(tierRank)) : 9;
    });
    groups.sort(function (a, b) {
      return (a.bucket - b.bucket) || (a.best - b.best) ||
        (a.priority - b.priority);
    });
    setListHtml(groups.map(function (g) {
      var tag = g.bucket === 0 ? '<span class="ls-live-count">جارية الآن</span>'
        : (g.bucket === 2 ? '<span class="ls-live-count">انتهت</span>' : '');
      return '<section class="ls-league" data-group="' + esc(g.bucket + '|' + (g.items[0] ? g.items[0].league : g.name)) +
        '"><h3>' + esc(g.name) + tag +
        (g.live && g.bucket !== 0 ? '<span class="ls-live-count">' + g.live + ' مباشرة</span>' : '') +
        '</h3>' + g.items.map(matchHtml).join('') + '</section>';
    }).join(''));
    Object.keys(openStats).forEach(function (key) {
      if (!openStats[key]) return;
      var box = document.getElementById('ls-stats-' + key.replace(/[^a-z0-9]/gi, '-'));
      if (box && !box.innerHTML.trim()) loadStats(key, true);
    });
  }
  function statsHtml(data) {
    if (!data || !data.ok)
      return '<p class="ls-stats-msg">الإحصائيات غير متاحة لهذه المباراة بعد.</p>';
    // v2.2: مباريات المصدر الثاني بلا إحصائيات استحواذ؛ أحداثها
    // (أهداف/بطاقات) أو رسالة المصدر الواضحة، لا فراغ.
    if (!data.teams || data.teams.length < 2)
      return '<p class="ls-stats-msg">' + esc(data.note ||
        'إحصائيات هذه البطولة غير متاحة عند مصدرها بعد.') + '</p>';
    var labels = data.labels || {};
    var rows = Object.keys(labels).filter(function (k) {
      return data.teams[0].stats[k] != null || data.teams[1].stats[k] != null;
    }).map(function (k) {
      return '<div class="ls-stat-row"><b>' + esc(data.teams[0].stats[k] || '–') + '</b><span>' +
        esc(labels[k]) + '</span><b>' + esc(data.teams[1].stats[k] || '–') + '</b></div>';
    }).join('');
    function clockMin(c) {
      var p = String(c || '').match(/(\d+)\s*'?(?:\+(\d+))?/);
      return p ? (+p[1]) * 100 + (+(p[2] || 0)) : 99999;
    }
    var goals = (data.goals || []).slice()
      .sort(function (a, b) { return clockMin(a.clock) - clockMin(b.clock); })
      .map(function (g) {
        return '<li class="ls-goal"><b class="ls-goal-min" dir="ltr">' + esc(g.clock) + '</b>' +
          '<span class="ls-goal-player">' + esc(g.player || g.team) + '</span>' +
          (g.team && g.player ? '<span class="ls-goal-team">(' + esc(g.team) + ')</span>' : '') +
          (g.penalty ? '<span class="ls-goal-type">ركلة جزاء</span>' : '') +
          (g.ownGoal ? '<span class="ls-goal-type">هدف عكسي</span>' : '') + '</li>';
      }).join('');
    return '<div class="ls-stats-head"><span>' + esc(data.teams[0].name) + '</span><span>' +
      esc(data.teams[1].name) + '</span></div>' +
      (rows || (data.note ? '<p class="ls-stats-msg">' + esc(data.note) + '</p>'
        : '<p class="ls-stats-msg">الإحصائيات غير متاحة لهذه المباراة بعد.</p>')) +
      ((data.cards && data.cards.length)
        ? '<h4 class="ls-goals-title"><span>البطاقات</span></h4><ul class="ls-goals">' +
          data.cards.map(function (c) {
            return '<li class="ls-goal"><b class="ls-goal-min" dir="ltr">' + esc(c.clock) + '</b>' +
              '<span class="ls-goal-player">' + esc(c.player || c.team) + '</span>' +
              (c.team && c.player ? '<span class="ls-goal-team">(' + esc(c.team) + ')</span>' : '') +
              '<span class="ls-goal-type">' + (c.red ? 'بطاقة حمراء' : 'بطاقة صفراء') + '</span></li>';
          }).join('') + '</ul>' : '') +
      (goals ? '<h4 class="ls-goals-title"><svg class="icon" aria-hidden="true"><use href="#i-ball"/></svg>' +
        '<span>الأهداف</span></h4><ul class="ls-goals">' + goals + '</ul>' : '') +
      (data.goalsMissing > 0 ? '<p class="ls-stats-msg">تفاصيل ' + data.goalsMissing +
        ' من الأهداف غير موثقة عند المصدر بعد.</p>' : '');
  }
  function loadStats(key, keep) {
    var box = document.getElementById('ls-stats-' + key.replace(/[^a-z0-9]/gi, '-'));
    if (!box) return;
    if (!keep) box.innerHTML = '<p class="ls-stats-msg">جارٍ جلب الإحصائيات…</p>';
    var parts = key.split(':');
    fetch(API + 'stats?league=' + encodeURIComponent(parts[0]) + '&event=' + encodeURIComponent(parts[1]))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var h = statsHtml(data);
        if (box.innerHTML !== h) box.innerHTML = h;
      })
      .catch(function () {
        box.innerHTML = '<p class="ls-stats-msg">تعذّر جلب الإحصائيات الآن، حاول بعد قليل.</p>';
      });
  }
  window.addEventListener('pita:monitor-applied', function () {
    if (loaded && matches.length) render();
  });
  function scheduleRetry() {
    if (retryTimer || pane.hidden) return;
    retryTimer = setTimeout(function () { retryTimer = null; load(); }, 10000);
  }
  // v2.66: نتيجة/حالة كأس مصر في matches.json (من يلاكورة عبر
  // السكربت) تُدمج في الجدول الحي هنا، لأن الوركر يقدّر حالة مباريات
  // الملف بالساعة ولا يمرر نتيجتها. مطابقة بالمعرّف أو بالفريقين.
  function normArName(x) {
    return String(x || '').toLowerCase()
      .replace(/[\u064b-\u0652\u0640]/g, '')
      .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[^\u0621-\u064a0-9a-z]+/g, ' ').trim();
  }
  function applyFileScores(list, fileDoc) {
    if (!fileDoc || !Array.isArray(fileDoc.matches)) return list;
    var today = '';
    try {
      today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers' })
        .format(new Date());
    } catch (e) { /* ignore */ }
    if (today && fileDoc.date !== today) return list;
    fileDoc.matches.forEach(function (f) {
      if (f.homeScore == null && !f.state && !f.postponed) return;
      var m = list.filter(function (x) { return String(x.id) === String(f.id); })[0] ||
        list.filter(function (x) {
          return normArName(x.home && x.home.name) === normArName(f.home) &&
            normArName(x.away && x.away.name) === normArName(f.away);
        })[0];
      if (!m) {
        if (f.league !== 'kooora.egypt_cup') return;
        m = {
          id: f.id, league: f.league, leagueName: f.leagueName || 'كأس مصر',
          channel: f.channel || '', channels: f.channel ? [f.channel] : [],
          commentator: f.commentator || '',
          date: fileDoc.date + 'T' + String(f.time || '00:00') + ':00+01:00',
          state: 'pre', clock: '', detail: '', stats: false, source: 'file',
          home: { name: f.home, nameEn: f.homeEn || f.home, score: null, logo: '' },
          away: { name: f.away, nameEn: f.awayEn || f.away, score: null, logo: '' }
        };
        list.push(m);
      }
      if (f.homeScore != null && f.awayScore != null) {
        m.home.score = String(f.homeScore);
        m.away.score = String(f.awayScore);
        m.home.winner = Number(f.homeScore) > Number(f.awayScore);
        m.away.winner = Number(f.awayScore) > Number(f.homeScore);
      }
      if (f.postponed) { m.postponed = true; m.detail = f.detail || 'مؤجلة'; }
      else if (f.state && stateRankOf(f.state) >= stateRankOf(m.state)) {
        m.state = f.state;
        if (f.detail) m.detail = f.detail;
        if (f.state === 'in' && f.detail && !m.clock) m.clock = f.detail;
        if (f.state === 'post') m.clock = '';
      }
    });
    return list;
  }
  function load() {
    if (loading) return; // طلب واحد في الطريق: لا سباق يفرغ القائمة
    loading = true;
    var seq = ++loadSeq;
    if (!loaded) render();
    Promise.all([
      fetch(API + 'scores').then(function (r) { return r.json(); }),
      fetch('matches.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ])
      .then(function (pair) {
        var data = pair[0];
        if (data && Array.isArray(data.matches))
          applyFileScores(data.matches, pair[1]);
        if (seq !== loadSeq) return;
        loading = false;
        if (!data || !data.ok || !Array.isArray(data.matches)) throw new Error('scores');
        // رد فارغ مع دوريات فاشلة لا يمحو مباريات معروضة: نبقيها
        // ونعيد المحاولة قريبًا بدل إظهار فراغ كاذب.
        if (loaded && matches.length && !data.matches.length && data.failedLeagues) {
          scheduleRetry();
          return;
        }
        loaded = true;
        loadFailed = false;
        // v2.6: نتيجة ظهرت لا تختفي في الجلسة؛ رد لاحق بلا نتيجة
        // (احتياطي matches.json عند تعثر المصدر الثاني) يُكمل من الذاكرة.
        data.matches.forEach(function (m) {
          var k = String(m.date || '').slice(0, 10) + '|' +
            String((m.home && (m.home.nameEn || m.home.name)) || '').toLowerCase() + '|' +
            String((m.away && (m.away.nameEn || m.away.name)) || '').toLowerCase();
          if (m.home && m.away && m.home.score != null && m.away.score != null) {
            knownScores[k] = { h: m.home.score, a: m.away.score, id: m.id, league: m.league,
              hl: m.home.logo || '', al: m.away.logo || '' };
          } else if (knownScores[k] && m.home && m.away) {
            m.home.score = knownScores[k].h; m.away.score = knownScores[k].a;
            if (!m.home.logo) m.home.logo = knownScores[k].hl;
            if (!m.away.logo) m.away.logo = knownScores[k].al;
            m.home.winner = Number(knownScores[k].h) > Number(knownScores[k].a);
            m.away.winner = Number(knownScores[k].a) > Number(knownScores[k].h);
            if (!/^\d+$/.test(String(m.id)) && /^\d+$/.test(String(knownScores[k].id))) m.id = knownScores[k].id;
            if (knownScores[k].league) m.league = knownScores[k].league;
          }
          if (m.state === 'in' || m.state === 'post') m.stats = true;
        });
        // v2.49: دمج كل مباراة مع آخر نسخة معروفة بكامل بياناتها،
        // وإبقاء مباراة اختفت من رد المصدر بدل محوها من الجدول.
        var prevMatches = matches.slice();
        var presentKeys = {};
        data.matches.forEach(function (m) {
          var k = matchKey(m);
          var old = knownMatches[k] ||
            prevMatches.filter(function (x) {
              return String(x.id) === String(m.id) && x.league === m.league;
            })[0];
          mergeMatch(old, m);
          knownMatches[matchKey(m)] = JSON.parse(JSON.stringify(m));
          presentKeys[matchKey(m)] = true;
          presentKeys['id:' + m.league + ':' + m.id] = true;
        });
        prevMatches.forEach(function (x) {
          if (!presentKeys[matchKey(x)] &&
              !presentKeys['id:' + x.league + ':' + x.id]) {
            fixStaleState(x);
            data.matches.push(x);
          }
        });
        matches = data.matches;
        msgEl.hidden = true;
        if (updatedEl) {
          updatedEl.textContent = 'آخر تحديث ' + timeAr(data.updatedAt || new Date().toISOString()) +
            ' بتوقيت الجزائر · تُحدّث كل دقيقة';
        }
        render();
        if (!matches.length && data.failedLeagues) scheduleRetry();
      })
      .catch(function () {
        if (seq !== loadSeq) return;
        loading = false;
        if (!loaded) {
          loadFailed = true;
          msgEl.hidden = true;
          render();
        }
        scheduleRetry();
      });
  }
  function start() {
    load();
    if (!timer) timer = setInterval(load, 60000);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  }
  window.__pitaScoresTab = function (paneName) {
    var on = paneName === 'scores';
    pane.hidden = !on;
    if (on) start(); else stop();
  };
  window.__pitaScoresLeave = stop;
  if (searchEl) searchEl.addEventListener('input', render);
  if (filterEl) filterEl.addEventListener('change', render);
  if (namesLangEl) namesLangEl.addEventListener('change', function () {
    namesLang = namesLangEl.value;
    try { localStorage.setItem(NAMES_LANG_KEY, namesLang); } catch (e) { /* ignore */ }
    render();
  });
  // v2.59: عند وصول حالة اللوحة يُعاد رسم الجدول فورًا، فلا تبقى
  // قناة عاملة (كالكأس) مضمرة بزر معطّل من رسم سابق لوصول الحالة.
  window.addEventListener('pita:control-applied', function () {
    if (typeof render === 'function') render();
  });
  listEl.addEventListener('click', function (e) {
    var retry = e.target.closest && e.target.closest('[data-ls-retry]');
    if (retry) { loadFailed = false; load(); return; }
    var watch = e.target.closest && e.target.closest('[data-watch]');
    if (watch) {
      var meta = window.__PITA_META;
      var target = meta && meta.byId ? meta.byId[watch.getAttribute('data-watch')] : null;
      var wanted = normChannelName(watch.getAttribute('data-watch-name') || '');
      // حارس أخير: لا تشغيل إن لم يطابق اسم القناة الهدف اسم الزر.
      if (target && wanted && normChannelName(target.name) !== wanted &&
          normChannelName(target.title) !== wanted) return;
      if (meta && meta.playById) meta.playById(watch.getAttribute('data-watch'), watch);
      return;
    }
    var btn = e.target.closest && e.target.closest('[data-stats]');
    if (!btn) return;
    var key = btn.getAttribute('data-stats');
    openStats[key] = !openStats[key];
    btn.setAttribute('aria-expanded', openStats[key] ? 'true' : 'false');
    var statsBtn = btn.querySelector('.ls-stats-btn');
    if (statsBtn) statsBtn.classList.toggle('is-open', !!openStats[key]);
    var box = document.getElementById('ls-stats-' + key.replace(/[^a-z0-9]/gi, '-'));
    if (box) {
      box.hidden = !openStats[key];
      if (openStats[key]) loadStats(key);
    }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (!pane.hidden) start();
  });
  // إقلاع ذاتي بعد تحديث الصفحة (v1.9.6): التهيئة الرئيسية في أعلى
  // الملف تفعّل قسم المباريات من #matches قبل تعريف هذه الوحدة في
  // آخر الملف، فنداء __pitaScoresTab الأول يضيع ولا يبدأ الجلب حتى
  // يتنقل المشاهد بين الأقسام. إن كنا على القسم وتبويبه الافتراضي
  // «مباريات اليوم» نبدأ فورًا بأنفسنا.
  var matchesSection = document.getElementById('matches');
  var onMatches = (matchesSection && matchesSection.classList.contains('active')) ||
    String(window.location.hash || '') === '#matches';
  var activeTab = document.querySelector('.matches-tabs .sub-btn.active');
  if (onMatches && (!activeTab || activeTab.getAttribute('data-match-tab') === 'scores')) {
    pane.hidden = false;
    start();
  }
})();

/* v2.42: زر ☰ لتبويبات المباريات على الهاتف */
(function () {
  'use strict';
  var btn = document.getElementById('matchesMenuBtn');
  var tabs = document.getElementById('matchesTabs');
  if (!btn || !tabs) return;
  function close() { tabs.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = tabs.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  tabs.addEventListener('click', function (e) { if (e.target.closest('[data-match-tab]')) close(); });
  document.addEventListener('click', function (e) { if (!tabs.contains(e.target) && e.target !== btn) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

/* v2.54: كل زائر يرتب الأقسام بالسحب، يُحفظ في متصفحه وحده */
(function(){
'use strict';
var KEY='pita-section-order-v1', FIXED=['home','matches','favs','history'];
var btn=document.getElementById('sectionOrderBtn'), reset=document.getElementById('sectionOrderReset'), hint=document.getElementById('sectionOrderHint');
if(!btn)return;
function movable(el){return el&&el.dataset&&el.dataset.cat&&FIXED.indexOf(el.dataset.cat)<0;}
function containers(){return ['sideNav','topNav','bottomNav'].map(function(id){return document.getElementById(id);}).filter(Boolean);}
function saved(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(function(x){return typeof x==='string'&&FIXED.indexOf(x)<0;}):[];}catch(e){return[];}}
function apply(){
 var order=saved(); if(order.length<2)return;
 containers().forEach(function(host){
  var items=[].slice.call(host.querySelectorAll(':scope > [data-cat]'));
  if(items.length<3)return;
  var head=items.filter(function(b){return b.dataset.cat==='home'||b.dataset.cat==='matches';});
  var tail=items.filter(function(b){return b.dataset.cat==='favs'||b.dataset.cat==='history';});
  var mid=items.filter(movable).sort(function(a,b){
    var ia=order.indexOf(a.dataset.cat), ib=order.indexOf(b.dataset.cat);
    return (ia<0?999:ia)-(ib<0?999:ib);});
  head.concat(mid,tail).forEach(function(b){host.appendChild(b);});
 });
}
function persist(host){
 var order=[].slice.call(host.querySelectorAll(':scope > [data-cat]')).filter(movable).map(function(b){return b.dataset.cat;});
 try{localStorage.setItem(KEY,JSON.stringify(order));}catch(e){}
 apply();
}
function mark(){containers().forEach(function(h){[].forEach.call(h.querySelectorAll(':scope > [data-cat]'),function(b){b.classList.toggle('movable',movable(b));});});}
btn.addEventListener('click',function(){
 var on=document.body.classList.toggle('section-editing');
 btn.setAttribute('aria-pressed',on?'true':'false');
 btn.textContent=on?'✓ تم الترتيب':'⇅ ترتيب الأقسام';
 reset.hidden=!on; hint.hidden=!on; mark();
});
reset.addEventListener('click',function(){try{localStorage.removeItem(KEY);}catch(e){} location.reload();});
var drag=null, moved=false;
document.addEventListener('pointerdown',function(e){
 if(!document.body.classList.contains('section-editing'))return;
 var el=e.target.closest&&e.target.closest('#sideNav [data-cat],#topNav [data-cat],#bottomNav [data-cat]');
 if(!movable(el))return;
 drag={el:el,host:el.parentNode,x:e.clientX,y:e.clientY}; moved=false;
 el.classList.add('dragging');
});
document.addEventListener('pointermove',function(e){
 if(!drag)return;
 if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>6)moved=true;
 if(!moved)return;
 e.preventDefault();
 var t=document.elementFromPoint(e.clientX,e.clientY);
 var over=t&&t.closest?t.closest('[data-cat]'):null;
 if(!over||over===drag.el||over.parentNode!==drag.host||!movable(over))return;
 var r=over.getBoundingClientRect();
 var horiz=drag.host.id!=='sideNav';
 var after=horiz?(e.clientX>r.left+r.width/2):(e.clientY>r.top+r.height/2);
 /* RTL: في الشريط الأفقي اليمين هو البداية */
 if(horiz&&getComputedStyle(drag.host).direction==='rtl')after=!after;
 drag.host.insertBefore(drag.el,after?over.nextSibling:over);
},{passive:false});
document.addEventListener('pointerup',function(){
 if(!drag)return;
 drag.el.classList.remove('dragging');
 if(moved)persist(drag.host);
 drag=null;
});
document.addEventListener('click',function(e){
 if(moved&&document.body.classList.contains('section-editing')){e.preventDefault();e.stopPropagation();moved=false;}
},true);
apply(); mark();
window.addEventListener('pita:control-applied',function(){apply();mark();});
setTimeout(function(){apply();mark();},1500);
})();

/* v2.55: الوضع الليلي/النهاري الزجاجي — يُحفظ اختيار المشاهد */
(function(){
'use strict';
var KEY='pita-theme-v1', btn=document.getElementById('themeBtn');
function current(){return document.documentElement.dataset.theme==='light'?'light':'dark';}
function paint(){
 var light=current()==='light';
 if(btn){btn.setAttribute('aria-pressed',light?'true':'false');
  btn.setAttribute('aria-label',light?'الوضع الليلي':'الوضع النهاري');}
 var meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute('content',light?'#eef5ef':'#07110d');
}
try{var saved=localStorage.getItem(KEY);
 if(saved==='light'||saved==='dark')document.documentElement.dataset.theme=saved;}catch(e){}
paint();
if(btn)btn.addEventListener('click',function(){
 var next=current()==='light'?'dark':'light';
 document.documentElement.dataset.theme=next;
 try{localStorage.setItem(KEY,next);}catch(e){}
 paint();
});
})();


/* v2.56: لا انزياح أفقي أبدًا — أي تمرير أفقي متبقٍّ من استعادة المتصفح
   أو تدوير الشاشة يُصفَّر فورًا، وتبقى الأشرطة الداخلية القابلة للسحب كما هي. */
(function () {
  function fixHorizontalShift() {
    if (window.scrollX) window.scrollTo(0, window.scrollY);
  }
  window.addEventListener('load', fixHorizontalShift);
  window.addEventListener('pageshow', fixHorizontalShift);
  window.addEventListener('resize', fixHorizontalShift);
  window.addEventListener('orientationchange', function () { setTimeout(fixHorizontalShift, 60); });
})();
