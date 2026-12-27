/* ==========================================================================
   clearkey-player.js — مشغّل DASH (MPD) مشفّر بـ ClearKey عبر Shaka Player
   ==========================================================================
   يقبل كائن إعدادات ديناميكيًا:
     {
       "title": "shahid11",
       "manifest_url": "https://.../index.mpd",
       "clear_key": { "<keyId hex>": "<key hex>" }   // أو نص: "<kid>:<key>" (عدة مفاتيح بفواصل/أسطر)
       "direct": false   // اختياري: true = الاتصال بالرابط مباشرة بدون Worker (لبعض المصادر التي تحجب الـ Worker مثل StarzPlay)
     }

   - افتراضيًا يمرّر الـ manifest والمقاطع عبر Cloudflare Worker:
       <proxyBase>?u=<encodeURIComponent(url)>
     (الـ Worker نفسه يعيد كتابة روابط المقاطع داخل MPD لتمر عبره أيضًا).
   - مع direct:true يستعمل manifest_url كما هو (يشترط أن يسمح المصدر بـ CORS).
   - يحمّل Shaka Player محليًا من vendor/shaka-player.compiled.js عند أول طلب.
   - متاح للاستعمال من الموقع (app.js) أو من صفحة watch-dash.html أو مباشرة:
       PitaClearKeyPlayer.play(videoEl, { manifest_url, clear_key })
       PitaClearKeyPlayer.create({ video, config: {...}, onError })
   ========================================================================== */
