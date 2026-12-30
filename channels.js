/* ==========================================================================
   channels.js  —  قائمة القنوات (هذا هو الملف الوحيد الذي تعدّله)
   ==========================================================================
   كل قناة = سطر واحد داخل { }  وينتهي بفاصلة ,

   ▶ تعديل رابط:   غيّر النص داخل  url: "..."  فقط (لا تلمس ما حوله).
   ▶ حذف قناة:     احذف سطرها كاملاً (من { إلى },) أو ضع // في أول السطر.
   ▶ إضافة قناة:   انسخ سطراً موجوداً والصقه في أي مكان وغيّر
   ▶ لا حاجة لأي أرقام أو ترتيب في أي ملف آخر.

   الحقول:
     name    اسم البطاقة (مطلوب)
     url     رابط البث (مطلوب) — أو servers لعدة سيرفرات (انظر أمثلة Bein Sport)
     groups  أين تظهر القناة (مطلوب)، ويمكن وضع أكثر من مكان:
               قنوات عامة: algerian moroccan egyptian palestinian tunisian french saudi iraqi
               أقسام:       news sports sports_fr sports_other islamic docs kids
     title   (اختياري) العنوان في نافذة التشغيل، الافتراضي = name
     type    (اختياري) "hls" أو "ts" أو "tsaac" أو "iframe" أو "open"(يفتح في تبويب جديد)
              أو "capture" = التقاط رابط m3u8 من صفحة خارجية عبر الـ Worker (يُعرض إطار الصفحة إن لم يُعثر على رابط)
     icon    (اختياري) أيقونة FontAwesome بدون fa- مثل "futbol" أو "mosque"
     logo    (اختياري) مسار صورة شعار القناة مثل "icons/channels/xxx.png" — إن غاب تُعرض أحرف الاسم

   قواعد الكتابة (أكثر أسباب التعطل):
     1) النص بين علامتَي اقتباس مزدوجتين "..."  وإذا كان في النص علامة " اكتبها \"
     2) فاصلة , بعد كل حقل وبعد كل } 
     3) لا تحذف [ أو ] أو { أو } بالخطأ.
   إذا أخطأت: يظهر شريط أحمر أعلى الموقع يخبرك بالقناة/السطر الخطأ، ويبقى الموقع يعمل.
   رمز {proxy} داخل الرابط يعني عنوان الوسيط (PROXY_BASE) تلقائياً.
   ========================================================================== */

