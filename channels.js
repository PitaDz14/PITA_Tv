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
  { name: "الأرضية الجزائرية", title: "قناة الأرضية الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dentv_algerie&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B1%D8%B6%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "الجزائرية الثالثة", title: "قناة الجزائرية الثالثة", groups: ["algerian"], icon: "globe",
    servers: [
      { name: "Server 0", url: "https://www.elahmad.ru/tv/arabic-tv-online.php?id=thalitha", type: "iframe" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dthalitha&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "الجزائرية الثانية", title: "قناة الجزائرية الثانية", groups: ["algerian"], icon: "globe" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_347/index.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https://www.elahmad.ru/tv/algeria_live.php?id=algerie", type: "iframe" }
    ] },
  { name: "الجزائرية السادسة", title: "قناة الجزائرية السادسة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dalgerie6&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9%20%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "الفجر الجزائرية", title: "قناة الفجر الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Del_fadjr_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%81%D8%AC%D8%B1%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "النهار تي في", title: "Ennahar Tv النهار تي في", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dalnahartvnews&title=Ennahar%20Tv%20%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%B1%20%D8%AA%D9%8A%20%D9%81%D9%8A&bare=1", type: "iframe", groups: ["algerian"], icon: "newspaper" },
  { name: "الشروق نيوز", title: "EchoroukNews الشروق نيوز", groups: ["algerian"], icon: "newspaper" ,
    servers: [
      { name: "Server 0", url: "https://hls-distrib-eu0.dzsecurity.net/s/eyJ2IjoxLCJraWQiOiJlZGdlLXYxIiwiZXhwIjoxNzk2MTA5NDE1LCJpYXQiOjE3OTYwODA2MTYsImNoYW5uZWxfaWQiOiJlY2hvcm91a25ld3MiLCJhc24iOjM2OTQ3LCJ0ZW5hbnRfaWQiOiJlY2hvcm91ayIsInNlc3Npb25faWQiOiJmZmMxYjIxYS0yNDk5LTQ5MDItODkzZi02MjIzZTZkYzljMTcifQ.ceP7zwr78hBzgQu1LUbFULHrhAd_Ks2pbCYWZNwLsgk/hls/echorouknews/chunks.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dechorouk_news&title=Server%201&bare=1", type: "iframe" }
    ] },   
  { name: "الشروق تي في", title: "EchoroukHD الشروق تي في", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dechorouk_tvhd&title=EchoroukHD%20%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82%20%D8%AA%D9%8A%20%D9%81%D9%8A&bare=1", type: "iframe", groups: ["algerian"] },
  { name: "AL24News", title: "قناة AL24News الجزائرية", groups: ["algerian"], icon: "newspaper" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_347/index.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Dal24news&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "الهداف الجزائرية", title: "قناة الهداف الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Delheddaf&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%87%D8%AF%D8%A7%D9%81%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "futbol" },
  { name: "البلاد الجزائرية", title: "قناة البلاد الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delbilad1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A8%D9%84%D8%A7%D8%AF%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "El Djazair N1", title: "Dzair TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Falgeria_live.php%3Fid%3Ddzair_tv&title=Dzair%20TV&bare=1", type: "iframe", groups: ["algerian"], icon: "globe" },
  { name: "Samira TV", title: "قناة Samira TV الجزائرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dsamiratv&title=%D9%82%D9%86%D8%A7%D8%A9%20Samira%20TV%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["algerian"], icon: "utensils" },

  // ───────── قنوات مغربية ─────────
  { name: "الاولى المغربية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Daloula1&title=%D8%A7%D9%84%D8%A7%D9%88%D9%84%D9%89%20%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["moroccan"] },
  { name: "العيون", title: "AlAoula Laayoune", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daloula1&title=AlAoula%20Laayoune&bare=1", type: "iframe", groups: ["moroccan"] },
  { name: "2M monde", groups: ["moroccan"] ,
    servers: [
      { name: "Server 0", url: "https://d2qh3gh0k5vp3v.cloudfront.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-n6pess5lwbghr/2M_ES.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3D2mmonde&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "الرياضية المغربية", title: "Arryadia3 الرياضية", groups: ["moroccan"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a065/index.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Darryadia1&title=Server%201&bare=1", type: "iframe" }
    ] },
  // ───────── قنوات مصرية ─────────
  { name: "MBC Masr", groups: ["egyptian"] ,
    servers: [
      { name: "Server 0", url: "https://shd-gcp-live.lg.mncdn.com/live/bitmovin-mbc-masr/956eac069c78a35d47245db6cdbb1575/index.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_masr&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "MBC Masr 2", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_masr2&title=MBC%20Masr%202&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "MBC Masr Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmbc_masr_drama&title=MBC%20Masr%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "theater-masks" },
  { name: "On Time Sports 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_time_sports1&title=On%20Time%20Sports%201&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "On Time Sports 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_time_sports2&title=On%20Time%20Sports%202&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "الوثائقية المصرية", title: "Alwathaeqya الوثائقية المصرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalwathaeqya&title=Alwathaeqya%20%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9%20%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Cima TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dcima&title=Cima%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Safa TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsafatv&title=Safa%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Elnas TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delnastv&title=Elnas%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Azhari TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dazharitv&title=Azhari%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Al Rahma", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalrahma_1&title=Al%20Rahma&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "El Sharq", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delsharqtv1&title=El%20Sharq&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Alfath TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalfath_tv&title=Alfath%20TV&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "Watan TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dwatanegypt&title=Watan%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "ERTU 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Degypt_channel1&title=ERTU%201&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Al Masriyah", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalmasriyah&title=Al%20Masriyah&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "ERTU 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dal_thaniya&title=ERTU%202&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Egyptian Tv", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Degyptian_tv&title=Egyptian%20Tv&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Mekameleen", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmekameleen_tv1&title=Mekameleen&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Al-Nahar", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnahar_tv1&title=Al-Nahar&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Al-Nahar Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnahar_drama1&title=Al-Nahar%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Al-Nahar Life", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnahar_life&title=Al-Nahar%20Life&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsadaelbalad&title=Sada%20Elbalad&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Delbaladtv2&title=Sada%20Elbalad2&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Sada Elbalad Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsadadrama&title=Sada%20Elbalad%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlKahera WalNas", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalkaherawalnas1&title=AlKahera%20WalNas&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "AlKahera WalNas2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalkaherawalnas2&title=AlKahera%20WalNas2&bare=1", type: "iframe", groups: ["egyptian"], icon: "mosque" },
  { name: "dmc Live", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Ddmc_live_tv&title=dmc%20Live&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "dmc Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Ddmc_drama_tv&title=dmc%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "ON Ent", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dontv1&title=ON%20Ent&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "ON Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_drama&title=ON%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "ON Sport", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Don_sport&title=ON%20Sport&bare=1", type: "iframe", groups: ["egyptian"], icon: "futbol" },
  { name: "Al Shams", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalshamstv&title=Al%20Shams&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Maspero Zaman", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3DMasperoZaman&title=Maspero%20Zaman&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "AlHadath Alyoum", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalhadath_alyoum&title=AlHadath%20Alyoum&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Alshoub TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalshoobtv&title=Alshoub%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "CBC Egypt", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_tv&title=CBC%20Egypt&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "CBC Drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_drama&title=CBC%20Drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Extra News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_extranews&title=Extra%20News&bare=1", type: "iframe", groups: ["egyptian"], icon: "newspaper" },
  { name: "Extra Live", groups: ["egyptian"], icon: "newspaper",
    servers: [
      { name: "Server 0", url: "https://www.youtube-nocookie.com/embed/live_stream?channel=UCXw5vClfMWccw-OocfhQHiA&autoplay=1", type: "iframe" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fyoutube.php%3Fid%3Dextralivetv&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "CBC Sofra", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dcbc_sofra&title=CBC%20Sofra&bare=1", type: "iframe", groups: ["egyptian"], icon: "utensils" },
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
  { name: "Panorama drama", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_drama&title=Panorama%20drama&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama drama 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_drama2&title=Panorama%20drama%202&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama Film", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_film&title=Panorama%20Film&bare=1", type: "iframe", groups: ["egyptian"], icon: "film" },
  { name: "Panorama Food", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dpanorama_food&title=Panorama%20Food&bare=1", type: "iframe", groups: ["egyptian"], icon: "utensils" },
  { name: "Ten TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dtentv&title=Ten%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Mix Bel Araby", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmixbelaraby&title=Mix%20Bel%20Araby&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Mix Bel Araby 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmix_bel_araby&title=Mix%20Bel%20Araby%201&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Mix one", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmix_one&title=Mix%20one&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Mix TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmix_tv&title=Mix%20TV&bare=1", type: "iframe", groups: ["egyptian"] },
  { name: "Al Qahera News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalqahera_news&title=Al%20Qahera%20News&bare=1", type: "iframe", groups: ["egyptian"], icon: "newspaper" },

  // ───────── قنوات فلسطينية ─────────
  { name: "الأقصى", title: "قناة الأقصى الفلسطينية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daqsatv1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A3%D9%82%D8%B5%D9%89%20%D8%A7%D9%84%D9%81%D9%84%D8%B3%D8%B7%D9%8A%D9%86%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["palestinian"] },

  // ───────── قنوات تونسية ─────────
  { name: "الوطنية 1", title: "alWataniya الوطنية التونسية 1", groups: ["tunisian"],
    servers: [
      { name: "Server 0", url: "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania1/chunklist.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dwatania1&title=Server%201&bare=1", type: "iframe" }
    ] },
  { name: "الوطنية 2", title: "alWataniya الوطنية التونسية 2", groups: ["tunisian"],
    servers: [
      { name: "Server 0", url: "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania2/playlist.m3u8?DVR", type: "hls" },
      { name: "Server 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dwatania2&title=Server%201&bare=1", type: "iframe" }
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
  { name: "القرآن الكريم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dqoran_tv1&title=%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85&bare=1", type: "iframe", groups: ["saudi"], icon: "quran" },
  { name: "السنة النبوية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsuna_tv1&title=%D8%A7%D9%84%D8%B3%D9%86%D8%A9%20%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "الأولى السعودية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsaudi_1&title=%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89%20%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "القناة الإخبارية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dekhbariyatv&title=%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A5%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "KSA Sports 1", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport&title=KSA%20Sports%201&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "KSA Sports 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport2&title=KSA%20Sports%202&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "KSA Sports 3", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport3&title=KSA%20Sports%203&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "KSA Sports 4", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_sport4&title=KSA%20Sports%204&bare=1", type: "iframe", groups: ["saudi"], icon: "futbol" },
  { name: "SBC Channel", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsbc_tv&title=SBC%20Channel&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة ذكريات", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dthikrayat_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B0%D9%83%D8%B1%D9%8A%D8%A7%D8%AA&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "الثقافية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsaudi_thaqafiya&title=%D8%A7%D9%84%D8%AB%D9%82%D8%A7%D9%81%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "السعودية الآن", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dsaudi_now&title=%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9%20%D8%A7%D9%84%D8%A2%D9%86&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة العربية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalarabiya1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "globe" },
  { name: "العربية الحدث", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalarabiya_alhadath1&title=%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AD%D8%AF%D8%AB&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "Alarabiya Business", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalarabiya_business&title=Alarabiya%20Business&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "Alarabiya Programs", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dalarabiya_programs&title=Alarabiya%20Programs&bare=1", type: "iframe", groups: ["saudi"], icon: "globe" },
  { name: "Alarabiya English", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dal_arabiya_english&title=Alarabiya%20English&bare=1", type: "iframe", groups: ["saudi"], icon: "globe" },
  { name: "قناة مكة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmakkahtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D9%85%D9%83%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة دعوة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fdaawah-live.php&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%AF%D8%B9%D9%88%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة زاد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dzad_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B2%D8%A7%D8%AF&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة الرسول", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalresoul&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B1%D8%B3%D9%88%D9%84&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة صاد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dahl_alquran&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B5%D8%A7%D8%AF&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة اقرأ", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Diqraa_arabic&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%82%D8%B1%D8%A3&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "اقرأ International", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Diqraa_africa&title=%D8%A7%D9%82%D8%B1%D8%A3%20International&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "قناة الواقع", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fyoutube.php%3Fid%3Dalwaqetv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%88%D8%A7%D9%82%D8%B9&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة ايات", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dayat_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%8A%D8%A7%D8%AA&bare=1", type: "iframe", groups: ["saudi"], icon: "mosque" },
  { name: "الأماكن دراما", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Dalamakendrama&title=%D8%A7%D9%84%D8%A3%D9%85%D8%A7%D9%83%D9%86%20%D8%AF%D8%B1%D8%A7%D9%85%D8%A7&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "AlKhalijTV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dal_khalij&title=AlKhalijTV&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة الشرق", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dasharq_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B1%D9%82&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "Asharq News", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fasharq-news-live.php&title=Asharq%20News&bare=1", type: "iframe", groups: ["saudi"], icon: "newspaper" },
  { name: "قناة الصحراء", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalsahraatv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B5%D8%AD%D8%B1%D8%A7%D8%A1&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "قناة المجد للقرآن الكريم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_quran&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D9%84%D9%84%D9%82%D8%B1%D8%A2%D9%86%20%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "quran" },
  { name: "قناة المجد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "قناة المجد الوثائقية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_documentary&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "docs"], icon: "film" },
  { name: "قناة الحديث النبوي", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_hadeeth&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB%20%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A&bare=1", type: "iframe", groups: ["saudi", "islamic"], icon: "mosque" },
  { name: "قناة المجد العلمية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_scientific&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D8%A7%D9%84%D8%B9%D9%84%D9%85%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "flask" },
  { name: "قناة مجد للأطفال", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_kids&title=%D9%82%D9%86%D8%A7%D8%A9%20%D9%85%D8%AC%D8%AF%20%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "child" },
  { name: "قناة روضة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_rawda&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B1%D9%88%D8%B6%D8%A9&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "seedling" },
  { name: "قناة بسمة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_bassma&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A8%D8%B3%D9%85%D8%A9&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "smile" },
  { name: "قناة تغاريد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_taghreed&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%AA%D8%BA%D8%A7%D8%B1%D9%8A%D8%AF&bare=1", type: "iframe", groups: ["saudi", "kids"], icon: "music" },
  { name: "قناة ماسة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_masa&title=%D9%82%D9%86%D8%A7%D8%A9%20%D9%85%D8%A7%D8%B3%D8%A9&bare=1", type: "iframe", groups: ["saudi"], icon: "gem" },
  { name: "قناة المجد الطبيعية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannel.php%3Fid%3Dalmajd_taabeaa&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%AC%D8%AF%20%D8%A7%D9%84%D8%B7%D8%A8%D9%8A%D8%B9%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["saudi", "docs"], icon: "leaf" },
  { name: "MBC 1", url: "", groups: ["saudi"] ,
    servers: [
      { name: "Server 0", url: "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1/15cf99af5de54063fdabfefe66adc075/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_374/index.m3u8", type: "hls" }
    ] },
  { name: "MBC 2", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc2&title=MBC%202&bare=1", type: "iframe", groups: ["saudi"], icon: "film" },
  { name: "MBC 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_377/index.m3u8", type: "hls", groups: ["saudi"] },
  { name: "MBC 5", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc5&title=MBC%205&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "MBC Drama", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_382/index.m3u8", type: "hls", groups: ["saudi"], icon: "theater-masks" },
  { name: "MBC Drama +2", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_drama_plus&title=MBC%20Drama%20%2B2&bare=1", type: "iframe", groups: ["saudi"], icon: "theater-masks" },
  { name: "MBC Max", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_max&title=MBC%20Max&bare=1", type: "iframe", groups: ["saudi"], icon: "film" },
  { name: "MBC Action", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://185.9.2.18/chid_378/index.m3u8", type: "hls", groups: ["saudi"], icon: "film" },
  { name: "MBC Variety", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc_variety&title=MBC%20Variety&bare=1", type: "iframe", groups: ["saudi"] },
  { name: "MBC Persia", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmbc_persia&title=MBC%20Persia&bare=1", type: "iframe", groups: ["saudi"] },

  // ───────── القنوات العراقية ─────────
  { name: "MBC Iraq", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmbciraq_tv_1&title=MBC%20Iraq&bare=1", type: "iframe", groups: ["iraqi"] },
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
  { name: "قناة الموصلية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalmawsleya&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D9%88%D8%B5%D9%84%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "هنا بغداد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dhonabaghdad&title=%D9%87%D9%86%D8%A7%20%D8%A8%D8%BA%D8%AF%D8%A7%D8%AF&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة دجلة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Ddijlahtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%AF%D8%AC%D9%84%D8%A9&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة ان ار تي", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dnrt_tv1&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%86%20%D8%A7%D8%B1%20%D8%AA%D9%8A&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "KurdistanTV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dkurdistan_tv&title=KurdistanTV&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة زاكروس", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dzagrosnews&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%B2%D8%A7%D9%83%D8%B1%D9%88%D8%B3&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "قناة الاتجاه", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Daletejahtv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A7%D8%AA%D8%AC%D8%A7%D9%87&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "Rudaw TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Drudawtv&title=Rudaw%20TV&bare=1", type: "iframe", groups: ["iraqi"], icon: "newspaper" },
  { name: "Ishtar TV", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dishtartv&title=Ishtar%20TV&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة المسرى", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalmasra&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D8%B3%D8%B1%D9%89&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "قناة بلادي", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dbeladitv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A8%D9%84%D8%A7%D8%AF%D9%8A&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "تلفزيون عراق 24", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Diraq24hd&title=%D8%AA%D9%84%D9%81%D8%B2%D9%8A%D9%88%D9%86%20%D8%B9%D8%B1%D8%A7%D9%82%2024&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "UTV العراق", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dutv_iraq&title=UTV%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A7%D9%82&bare=1", type: "iframe", groups: ["iraqi"] },
  { name: "Kurdsat tv", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fchannels.php%3Fid%3D104&title=Kurdsat%20tv&bare=1", type: "iframe", groups: ["iraqi"] },

  // ───────── أخبار ─────────
  { name: "الجزيرة", title: "قناة الجزيرة الإخبارية", groups: ["news"], icon: "globe" ,
    servers: [   
      { name: "Server 1", url: "https://live-hls-web-aja.getaj.net/AJA/index.m3u8", type: "hls" },
      { name: "Server 2", url: "https://live-hls-web-aja-fa.getaj.net/AJA/05.m3u8", type: "hls" }
    ] },
  { name: "BBC العربية", title: "قناة BBC العربية", url: "https://vs-hls-pushb-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_arabic_tv/t=3840/v=pv10/b=1604032/main.m3u8", groups: ["news"], icon: "globe-europe" },
  { name: "DW Arabic TV", groups: ["news"], icon: "globe",
    servers: [
      { name: "Server 1", url: "https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8", type: "hls" },
      { name: "Server 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Farabic-tv-online.php%3Fid%3Ddwtvarabia&title=Server%202&bare=1", type: "iframe" }
    ] },
  { name: "Al Ghad TV", url: "https://eazyvwqssi.erbvr.com/alghadtv/alghadtv.m3u8", groups: ["news"], icon: "globe" },
  { name: "RT روسيا اليوم", url: "https://rt-arb.rttv.com/live/rtarab/playlist_4500Kb.m3u8", groups: ["news"], icon: "globe" },
  { name: "Al Mayadeen", title: "Almayadeen", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://mdnlv.cdn.octivid.com/almdn/smil:mpegts.stream.smil/playlist.m3u8", groups: ["news"], icon: "globe" },
  { name: "المنار", title: "قناة المنار", groups: ["news"], icon: "globe" ,
    servers: [
      { name: "Server 1", url: "https://games1.elahmad.store/tv25_www_elahmad._almanar/tracks-v1a1/mono.m3u8?token=19d5997f8b5baa973ef29ea2d412f753c8926c17-33e3db15440d2d13e6d2b0bfe0ed27d6-1796936630-1796934830", type: "hls" },
      { name: "Server 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dmanartv3&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D9%85%D9%86%D8%A7%D8%B1&bare=1", type: "iframe" }
    ] },
  { name: "الحوار", title: "قناة الحوار", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://neorcqds.top:8080/7781759064930352/c5d40cbdf4d5/52815", type: "ts", groups: ["news"], icon: "globe" },
  { name: "التلفزيون العربي", title: "Alaraby TV", groups: ["news"], icon: "globe" ,
    servers: [
      { name: "Server 1", url: "https://live.kwikmotion.com/alaraby1live/alaraby_abr/alaraby1publish/alaraby1_source/chunks.m3u8", type: "hls" },
      { name: "Server 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dalarabytv&title=Alaraby%20TV&bare=1", type: "iframe" }
    ] },
  // ───────── رياضة ─────────
  //{ name: "Final Pubg Mobile", url: "https://pull-flv-l11-sg01.tiktokcdn.com/game/stream-1849976229482463324_sd5g2t52.flv?_session_id=048-202612112143113631E312758EA010F423.1796996635231&_webnoredir=1&abr_pts=-2800&expire=1798206193&sign=e616085ab98053e7fbc9359a4e5020f5", type: "ts", groups: ["sports"], icon: "gamepad" },
  { name: "Bein Sport News", groups: ["sports"], icon: "futbol",
       servers: [
      { name: "Server 0", url: "watch-beinnews-popup.html?bare=1", type: "iframe" },
      { name: "Server 1", url: "https://pull-flv-f1-sg01.tiktokcdn.com/game/stream-2138154711815815252_sd5.flv?_session_id=048-20261206014539882D9CE7A9D4ED8333B6.1796360957787&_webnoredir=1&abr_pts=-2800&expire=1797702339&sign=2a25f41a66a61f8210dd52f8651c206d", type: "ts" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212312", type: "ts" },
    ] },
  { name: "Bein Sport Global", groups: ["sports"], icon: "futbol",
       servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_hd/tracks-v1a1/mono.m3u8", type: "hls" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212311", type: "ts" },
    ] },
  { name: "Bein Sport 1", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_1_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/102.m3u8", type: "hls" },
      //{ name: "Server 9", url: "https://matchora.pro/embed/channel/1660413", type: "iframe" },
      { name: "Server 3", url: "https://edge22.358598.ir.cdn.ir/hls2/bein1.m3u8", type: "hls" },
      { name: "Server 4", url: "https://balance.footballii.ir/hls2/bein1.m3u8", type: "hls" },
      { name: "Server 5", url: "https://2cdn.syria-player.info/play.php?channel=bein1", type: "iframe" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9263", type: "ts" },
      //{ name: "Server 6", url: "", type: "iframe" }, 
      //{ name: "Server 7", url: "https://matchora.to/embed/channel/1806555", type: "iframe" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212313", type: "ts" },
    ] },
  { name: "Bein Sport 2", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_2_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      //{ name: "Server 7", url: "https://matchora.to/embed/channel/1660411", type: "iframe" },
      { name: "Server 2", url: "https://2cdn.syria-player.info/play.php?channel=bein2", type: "iframe" },
      { name: "Server 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein2/master.m3u8", type: "hls" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9262", type: "ts" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2.jnjnil.qzz.io/live/kora2/index.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212314", type: "ts" },
    ] },
  { name: "Bein Sport 3", groups: ["sports"], icon: "futbol",
    servers: [ 
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_3_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
       //{ name: "Server 7", url: "https://matchora.to/embed/channel/1660409", type: "iframe" },
      { name: "Server 2", url: "https://2cdn.syria-player.info/play.php?channel=bein3", type: "iframe" },
      { name: "Server 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein3/master.m3u8", type: "hls" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9261", type: "ts" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://3.jnjnil.qzz.io/live/kora3/index.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212316", type: "ts" },
    ] },
  { name: "Bein Sport 4", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_4_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      //{ name: "Server 8", url: "https://matchora.to/embed/channel/1660408", type: "iframe" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660407", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein4", type: "iframe" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein4/master.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9260", type: "ts" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://1sisi.s3.us-east-2.amazonaws.com/bein4/master.m3u8", type: "hls" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212317", type: "ts" },
    ] },
  { name: "Bein Sport 5", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_5_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      //{ name: "Server 8", url: "https://matchora.to/embed/channel/1660406", type: "iframe" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660405", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein5", type: "iframe" },
      { name: "Server 4", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein5/master.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9259", type: "ts" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://1sisi.s3.us-east-2.amazonaws.com/bein5/master.m3u8", type: "hls" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212318", type: "ts" },
    ] },
  { name: "Bein Sport 6", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_6_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 8", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212319", type: "ts" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660404", type: "iframe" },
      //{ name: "Server 3", url: "https://matchora.to/embed/channel/1660403", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein6", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://2cdn.syria-player.info/proxy.php?stream=bein6/master.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9258", type: "ts" },
      { name: "Server 7", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://1sisi.s3.us-east-2.amazonaws.com/bein6/master.m3u8", type: "hls" },
    ] },
  { name: "Bein Sport 7", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_7_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212320", type: "ts" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660402", type: "iframe" },
      //{ name: "Server 3", url: "https://matchora.to/embed/channel/1660401", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein7", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9257", type: "ts" },
    ] },
  { name: "Bein Sport 8", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_8_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 6", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212321", type: "ts" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660400", type: "iframe" },
      //{ name: "Server 3", url: "https://matchora.to/embed/channel/1660399", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein8", type: "iframe" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://vlcdc.org:80/lYG1EKR6m8/uXcRu8sQ2S/9256", type: "ts" },
    ] },
  { name: "Bein Sport 9", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_9_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 5", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/212322", type: "ts" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660397", type: "iframe" },
      //{ name: "Server 3", url: "https://matchora.to/embed/channel/1660396", type: "iframe" },
      { name: "Server 4", url: "https://2cdn.syria-player.info/play.php?channel=bein9", type: "iframe" }
    ] },
  { name: "Bein Sport 10", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_10_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      //{ name: "Server 4", url: "https://matchora.to/embed/channel/1660393", type: "iframe" },
      //{ name: "Server 2", url: "https://matchora.to/embed/channel/1660394", type: "iframe" },
      { name: "Server 3", url: "https://2cdn.syria-player.info/play.php?channel=bein10", type: "iframe" }
    ] },
  { name: "Sport 1", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles1%2Fplaylist.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport1", type: "iframe" }
    ] },
  { name: "Sport 2", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles2%2Fplaylist.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport2", type: "iframe" }
    ] },
  { name: "Sport 3", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles4%2Fplaylist.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport3", type: "iframe" }
    ] },
  { name: "Sport 4", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles5%2Fplaylist.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport4", type: "iframe" }
    ] },
  { name: "Sport 5", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles6%2Fplaylist.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport5", type: "iframe" }
    ] },
  { name: "Sport 6", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/qa/bein/bein_sport_6_hd/tracks-v1a1/mono.ts.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport6", type: "iframe" }
    ] },
  { name: "Sport 7", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport7", type: "iframe" }
    ] },
  { name: "Sport 8", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fdf11.mp4.ir%2Fvideo%2F2026%2F11%2F321750-569311593%2Fm3u8%2F360p%2Fout.m3u8", type: "hls" },
      { name: "Server 1", url: "watch.html?id=sport8", type: "iframe" }
    ] },  
  { name: "AVA SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ku/ku/unit/Ava_Sport/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "NRT SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https%3A%2F%2Fsmall-mouse-6148.yusfhaval131.workers.dev%2Fchanles2%2Fplaylist.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "ASO SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://dzfwdsyttejhrryw4t.freedynamicdns.net/live/ku/ku/unit/aso_sport/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 1", url: "{proxy}?r=alkass1", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 2", url: "{proxy}?r=alkass2", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 3", url: "{proxy}?r=alkass3", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 4", url: "{proxy}?r=alkass4", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 5", url: "{proxy}?r=alkass5", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 6", url: "{proxy}?r=alkass6", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 7", url: "{proxy}?r=alkass7", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Alkass 8", url: "{proxy}?r=alkass8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/sa/thamanya/thamanya_1hevc/tracks-a1/index.fmp4.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/sa/thamanya/thamanya_2hevc/tracks-a1/index.fmp4.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "Thmanyah 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ar/sa/thamanya/thamanya_3hevc/tracks-a1/index.fmp4.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ku/ku/unit/falcone_2/tracks-a1/index.fmp4.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ku/ku/unit/falcone_1/tracks-a1/index.fmp4.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "FALCON EYE 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://edge01.cdn.omxx.net/live/ku/ku/mtv/mtv_sport/tracks-v1a1/mono.ts.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  // الفجر 1-5 (تظهر في فلسطينية + رياضة) والسلام — موضعها هنا ليأتي بعد Thmanyah في قسم الرياضة
  { name: "الفجر 1", title: "قناة الفجر الفلسطينية الأولى", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660922", type: "ts" },
//    { name: "Server 1", url: "watch.html?id=alfajertv1", type: "iframe" }
    ] },
  { name: "الفجر 2", title: "قناة الفجر الفلسطينية الثانية", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660921", type: "ts" },
//    { name: "Server 1", url: "watch.html?id=alfajertv2", type: "iframe" },
      { name: "Server 2", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://neorcqds.top:8080/7781759064930352/c5d40cbdf4d5/52730", type: "ts" },
    ] },
  { name: "الفجر 3", title: "قناة الفجر الفلسطينية الثالثة", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660920", type: "ts" },
//    { name: "Server 1", url: "watch.html?id=alfajertv3", type: "iframe" }
    ] },
  { name: "الفجر 4", title: "قناة الفجر الفلسطينية الرابعة", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660919", type: "ts" },
//    { name: "Server 1", url: "watch.html?id=alfajertv4", type: "iframe" }
    ] },
  { name: "الفجر 5", title: "قناة الفجر الفلسطينية الخامسة", groups: ["palestinian", "sports"],
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://falcon-sa.xyz:80/5987441942/3275942594/660918", type: "ts" },
//    { name: "Server 1", url: "watch.html?id=alfajertv5", type: "iframe" }
    ] },
  { name: "السلام", title: "قناة السلام الفلسطينية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dsalam_tv&title=%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%A7%D9%84%D9%81%D9%84%D8%B3%D8%B7%D9%8A%D9%86%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["palestinian"] },
  { name: "Duhok Sport", title: "DUHOK", url: "player.html", groups: ["sports"], icon: "futbol" },
  { name: "IRIB Varzesh", title: "IRIB VARZESH", url: "https://cp11.adabmedia.com/hls2/varzeshtest.m3u8", groups: ["sports"], icon: "futbol" },
  { name: "Idman TV AZ", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://sewv654wfcsdwfi87fwvgbngh.siauliairsavlt.pw/iptv/5KLVA2TCEWQTMK/2198/index.m3u8", groups: ["sports"], icon: "futbol" },
  { name: "IRIB 3", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://cp11.adabmedia.com/hls2/tv3test.m3u8", groups: ["sports"], icon: "futbol" },
  { name: "Koora Sport", groups: ["sports"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://ws.nonoa.space/live3/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://sportsoonline.click/channels/hd/hd4.php", type: "iframe" },
      { name: "Server 2", url: "https://matchora.to/embed/channel/1660411", type: "iframe" },
      { name: "Server 3", url: "https://wp.machedge.site/farda1.m3u8", type: "hls" },
      { name: "Server 4", url: "https://912acsss8af382.siiir.online/playerv5.php?match=4828668&key=9f39972b67d6ce22189507d008acwc26", type: "iframe" }
    ] },
  { name: "MBC_ACTION", url: "http://149.100.11.252:8000/play/a029/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "AD SPORT 1 HD", groups: ["sports"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "https://nazqm3.blogspot.com/p/1.html", type: "iframe" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a00p/index.m3u8", type: "hls" }
    ] },
  { name: "AD SPORT 2 HD", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://149.100.11.252:8000/play/a00q/index.m3u8", type: "hls", groups: ["sports"], icon: "futbol" },
  { name: "الشارقة الرياضية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dal_sharjah_sport1&title=%D8%A7%D9%84%D8%B4%D8%A7%D8%B1%D9%82%D8%A9%20%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["sports"], icon: "futbol" },
  { name: "الشارقة الرياضية 2", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dal_sharjah_sport2&title=%D8%A7%D9%84%D8%B4%D8%A7%D8%B1%D9%82%D8%A9%20%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A9%202&bare=1", type: "iframe", groups: ["sports"], icon: "futbol" },

  // ───────── رياضة أجنبية أخرى ─────────
  { name: "L'Equipe", url: "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/l_equipe/live.livx/playlist.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "BEIN SPORT 1 FR", groups: ["sports_fr"], icon: "futbol" ,  
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/50.m3u8", type: "hls" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://ua.online24.pm/play/1101/747C36CA0A3B034/video.m3u8", type: "hls" }
    ] },
  { name: "BEIN SPORT 2 FR", groups: ["sports_fr"], icon: "futbol" ,
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/27.m3u8", type: "hls" },
      { name: "Server 1", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://ua.online24.pm/play/1102/747C36CA0A3B034/video.m3u8", type: "hls" }
    ] },
  { name: "BEIN SPORT 3 FR", groups: ["sports_fr"], icon: "futbol",
    servers: [
      { name: "Server 0", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://ua.online24.pm/play/1103/747C36CA0A3B034/video.m3u8", type: "hls" }
    ] },
  { name: "BEIN SPORT 4 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/18.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "BEIN SPORT 5 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/19.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "CANAL+ SPORT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/31.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "CANAL+ SPORT 360", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/24.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "CANAL+ FOOT", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/32.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "DAZN LaLiga FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/159.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "RMC SPORT 1 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/25.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "Eurosport 1 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/58.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  { name: "Eurosport 2 FR", url: "https://pita-proxy.khaled26101992.workers.dev/?u=https://tv.streamboxtv.cc/live/testlivestream/testlivestream/40.m3u8", type: "hls", groups: ["sports_fr"], icon: "futbol" },
  
  // ───────── إسلامية ─────────
  { name: "القرآن الكريم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fwatchtv.php%3Fid%3Dqoran_tv&title=%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85&bare=1", type: "iframe", groups: ["islamic"], icon: "quran" },
  { name: "السنة النبوية", url: "https://www.youtube.com/embed/live_stream?channel=UCROKYPep-UuODNwyipe6JMw&autoplay=1", groups: ["islamic"], icon: "mosque" },

  // ───────── وثائقية ─────────
  { name: "AD NAT GEO HD", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dnational_geo&title=AD%20NAT%20GEO%20HD&bare=1", type: "iframe", groups: ["docs"], icon: "film" },
  { name: "Al Jazeera Documentary", groups: ["docs"], icon: "film" ,
    servers: [
      { name: "Server 0", url: "https://live-hls-apps-ajd-fa.getaj.net/AJD/index.m3u8", type: "hls" },
      { name: "Server 1", url: "https://live-hls-web-ajd-ll-bp.thehlive.com/AJD/01.m3u8", type: "hls" }
    ] },
  { name: "الوثائقية المصرية", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dalwathaeqya&title=%D8%A7%D9%84%D9%88%D8%AB%D8%A7%D8%A6%D9%82%D9%8A%D8%A9%20%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%8A%D8%A9&bare=1", type: "iframe", groups: ["docs"], icon: "film" },

  // ───────── أطفال ─────────
  { name: "MBC 3", groups: ["kids"], icon: "child" ,
    servers: [ 
      { name: "Server 0", url: "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-3-usa/5d58265a862a476dc7f97694addb5ded/index.m3u8", type: "hls" },
      { name: "Server 1", url: "watch-elahmad.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Flive%2Fshahid_shaka.php%3Fid%3Dmbc3&title=MBC%203&bare=1", type: "iframe" }
    ] },
  { name: "Spacetoon", groups: ["kids"], icon: "rocket" ,
    servers: [ 
      { name: "Server 0", url: "https://live-uae-next.spacetoongo.com/ST_MENA_NEXT/hls/ST_MENA_NEXT_720p.m3u8?pkg_media=video&pkg_alone=1&pkg_hm=r9p2hjipmw2kl.m3u8&pkg_svc=1&pkg_vcodec=avc1", type: "hls" },
      { name: "Server 0", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dspacetoon_live&title=Spacetoon&bare=1", type: "iframe" }
    ] },
  { name: "أطفال ومواهب", url: "https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/chunklist_w464148250.m3u8", groups: ["kids"], icon: "child" },
  { name: "براعم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dbaraem&title=%D8%A8%D8%B1%D8%A7%D8%B9%D9%85&bare=1", type: "iframe", groups: ["kids"], icon: "seedling" },
  { name: "جيم", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Djscc1&title=%D8%AC%D9%8A%D9%85&bare=1", type: "iframe", groups: ["kids"], icon: "gamepad" },
  { name: "طيور الجنة", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fradiant.php%3Fid%3Dtoyoraljanah&title=%D8%B7%D9%8A%D9%88%D8%B1%20%D8%A7%D9%84%D8%AC%D9%86%D8%A9&bare=1", type: "iframe", groups: ["kids"], icon: "dove" },
  { name: "المجد", url: "watch-elahmad-popup.html?url=https%3A%2F%2Fwww.elahmad.ru%2Ftv%2Fmobiletv%2Fglarb.php%3Fid%3Dmajid_tv&title=%D8%A7%D9%84%D9%85%D8%AC%D8%AF&bare=1", type: "iframe", groups: ["kids"], icon: "moon" },
  { name: "Amou Yazid TV", url: "https://pita-proxy.khaled26101992.workers.dev/?u=http://mkstream.servehttp.com:1940/AmouYazid/ay1/playlist.m3u8", groups: ["kids"], icon: "smile" },
];