(function (global) {
  "use strict";

  var VERSION = "1.1.0";
  var DEFAULT_PROXY_BASE = "https://pita-proxy.khaled26101992.workers.dev/";
  var SHAKA_PATH = "vendor/shaka-player.compiled.js?v=4.16.61";
  var SHAKA_VERSION = "4.16.61";

  var shakaPromise = null;

  function PitaCkError(code, message, cause) {
    this.name = "PitaCkError";
    this.code = code || "error";
    this.friendlyMessage = message || "تعذّر تشغيل البث المشفّر.";
    this.message = this.friendlyMessage;
    this.cause = cause || null;
    if (Error.captureStackTrace) Error.captureStackTrace(this, PitaCkError);
  }
  PitaCkError.prototype = Object.create(Error.prototype);
  PitaCkError.prototype.constructor = PitaCkError;

  function isPitaError(e) {
    return !!(e && e.name === "PitaCkError" && e.friendlyMessage);
  }

  function normalizeHex(value) {
    var s = String(value == null ? "" : value).trim().replace(/^0x/i, "");
    s = s.replace(/[-:\s]/g, "").toLowerCase();
    return /^[0-9a-f]+$/.test(s) ? s : "";
  }

  // { "kid": "key" } أو [{kid, key}] أو "kid:key" / "kid:key,kid2:key2" → { kid: key } بصيغة hex نظيفة.
  // ClearKey يستعمل AES-128: كل من المعرّف والمفتاح 32 حرفًا hex (16 بايت).
  function normalizeClearKeys(clearKey) {
    var out = {};
    function add(kidRaw, keyRaw) {
      var kid = normalizeHex(kidRaw);
      var key = normalizeHex(keyRaw);
      if (kid.length === 32 && key.length === 32) out[kid] = key;
    }
    function addString(text) {
      String(text || "").split(/[\s,;]+/).forEach(function (pair) {
        if (!pair) return;
        var m = pair.match(/^([^:=]+)[:=]([^:=]+)$/);
        if (m) add(m[1], m[2]);
      });
    }
    if (!clearKey) return out;
    if (typeof clearKey === "string") {
      addString(clearKey);
    } else if (Array.isArray(clearKey)) {
      clearKey.forEach(function (item) {
        if (typeof item === "string") { addString(item); return; }
        if (!item || typeof item !== "object") return;
        add(item.kid || item.keyId || item.key_id || item.id, item.key || item.k || item.value);
      });
    } else if (typeof clearKey === "object") {
      Object.keys(clearKey).forEach(function (kid) { add(kid, clearKey[kid]); });
    }
    return out;
  }

  function decodeBase64Json(text) {
    try {
      var b64 = String(text).replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var str = new TextDecoder("utf-8").decode(bytes);
      return JSON.parse(str);
    } catch (e) { return null; }
  }

  function parseJson(text) {
    try { return JSON.parse(text); }
    catch (e) { throw new PitaCkError("config", "إعدادات JSON غير صالحة: " + (e && e.message ? e.message : "خطأ في الصياغة")); }
  }

  // يقبل: كائن إعدادات، نص JSON، "ck:<id من PITA_DASH_CHANNELS>"، "ck:<JSON>"،
  // أو "ck:<base64url(JSON)>"، أو معرّفًا مجرّدًا من السجل.
  function resolveConfig(input) {
    var src = input;

    if (typeof src === "string") {
      var s = src.trim();
      if (/^ck:/i.test(s)) {
        var payload = s.slice(3).trim();
        if (payload.charAt(0) === "{") {
          src = parseJson(payload);
        } else {
          var reg1 = global.PITA_DASH_CHANNELS || {};
          if (Object.prototype.hasOwnProperty.call(reg1, payload)) src = reg1[payload];
          else {
            var decoded = decodeBase64Json(payload);
            if (decoded) src = decoded;
            else throw new PitaCkError("config", "القناة المشفّرة «" + payload + "» غير موجودة في dash-channels.js.");
          }
        }
      } else if (s.charAt(0) === "{") {
        src = parseJson(s);
      } else {
        var reg2 = global.PITA_DASH_CHANNELS || {};
        if (Object.prototype.hasOwnProperty.call(reg2, s)) src = reg2[s];
      }
    }

    if (!src || typeof src !== "object" || Array.isArray(src)) {
      throw new PitaCkError("config", "إعدادات القناة المشفّرة غير موجودة أو غير صالحة.");
    }

    var manifest = String(src.manifest_url || src.manifestUrl || src.manifest || src.mpd_url || "").trim();
    if (!/^https?:\/\//i.test(manifest)) {
      throw new PitaCkError("config", "الحقل manifest_url مفقود أو ليس رابطًا صالحًا (http/https).");
    }

    var keys = normalizeClearKeys(src.clear_key || src.clearKeys || src.clearkeys);
    if (!Object.keys(keys).length && src.key_id && src.key) {
      keys = normalizeClearKeys({ [src.key_id]: src.key });
    }
    if (!Object.keys(keys).length) {
      throw new PitaCkError("config", "الحقل clear_key مفقود أو لا يحتوي مفاتيح ClearKey صالحة (32 حرفًا hex لكل من المعرّف والمفتاح).");
    }

    var direct = src.direct === true || src.direct === "true" || src.direct === 1 ||
      src.no_proxy === true || src.bypass_proxy === true ||
      src.proxy === false || src.use_proxy === false || /^direct$/i.test(String(src.mode || src.proxy_mode || ""));

    return {
      title: String(src.title || src.name || "ClearKey DASH"),
      manifest_url: manifest,
      clear_key: keys,
      direct: !!direct,
      proxy_base: normalizeProxyBase(src.proxy_base || src.proxyBase || "")
    };
  }

  function normalizeProxyBase(value) {
    var s = String(value == null ? "" : value).trim();
    if (!s || !/^https?:\/\//i.test(s)) return "";
    return s.replace(/[?&]+$/, "");
  }

  function getProxyBase(config, options) {
    var fromConfig = config && config.proxy_base ? normalizeProxyBase(config.proxy_base) : "";
    var fromOptions = options ? normalizeProxyBase(options.proxyBase) : "";
    var fromGlobal = normalizeProxyBase(global.PITA_PROXY_BASE);
    return fromConfig || fromOptions || fromGlobal || DEFAULT_PROXY_BASE;
  }

  // رابط البث عبر الـ Worker: <proxyBase>?u=<encoded URL>
  // إن كان الرابط أصلًا عبر نفس الـ Worker نتركه كما هو.
  function proxify(url, proxyBase) {
    var base = normalizeProxyBase(proxyBase) || DEFAULT_PROXY_BASE;
    var target = String(url || "").trim();
    if (target.indexOf(base) === 0) return target;
    var sep = base.indexOf("?") >= 0 ? "&" : "?";
    return base + sep + "u=" + encodeURIComponent(target);
  }

  function loadShaka() {
    if (global.shaka && global.shaka.Player) return Promise.resolve(global.shaka);
    if (shakaPromise) return shakaPromise;
    shakaPromise = new Promise(function (resolve, reject) {
      var sc = document.createElement("script");
      sc.src = SHAKA_PATH;
      sc.async = true;
      sc.onload = function () {
        if (global.shaka && global.shaka.Player) resolve(global.shaka);
        else { shakaPromise = null; reject(new PitaCkError("shaka-load", "تعذّر تحميل مكتبة Shaka Player.")); }
      };
      sc.onerror = function () {
        shakaPromise = null;
        reject(new PitaCkError("shaka-load", "تعذّر تحميل مكتبة Shaka Player (vendor/shaka-player.compiled.js)."));
      };
      (document.head || document.documentElement).appendChild(sc);
    });
    return shakaPromise;
  }

  function checkClearKeySupport() {
    var nav = global.navigator || {};
    var unsupported = new PitaCkError("clearkey-unsupported", "المتصفح لا يدعم تشفير ClearKey/EME — استعمل Chrome أو Edge أو Firefox.");
    if (!nav.requestMediaKeySystemAccess) return Promise.reject(unsupported);

    // بعض المتصفحات (Chrome) ترفض طلبًا بلا audioCapabilities/videoCapabilities،
    // لذا نجرّب عدة صيغ ونعتبر النجاح في أي منها كافيًا.
    var configs = [
      [{
        initDataTypes: ["cenc"],
        audioCapabilities: [{ contentType: "audio/mp4; codecs=\"mp4a.40.2\"" }],
        videoCapabilities: [{ contentType: "video/mp4; codecs=\"avc1.42E01E\"" }]
      }],
      [{
        initDataTypes: ["cenc"],
        audioCapabilities: [{ contentType: "audio/mp4" }],
        videoCapabilities: [{ contentType: "video/mp4" }]
      }],
      [{ initDataTypes: ["cenc"] }]
    ];

    var i = 0;
    function attempt() {
      if (i >= configs.length) return Promise.reject(unsupported);
      var cfg = configs[i++];
      var p;
      try { p = nav.requestMediaKeySystemAccess("org.w3.clearkey", cfg); }
      catch (e) { return attempt(); }
      return Promise.resolve(p).then(function () { return true; }, function () { return attempt(); });
    }
    return attempt().then(function (ok) { if (!ok) throw unsupported; });
  }

  function describeError(err) {
    if (isPitaError(err)) {
      return { code: err.code || "error", message: err.friendlyMessage, raw: err };
    }
    var code = err && typeof err.code === "number" ? err.code : 0;
    var raw = err && err.message ? String(err.message) : "";
    var msg;
    if (code >= 4000 && code < 5000) {
      msg = "فشل فك تشفير ClearKey — تأكد من صحة المفتاح ومطابقته لهذا البث.";
    } else if (code >= 1000 && code < 2000) {
      msg = "تعذّر جلب البث عبر وسيط Cloudflare — تحقق من الاتصال بالإنترنت ومن إعداد الـ Worker.";
    } else if (code >= 3000 && code < 4000) {
      msg = "تعذّر فك ترميز البث — قد يكون مفتاح ClearKey غير صحيح أو الترميز غير مدعوم في هذا المتصفح.";
    } else {
      msg = "تعذّر تشغيل البث المشفّر" + (raw ? " (" + raw.slice(0, 140) + ")." : ".");
    }
    return { code: code ? "shaka-" + code : "error", message: msg, raw: err };
  }

  /* إنشاء جلسة تشغيل. options:
       video      عنصر <video> (مطلوب)
       config     كائن/نص الإعدادات (أو مرّر manifest_url و clear_key مباشرة في options)
       proxyBase  عنوان الـ Worker (اختياري؛ الأولوية لـ proxy_base داخل الإعدادات)
       onLoaded   (controller) => void
       onError    (message, info, shakaError) => void   أخطاء بعد نجاح التحميل
     يعيد Promise<controller> وعليه destroy(). */
  function create(options) {
    options = options || {};
    var video = options.video;
    if (!video || typeof video !== "object") {
      return Promise.reject(new PitaCkError("config", "عنصر الفيديو مفقود."));
    }

    var configInput = options.config !== undefined ? options.config
      : (options.manifest_url ? options : undefined);
    var cfg;
    if (configInput === undefined) {
      return Promise.reject(new PitaCkError("config", "إعدادات القناة المشفّرة مفقودة."));
    }
    try { cfg = resolveConfig(configInput); }
    catch (e) { return Promise.reject(e); }

    var proxyBase = getProxyBase(cfg, options);
    var manifestUrl = cfg.direct ? cfg.manifest_url : proxify(cfg.manifest_url, proxyBase);
    var destroyed = false;
    var loaded = false;
    var runtimeErrorSent = false;
    var player = null;

    var controller = {
      version: VERSION,
      video: video,
      config: cfg,
      proxyBase: proxyBase,
      direct: !!cfg.direct,
      manifestUrl: manifestUrl,
      proxiedManifestUrl: manifestUrl,
      player: null,
      keySystem: "",
      tracks: [],
      destroy: destroy
    };

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      controller.player = null;
      player = null;
      try { if (controller._player && controller._player.destroy) controller._player.destroy(); } catch (e) { /* ignore */ }
      controller._player = null;
      try { video.pause(); } catch (e) { /* ignore */ }
    }

    return loadShaka().then(function (shaka) {
      if (destroyed) throw new PitaCkError("cancelled", "أُلغي التشغيل.");
      if (!shaka.Player.isBrowserSupported()) {
        throw new PitaCkError("unsupported", "المتصفح لا يدعم تشغيل DASH (MSE) — استعمل Chrome أو Edge أو Firefox.");
      }
      return checkClearKeySupport();
    }).then(function () {
      if (destroyed) throw new PitaCkError("cancelled", "أُلغي التشغيل.");
      var shaka = global.shaka;
      player = new shaka.Player();
      controller._player = player;
      controller.player = player;

      player.addEventListener("error", function (ev) {
        if (destroyed || !loaded) return;         // أخطاء التحميل الأولى تصل عبر رفض Promise
        if (runtimeErrorSent) return;
        runtimeErrorSent = true;
        var info = describeError(ev && ev.detail);
        if (typeof options.onError === "function") options.onError(info.message, info, ev && ev.detail);
      });

      return player.attach(video).then(function () {
        if (destroyed) return;
        player.configure({
          drm: {
            clearKeys: cfg.clear_key,
            retryParameters: { maxAttempts: 2, baseDelay: 500, backoffFactor: 1.5, timeout: 20000 }
          },
          streaming: {
            retryParameters: { maxAttempts: 3, baseDelay: 500, backoffFactor: 1.5, timeout: 30000 },
            bufferingGoal: 30,
            rebufferingGoal: 2,
            bufferBehind: 30
          },
          manifest: {
            retryParameters: { maxAttempts: 3, baseDelay: 500, backoffFactor: 1.5, timeout: 30000 }
          }
        });
        return player.load(manifestUrl);
      }).then(function () {
        if (destroyed) throw new PitaCkError("cancelled", "أُلغي التشغيل.");
        loaded = true;
        try { controller.keySystem = player.keySystem(); } catch (e) { controller.keySystem = ""; }
        try { controller.tracks = player.getVariantTracks(); } catch (e) { controller.tracks = []; }
        if (typeof options.onLoaded === "function") {
          try { options.onLoaded(controller); } catch (e) { /* ignore */ }
        }
        return controller;
      });
    }).catch(function (err) {
      if (destroyed || (err && err.code === "cancelled")) {
        throw new PitaCkError("cancelled", "أُلغي التشغيل.");
      }
      var info = describeError(err);
      try { if (controller._player) controller._player.destroy(); } catch (e) { /* ignore */ }
      controller._player = null;
      controller.player = null;
      player = null;
      throw new PitaCkError(info.code, info.message, err);
    });
  }

  // اختصار: ينشئ الجلسة ثم يشغّل الفيديو (مع كتم تلقائي إن منع المتصفح الصوت).
  function play(video, config, options) {
    options = options || {};
    return create({
      video: video,
      config: config,
      proxyBase: options.proxyBase,
      onLoaded: options.onLoaded,
      onError: options.onError
    }).then(function (ctl) {
      var p;
      try { p = video.play(); } catch (e) { p = null; }
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (!err || err.name !== "NotAllowedError") return;
          video.muted = true;
          try {
            var p2 = video.play();
            if (p2 && p2.catch) p2.catch(function () {});
          } catch (e) { /* ignore */ }
        });
      }
      return ctl;
    });
  }

  global.PitaClearKeyPlayer = {
    VERSION: VERSION,
    SHAKA_VERSION: SHAKA_VERSION,
    DEFAULT_PROXY_BASE: DEFAULT_PROXY_BASE,
    PitaCkError: PitaCkError,
    normalizeClearKeys: normalizeClearKeys,
    normalizeProxyBase: normalizeProxyBase,
    proxify: proxify,
    resolveConfig: resolveConfig,
    loadShaka: loadShaka,
    describeError: describeError,
    create: create,
    play: play
  };
})(window);
