/* ==========================================================================
   dash-channels.js — قنوات DASH المشفّرة بـ ClearKey (إعدادات JSON لكل قناة)
   ==========================================================================
   • لإضافة قناة جديدة: انسخ كائنًا من PITA_DASH_CHANNELS وغيّر المفتاح
     (المعرّف مثل shahid11) ثم أضف في channels.js سطرًا:
         { name: "اسم القناة", url: "ck:shahid11", type: "clearkey", groups: ["sports"] }
     أو افتح المشغّل المستقل مباشرة:
         watch-dash.html?id=shahid11
     أو مرّر الإعدادات كاملة في الرابط:
         watch-dash.html?config=<encodeURIComponent(JSON)>
   • clear_key: كائن { "keyId": "keyValue" } بصيغة hex (32 حرفًا لكل قيمة،
     يمكن كتابة معرّف المفتاح بصيغة UUID بشرطات مثل AB081A70-4AAD-...).
   • proxy_base (اختياري): لتجاوز عنوان الـ Worker العام لهذه القناة فقط.
   • PITA_PROXY_BASE: عنوان Cloudflare Worker الذي يمرّ عبره الـ MPD والمقاطع
     (بدونه يستعمل المشغّل القيمة الافتراضية في clearkey-player.js).
   ========================================================================== */

window.PITA_PROXY_BASE = window.PITA_PROXY_BASE || "https://pita-proxy.khaled26101992.workers.dev/";

window.PITA_DASH_CHANNELS = {
  shahid11: {
    title: "shahid11",
    manifest_url: "https://shahid-sports-1-enc.edgenextcdn.net/out/v1/0169cfa282614ebe97ef0201da87bb04/index.mpd",
    clear_key: {
      "ab081a704aad41829b1123b09b6ecafd": "dd51609092fff15e68b91debf5d591f9"
    }
  }
};
