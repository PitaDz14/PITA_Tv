/* ==========================================================================
   channels.js  —  قائمة القنوات (هذا هو الملف الوحيد الذي تعدّله)
   ==========================================================================
   كل قناة = سطر واحد داخل { }  وينتهي بفاصلة ,

   ▶ تعديل رابط:   غيّر النص داخل  url: "..."  فقط (لا تلمس ما حوله).
   ▶ حذف قناة:     احذف سطرها كاملاً (من { إلى },) أو ضع // في أول السطر.
   ▶ إضافة قناة:   انسخ سطراً موجوداً والصقه في أي مكان وغيّر name و url.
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
  { name: "الأرضية الجزائرية", title: "قناة الأرضية الجزائرية", url: "https://www.elahmad.ru/tv/algeria_live.php?id=entv_algerie", type: "open", groups: ["algerian"], icon: "globe" },
  { name: "الجزائرية الثالثة", title: "قناة الجزائرية الثالثة", groups: ["algerian"], icon: "globe",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a03f/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=thalitha", type: "iframe", type: "iframe" }
    ] },
  { name: "الجزائرية الثانية", title: "قناة الجزائرية الثانية", groups: ["algerian"], icon: "globe" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_347/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=thalitha", type: "iframe", type: "iframe" }
    ] },
  { name: "الجزائرية السادسة", title: "قناة الجزائرية السادسة", url: "https://www.elahmad.ru/tv/algeria_live.php?id=algerie6", type: "open", groups: ["algerian"], icon: "globe" },
  { name: "الفجر الجزائرية", title: "قناة الفجر الجزائرية", url: "https://www.elahmad.ru/tv/algeria_live.php?id=el_fadjr_tv", type: "open", groups: ["algerian"], icon: "globe" },
  { name: "النهار تي في", title: "Ennahar Tv النهار تي في", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=alnahartvnews", type: "iframe", groups: ["algerian"], icon: "newspaper" },
  { name: "الشروق نيوز", title: "EchoroukNews الشروق نيوز", groups: ["algerian"], icon: "newspaper" ,
    servers: [
      { name: "Server 0", url: "https://hls-distrib-eu0.dzsecurity.net/s/eyJ2IjoxLCJraWQiOiJlZGdlLXYxIiwiZXhwIjoxNzk2MTA5NDE1LCJpYXQiOjE3OTYwODA2MTYsImNoYW5uZWxfaWQiOiJlY2hvcm91a25ld3MiLCJhc24iOjM2OTQ3LCJ0ZW5hbnRfaWQiOiJlY2hvcm91ayIsInNlc3Npb25faWQiOiJmZmMxYjIxYS0yNDk5LTQ5MDItODkzZi02MjIzZTZkYzljMTcifQ.ceP7zwr78hBzgQu1LUbFULHrhAd_Ks2pbCYWZNwLsgk/hls/echorouknews/chunks.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/algeria_live.php?id=echorouk_news", type: "open", type: "iframe" }
    ] },   
  { name: "الشروق تي في", title: "EchoroukHD الشروق تي في", url: "https://www.elahmad.ru/tv/algeria_live.php?id=echorouk_tvhd", type: "open", groups: ["algerian"] },
  { name: "AL24News", title: "قناة AL24News الجزائرية", groups: ["algerian"], icon: "newspaper" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_347/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/algeria_live.php?id=al24news", type: "open", type: "iframe" }
    ] },
  { name: "الهداف الجزائرية", title: "قناة الهداف الجزائرية", url: "https://www.elahmad.ru/tv/algeria_live.php?id=elheddaf", type: "open", groups: ["algerian"], icon: "futbol" },
  { name: "البلاد الجزائرية", title: "قناة البلاد الجزائرية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=elbilad1", type: "open", groups: ["algerian"], icon: "globe" },
  { name: "El Djazair N1", title: "Dzair TV", url: "https://www.elahmad.ru/tv/algeria_live.php?id=dzair_tv", type: "open", groups: ["algerian"], icon: "globe" },
  { name: "Samira TV", title: "قناة Samira TV الجزائرية", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=samiratv", type: "iframe", groups: ["algerian"], icon: "utensils" },

  // ───────── قنوات مغربية ─────────
  { name: "الاولى المغربية", url: "https://www.elahmad.ru/tv/radiant.php?id=aloula1", type: "open", groups: ["moroccan"] },
  { name: "العيون", title: "AlAoula Laayoune", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aloula1", type: "open", groups: ["moroccan"] },
  { name: "2M monde", groups: ["moroccan"] ,
    servers: [
      { name: "Server 0", url: "https://d2qh3gh0k5vp3v.cloudfront.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-n6pess5lwbghr/2M_ES.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=2mmonde", type: "iframe", type: "iframe" }
    ] },
  { name: "الرياضية المغربية", title: "Arryadia3 الرياضية", groups: ["moroccan"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a065/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=arryadia1", type: "open", type: "iframe" }
    ] },
  // ───────── قنوات مصرية ─────────
  { name: "MBC Masr", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc_masr", type: "iframe", groups: ["egyptian"] },
  { name: "MBC Masr 2", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc_masr2", type: "iframe", groups: ["egyptian"] },
  { name: "MBC Masr Drama", url: "https://www.elahmad.ru/tv/radiant.php?id=mbc_masr_drama", type: "open", groups: ["egyptian"], icon: "theater-masks" },
  { name: "On Time Sports 1", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=on_time_sports1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "On Time Sports 2", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=on_time_sports2", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "الوثائقية المصرية", title: "Alwathaeqya الوثائقية المصرية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alwathaeqya", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Cima TV", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=cima", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Safa TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=safatv", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Elnas TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=elnastv", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Azhari TV", url: "https://www.elahmad.ru/tv/live/channel.php?id=azharitv", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Al Rahma", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alrahma_1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "El Sharq", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=elsharqtv1", type: "iframe", groups: ["egyptian"] },
  { name: "Alfath TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alfath_tv", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Watan TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=watanegypt", type: "iframe", groups: ["egyptian"] },
  { name: "ERTU 1", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=egypt_channel1", type: "iframe", groups: ["egyptian"] },
  { name: "Al Masriyah", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=almasriyah", type: "iframe", groups: ["egyptian"] },
  { name: "ERTU 2", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=al_thaniya", type: "iframe", groups: ["egyptian"] },
  { name: "Egyptian Tv", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=egyptian_tv", type: "iframe", groups: ["egyptian"] },
  { name: "Mekameleen", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=mekameleen_tv1", type: "iframe", groups: ["egyptian"] },
  { name: "Al-Nahar", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nahar_tv1", type: "iframe", groups: ["egyptian"] },
  { name: "Al-Nahar Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nahar_drama1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Al-Nahar Life", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nahar_life", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=sadaelbalad", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad2", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=elbaladtv2", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=sadadrama", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlKahera WalNas", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alkaherawalnas1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "AlKahera WalNas2", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alkaherawalnas2", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "dmc Live", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=dmc_live_tv", type: "iframe", groups: ["egyptian"] },
  { name: "dmc Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=dmc_drama_tv", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "ON Ent", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=ontv1", type: "iframe", groups: ["egyptian"] },
  { name: "ON Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=on_drama", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "ON Sport", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=on_sport", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Al Shams", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alshamstv", type: "iframe", groups: ["egyptian"] },
  { name: "Maspero Zaman", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=MasperoZaman", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlHadath Alyoum", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alhadath_alyoum", type: "iframe", groups: ["egyptian"] },
  { name: "Alshoub TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alshoobtv", type: "iframe", groups: ["egyptian"] },
  { name: "CBC Egypt", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=cbc_tv", type: "iframe", groups: ["egyptian"] },
  { name: "CBC Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=cbc_drama", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Extra News", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=cbc_extranews", type: "iframe", groups: ["egyptian"], icon: "newspaper" },
  { name: "Extra Live", groups: ["egyptian"], icon: "newspaper",
    servers: [
      { name: "Server 0", url: "https://www.youtube-nocookie.com/embed/live_stream?channel=UCXw5vClfMWccw-OocfhQHiA&autoplay=1", type: "iframe" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/youtube.php?id=extralivetv", type: "iframe" }
    ] },
  { name: "CBC Sofra", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=cbc_sofra", type: "iframe", groups: ["egyptian"], icon: "utensils" },
  { name: "Al Ahly TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alahly_tv", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Zamalek Sports", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=zamalek", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Alhayat Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alhayat_drama", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlHayat TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alhayat_1", type: "iframe", groups: ["egyptian"] },
  { name: "Mehwar TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=elmehwar", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Cinema", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_cinema", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Nile Drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_drama", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Nile Comedy", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_comedy", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Family", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_family", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Life", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_life", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Culture", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=nileculture", type: "iframe", groups: ["egyptian"] },
  { name: "Nile Sport", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nilesport", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Nile News", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_news", type: "iframe", groups: ["egyptian"], icon: "newspaper" },
  { name: "Nile TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nile_tv", type: "iframe", groups: ["egyptian"] },
  { name: "Alghad TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alghad_alarab", type: "iframe", groups: ["egyptian"] },
  { name: "Panorama drama", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=panorama_drama", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama drama 2", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=panorama_drama2", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama Film", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=panorama_film", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama Food", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=panorama_food", type: "iframe", groups: ["egyptian"], icon: "utensils" },
  { name: "Ten TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=tentv", type: "iframe", groups: ["egyptian"] },
  { name: "Mix Bel Araby", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=mixbelaraby", type: "iframe", groups: ["egyptian"] },
  { name: "Mix Bel Araby 1", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=mix_bel_araby", type: "iframe", groups: ["egyptian"] },
  { name: "Mix one", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=mix_one", type: "iframe", groups: ["egyptian"] },
  { name: "Mix TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=mix_tv", type: "iframe", groups: ["egyptian"] },
  { name: "Al Qahera News", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alqahera_news", type: "iframe", groups: ["egyptian"], icon: "newspaper" },

  // ───────── قنوات فلسطينية ─────────
  { name: "الأقصى", title: "قناة الأقصى الفلسطينية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aqsatv1", type: "iframe", groups: ["palestinian"] },

  // ───────── قنوات تونسية ─────────
  { name: "الوطنية 1", title: "alWataniya الوطنية التونسية 1", groups: ["tunisian"],
    servers: [
      { name: "Server 0", url: "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania1/chunklist.m3u8", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=watania1", type: "iframe", type: "iframe" }
    ] },
  { name: "الوطنية 2", title: "alWataniya الوطنية التونسية 2", groups: ["tunisian"],
    servers: [
      { name: "Server 0", url: "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania2/playlist.m3u8?DVR", type: "hls" },
      { name: "Server 1", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=watania2", type: "iframe", type: "iframe" }
    ] },

  // ───────── قنوات فرنسية ─────────
  { name: "TF1", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/tf1/live.livx/playlist.m3u8", groups: ["french"] },
  { name: "TF1 Series Films", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/tf1_series_films/live.livx/playlist.m3u8", groups: ["french"] }, 
  { name: "France 2", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/france_2/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "France 3", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/france_3/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "France 4", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/france_4/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "France 5", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/france_5/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "M6", url: "https://n-5-2.eu.cdn-redge.media/livehls/oeu/mt/live/m6_fr/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "W9", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/w9_fr/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "ARTE", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/arte_fr/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "CNEWS", url: "https://n-5-2.eu.cdn-redge.media/livehls/oeu/mt/live/cnews/live.livx/playlist.m3u8", type: "hls", groups: ["french"] },
  { name: "CANAL+", url: "https://vavoorender-vuzs.onrender.com/manifest.m3u8?url=https://vavoo.to/vavoo-iptv/play/4177424223ffc540a587de", type: "hls", groups: ["french"] },
  { name: "L'Equipe", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/l_equipe/live.livx/playlist.m3u8", type: "hls", groups: ["french"], icon: "futbol" },

  // ───────── القنوات السعودية ─────────
  { name: "القرآن الكريم", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=qoran_tv1", type: "iframe", groups: ["saudi"], icon: "quran" },
  { name: "السنة النبوية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=suna_tv1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "الأولى السعودية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=saudi_1", type: "iframe", groups: ["saudi"] },
  { name: "القناة الإخبارية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=ekhbariyatv", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "KSA Sports 1", url: "https://www.elahmad.ru/tv/watchtv.php?id=saudi_sport", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "KSA Sports 2", url: "https://www.elahmad.ru/tv/watchtv.php?id=saudi_sport2", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "KSA Sports 3", url: "https://www.elahmad.ru/tv/watchtv.php?id=saudi_sport3", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "KSA Sports 4", url: "https://www.elahmad.ru/tv/watchtv.php?id=saudi_sport4", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "SBC Channel", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=sbc_tv", type: "iframe", groups: ["saudi"] },
  { name: "قناة ذكريات", url: "https://www.elahmad.ru/tv/watchtv.php?id=thikrayat_tv", type: "iframe", groups: ["saudi"] },
  { name: "الثقافية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=saudi_thaqafiya", type: "iframe", groups: ["saudi"] },
  { name: "السعودية الآن", url: "https://www.elahmad.ru/tv/watchtv.php?id=saudi_now", type: "iframe", groups: ["saudi"] },
  { name: "قناة العربية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alarabiya1", type: "iframe", groups: ["saudi"], icon: "globe" },
  { name: "العربية الحدث", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alarabiya_alhadath1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "Alarabiya Business", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alarabiya_business", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "Alarabiya Programs", url: "https://www.elahmad.ru/tv/radiant.php?id=alarabiya_programs", type: "iframe", groups: ["saudi"], icon: "globe" },
  { name: "Alarabiya English", url: "https://www.elahmad.ru/tv/radiant.php?id=al_arabiya_english", type: "iframe", groups: ["saudi"], icon: "globe" },
  { name: "قناة مكة", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=makkahtv", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة دعوة", url: "https://www.elahmad.ru/tv/daawah-live.php", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة زاد", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=zad_tv", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة الرسول", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alresoul", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة صاد", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=ahl_alquran", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة اقرأ", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=iqraa_arabic", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "اقرأ International", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=iqraa_africa", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة الواقع", url: "https://www.elahmad.ru/tv/youtube.php?id=alwaqetv", type: "iframe", groups: ["saudi"] },
  { name: "قناة ايات", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=ayat_tv", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "الأماكن دراما", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=alamakendrama", type: "iframe", groups: ["saudi"] },
  { name: "AlKhalijTV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=al_khalij", type: "iframe", groups: ["saudi"] },
  { name: "قناة الشرق", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=asharq_tv", type: "iframe", groups: ["saudi"] },
  { name: "Asharq News", url: "https://www.elahmad.ru/tv/asharq-news-live.php", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "قناة الصحراء", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alsahraatv", type: "iframe", groups: ["saudi"] },
  { name: "قناة المجد للقرآن الكريم", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_quran", type: "iframe", groups: ["saudi", "islamic"], icon: "quran" },
  { name: "قناة المجد", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "قناة المجد الوثائقية", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_documentary", type: "iframe", groups: ["saudi", "docs"], icon: "film" },
  { name: "قناة الحديث النبوي", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_hadeeth", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "قناة المجد العلمية", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_scientific", type: "iframe", groups: ["saudi", "kids"], icon: "flask" },
  { name: "قناة مجد للأطفال", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_kids", type: "iframe", groups: ["saudi", "kids"], icon: "child" },
  { name: "قناة روضة", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_rawda", type: "iframe", groups: ["saudi", "kids"], icon: "seedling" },
  { name: "قناة بسمة", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_bassma", type: "iframe", groups: ["saudi", "kids"], icon: "smile" },
  { name: "قناة تغاريد", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_taghreed", type: "iframe", groups: ["saudi", "kids"], icon: "music" },
  { name: "قناة ماسة", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_masa", type: "iframe", groups: ["saudi"], icon: "gem" },
  { name: "قناة المجد الطبيعية", url: "https://www.elahmad.ru/tv/live/channel.php?id=almajd_taabeaa", type: "iframe", groups: ["saudi", "docs"], icon: "leaf" },
  { name: "MBC 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_374/index.m3u8", type: "hls", groups: ["saudi"] },
  { name: "MBC 2", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc2", type: "iframe", groups: ["saudi"], icon: "film" },
  { name: "MBC 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_377/index.m3u8", type: "hls", groups: ["saudi"] },
  { name: "MBC 5", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc5", type: "iframe", groups: ["saudi"] },
  { name: "MBC Drama", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_382/index.m3u8", type: "hls", groups: ["saudi"], icon: "theater-masks" },
  { name: "MBC Drama +2", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc_drama_plus", type: "iframe", groups: ["saudi"], icon: "theater-masks" },
  { name: "MBC Max", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc_max", type: "iframe", groups: ["saudi"], icon: "film" },
  { name: "MBC Action", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_378/index.m3u8", type: "hls", groups: ["saudi"], icon: "film" },
  { name: "MBC Variety", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc_variety", type: "iframe", groups: ["saudi"] },
  { name: "MBC Persia", url: "https://www.elahmad.ru/tv/radiant.php?id=mbc_persia", type: "iframe", groups: ["saudi"] },

  // ───────── القنوات العراقية ─────────
  { name: "MBC Iraq", url: "https://www.elahmad.ru/tv/radiant.php?id=mbciraq_tv_1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة اي نيوز", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=i_news", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "قناة سامراء", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=samarratv1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة الرافدين", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alrafidain", type: "iframe", groups: ["iraqi"] },
  { name: "القناة التاسعة", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alqanattv", type: "iframe", groups: ["iraqi"] },
  { name: "قناة الفلوجة", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alfallujah_tv", type: "iframe", groups: ["iraqi"] },
  { name: "قناة العراقية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aliraqya_tv", type: "iframe", groups: ["iraqi"] },
  { name: "العراقية الاخبارية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aliraqya_news", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "العراقية الرياضية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aliraqya_sport", type: "iframe", groups: ["iraqi"], icon: "futbol" },
  { name: "Al Rabiaa one", url: "https://www.elahmad.ru/tv/watchtv.php?id=alrabiaa_one", type: "iframe", type: "iframe", groups: ["iraqi"] },
  { name: "Al Rabiaa two", url: "https://www.elahmad.ru/tv/watchtv.php?id=alrabiaa_two", type: "iframe", groups: ["iraqi"] },
  { name: "قناة البغدادية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=albaghdadia1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة الرشيد", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alrasheedtv", type: "iframe", groups: ["iraqi"] },
  { name: "قناة السومرية", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=alsumaria", type: "iframe", groups: ["iraqi"] },
  { name: "قناة افاق", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=afaqtv_1", type: "iframe", groups: ["iraqi"] },
  { name: "تلفزيون الشرقية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alsharqiya1", type: "iframe", groups: ["iraqi"] },
  { name: "الشرقية الاخبارية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=charkiyanews1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "قناة الفرات", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alforat", type: "iframe", groups: ["iraqi"] },
  { name: "قناة التغيير", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=taghier", type: "iframe", groups: ["iraqi"] },
  { name: "قناة الموصلية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=almawsleya", type: "iframe", groups: ["iraqi"] },
  { name: "هنا بغداد", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=honabaghdad", type: "iframe", groups: ["iraqi"] },
  { name: "قناة دجلة", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=dijlahtv", type: "iframe", groups: ["iraqi"] },
  { name: "قناة ان ار تي", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=nrt_tv1", type: "iframe", groups: ["iraqi"] },
  { name: "KurdistanTV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=kurdistan_tv", type: "iframe", groups: ["iraqi"] },
  { name: "قناة زاكروس", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=zagrosnews", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "قناة الاتجاه", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aletejahtv", type: "iframe", groups: ["iraqi"] },
  { name: "Rudaw TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=rudawtv", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "Ishtar TV", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=ishtartv", type: "iframe", groups: ["iraqi"] },
  { name: "قناة المسرى", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=almasra", type: "iframe", groups: ["iraqi"] },
  { name: "قناة بلادي", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=beladitv", type: "iframe", groups: ["iraqi"] },
  { name: "تلفزيون عراق 24", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=iraq24hd", type: "iframe", groups: ["iraqi"] },
  { name: "UTV العراق", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=utv_iraq", type: "iframe", groups: ["iraqi"] },
  { name: "Kurdsat tv", url: "https://www.elahmad.ru/tv/live/channels.php?id=104", type: "iframe", groups: ["iraqi"] },

  // ───────── أخبار ─────────
  { name: "الجزيرة", title: "قناة الجزيرة الإخبارية", url: "https://live-hls-web-aja-fa.getaj.net/AJA/05.m3u8", groups: ["news"], icon: "globe" },
  { name: "BBC العربية", title: "قناة BBC العربية", url: "https://vs-hls-pushb-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_arabic_tv/t=3840/v=pv10/b=1604032/main.m3u8", groups: ["news"], icon: "globe-europe" },
  { name: "DW Arabic TV", groups: ["news"], icon: "globe",
    servers: [
      { name: "Server 1", url: "https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8", type: "hls" },
      { name: "Server 2", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=dwtvarabia", type: "iframe", type: "iframe" }
    ] },
  { name: "Al Ghad TV", url: "https://eazyvwqssi.erbvr.com/alghadtv/alghadtv.m3u8", groups: ["news"], icon: "globe" },
  { name: "RT روسيا اليوم", url: "https://rt-arb.rttv.com/live/rtarab/playlist_4500Kb.m3u8", groups: ["news"], icon: "globe" },
  { name: "Al Mayadeen", title: "Almayadeen", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://mdnlv.cdn.octivid.com/almdn/smil:mpegts.stream.smil/playlist.m3u8", groups: ["news"], icon: "globe" },
  { name: "المنار", title: "قناة المنار", url: "https://www.elahmad.ru/tv/radiant.php?id=manartv3", type: "iframe", groups: ["news"], icon: "globe" },
  { name: "الحوار", title: "قناة الحوار", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://neorcqds.top:8080/7781759064930352/c5d40cbdf4d5/52815", type: "ts", groups: ["news"], icon: "globe" },
  { name: "التلفزيون العربي", title: "Alaraby TV", url: "https://www.elahmad.ru/tv/radiant.php?id=alarabytv", type: "iframe", groups: ["news"], icon: "globe" },

  // ───────── رياضة ─────────
  { name: "Bein Sport News", groups: ["sports"], icon: "futbol",
       servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212312", type: "ts" },
    ] },
  { name: "Bein Sport Global", groups: ["sports"], icon: "futbol",
       servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_hd/tracks-v1a1/mono.m3u8", type: "hls" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212311", type: "ts" },
    ] },
  { name: "Bein Sport 1", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_1_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
//    { name: "Server 1", url: "https://matchora.pro/embed/channel/1660413", type: "iframe" },
      { name: "Server 2", url: "https://edge22.358598.ir.cdn.ir/hls2/bein1.m3u8", type: "hls" },
      { name: "Server 3", url: "https://balance.footballii.ir/hls2/bein1.m3u8", type: "hls" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein1", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9263", type: "ts" },
//    { name: "Server 6", url: "", type: "iframe" }, 
//    { name: "Server 7", url: "https://matchora.to/embed/channel/1806555", type: "iframe" },
      { name: "Server 8", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212313", type: "ts" },
    ] },
  { name: "Bein Sport 2", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_2_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660411", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein2", type: "iframe" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein2/master.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9262", type: "ts" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2.jnjnil.qzz.io/live/kora2/index.m3u8", type: "hls" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212314", type: "ts" },
    ] },
  { name: "Bein Sport 3", groups: ["sports"], icon: "futbol",
    servers: [ 
//    { name: "Server 1", url: "https://matchora.to/embed/channel/1660409", type: "iframe" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_3_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein3", type: "iframe" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein3/master.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9261", type: "ts" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://3.jnjnil.qzz.io/live/kora3/index.m3u8", type: "hls" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212316", type: "ts" },
    ] },
  { name: "Bein Sport 4", groups: ["sports"], icon: "futbol",
    servers: [
//    { name: "Server 0", url: "https://matchora.to/embed/channel/1660408", type: "iframe" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_4_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660407", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein4", type: "iframe" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein4/master.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9260", type: "ts" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://1sisi.s3.us-east-2.amazonaws.com/bein4/master.m3u8", type: "hls" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212317", type: "ts" },
    ] },
  { name: "Bein Sport 5", groups: ["sports"], icon: "futbol",
    servers: [
//    { name: "Server 1", url: "https://matchora.to/embed/channel/1660406", type: "iframe" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_5_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 3", url: "https://matchora.to/embed/channel/1660405", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein5", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein5/master.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9259", type: "ts" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://1sisi.s3.us-east-2.amazonaws.com/bein5/master.m3u8", type: "hls" },
      { name: "Server 8", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212318", type: "ts" },
    ] },
  { name: "Bein Sport 6", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_6_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 8", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212319", type: "ts" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660404", type: "iframe" },
//    { name: "Server 3", url: "https://matchora.to/embed/channel/1660403", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein6", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein6/master.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9258", type: "ts" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://1sisi.s3.us-east-2.amazonaws.com/bein6/master.m3u8", type: "hls" },
    ] },
  { name: "Bein Sport 7", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_7_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212320", type: "ts" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660402", type: "iframe" },
//    { name: "Server 3", url: "https://matchora.to/embed/channel/1660401", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein7", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9257", type: "ts" },
    ] },
  { name: "Bein Sport 8", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_8_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212321", type: "ts" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660400", type: "iframe" },
//    { name: "Server 3", url: "https://matchora.to/embed/channel/1660399", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein8", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9256", type: "ts" },
    ] },
  { name: "Bein Sport 9", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_9_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212322", type: "ts" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660397", type: "iframe" },
//    { name: "Server 3", url: "https://matchora.to/embed/channel/1660396", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein9", type: "iframe" }
    ] },
  { name: "Bein Sport 10", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_10_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
//    { name: "Server 1", url: "https://matchora.to/embed/channel/1660393", type: "iframe" },
//    { name: "Server 2", url: "https://matchora.to/embed/channel/1660394", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein10", type: "iframe" }
    ] },
  { name: "Sport 1", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_1_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport1", type: "iframe" }
    ] },
  { name: "Sport 2", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_2_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport2", type: "iframe" }
    ] },
  { name: "Sport 3", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_3_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport3", type: "iframe" }
    ] },
  { name: "Sport 4", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_4_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport4", type: "iframe" }
    ] },
  { name: "Sport 5", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_5_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport5", type: "iframe" }
    ] },
  { name: "Sport 6", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_6_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport6", type: "iframe" }
    ] },
  { name: "Sport 7", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_7_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport7", type: "iframe" }
    ] },
  { name: "Sport 8", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/qa/bein/bein_sport_9_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport8", type: "iframe" }
    ] },  
  { name: "AVA SPORT", url: "https://183.giatvcdn.com/giatv/giatv-avasporttestkrdtv4/avasporttestkrdtv4/chunks.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "NRT SPORT", url: "https://hidden-water-bf2b.emana-ahmad11-eeb.workers.dev/playlist.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "ASO SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ku/ku/unit/aso_sport/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 1", url: "{proxy}?r=alkass1", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 2", url: "{proxy}?r=alkass2", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 3", url: "{proxy}?r=alkass3", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 4", url: "{proxy}?r=alkass4", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 5", url: "{proxy}?r=alkass5", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 6", url: "{proxy}?r=alkass6", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 7", url: "{proxy}?r=alkass7", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 8", url: "{proxy}?r=alkass8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/sa/thamanya/thamanya_1hevc/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/sa/thamanya/thamanya_2hevc/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ar/sa/thamanya/thamanya_3hevc/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ku/ku/unit/falcone_1/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ku/ku/unit/falcone_1/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://fgadsfadsfadsfdsf.servequake.com/live/ku/ku/unit/falcone_2/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  // الفجر 1-5 (تظهر في فلسطينية + رياضة) والسلام — موضعها هنا ليأتي بعد Thmanyah في قسم الرياضة
  { name: "الفجر 1", title: "قناة الفجر الفلسطينية الأولى", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660922", type: "ts" },
      { name: "Server 1", url: "watch.html?id=alfajertv1", type: "iframe" }
    ] },
  { name: "الفجر 2", title: "قناة الفجر الفلسطينية الثانية", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660921", type: "ts" },
      { name: "Server 1", url: "watch.html?id=alfajertv2", type: "iframe" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://neorcqds.top:8080/7781759064930352/c5d40cbdf4d5/52730", type: "ts" },
    ] },
  { name: "الفجر 3", title: "قناة الفجر الفلسطينية الثالثة", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660920", type: "ts" },
      { name: "Server 1", url: "watch.html?id=alfajertv3", type: "iframe" }
    ] },
  { name: "الفجر 4", title: "قناة الفجر الفلسطينية الرابعة", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660919", type: "ts" },
      { name: "Server 1", url: "watch.html?id=alfajertv4", type: "iframe" }
    ] },
  { name: "الفجر 5", title: "قناة الفجر الفلسطينية الخامسة", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660918", type: "ts" },
      { name: "Server 1", url: "watch.html?id=alfajertv5", type: "iframe" }
    ] },
  { name: "السلام", title: "قناة السلام الفلسطينية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=salam_tv", type: "iframe", groups: ["palestinian"] },
  { name: "Duhok Sport", title: "DUHOK", url: "player.html", groups: ["sports"], icon: "futbol" },
  { name: "SPORTS رياضية", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "http://4kgood.org/live/Ayouragadi_988033/wsyxICxa/1641618.m3u8", type: "hls" },
      { name: "Server 2", url: "https://zon.pooonflok.store/cema1.m3u8", type: "hls" }
    ] },
  { name: "IRIB Varzesh", title: "IRIB VARZESH", url: "https://cp11.adabmedia.com/hls2/varzeshtest.m3u8", groups: ["sports"], icon: "futbol" },
  { name: "Idman TV AZ", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://sewv654wfcsdwfi87fwvgbngh.siauliairsavlt.pw/iptv/5KLVA2TCEWQTMK/2198/index.m3u8", groups: ["sports"], icon: "futbol" },
  { name: "IRIB 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://cp11.adabmedia.com/hls2/tv3test.m3u8", groups: ["sports"], icon: "futbol" },
  { name: "Koora Sport", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://mov.kooraciity.net/mone1.m3u8", type: "hls" },
      { name: "Server 0", url: "https://sportsoonline.click/channels/hd/hd4.php"},
      { name: "Server 1", url: "https://matchora.to/embed/channel/1660411", type: "iframe" },
      { name: "Server 2", url: "https://wp.machedge.site/farda1.m3u8", type: "hls" },
      { name: "Server 3", url: "https://912acsss8af382.sirtv.top/playerv5.php?match=4858305&key=9f39972b67d6ce22189507d008acwc26", type: "iframe" }
    ] },
  { name: "MBC_ACTION", url: "http://149.100.11.252:8000/play/a029/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "AD SPORT 1 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a00p/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "AD SPORT 2 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a00q/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "الشارقة الرياضية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=al_sharjah_sport1", type: "iframe", groups: ["sports"], icon: "futbol" },
  { name: "الشارقة الرياضية 2", url: "https://www.elahmad.ru/tv/watchtv.php?id=al_sharjah_sport2", type: "iframe", groups: ["sports"], icon: "futbol" },

  // ───────── رياضة فرنسية ───────── 
  { name: "L'Equipe", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/l_equipe/live.livx/playlist.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "BEIN SPORT 1 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/50.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "BEIN SPORT 2 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/27.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "BEIN SPORT 3 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/28.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "CANAL+ SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/31.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "CANAL+ SPORT 360", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/24.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "CANAL+ FOOT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/32.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "DAZN LaLiga FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/159.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "beIN MAX 4 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/18.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "beIN MAX 5 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/19.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "RMC SPORT 1 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/25.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "Eurosport 1 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/58.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "Eurosport 2 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/40.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  
  // ───────── رياضة أجنبية أخرى ─────────
  { name: "Canal+ Sport HD PL", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://sewv654wfcsdwfi87fwvgbngh.siauliairsavlt.pw/iptv/5KLVA2TCEWQTMK/6098/index.m3u8", groups: ["sports_other"], icon: "futbol" },
  { name: "beIN Sports ENG 1", title: "beIN Sports ENG 1 (720p)", url: "https://bein-xtra-bein.amagi.tv/playlistR720P.m3u8", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + SPORT 2HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSPORT2HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + SPORT 3 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSPORT3HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + SPORT 4 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSPORT4HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + SPORT 5 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSPORT5HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + Sport 6 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSport6HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + Sport 7 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSport7HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "CANAL + Sport 8 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=CANAL%2BSport8HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "NOVA SPORT 1 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=NOVASPORT1HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "NOVA SPORT 2 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=NOVASPORT2HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "NOVA SPORT 3 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=NOVASPORT3HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "NOVA SPORT 4 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=NOVASPORT4HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "NOVA SPORT 5 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=NOVASPORT5HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  { name: "NOVA SPORT 6 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?c=NOVASPORT6HD", type: "ts", groups: ["sports_other"], icon: "futbol" },
  // برتغالية
  { name: "ELEVEN SPORTS 1 PT", title: "PT: ELEVEN SPORTS 1 FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/537.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "ELEVEN SPORTS 2 PT", title: "PT: ELEVEN SPORTS 2 FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/539.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "ELEVEN SPORTS 3 PT", title: "PT: ELEVEN SPORTS 3 FHD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/6188.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "SPORT TV 1 PT", title: "PT: SPORT TV 1 FULL HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/542.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "SPORT TV 2 PT", title: "PT: SPORT TV 2 FULL HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/545.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "SPORT TV 3 PT", title: "PT: SPORT TV 3 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/7226.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "SPORT TV 4 PT", title: "PT: SPORT TV 4 FULL HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/6225.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },
  { name: "SPORT TV 5 PT", title: "PT: SPORT TV 5 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://vip-acasatv.online:25463/lrZuGxAuP3/6782859900/7225.m3u8", type: "hls", groups: ["sports_other"], icon: "futbol" },

  // ───────── إسلامية ─────────
  { name: "القرآن الكريم", url: "https://www.elahmad.ru/tv/watchtv.php?id=qoran_tv", type: "iframe", groups: ["islamic"], icon: "quran" },
  { name: "السنة النبوية", url: "https://www.youtube.com/embed/live_stream?channel=UCROKYPep-UuODNwyipe6JMw&autoplay=1", groups: ["islamic"], icon: "mosque" },

  // ───────── وثائقية ─────────
  { name: "AD NAT GEO HD", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=national_geo", type: "iframe", groups: ["docs"], icon: "film" },
  { name: "Al Jazeera Documentary", url: "https://live-hls-apps-ajd-fa.getaj.net/AJD/index.m3u8", type: "iframe", groups: ["docs"], icon: "film" },
  { name: "الوثائقية المصرية", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=alwathaeqya", type: "iframe", groups: ["docs"], icon: "film" },

  // ───────── أطفال ─────────
  { name: "MBC 3", url: "https://www.elahmad.ru/tv/live/shahid_shaka.php?id=mbc3", type: "iframe", groups: ["kids"], icon: "child" },
  { name: "Spacetoon", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=spacetoon_live", type: "iframe", groups: ["kids"], icon: "rocket" },
  { name: "أطفال ومواهب", url: "https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/chunklist_w464148250.m3u8", groups: ["kids"], icon: "child" },
  { name: "براعم", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=baraem", type: "iframe", groups: ["kids"], icon: "seedling" },
  { name: "جيم", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=jscc1", type: "iframe", groups: ["kids"], icon: "gamepad" },
  { name: "طيور الجنة", url: "https://www.elahmad.ru/tv/radiant.php?id=toyoraljanah", type: "iframe", groups: ["kids"], icon: "dove" },
  { name: "المجد", url: "https://www.elahmad.ru/tv/mobiletv/glarb.php?id=majid_tv", type: "iframe", groups: ["kids"], icon: "moon" },
  { name: "Amou Yazid TV", url: "http://mkstream.servehttp.com:1940/AmouYazid/ay1/playlist.m3u8", groups: ["kids"], icon: "smile" },
];
