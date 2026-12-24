/* تنبيهات مباريات PITA TV — اشتراك Web Push بموافقة المشاهد */
(function () {
  'use strict';
  var PUSH_BASE = 'https://pita-proxy.khaled26101992.workers.dev';
  var btn = document.getElementById('pushBtn');
  var panel = document.getElementById('pushPanel');
  if (!btn || !panel) return;
  var msg = document.getElementById('pushMsg');
  var enableBtn = document.getElementById('pushEnable');
  var disableBtn = document.getElementById('pushDisable');
  var boxes = {
    daily: document.getElementById('pushPrefDaily'),
    prematch: document.getElementById('pushPrefPrematch'),
    result: document.getElementById('pushPrefResult')
  };

  function say(text) { if (msg) msg.textContent = text || ''; }
  function prefs() {
    return { daily: !!boxes.daily.checked, prematch: !!boxes.prematch.checked, result: !!boxes.result.checked };
  }
  function savePrefsLocal() {
    try { localStorage.setItem('pita_push_prefs', JSON.stringify(prefs())); } catch (e) { /* */ }
  }
  function loadPrefsLocal() {
    try {
      var p = JSON.parse(localStorage.getItem('pita_push_prefs') || 'null');
      if (p) { boxes.daily.checked = p.daily !== false; boxes.prematch.checked = p.prematch !== false; boxes.result.checked = p.result !== false; }
    } catch (e) { /* */ }
  }
  function supported() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }
  function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function setState(on) {
    btn.classList.toggle('push-on', !!on);
    btn.setAttribute('aria-label', on ? 'تنبيهات المباريات مفعّلة' : 'فعّل تنبيهات المباريات');
    var label = btn.querySelector('span');
    if (label) label.textContent = on ? 'التنبيهات مفعّلة' : 'تنبيهات المباريات';
    enableBtn.hidden = !!on;
    disableBtn.hidden = !on;
  }
  function b64ToBytes(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function registration() { return navigator.serviceWorker.ready; }

  function refresh() {
    if (!supported()) { setState(false); return; }
    registration().then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) { setState(!!sub && Notification.permission === 'granted'); })
      .catch(function () { setState(false); });
  }

  function subscribe() {
    if (!supported()) {
      say(isIos() && !isStandalone()
        ? 'على آيفون: ثبّت تطبيق PITA TV أولًا من زر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»، ثم افتحه وفعّل التنبيهات من داخله.'
        : 'متصفحك لا يدعم تنبيهات المباريات. جرّب متصفحًا حديثًا مثل Chrome.');
      return;
    }
    say('جارٍ التفعيل…');
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') {
        say('لم تسمح بالإشعارات، فلن تصلك تنبيهات المباريات. يمكنك التفعيل لاحقًا من إعدادات المتصفح لهذا الموقع.');
        setState(false);
        return null;
      }
      return fetch(PUSH_BASE + '/push/public-key').then(function (r) {
        if (!r.ok) throw new Error('التنبيهات غير مهيأة بعد على الخادم، حاول لاحقًا.');
        return r.json();
      }).then(function (d) {
        return registration().then(function (reg) {
          return reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: b64ToBytes(d.publicKey)
          });
        });
      }).then(function (sub) {
        savePrefsLocal();
        return fetch(PUSH_BASE + '/push/subscribe', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ subscription: sub.toJSON(), prefs: prefs() })
        }).then(function (r) {
          if (!r.ok) throw new Error('تعذّر حفظ الاشتراك، حاول مرة أخرى.');
          setState(true);
          say('تم التفعيل ✅ ستصلك تنبيهات المباريات والقنوات الناقلة حسب اختياراتك.');
        });
      });
    }).catch(function (e) { say(e && e.message ? e.message : 'حدث خطأ أثناء التفعيل، حاول مرة أخرى.'); });
  }

  function unsubscribe() {
    if (!supported()) return;
    registration().then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) {
        if (!sub) { setState(false); return; }
        var endpoint = sub.endpoint;
        return sub.unsubscribe().then(function () {
          return fetch(PUSH_BASE + '/push/unsubscribe', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ endpoint: endpoint })
          }).catch(function () { /* الاشتراك أُلغي محليًا على أي حال */ });
        });
      })
      .then(function () { setState(false); say('أُوقفت تنبيهات المباريات. يمكنك إعادة تفعيلها متى شئت.'); })
      .catch(function () { say('تعذّر الإيقاف، حاول مرة أخرى.'); });
  }

  btn.addEventListener('click', function () {
    var open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) {
      loadPrefsLocal();
      if (!supported() && isIos() && !isStandalone())
        say('على آيفون: ثبّت تطبيق PITA TV أولًا، ثم فعّل التنبيهات من داخله.');
      refresh();
    }
  });
  document.getElementById('pushClose').addEventListener('click', function () {
    panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
  });
  enableBtn.addEventListener('click', subscribe);
  disableBtn.addEventListener('click', unsubscribe);
  Object.keys(boxes).forEach(function (k) {
    boxes[k].addEventListener('change', function () {
      savePrefsLocal();
      if (!supported()) return;
      registration().then(function (reg) { return reg.pushManager.getSubscription(); })
        .then(function (sub) {
          if (!sub) return;
          return fetch(PUSH_BASE + '/push/subscribe', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ subscription: sub.toJSON(), prefs: prefs() })
          }).then(function () { say('حُفظت اختياراتك ✅'); });
        }).catch(function () { /* */ });
    });
  });
  loadPrefsLocal();
  refresh();
})();