var CHANNELS = [
  // ───────── قنوات جزائرية ─────────
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Bein Sport News", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=bein-sport-news-uviea4", type: "ts" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=bein-sport-news-server2-k4j8lb", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 2", url: "https://hls.buzworld.site/live1/current/720p.m3u8", type: "hls" },
  { name: "Server 2", url: "https://hls.buzworld.site/live1/current/720p.m3u8", type: "iframe" },
] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Bein Sport Global", groups: ["sports"], icon: "futbol",
       servers: [
      { name: "Server 0", url: "{proxy}?c=bein-sport-global-czq8gl", type: "hls" },
      { name: "Server 1", url: "{proxy}?c=bein-sport-global-server-2", type: "ts" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_hd/tracks-v1a1/mono.m3u8", type: "hls" },
      { name: "Server 3 FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_fhd/tracks-v1a1/mono.m3u8", type: "hls" },
    ] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، سيرفر محذوف نهائيًا من اللوحة)
{ name: "Bein Sport 1", groups: ["sports"], icon: "futbol", servers: [
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_1_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_1_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 0 SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://kolos.354564.sbs/hls/kora1/480p/index.m3u8", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-1-server-1-0szom2", type: "hls" },
  { name: "RB TEST", url: "https://fhlsport964.cdq805neth.xyz/token-IkF-mbfHKPeGv20rkvY5n2uFlJvR1i3jOCb8lKNHE2Tw5uOZHURbFIssqQtOQkofWn_byzxmlfxzdJceAhYDv8xsSE0.b/cfall/s2001/v3b/89s26160nUE0pQbiY3OfLKxhZGO4p3EgZl50o3N%3D/hedy/sx_1054078/index.m3u8", type: "hls" },
  { name: "Server 5", url: "{proxy}?c=bein-sport-1-server-2-99ko5e", type: "hls" },
  { name: "Server 6", url: "https://hls.goodgame.ru/hls/223869-video.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 7", url: "{proxy}?c=syriabein1-3od764", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "buzworld", url: "{proxy}?c=ctl-bein-sport-1-d78cjr", type: "hls" },
] },
// ملاحظة: 1 سيرفر محذوف من العرض لم يُدرج في كتلة «الجزائرية الثانية».
  { name: "Bein Sport 2", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0 SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://kolos.354564.sbs/hls/kora2/480p/index.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 0", url: "{proxy}?c=kora2bein-tjlztx", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_2_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_2_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 5", url: "{proxy}?c=syriabein2-kyqbtx", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "buzworld", url: "{proxy}?c=ctl-bein-sport-2-ypvax6", type: "hls" },
] },
  { name: "Bein Sport 3", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=bein-sport-3-ar-0re88x", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-1-frbein-sport-3-h1m8h7", type: "hls" },
  { name: "Server 2 SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://kolos.354564.sbs/hls/kora3/480p/index.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 3 SD", url: "{proxy}?c=kora3bein-nols9o", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_3_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "edge FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_3_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "Server 6", url: "{proxy}?c=syriabein3-s47njx", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "Bein Sport 4", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=bein-sport-4-ar-ix2lrz", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-4-hfwecv", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 2 SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://kolos.354564.sbs/hls/kora4/480p/index.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 3 SD", url: "{proxy}?c=kora4bein-3uawcl", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_4_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_4_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 6", url: "{proxy}?c=syriabein4-vqkin5", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge low", url: "{proxy}?c=ctl-bein-sport-4-b2a79b", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Bein Sport 5", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=bein-sport-5-ar-nwndiv", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-5-ar-nwndiv", type: "hls" },
  { name: "Server 2 SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://kolos.354564.sbs/hls/kora5/480p/index.m3u8", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 3 SD", url: "{proxy}?c=kora5bein-quqamj", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_5_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_5_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "Server 6", url: "{proxy}?c=syriabein5-15zauc", type: "hls" }, // معطّل حاليًا من اللوحة
] },   
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Bein Sport 6", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=bein-sport-6-ar-nsvl1k", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-6-ar-nsvl1k", type: "hls" },
  { name: "Server 2 SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://kolos.354564.sbs/hls/kora6/480p/index.m3u8", type: "hls" },
  { name: "Server 3 SD", url: "{proxy}?c=kora6bein-4frk9p", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "edge SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_6_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_6_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "Server 6", url: "{proxy}?c=syriabein6-6pgwor", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "Bein Sport 7", groups: ["sports"], icon: "futbol", servers: [
  { name: "DZ SERVER", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://8080-agrdfqgn4ee4otbz6zuoiz7z6m.instabox.tech/bein_sports_7/index.m3u8", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-7-ar-gphksf", type: "hls" },
  { name: "edge SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_7_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_7_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "Server 4", url: "{proxy}?c=syriabein7-oe8xct", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "Bein Sport 8", groups: ["sports"], icon: "futbol", servers: [
  { name: "edge SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_8_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_8_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "Server 3", url: "{proxy}?c=syriabein8-xn9ext", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "Bein Sport 9", groups: ["sports"], icon: "futbol", servers: [
  { name: "edge SD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_9_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "edge HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_9_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
  { name: "Server 3", url: "{proxy}?c=syriabein9-sk04lc", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "Bein Sport 10", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_10_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1 FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/qa/bein/bein_sport_10_fhd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      //{ name: "Server 4", url: "https://matchora.to/embed/channel/1660393", type: "iframe" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660394", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein10", type: "iframe" }
    ] },
  { name: "Bein Sports Xtra 1 AR", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "{proxy}?c=bein-sports-xtra-1-ar-0x3jzk", type: "hls" }
    ] },
  { name: "Bein Sports Xtra 2 AR", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "{proxy}?c=bein-sports-xtra-2-ar-79k7rt", type: "hls" }
    ] },

  // ───────── قنوات مغربية ─────────
  // قناة بلا سيرفرات حُذفت كتلتها من الملف من اللوحة: العيون
  { name: "Shahid 1", title: "shahid 1", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "ck:shahid1", type: "clearkey"},
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fyusfstore.ai.studio%2Flive%2Fmbc1.m3u8", type: "hls" }
    ] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، نسخة لوحة مدمجة في قناة الملف)
{ name: "Shahid 2", title: "shahid 2", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "ClearKey DASH", url: "ck:shahid2", type: "clearkey" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://yusfstore.ai.studio/live/mbc2.m3u8", type: "hls" }
    ] },
  // ───────── قنوات مصرية ─────────
  { name: "Shahid 3", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "ClearKey DASH", url: "ck:shahid3", type: "clearkey" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://yusfstore.ai.studio/live/mbc3.m3u8", type: "hls" }
    ] },
  { name: "shahid 4", url: "ck:shahid4", type: "clearkey", groups: ["sports"], icon: "futbol" },
  { name: "shahid 5", url: "ck:shahid5", type: "clearkey", groups: ["sports"], icon: "futbol" },
  { name: "StarzPlay 1", url: "ck:starzplay1", type: "clearkey", groups: ["sports"], icon: "futbol" },
  { name: "StarzPlay 2", url: "ck:starzplay2", type: "clearkey", groups: ["sports"], icon: "futbol" },
  { name: "StarzPlay 3", url: "ck:starzplay3", type: "clearkey", groups: ["sports"], icon: "futbol" },  
  { name: "StarzPlaySport 1", url: "https://pl.matchlivehd.com/?dash_play=ef4fd4e637bcc135e39b7178", type: "iframe", groups: ["sports"], icon: "futbol" },  
  { name: "Sport 1", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport1", type: "iframe" }
    ] },
  { name: "Sport 2", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport2", type: "iframe" }
    ] },
  { name: "Sport 3", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport3", type: "iframe" }
    ] },
  { name: "Sport 4", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport4", type: "iframe" }
    ] },
  { name: "Sport 5", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport5", type: "iframe" }
    ] }, 
  { name: "Sport 6", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http%3A%2F%2Fedge02.cdn.omxx.net%2Flive%2Far%2Fqa%2Fbein%2Fbein_sport_6_fhd%2Ftracks-v1a1%2Fmono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport6", type: "iframe" }
    ] }, 
  { name: "Sport 7", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http%3A%2F%2Fedge02.cdn.omxx.net%2Flive%2Far%2Fqa%2Fbein%2Fbein_sport_7_fhd%2Ftracks-v1a1%2Fmono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport7", type: "iframe" }
    ] }, 
  { name: "Sport 8", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport8", type: "iframe" }
    ] },
  { name: "AVA SPORT", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fyusfstore.ai.studio%2Flive%2Favasport.m3u8", type: "hls" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles8%2Fplaylist.m3u8", type: "hls" }
    ] },
  { name: "NRT SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fhls.goodgame.ru%2Fmanifest%2F224035_master.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "ASO SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fyusfstore.ai.studio%2Flive%2Fasosport.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "ALWAN SPORTS 1", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server", url: "{proxy}?c=alwan-g9li8k", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=ctl-alwan-sports-1-c5tmy7", type: "hls" },
  { name: "Server 2", url: "{proxy}?c=ctl-alwan-sports-1-84em4t", type: "hls" },
] }, 
  { name: "ALWAN SPORTS 2", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=alwan2-server2-knvmim", type: "hls" },
] },
  { name: "ALWAN SPORTS 3", url: "{proxy}?c=alwan3-q8pw7s", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "ALWAN SPORTS 4", url: "{proxy}?c=alwan4-bs080x", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "ALWAN SPORTS 5", url: "https://andam.uk/ytlive/alwansport/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alwan5-flsemp", type: "hls" },
      { name: "Server 0", url: "{proxy}?c=alwan5-server2-gz6bpc", type: "hls" }
    ] },
  { name: "ALWAN SPORTS 6", url: "{proxy}?c=alwan6-6g6zxl", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 1", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=alkass-1-d233k2", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Done&title=Alkass%201&bare=1", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-alkass-1-fz25sy", type: "hls" },
] },
  { name: "Alkass 2", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-2-4ahggy", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Dtwo&title=Alkass%202&bare=1", type: "iframe" }
    ] },
  { name: "Alkass 3", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-3-ofpi1v", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Dthree&title=Alkass%203&bare=1", type: "iframe" }
    ] },
  { name: "Alkass 4", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-4-5tp6u9", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Dfour&title=Alkass%204&bare=1", type: "iframe" }
    ] },
  { name: "Alkass 5", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-5-4l92n1", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Dfive&title=Alkass%205&bare=1", type: "iframe" }
    ] },
  { name: "Alkass 6", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-6-t405qp", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Dsix&title=Alkass%206&bare=1", type: "iframe" }
    ] },
  { name: "Alkass 7", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-7-4hz4uu", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Dseven&title=Alkass%207&bare=1", type: "iframe" }
    ] },
  { name: "Alkass 8", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alkass-8-kpr3wd", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Falkass-net.php%3Fid%3Deight&title=Alkass%208&bare=1", type: "iframe" }
    ] },
  { name: "Thmanyah 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/sa/thamanya/thamanya_1hevc/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/sa/thamanya/thamanya_2hevc/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ar/sa/thamanya/thamanya_3hevc/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http%3A%2F%2Fedge02.cdn.omxx.net%2Flive%2Fku%2Fku%2Funit%2Ffalcone_1%2Ftracks-v1a1%2Fmono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http%3A%2F%2Fedge02.cdn.omxx.net%2Flive%2Fku%2Fku%2Funit%2Ffalcone_2%2Ftracks-v1a1%2Fmono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge02.cdn.omxx.net/live/ku/ku/mtv/mtv_sport/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "الفجر 1", title: "قناة الفجر الفلسطينية الأولى", groups: ["palestinian", "sports"], icon: "futbol", servers: [
  { name: "Server", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalfajertv&bare=1", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-1-jfod11", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "الفجر 2", title: "قناة الفجر الفلسطينية الثانية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalfajertv2&bare=1", type: "iframe", groups: ["palestinian", "sports"], icon: "futbol" },
  { name: "الفجر 3", title: "قناة الفجر الفلسطينية الثالثة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalfajertv3&bare=1", type: "iframe", groups: ["palestinian", "sports"], icon: "futbol" },
  { name: "الفجر 4", title: "قناة الفجر الفلسطينية الرابعة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalfajertv4&bare=1", type: "iframe", groups: ["palestinian", "sports"], icon: "futbol" },
  { name: "الفجر 5", title: "قناة الفجر الفلسطينية الخامسة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalfajertv5&bare=1", type: "iframe", groups: ["palestinian", "sports"], icon: "futbol" },
  { name: "IRIB Varzesh", title: "IRIB VARZESH", url: "{proxy}?c=irib-varzesh-server-0", type: "hls", groups: ["sports"], icon: "futbol"  },
  { name: "IRIB 3", url: "{proxy}?c=irib-3-server-0", type: "hls", groups: ["sports"], icon: "futbol"  },
  { name: "Koora Sport", groups: ["sports"], icon: "futbol", servers: [
  { name: "Server 0", url: "https://sportsoonline.click/channels/hd/hd4.php", type: "iframe" },
  { name: "Server 0", url: "https://vz.matchiz.space/p/iua4lvagbf7bu45j.html", type: "iframe" },
] },
  { name: "MBC_ACTION", url: "{proxy}?c=mbc-action-server-0-2", type: "hls", groups: ["sports"], icon: "futbol",  },
  { name: "AD SPORT 1 HD", groups: ["sports"], icon: "futbol", servers: [
  { name: "ClearKey DASH", url: "ck:adsport1", type: "clearkey" },
  { name: "Server 0", url: "{proxy}?c=monitor-9ba0c89b-lyyl", type: "ts" },
] },
  { name: "AD SPORT 2 HD", groups: ["sports"], icon: "futbol", servers: [
  { name: "ClearKey DASH", url: "ck:adsport2", type: "clearkey" },
  { name: "Server 1", url: "{proxy}?c=ad-sport-2-hd-server-0-2", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=ctl-ad-sport-2-hd-95bljk", type: "hls" },
] },
  { name: "الشارقة الرياضية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dal_sharjah_sport1&title=%D8%A7%D9%84%D8%B4%D8%A7%D8%B1%D9%82%D8%A9%20%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["sports"], icon: "futbol" },
  { name: "الشارقة الرياضية 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dal_sharjah_sport2&title=%D8%A7%D9%84%D8%B4%D8%A7%D8%B1%D9%82%D8%A9%20%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9%202&bare=1", type: "iframe", groups: ["sports"], icon: "futbol" },
  { name: "Arryadia", groups: ["moroccan", "sports"], servers: [
  { name: "Server 1", url: "{proxy}?c=ctl-arryadia-s5ho2t", type: "hls" },
  { name: "Server 0", url: "https://snrt.player.easybroadcast.io/events/73_arryadia_k2tgcj0", type: "iframe" },
] },
  { name: "BEIN SPORT 1 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FBEINSPORT1FR%2Findex.m3u8%3Ftoken%3DQkVJTlNQT1JUMUZSfG5vX2NoZWNrX2lwfDE3OTg2NjY3MTk%3D.7c682800d427d69a7711045515ddedf0d166b862e9185db6d2cffda42c32b2ab&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=bein-sport-1-fr-server-2-klvd5v", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-1-fr-server-0", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 2", url: "{proxy}?c=ctl-bein-sport-1-fr-3boudg", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "streambox", url: "{proxy}?c=ctl-bein-sport-1-fr-pcl9bv", type: "hls" },
] },
  { name: "BEIN SPORT 2 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FBEINSPORT2FR%2Findex.m3u8%3Ftoken%3DQkVJTlNQT1JUMkZSfG5vX2NoZWNrX2lwfDE3OTg2NjY3MTk%3D.5b6319c527cd66eaf714646b8c0b083a5664be4689062d4755992b0df999a8c1&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=bein-sport-2-fr-server-2-awkgd1", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=bein-sport-2-fr-server-0", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 2", url: "{proxy}?c=bein-sport-2-fr-server-1", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 3", url: "{proxy}?c=ctl-bein-sport-2-fr-ikza3k", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 3 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FBEINSPORT3FR%2Findex.m3u8%3Ftoken%3DQkVJTlNQT1JUM0ZSfG5vX2NoZWNrX2lwfDE3OTg2NjY3MjA%3D.60f7e5c152cf2f846f62e8004e6621e7737cfcec94dae51b04af416c63166426&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=bein-sport-3-fr-server1-ajem3m", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=bein-sport-3-fr-server2-7pfyuc", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=bein-sport-3-fr-5ppwbc", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 3", url: "{proxy}?c=ctl-bein-sport-3-fr-t3qe33", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 4 MAX FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FbeINMAX4FR%2Findex.m3u8%3Ftoken%3DYmVJTk1BWDRGUnxub19jaGVja19pcHwxNzk4NjY2NzI1.f4996e317539fef03890607c3fd77b6864d124ee5cd690291f914ec5d397cb8f&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=bein-sport-4-fr-server-0", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sport-4-max-fr-oftelw", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 5 MAX FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FbeINMAX5FR%2Findex.m3u8%3Ftoken%3DYmVJTk1BWDVGUnxub19jaGVja19pcHwxNzk4NjY2NzI2.fe96ebe7a6218ddc3f7cc556b129e960a1a6314e9fc54b10fee89d2432e08428&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=bein-sport-5-fr-server-0", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sport-5-max-fr-daz4e3", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 6 MAX FR", groups: ["sports_fr"], servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FbeINMAX6FR%2Findex.m3u8%3Ftoken%3DYmVJTk1BWDZGUnxub19jaGVja19pcHwxNzk4NjY2NzI3.87efc8756a965cb619081d8fe41cde8ffbc4455da1614f21480eb735a405d4c6&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=ctl-bein-sport-6-max-fr-ssdhm3", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 7 MAX FR", groups: ["sports_fr"], servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FbeINMAX7FR%2Findex.m3u8%3Ftoken%3DYmVJTk1BWDdGUnxub19jaGVja19pcHwxNzk4NjY2NzI4.bed7217e7642a9a13aab89b0e775f3128bbfc14e88120ddda2718843172763b5&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=ctl-bein-sport-7-max-fr-i2uavy", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 8 MAX FR", groups: ["sports_fr"], servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FbeINMAX8FR%2Findex.m3u8%3Ftoken%3DYmVJTk1BWDhGUnxub19jaGVja19pcHwxNzk4NjY2NzI5.612b5a971863e13a693b76eb3a8049d7c98252cd00566f920b96454b7773baa9&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=ctl-bein-sport-8-max-fr-ivu505", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "BEIN SPORT 9 MAX FR", groups: ["sports_fr"], servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FbeINMAX9FR%2Findex.m3u8%3Ftoken%3DYmVJTk1BWDlGUnxub19jaGVja19pcHwxNzk4NjY2NzMw.6afbd9313cc6bcf4d8eda2fa715715316d9da2df2d003fae2b2e248e49937e39&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=ctl-bein-sport-9-max-fr-rdjdde", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "RMC SPORT 1 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FRMCSPORT1FR%2Findex.m3u8%3Ftoken%3DUk1DU1BPUlQxRlJ8bm9fY2hlY2tfaXB8MTc5ODY2NjczMQ%3D%3D.e7db1523b21a9efe0eb0f80abd1c468c65c8015302ef6a915e233a32988aaffc&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=rmc-sport-1-hd-fr-2h45tq", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=rmc-sport-1-hd-fr-4gyjkh", type: "hls" },
  { name: "Server 2", url: "{proxy}?c=rmc-sport-1-fr-server-0", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "streambox", url: "{proxy}?c=ctl-rmc-sport-1-fr-7adzag", type: "hls" },
] },
  { name: "RMC SPORT 2 FR", groups: ["sports_fr"], icon: "futbol",
    servers: [
   { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FRMCSPORT2FR%2Findex.m3u8%3Ftoken%3DUk1DU1BPUlQyRlJ8bm9fY2hlY2tfaXB8MTc5ODY2NjczMg%3D%3D.147909821d6ee9ef0f654d5e392c837de3c010a2ce24ae04dab6c3393ac08382&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
   { name: "Server 0", url: "{proxy}?c=rmc-sport-2-fr-hzgxnv", type: "hls" },
   { name: "Server 1", url: "{proxy}?c=rmc-sport-2-hd-fr-apn4dx", type: "hls" }
    ] },
  { name: "Rmc sport 1", groups: ["sports_fr"], icon: "sport", servers: [
  { name: "Server 0", url: "{proxy}?c=rmc-sport-access-82jcis", type: "hls" },
] },
  { name: "CANAL+ SPORT", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FCANALSPORTFR%2Findex.m3u8%3Ftoken%3DQ0FOQUxTUE9SVEZSfG5vX2NoZWNrX2lwfDE3OTg2NjY3MjI%3D.9486839507d88a7c2dae12bb6acf4fb7f0ccd32f5096070f4bec25772034f554&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=canal-sport-server-2-6t45pd", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=canal-sport-server-1-6t2mvq", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=canal-sport-server-0", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 3", url: "{proxy}?c=ctl-canal-sport-zx3o38", type: "hls" },
  { name: "servfond", url: "{proxy}?c=ctl-canal-sport-l314x7", type: "hls" },
] },
  { name: "CANAL+ FOOT", groups: ["sports_fr"], servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FFOOTPLUSFR%2Findex.m3u8%3Ftoken%3DRk9PVFBMVVNGUnxub19jaGVja19pcHwxNzk4NjY2NzIz.b7dd2319458d3a2b85f8ed4ba01e5cf9419e9af65f63d03a89a5c9636712b44b&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=ctl-canal-foot-0yizsh", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=ctl-canal-foot-8jsrai", type: "hls" },
  { name: "streambox", url: "{proxy}?c=ctl-canal-foot-hbbwge", type: "hls" },
] },

  // ───────── قنوات فلسطينية ─────────
  { name: "CANAL+ SPORT 360", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "Server 0", url: "{proxy}?c=canal-sport-360-server-0", type: "hls" },
  { name: "streambox", url: "{proxy}?c=ctl-canal-sport-360-0dwh65", type: "hls" },
] },
  // ───────── قنوات تونسية ─────────
  { name: "L'Equipe", groups: ["french", "sports_fr"], icon: "futbol",
    servers: [
      { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FER1FR%2Findex.m3u8%3Ftoken%3DRVIxRlJ8bm9fY2hlY2tfaXB8MTc5ODY2NjcxNQ%3D%3D.fd2e8d471d5c411404900024a338cc69e12b63afc53c6e39673d8216c6f3451b&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
      { name: "Server 0", url: "{proxy}?c=l-equipe-server-0-2", type: "hls" },
      { name: "Server 1", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/l_equipe/live.livx/playlist.m3u8", type: "hls" }
    ] },
  { name: "ligue 1+", groups: ["sports_fr"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "{proxy}?c=ligue-1-48iufa", type: "hls" }
    ] },

  // ───────── قنوات فرنسية ─────────
  { name: "Eurosport 1 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FEuro1FR%2Findex.m3u8%3Ftoken%3DRXVybzFGUnxub19jaGVja19pcHwxNzk4NjY2NzE1.8457d3b1f9e4310666723ac693636318dd1ac565a4839febb941a800ccbbe4f2&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "Server 0", url: "{proxy}?c=ctl-eurosport-1-fr-nj4p2m", type: "hls" },
] },
  { name: "Eurosport 2 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FEuro2FR%2Findex.m3u8%3Ftoken%3DRXVybzJGUnxub19jaGVja19pcHwxNzk4NjY2NzE1.22df85a59c24d9fcd83f4473cc6475166ca74cbcec97b4688d7cf0174d862db2&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
] }, 
  { name: "DAZN 1 FR", groups: ["sports_fr"], icon: "futbol", servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FDAZN1FR%2Findex.m3u8%3Ftoken%3DREFaTjFGUnxub19jaGVja19pcHwxNzk4NjY2NzI0.3c24e173b9bc41e4e8f4e83ea862e60da08b381f1a3c786dc91680385f25de37&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
] },
  { name: "Bein Sport USA", groups: ["sports_other"], icon: "futbol", servers: [
  { name: "server 0", url: "{proxy}?c=bein-sport-usa-eseego", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sport-usa-l8o46p", type: "hls" },
] },
  { name: "Bein Sports ENG Xtra (720p)", groups: ["sports_other"], icon: "futbol", servers: [
  { name: "Server", url: "{proxy}?c=bein-sports-eng-xtra-720p-hw76h5", type: "hls" },
] },
  { name: "A Spor", groups: ["sports_other"], servers: [
  { name: "Server 0", url: "{proxy}?c=ctl-a-spor-y4lquq", type: "hls" },
  { name: "Server 1", url: "{proxy}?c=ctl-a-spor-pha9hx", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 2", url: "{proxy}?c=ctl-a-spor-rwp1o1", type: "hls" },
  { name: "Server 3", url: "{proxy}?c=ctl-a-spor-y0owzf", type: "hls" },
] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Bein Sport 1 Eng", groups: ["sports_other"], icon: "futbol", servers: [
  { name: "AIV ClearKey", url: "ck:bein1_aiv", type: "clearkey" },
] },
  { name: "Bein Sport 2 Eng", groups: ["sports_other"], icon: "futbol", servers: [
  { name: "AIV ClearKey", url: "ck:bein2_aiv", type: "clearkey" },
] },
  { name: "Bein Sport 3 Eng", groups: ["sports_other"], icon: "futbol", servers: [
  { name: "AIV ClearKey", url: "ck:bein3_aiv", type: "clearkey" },
] },
  { name: "beIN Sports 1 turk", groups: ["sports_other"], servers: [
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sports-1-turk-ujz6pl", type: "hls" },
] },
  { name: "beIN Sports 2 turk", groups: ["sports_other"], servers: [
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sports-2-turk-hdxe68", type: "hls" },
] },
  { name: "beIN Sports 3 turk", groups: ["sports_other"], servers: [
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sports-3-turk-6i7nw1", type: "hls" },
] },
  // ───────── القنوات السعودية ─────────
  { name: "bein Sports 4 turk", groups: ["sports_other"], servers: [
  { name: "Server 1", url: "{proxy}?c=ctl-bein-sports-4-turk-azm610", type: "hls" },
] },
  { name: "IDMAN TV", groups: ["sports_other"], servers: [
  { name: "Server 0", url: "https://bugsfreeweb.github.io/LiveTVCollector/BugsfreeStreams/StreamsTV-BD/idman_tv_3c3597ca.m3u8", type: "iframe" },
] },
  { name: "الجزيرة", title: "قناة الجزيرة الإخبارية", groups: ["news"], icon: "globe" ,
    servers: [   
      { name: "Server 1", url: "{proxy}?c=server-1-7b87bd", type: "hls",  },
      { name: "Server 2", url: "{proxy}?c=server-2-7e87c1", type: "hls",  }
    ] },
  { name: "BBC العربية", title: "قناة BBC العربية", url: "{proxy}?c=bbc-server-0", type: "hls", groups: ["news"], icon: "globe-europe",  },
  { name: "DW Arabic TV", groups: ["news"], icon: "globe",
    servers: [
      { name: "Server 1", url: "{proxy}?c=dw-arabic-tv-server-1-2", type: "hls",  },
      { name: "Server 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Ddwtvarabia&title=Server%202&bare=1", type: "iframe" }
    ] },
  { name: "France 24 Arabic", groups: ["news"], icon: "globe",
    servers: [
      { name: "Server 0", url: "{proxy}?c=france-24-arabic-br4v0o", type: "hls" }
    ] },
  { name: "Al Ghad TV", url: "{proxy}?c=al-ghad-tv-server-0", type: "hls", groups: ["news"], icon: "globe",  },
  { name: "RT روسيا اليوم", url: "{proxy}?c=rt-server-0", type: "hls", groups: ["news"], icon: "globe",  },
  { name: "Al Mayadeen", title: "Almayadeen", url: "{proxy}?c=al-mayadeen-server-0", type: "hls", groups: ["news"], icon: "globe",  },
  { name: "المنار", title: "قناة المنار", groups: ["news"], icon: "globe" ,
    servers: [
      { name: "Server 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmanartv3&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D9%86%D8%A7%D8%B1&bare=1", type: "iframe" }
    ] },
  { name: "التلفزيون العربي", title: "Alaraby TV", groups: ["news"], icon: "globe" ,
    servers: [
      { name: "Server 1", url: "{proxy}?c=server-1-24741d", type: "hls",  },
      { name: "Server 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dalarabytv&title=Alaraby%20TV&bare=1", type: "iframe" }
    ] },
  { name: "Bein Movies 1 Premiere", groups: ["movies"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=bein-movies-1-premiere-720p-ojo18f", type: "hls" }
    ] },
  { name: "Bein Movies 2 Action", groups: ["movies"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=bein-movies-2-action-1w2j10", type: "hls" }
    ] },
  { name: "Bein Movies 3 Drama", groups: ["movies"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=bein-movies-3-drama-6g1xko", type: "hls" }
    ] },
  { name: "Bein Movies 4 Family", groups: ["movies"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=bein-movies-4-family-ufgso1", type: "hls" }
    ] },
  { name: "Aflam ", groups: ["movies"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=aflam-vzrj7t", type: "hls" }
    ] },
  { name: "الوثائقية المصرية", title: "Alwathaeqya الوثائقية المصرية", groups: ["egyptian", "docs"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=link-a1w8tn", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalwathaeqya&title=Alwathaeqya%20%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9%20%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe" }
    ] },
  { name: "قناة المجد الوثائقية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_documentary&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "docs"], icon: "film" },
  { name: "قناة المجد الطبيعية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_taabeaa&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D8%A7%D9%84%D8%B7%D8%A8%D9%8A%D8%B9%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "docs"], icon: "leaf" },
  { name: "AD NAT GEO HD", groups: ["docs"], icon: "film" ,
    servers: [
   { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dnational_geo&title=AD%20NAT%20GEO%20HD&bare=1", type: "iframe" },
   { name: "Server 0", url: "{proxy}?c=ad-nat-geo-hd-server-0-htfe7j", type: "hls" }
    ] },
  { name: "Al Jazeera Documentary", groups: ["docs"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=al-jazeera-documentary-5tw2kf", type: "hls" }
    ] },
  { name: "Asharq Documentary", groups: ["docs"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=asharq-documentary-bo05pl", type: "hls" }
    ] },
  { name: "قناة المجد العلمية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_scientific&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D8%A7%D9%84%D8%B9%D9%84%D9%85%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "flask" },
  { name: "قناة مجد للأطفال", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_kids&title=%D9%82%D9%86%D8%A7%D8%A9%20%D9%85%D8%AC%D8%AF%20%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "child" },
  { name: "قناة روضة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_rawda&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B1%D9%88%D8%B6%D8%A9&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "seedling" },
  { name: "قناة بسمة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_bassma&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A8%D8%B3%D9%85%D8%A9&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "smile" },
  { name: "قناة تغاريد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_taghreed&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%AA%D8%BA%D8%A7%D8%B1%D9%8A%D8%AF&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "music" },
  { name: "MBC 3", groups: ["kids"], icon: "child" ,
    servers: [ 
      { name: "Server 0", url: "{proxy}?c=mbc-3-server-0-2", type: "hls",  },
      { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc3&title=MBC%203&bare=1", type: "iframe" }
    ] },
  { name: "Spacetoon", groups: ["kids"], icon: "rocket" ,
    servers: [ 
      { name: "Server 0", url: "{proxy}?c=spacetoon-server-0", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dspacetoon_live&title=Spacetoon&bare=1", type: "iframe" }
    ] },
  { name: "4Kids_TV Algeria", groups: ["kids"], icon: "rocket" ,
    servers: [ 
         { name: "Server 0", url: "{proxy}?c=4kids-tv-algeria-i8y37b", type: "hls" }
    ] },
  { name: "BabyTV MENA", groups: ["kids"], icon: "rocket" ,
    servers: [ 
         { name: "Server 0", url: "{proxy}?c=babytv-mena-z7opa4", type: "hls" }
    ] },
  { name: "أطفال ومواهب", groups: ["kids"], icon: "child" ,
    servers: [ 
         { name: "Server 0", url: "{proxy}?c=server-0-33f3c5", type: "hls" }
    ] },
  { name: "براعم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dbaraem&title=%D8%A8%D8%B1%D8%A7%D8%B9%D9%85&bare=1", type: "iframe", groups: ["kids"], icon: "seedling" },
  { name: "جيم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Djscc1&title=%D8%AC%D9%8A%D9%85&bare=1", type: "iframe", groups: ["kids"], icon: "gamepad" },
  { name: "طيور الجنة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dtoyoraljanah&title=%D8%B7%D9%8A%D9%88%D8%B1%20%D8%A7%D9%84%D8%AC%D9%86%D8%A9&bare=1", type: "iframe", groups: ["kids"], icon: "dove" },
  { name: "المجد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmajid_tv&title=%D8%A7%D9%84%D9%85%D8%AC%D8%AF&bare=1", type: "iframe", groups: ["kids"], icon: "moon" },
  { name: "Amou Yazid TV", groups: ["kids"], icon: "smile" ,
    servers: [ 
         { name: "Server 0", url: "{proxy}?c=amou-yazid-tv-server-0", type: "hls" }
    ] },
  { name: "القرآن الكريم", groups: ["saudi", "islamic"], icon: "quran",
    servers: [
      { name: "Server 0", url: "{proxy}?c=link-2akhqr", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dqoran_tv&title=%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85&bare=1", type: "iframe" }
    ] },
  { name: "السنة النبوية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsuna_tv1&title=%D8%A7%D9%84%D8%B3%D9%86%D8%A9%20%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "قناة اقرأ", groups: ["saudi", "islamic"], icon: "mosque" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=link-8novir", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Diqraa_arabic&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%82%D8%B1%D8%A3&bare=1", type: "iframe" }
    ] },
  { name: "قناة المجد للقرآن الكريم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_quran&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D9%84%D9%84%D9%82%D8%B1%D8%A2%D9%86%20%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "quran" },
  { name: "قناة المجد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "قناة الحديث النبوي", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_hadeeth&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB%20%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "Iqraa Quran", groups: ["islamic"], icon: "quran", url: "{proxy}?c=iqraa-quran-w1gesk", type: "hls" },
  { name: "الأرضية الجزائرية", title: "قناة الأرضية الجزائرية", groups: ["algerian"], icon: "globe", servers: [
  { name: "Server", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dentv_algerie&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B1%D8%B6%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-link-t2s8ej", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "الجزائرية الثالثة", title: "قناة الجزائرية الثالثة", groups: ["algerian"], icon: "globe", servers: [
  { name: "Server 0", url: "{proxy}?c=link-nbe0x3", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dthalitha&title=Server%201&bare=1", type: "iframe" },
  { name: "Server 2", url: "{proxy}?c=ctl-link-dd26b1", type: "hls" }, // معطّل حاليًا من اللوحة
] },
  { name: "الجزائرية السادسة", title: "قناة الجزائرية السادسة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dalgerie6&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9%20%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "الجزائرية الثانية", title: "قناة الجزائرية الثانية", groups: ["algerian"], icon: "globe", servers: [
  { name: "Server 1", url: "watch-elahmad-popup.html?url=https://www.elahmad.ru/tv/algeria_live.php?id=algerie", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-link-2tvz8l", type: "hls" },
  { name: "Server 2", url: "{proxy}?c=ctl-link-f8l9rn", type: "hls" },
] },
  { name: "الفجر الجزائرية", title: "قناة الفجر الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Del_fadjr_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%81%D8%AC%D8%B1%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "النهار تي في", title: "Ennahar Tv النهار تي في", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dalnahartvnews&title=Ennahar%20Tv%20%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%B1%20%D8%AA%D9%8A%20%D9%81%D9%8A&bare=1", type: "iframe", groups: ["algerian"], icon: "newspaper" },
  { name: "الشروق نيوز", title: "EchoroukNews الشروق نيوز", groups: ["algerian"], icon: "newspaper", servers: [
  { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dechorouk_news&title=Server%201&bare=1", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-link-4658dc", type: "hls" },
] },
  { name: "الشروق تي في", title: "EchoroukHD الشروق تي في", groups: ["algerian"], servers: [
  { name: "Server", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dechorouk_tvhd&title=EchoroukHD%20%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82%20%D8%AA%D9%8A%20%D9%81%D9%8A&bare=1", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-link-fah9pu", type: "hls" },
] },

  // ───────── القنوات العراقية ─────────
  { name: "AL24News", title: "قناة AL24News الجزائرية", groups: ["algerian"], icon: "newspaper" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=al24news-server-0-5c8ysb", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dal24news&title=Server%201&bare=1", type: "iframe" }
    ] },   
  { name: "قناة الجزائرية ONE", title: "ONE الجزائرية", groups: ["algerian"], icon: "newspaper" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=one-hgco4a", type: "hls" }
    ] },
  { name: "الهداف الجزائرية", title: "قناة الهداف الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Delheddaf&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%87%D8%AF%D8%A7%D9%81%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "futbol" },
  { name: "البلاد الجزائرية", title: "قناة البلاد الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delbilad1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A8%D9%84%D8%A7%D8%AF%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "El Djazair N1", title: "Dzair TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Ddzair_tv&title=Dzair%20TV&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "Samira TV", title: "قناة Samira TV الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dsamiratv&title=%D9%82%D9%86%D8%A7%D8%A9%20Samira%20TV%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "utensils" },
  { name: "Bahia TV", groups: ["algerian"], servers: [
  { name: "Server 0", url: "{proxy}?c=ctl-bahia-tv-e7m36q", type: "hls" },
] },
  { name: "الأقصى", title: "قناة الأقصى الفلسطينية", groups: ["palestinian"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=link-hbcdey", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daqsatv1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A3%D9%82%D8%B5%D9%89%20%D8%A7%D9%84%D9%81%D9%84%D8%B3%D8%B7%D9%8A%D9%86%D9%8A%D8%A9&bare=1", type: "iframe" }
    ] },
  { name: "السلام", title: "قناة السلام الفلسطينية", groups: ["palestinian"], servers: [
  { name: "Server 0", url: "{proxy}?c=link-97l80w", type: "hls" },
  { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsalam_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%A7%D9%84%D9%81%D9%84%D8%B3%D8%B7%D9%8A%D9%86%D9%8A%D8%A9&bare=1", type: "iframe" },
] },
  { name: "Ajyal TV", groups: ["palestinian"], servers: [
  { name: "Server 0", url: "{proxy}?c=ajyal-tv-8piakw", type: "hls" },
] },
  { name: "الوطنية 1", title: "alWataniya الوطنية التونسية 1", groups: ["tunisian"],
    servers: [
      { name: "Server 0", url: "{proxy}?c=1-server-0-e1db42", type: "hls",  },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dwatania1&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "الوطنية 2", title: "alWataniya الوطنية التونسية 2", groups: ["tunisian"],
    servers: [
      { name: "Server 0", url: "{proxy}?c=2-server-0-69e540", type: "hls",  },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dwatania2&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "MBC Masr", groups: ["egyptian"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=mbc-masr-server-0-2", type: "hls",  },
      { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_masr&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "MBC Masr 2", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_masr2&title=MBC%20Masr%202&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "MBC Masr Drama", type: "iframe", groups: ["egyptian"], icon: "theater-masks" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=mbc-masr-drama-ecudad", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmbc_masr_drama&title=MBC%20Masr%20Drama&bare=1", type: "iframe" }
    ] },
  { name: "On Time Sports 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_time_sports1&title=On%20Time%20Sports%201&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "On Time Sports 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_time_sports2&title=On%20Time%20Sports%202&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Cima TV", groups: ["egyptian"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=cima-tv-3fcv0n", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dcima&title=Cima%20TV&bare=1", type: "iframe" }
    ] },
  { name: "Safa TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsafatv&title=Safa%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Elnas TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delnastv&title=Elnas%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Azhari TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dazharitv&title=Azhari%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Al Rahma", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalrahma_1&title=Al%20Rahma&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "El Sharq", groups: ["egyptian"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=el-sharq-c3597u", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delsharqtv1&title=El%20Sharq&bare=1", type: "iframe" }
    ] },
  { name: "Alfath TV", groups: ["egyptian"], icon: "mosque" ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=alfath-tv-7071u7", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalfath_tv&title=Alfath%20TV&bare=1", type: "iframe" }
    ] },
  { name: "Watan TV", groups: ["egyptian"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=watan-tv-sbipt3", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dwatanegypt&title=Watan%20TV&bare=1", type: "iframe" }
    ] },
  { name: "ERTU 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Degypt_channel1&title=ERTU%201&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Al Masriyah", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalmasriyah&title=Al%20Masriyah&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "ERTU 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dal_thaniya&title=ERTU%202&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Egyptian Tv", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Degyptian_tv&title=Egyptian%20Tv&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Mekameleen", groups: ["egyptian"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=mekameleen-zqjma8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmekameleen_tv1&title=Mekameleen&bare=1", type: "iframe" }
    ] },
  { name: "Al-Nahar", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnahar_tv1&title=Al-Nahar&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Al-Nahar Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnahar_drama1&title=Al-Nahar%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Al-Nahar Life", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnahar_life&title=Al-Nahar%20Life&bare=1", type: "iframe", groups: ["egyptian"] },

  // ───────── أخبار ─────────
  { name: "Sada Elbalad", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsadaelbalad&title=Sada%20Elbalad&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delbaladtv2&title=Sada%20Elbalad2&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsadadrama&title=Sada%20Elbalad%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlKahera WalNas", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalkaherawalnas1&title=AlKahera%20WalNas&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },   
  { name: "AlKahera WalNas2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalkaherawalnas2&title=AlKahera%20WalNas2&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "dmc Live", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Ddmc_live_tv&title=dmc%20Live&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "dmc Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Ddmc_drama_tv&title=dmc%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "ON Ent", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dontv1&title=ON%20Ent&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "ON Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_drama&title=ON%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  // ───────── رياضة ─────────
  //{ name: "Final Pubg Mobile", url: "https://pull-flv-l11-sg01.tiktokcdn.com/game/stream-1849976229482463324_sd5g2t52.flv?_session_id=048-202612112143113631E312758EA010F423.1796996635231&_webnoredir=1&abr_pts=-2800&expire=1798206193&sign=e616085ab98053e7fbc9359a4e5020f5", type: "ts", groups: ["sports"], icon: "gamepad" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "ON Sport", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_sport&title=ON%20Sport&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Al Shams", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalshamstv&title=Al%20Shams&bare=1", type: "iframe", groups: ["egyptian"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Maspero Zaman", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3DMasperoZaman&title=Maspero%20Zaman&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "AlHadath Alyoum", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalhadath_alyoum&title=AlHadath%20Alyoum&bare=1", type: "iframe", groups: ["egyptian"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "Alshoub TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalshoobtv&title=Alshoub%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "CBC Egypt", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_tv&title=CBC%20Egypt&bare=1", type: "iframe", groups: ["egyptian"] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (اسم سيرفر معدّل)
{ name: "CBC Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_drama&title=CBC%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (اسم سيرفر معدّل)
{ name: "Extra News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_extranews&title=Extra%20News&bare=1", type: "iframe", groups: ["egyptian"], icon: "newspaper" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (اسم سيرفر معدّل)
{ name: "Extra Live", groups: ["egyptian"], icon: "newspaper",
    servers: [
      { name: "Server 0", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fyoutube.php%3Fid%3Dextralivetv&title=Server%201&bare=1", type: "iframe" }
    ] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (اسم سيرفر معدّل)
{ name: "CBC Sofra", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_sofra&title=CBC%20Sofra&bare=1", type: "iframe", groups: ["egyptian"], icon: "utensils" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (اسم سيرفر معدّل)
{ name: "Al Ahly TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalahly_tv&title=Al%20Ahly%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Zamalek Sports", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dzamalek&title=Zamalek%20Sports&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Alhayat Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalhayat_drama&title=Alhayat%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlHayat TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalhayat_1&title=AlHayat%20TV&bare=1", type: "iframe", groups: ["egyptian"] },   
  { name: "Mehwar TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delmehwar&title=Mehwar%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Cinema", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_cinema&title=Nile%20Cinema&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Nile Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_drama&title=Nile%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Nile Comedy", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_comedy&title=Nile%20Comedy&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Family", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_family&title=Nile%20Family&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Life", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_life&title=Nile%20Life&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Culture", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dnileculture&title=Nile%20Culture&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Sport", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnilesport&title=Nile%20Sport&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },  
  { name: "Nile News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_news&title=Nile%20News&bare=1", type: "iframe", groups: ["egyptian"], icon: "newspaper" },  
  { name: "Nile TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnile_tv&title=Nile%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Alghad TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalghad_alarab&title=Alghad%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة) — تنبيه: مخفية حاليًا من اللوحة
{ name: "Panorama drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_drama&title=Panorama%20drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر محذوف نهائيًا من اللوحة)
{ name: "Panorama drama 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_drama2&title=Panorama%20drama%202&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
// ملاحظة: 1 سيرفر محذوف من العرض لم يُدرج في كتلة «ALWAN SPORTS 2».  
  { name: "Panorama Film", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_film&title=Panorama%20Film&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama Food", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_food&title=Panorama%20Food&bare=1", type: "iframe", groups: ["egyptian"], icon: "utensils" },
  { name: "Ten TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dtentv&title=Ten%20TV&bare=1", type: "iframe", groups: ["egyptian"] },  
  { name: "Mix Bel Araby", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmixbelaraby&title=Mix%20Bel%20Araby&bare=1", type: "iframe", groups: ["egyptian"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، سيرفر محذوف نهائيًا من اللوحة)
{ name: "Mix Bel Araby 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmix_bel_araby&title=Mix%20Bel%20Araby%201&bare=1", type: "iframe", groups: ["egyptian"] },
// ملاحظة: 1 سيرفر محذوف من العرض لم يُدرج في كتلة «Alkass 1». 
  { name: "Mix one", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmix_one&title=Mix%20one&bare=1", type: "iframe", groups: ["egyptian"] }, 
   { name: "Mix TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmix_tv&title=Mix%20TV&bare=1", type: "iframe", groups: ["egyptian"] }, 
   { name: "Al Qahera News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalqahera_news&title=Al%20Qahera%20News&bare=1", type: "iframe", groups: ["egyptian"], icon: "newspaper" }, 
   { name: "MBC Iraq", groups: ["iraqi"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=mbc-iraq-server-0-x16e4f", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmbciraq_tv_1&title=MBC%20Iraq&bare=1", type: "iframe" }
    ] }, 
   { name: "قناة اي نيوز", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Di_news&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%8A%20%D9%86%D9%8A%D9%88%D8%B2&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" }, 
   { name: "قناة سامراء", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsamarratv1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B3%D8%A7%D9%85%D8%B1%D8%A7%D8%A1&bare=1", type: "iframe", groups: ["iraqi"] }, 
   { name: "قناة الرافدين", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalrafidain&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B1%D8%A7%D9%81%D8%AF%D9%8A%D9%86&bare=1", type: "iframe", groups: ["iraqi"] }, 
  { name: "القناة التاسعة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalqanattv&title=%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AA%D8%A7%D8%B3%D8%B9%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] }, 
  { name: "قناة الفلوجة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalfallujah_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%81%D9%84%D9%88%D8%AC%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] }, 
  { name: "قناة العراقية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daliraqya_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A7%D9%82%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "العراقية الاخبارية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daliraqya_news&title=%D8%A7%D9%84%D8%B9%D8%B1%D8%A7%D9%82%D9%8A%D8%A9%20%D8%A7%D9%84%D8%A7%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "العراقية الرياضية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daliraqya_sport&title=%D8%A7%D9%84%D8%B9%D8%B1%D8%A7%D9%82%D9%8A%D8%A9%20%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"], icon: "futbol" },
  { name: "Al Rabiaa one", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalrabiaa_one&title=Al%20Rabiaa%20one&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "Al Rabiaa two", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dalrabiaa_two&title=Al%20Rabiaa%20two&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة البغدادية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalbaghdadia1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A8%D8%BA%D8%AF%D8%A7%D8%AF%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة الرشيد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalrasheedtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B1%D8%B4%D9%8A%D8%AF&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة السومرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dalsumaria&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B3%D9%88%D9%85%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة افاق", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dafaqtv_1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%81%D8%A7%D9%82&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "تلفزيون الشرقية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalsharqiya1&title=%D8%AA%D9%84%D9%81%D8%B2%D9%8A%D9%88%D9%86%20%D8%A7%D9%84%D8%B4%D8%B1%D9%82%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "الشرقية الاخبارية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcharkiyanews1&title=%D8%A7%D9%84%D8%B4%D8%B1%D9%82%D9%8A%D8%A9%20%D8%A7%D9%84%D8%A7%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "قناة الفرات", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalforat&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%81%D8%B1%D8%A7%D8%AA&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة التغيير", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dtaghier&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AA%D8%BA%D9%8A%D9%8A%D8%B1&bare=1", type: "iframe", groups: ["iraqi"] },
  // الفجر 1-5 (تظهر في فلسطينية + رياضة) والسلام — موضعها هنا ليأتي بعد Thmanyah في قسم الرياضة
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "قناة الموصلية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalmawsleya&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D9%88%D8%B5%D9%84%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "هنا بغداد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dhonabaghdad&title=%D9%87%D9%86%D8%A7%20%D8%A8%D8%BA%D8%AF%D8%A7%D8%AF&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة دجلة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Ddijlahtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%AF%D8%AC%D9%84%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة ان ار تي", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnrt_tv1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%86%20%D8%A7%D8%B1%20%D8%AA%D9%8A&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "KurdistanTV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dkurdistan_tv&title=KurdistanTV&bare=1", type: "iframe", groups: ["iraqi"] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (أقسام معدّلة من اللوحة)
{ name: "قناة زاكروس", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dzagrosnews&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B2%D8%A7%D9%83%D8%B1%D9%88%D8%B3&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (أقسام معدّلة من اللوحة)
{ name: "قناة الاتجاه", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daletejahtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A7%D8%AA%D8%AC%D8%A7%D9%87&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "Rudaw TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Drudawtv&title=Rudaw%20TV&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "Ishtar TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dishtartv&title=Ishtar%20TV&bare=1", type: "iframe", groups: ["iraqi"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "قناة المسرى", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalmasra&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%B3%D8%B1%D9%89&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة بلادي", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dbeladitv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A8%D9%84%D8%A7%D8%AF%D9%8A&bare=1", type: "iframe", groups: ["iraqi"] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (رابط سيرفر مستبدل من اللوحة)
{ name: "تلفزيون عراق 24", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Diraq24hd&title=%D8%AA%D9%84%D9%81%D8%B2%D9%8A%D9%88%D9%86%20%D8%B9%D8%B1%D8%A7%D9%82%2024&bare=1", type: "iframe", groups: ["iraqi"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "UTV العراق", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dutv_iraq&title=UTV%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A7%D9%82&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "Kurdsat tv", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannels.php%3Fid%3D104&title=Kurdsat%20tv&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "الأولى السعودية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsaudi_1&title=%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89%20%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"] },

  // ───────── رياضة أجنبية أخرى ─────────
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "القناة الإخبارية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dekhbariyatv&title=%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A5%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "KSA Sports 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport&title=KSA%20Sports%201&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "KSA Sports 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport2&title=KSA%20Sports%202&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة) — تنبيه: مخفية حاليًا من اللوحة
{ name: "KSA Sports 3", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport3&title=KSA%20Sports%203&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "KSA Sports 4", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport4&title=KSA%20Sports%204&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },  
  { name: "SBC Channel", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsbc_tv&title=SBC%20Channel&bare=1", type: "iframe", groups: ["saudi"] },  
   // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "قناة ذكريات", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dthikrayat_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B0%D9%83%D8%B1%D9%8A%D8%A7%D8%AA&bare=1", type: "iframe", groups: ["saudi"] },
   // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "الثقافية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsaudi_thaqafiya&title=%D8%A7%D9%84%D8%AB%D9%82%D8%A7%D9%81%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"] },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة)
{ name: "السعودية الآن", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_now&title=%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9%20%D8%A7%D9%84%D8%A2%D9%86&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة العربية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalarabiya1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "globe" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (اسم/شعار معدّل من اللوحة)
{ name: "العربية الحدث", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalarabiya_alhadath1&title=%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AD%D8%AF%D8%AB&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، أقسام معدّلة من اللوحة)
{ name: "Alarabiya Business", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalarabiya_business&title=Alarabiya%20Business&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  // قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (أقسام معدّلة من اللوحة)
{ name: "Alarabiya Programs", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dalarabiya_programs&title=Alarabiya%20Programs&bare=1", type: "iframe", groups: ["saudi"], icon: "globe" },
  // ───────── إسلامية ─────────
  { name: "Alarabiya English", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dal_arabiya_english&title=Alarabiya%20English&bare=1", type: "iframe", groups: ["saudi"], icon: "globe" },
  // ───────── وثائقية ─────────
  { name: "قناة مكة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmakkahtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D9%85%D9%83%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة دعوة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fdaawah-live.php&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%AF%D8%B9%D9%88%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة زاد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dzad_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B2%D8%A7%D8%AF&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  // ───────── أفلام ومسلسلات ─────────
  { name: "قناة الرسول", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalresoul&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B1%D8%B3%D9%88%D9%84&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة صاد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dahl_alquran&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B5%D8%A7%D8%AF&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "اقرأ International", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Diqraa_africa&title=%D8%A7%D9%82%D8%B1%D8%A3%20International&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة الواقع", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fyoutube.php%3Fid%3Dalwaqetv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%88%D8%A7%D9%82%D8%B9&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة ايات", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dayat_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%8A%D8%A7%D8%AA&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },   
  // ───────── أطفال ─────────
  { name: "الأماكن دراما", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dalamakendrama&title=%D8%A7%D9%84%D8%A3%D9%85%D8%A7%D9%83%D9%86%20%D8%AF%D8%B1%D8%A7%D9%85%D8%A7&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "AlKhalijTV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dal_khalij&title=AlKhalijTV&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة الشرق", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dasharq_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B1%D9%82&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "Asharq News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fasharq-news-live.php&title=Asharq%20News&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "قناة الصحراء", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalsahraatv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B5%D8%AD%D8%B1%D8%A7%D8%A1&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة ماسة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_masa&title=%D9%82%D9%86%D8%A7%D8%A9%20%D9%85%D8%A7%D8%B3%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "gem" },
  { name: "MBC 1", groups: ["saudi"] ,
    servers: [
      { name: "Server 0", url: "{proxy}?c=mbc-1-server-0-2", type: "hls",  },
      { name: "Server 1", url: "{proxy}?c=mbc-1-server-1-2", type: "hls",  }
    ] },
  { name: "MBC 2", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc2&title=MBC%202&bare=1", type: "iframe", groups: ["saudi"], icon: "film" },
  { name: "MBC 4", url: "{proxy}?c=mbc-4-server-0", type: "hls", groups: ["saudi"],  },
  { name: "MBC 5", groups: ["saudi"], servers: [
  { name: "Server", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc5&title=MBC%205&bare=1", type: "iframe" },
  { name: "Server 1", url: "{proxy}?c=ctl-mbc-5-ysjov1", type: "hls" },
] },

  // ───────── قنوات مضافة من اللوحة (تصدير ملف كامل) ─────────
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "MBC Drama", url: "{proxy}?c=mbc-drama-server-0-2", type: "hls", groups: ["saudi"], icon: "theater-masks",  },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "MBC Drama +2", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_drama_plus&title=MBC%20Drama%20%2B2&bare=1", type: "iframe", groups: ["saudi"], icon: "theater-masks" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "MBC Max", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_max&title=MBC%20Max&bare=1", type: "iframe", groups: ["saudi"], icon: "film" },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "MBC Action", groups: ["saudi"], icon: "film", servers: [
  { name: "Server", url: "{proxy}?c=mbc-action-server-0-3", type: "hls" }, // معطّل حاليًا من اللوحة
  { name: "Server 0", url: "{proxy}?c=ctl-mbc-action-ubftwf", type: "hls" }, // معطّل حاليًا من اللوحة
] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، نسخة لوحة مدمجة في قناة الملف، اسم/شعار معدّل من اللوحة)
{ name: "MBC Variety", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_variety&title=MBC%20Variety&bare=1", type: "iframe", groups: ["saudi"] },
//// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "MBC Persia", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmbc_persia&title=MBC%20Persia&bare=1", type: "iframe", groups: ["saudi"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "TF1", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FTF1FR%2Findex.m3u8%3Ftoken%3DVEYxRlJ8bm9fY2hlY2tfaXB8MTc5ODY2NjY5Nw%3D%3D.0013fd986f4b523e3c3cfde08db4ae1a1ca267e6b18d4db90f09025997b039b6&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=tf1-yqeinw", type: "hls" } ] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، نسخة لوحة مدمجة في قناة الملف)
{ name: "TF1 Series Films", url: "{proxy}?c=tf1-series-films-s7a639", type: "hls", groups: ["french"] },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، نسخة لوحة مدمجة في قناة الملف، اسم/شعار معدّل من اللوحة)
{ name: "France 2", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FFrance2%2Findex.m3u8%3Ftoken%3DRnJhbmNlMnxub19jaGVja19pcHwxNzk4NjY2NzAz.03e031bce4002565e1b1883d25e127d3ab5111e96e64eadcbdc02ce1bb9bf48c&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=france-2-server-0-2", type: "hls" } ] },// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، نسخة لوحة مدمجة في قناة الملف)
{ name: "France 3", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FFrance3%2Findex.m3u8%3Ftoken%3DRnJhbmNlM3xub19jaGVja19pcHwxNzk4NjY2NzAz.d9a2984c7a12d24a76dc61f8bebf2eba3d1bf5434512fcce06a7272847596493&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=france-3-server-0-2", type: "hls" } ] },
{ name: "France 4", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FFrance4%2Findex.m3u8%3Ftoken%3DRnJhbmNlNHxub19jaGVja19pcHwxNzk4NjY2NzAz.d0e179a11ea370d575015e415c8d6a2e9bf7df40789b06fb60d702e984105282&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=france-4-server-0-2", type: "hls" } ] },
{ name: "France 5", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FFrance5%2Findex.m3u8%3Ftoken%3DRnJhbmNlNXxub19jaGVja19pcHwxNzk4NjY2NzA1.a6fc307cce2aea96d14421c21149aa34b164564ea12ef547ad6b7362c20b3e14&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=france-5-server-0-2", type: "hls" } ] },
{ name: "M6", groups: ["french"], servers: [
  { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FM6FR%2Findex.m3u8%3Ftoken%3DTTZGUnxub19jaGVja19pcHwxNzk4NjY2NzA5.cccb238f14491072d75e418fed7baece257cf89e191f4f11f1d43d639bd78f4a&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" },
  { name: "ClearKey DASH", url: "ck:m6", type: "clearkey" },
  { name: "Server 0", url: "{proxy}?c=m6-server-0-2", type: "hls" },
  { name: "Server 2", url: "{proxy}?c=ctl-m6-qaspgm", type: "hls" },
] }, 
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (سيرفر مضاف من اللوحة، نسخة لوحة مدمجة في قناة الملف)
{ name: "W9", url: "{proxy}?c=w9-server-0-2", type: "hls", groups: ["french"],  },
// قناة معدّلة من اللوحة — استبدل بها كتلتها الحالية ولا تكررها (نسخة لوحة مدمجة في قناة الملف)
{ name: "ARTE", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FarteFR%2Findex.m3u8%3Ftoken%3DYXJ0ZUZSfG5vX2NoZWNrX2lwfDE3OTg2NjY3MDk%3D.2fa083d4e3921b2df371802e1defb2a033d613adfbfc97f2c34314d86656c64d&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=arte-server-0-2", type: "hls" } ] },
{ name: "CNEWS", groups: ["french"], servers: [ { name: "WideIPTV", url: "{proxy}?u=https%3A%2F%2Fcdn.hdm1.net%2FCNEWSFR%2Findex.m3u8%3Ftoken%3DQ05FV1NGUnxub19jaGVja19pcHwxNzk4NjY2NzA5.43724097b2bb5c97e599bc34380a95e24b632effa02ede0d81bb5d4e3f0b574e&ref=https%3A%2F%2Fwideiptv.top%2F", type: "hls" }, { name: "Server 1", url: "{proxy}?c=cnews-server-0-2", type: "hls" } ] },
{ name: "Chasse et pêche", url: "{proxy}?c=chasse-et-pe-che-geapgm", type: "hls", groups: ["french"],  },

  // ───────── قنوات مضافة من اللوحة (تصدير ملف كامل) ─────────
// قناة مضافة من اللوحة — الصقها كتلة جديدة داخل CHANNELS (مضافة من اللوحة)
{ name: "2M monde", groups: ["moroccan"] ,
    servers: [
      { name: "Server 0", url: "https://d2qh3gh0k5vp3v.cloudfront.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-n6pess5lwbghr/2M_ES.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3D2mmonde&title=Server%201&bare=1", type: "iframe" }
    ] },
// قناة مضافة من اللوحة — الصقها كتلة جديدة داخل CHANNELS (مضافة من اللوحة)
{ name: "Al Aoula", groups: ["moroccan"], icon: "futbol", servers: [
  { name: "Server 3", url: "https://snrt.player.easybroadcast.io/events/73_aloula_w1dqfwm", type: "iframe" },
  { name: "Server 0", url: "https://snrt.player.easybroadcast.io/events/73_aloula_w1dqfwm", type: "iframe" },
] },
// قناة مضافة من اللوحة — الصقها كتلة جديدة داخل CHANNELS (مضافة من اللوحة)
{ name: "Medi1 TV", groups: ["moroccan"], servers: [
  { name: "Server 0", url: "{proxy}?c=ctl-medi1-tv-jb857o", type: "hls" },
] },
// قناة مضافة من اللوحة — الصقها كتلة جديدة داخل CHANNELS (مضافة من اللوحة)
{ name: "Laayoune", groups: ["moroccan"], servers: [
  { name: "Server 0", url: "https://snrt.player.easybroadcast.io/events/73_laayoune_pgagr52", type: "iframe" },
] },
// قناة مضافة من اللوحة — الصقها كتلة جديدة داخل CHANNELS (مضافة من اللوحة)
{ name: "Athaqafia", groups: ["moroccan"], servers: [
  { name: "Server 0", url: "https://snrt.player.easybroadcast.io/events/73_arrabia_hthcj4p", type: "iframe" },
] },
// قناة مضافة من اللوحة — الصقها كتلة جديدة داخل CHANNELS (مضافة من اللوحة، سيرفر مضاف من اللوحة)
{ name: "Al Maghribia", groups: ["moroccan"], servers: [
  { name: "Server 0", url: "https://snrt.player.easybroadcast.io/events/73_almaghribia_83tz85q", type: "iframe" },
] },
];
