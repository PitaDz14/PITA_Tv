/* ==========================================================================
   dash-channels.js — قنوات DASH المشفّرة بـ ClearKey (إعدادات JSON لكل قناة)
   ==========================================================================
   • لإضافة قناة جديدة: انسخ كائنًا من PITA_DASH_CHANNELS وغيّر المفتاح
     (المعرّف مثل shahid11) ثم أضف في channels.js سطرًا:
         { name: "اسم القناة", url: "ck:shahid11", type: "clearkey", groups: ["sports"] }
     أو أضف سيرفرًا داخل قناة موجودة في مصفوفة servers:
         { name: "AIV ClearKey", url: "ck:bein1_aiv", type: "clearkey" },
     أو افتح المشغّل المستقل مباشرة:
         watch-dash.html?id=shahid11
     أو مرّر الإعدادات كاملة في الرابط:
         watch-dash.html?config=<encodeURIComponent(JSON)>
   • clear_key: كائن { "keyId": "keyValue" } بصيغة hex (32 حرفًا لكل قيمة،
     يمكن كتابة معرّف المفتاح بصيغة UUID بشرطات مثل AB081A70-4AAD-...)،
     أو نص "keyId:keyValue" (عدة مفاتيح تفصل بينها فواصل أو أسطر).
   • direct: true (اختياري): يتصل بالـ manifest والمقاطع مباشرة بدون Worker.
     استعمله فقط إذا كان المصدر يسمح بـ CORS ويحجب Worker (مثل StarzPlay).
   • proxy_base (اختياري): لتجاوز عنوان الـ Worker العام لهذه القناة فقط.
   • PITA_PROXY_BASE: عنوان Cloudflare Worker الذي يمرّ عبره الـ MPD والمقاطع
     (بدونه يستعمل المشغّل القيمة الافتراضية في clearkey-player.js).
   • يمكن توليد الإعدادات تلقائيًا من أداة tools/stream-tester.
   ========================================================================== */

window.PITA_PROXY_BASE = window.PITA_PROXY_BASE || "https://pita-proxy.khaled26101992.workers.dev/";

window.PITA_DASH_CHANNELS = {
  shahid1: {
    title: "shahid1",
    manifest_url: "https://shahid-sports-1-enc.edgenextcdn.net/out/v1/0169cfa282614ebe97ef0201da87bb04/index.mpd",
    clear_key: {
      "ab081a704aad41829b1123b09b6ecafd": "dd51609092fff15e68b91debf5d591f9"
    }
  },
  shahid2: {
    title: "shahid2",
    manifest_url: "https://shahid-sports-2-enc.edgenextcdn.net/out/v1/589aa6b16ce942388695b5b214f4ae93/index.mpd",
    clear_key: {
      "50a7f3afc00a40b38face4db639d0e4c": "ad7000691326064706281a700b7d6714"
    }
  },
  shahid3: {
    title: "shahid3",
    manifest_url: "https://shahid-sports-3-enc.edgenextcdn.net/out/v1/2658c96bbfa54f339e357fe36361587e/index.mpd",
    clear_key: {
      "2b6f6b340aa8467785e4e82f9320fb5a": "8889701d704078c4d910ed1409413d9b"
    }
  },
  shahid4: {
    title: "shahid4",
    manifest_url: "https://shahid-sports-4-enc.edgenextcdn.net/out/v1/f813ab47644d4c41a99285513f6c7409/index.mpd",
    clear_key: {
      "6477160076644679af1028534f03f67e": "1267f99705113a62c7782c4d5281a7eb"
    }
  },
  shahid5: {
    title: "shahid5",
    manifest_url: "https://shahid-sports-5-enc.edgenextcdn.net/out/v1/ae00715d1c2c4432852b44a254c04a3d/index.mpd",
    clear_key: {
      "e2df3c205b674360bc6f364ba1090e70": "93da2c77bc812bc05a6e20ad8d35ea78"
    }
  },
   // ───────── StarzPlay (اتصال مباشر: المصدر يرفض طلبات Cloudflare Worker) ─────────
  starzplay1: {
    title: "StarzPlay 1",
    manifest_url: "https://sps1.starzplayarabia.com/out/v1/eee188845e9543699fd24e5a9890c6e2/index.mpd",
    clear_key: {
      "b253c726c24c7c94a3ddf9b1907e2c76": "097963d6ad73c3d712a104981de0ed42"
    },
    direct: true
  },
  starzplay2: {
    title: "StarzPlay 2",
    manifest_url: "https://sps2.starzplayarabia.com/out/v1/15e7d1ffb99746dda03f71dbbbc3c08b/index.mpd",
    clear_key: {
      "ee861edcd99093153a763a94b14c2c5a": "ab3991f6a7729ba1ea4bcdba0c1ae6c0"
    },
    direct: true
  },
  starzplay3: {
    title: "StarzPlay 3",
    manifest_url: "https://sps3.starzplayarabia.com/out/v1/95528122fa434bcd948c9ed2e7afabee/index.mpd",
    clear_key: {
      "117c29396ec6fd295880013241a466e1": "3dfb883251884e66d784111877c44b13"
    },
    direct: true
  },

  // ───────── beIN Sports (AIV CDN) — سيرفرات تُضاف لقنوات Bein Sport 1/2/3 الحالية ─────────
  bein1_aiv: {
    title: "Bein Sport 1 — AIV",
    manifest_url: "https://otte.cache.aiv-cdn.net/bom-nitro/live/dash/enc/ghwcl6hv68/out/v1/83536910d8034e9b9895a20fbe1c1687/cenc.mpd",
    clear_key: {
      "335dad778109954503dcbb21dc92015f": "24bfd75d436cbf73168a2a2dccd40281"
    }
  },
  bein2_aiv: {
    title: "Bein Sport 2 — AIV",
    manifest_url: "https://otte.cache.aiv-cdn.net/bom-nitro/live/clients/dash/enc/8m8cd46i1t/out/v1/83985c68e4174e90a58a1f2c024be4c9/cenc.mpd",
    clear_key: {
      "0b42be2664d7e811d04f3e504e0924c5": "ae24090123b8c72ac5404dc152847cb8"
    }
  },
  bein3_aiv: {
    title: "Bein Sport 3 — AIV",
    manifest_url: "https://otte.cache.aiv-cdn.net/bom-nitro/live/clients/dash/enc/q4u5nwaogz/out/v1/18de6d3e65934f3a8de4358e69eab86c/cenc.mpd",
    clear_key: {
      "7995c724a13748ed970840a8ab5bb9b3": "67bdaf1e2175b9ff682fcdf0e2354b1e"
    }
  },
  adsport1: {
    title: "AD Sport 1",
    manifest_url: "https://admn-live-cdn-lb.starzplayarabia.com/out/v1/admn_tv/abudhabi_sports_1/abudhabi_sports_1_dash_enc/index.mpd",
    clear_key: {
      "e78769d87a41e15036a4fb8bfdf1371e": "37be0375dc9fe544c3c6de6a105f7c0a"
    }
  },
  adsport2: {
    title: "ADSport2",
    manifest_url: "https://admn-live-cdn-lb.starzplayarabia.com/out/v1/admn_tv/abudhabi_sports_2/abudhabi_sports_2_dash_enc/index.mpd",
    clear_key: {
      "386a5e1166d9102709888c3468ce1f56": "73bd0bd25a148b3a80116ecdd085ead6"
    }
  },
  m6: {
    title: "M6",
    manifest_url: "https://origin-m6web.live.6cloud.fr/out/v1/6play/6play-m6/cmaf_cenc00/dash-short-hd.mpd",
    clear_key: {
      "433ffba670963e70857859a9dff4be04": "51ede3a821229fe81e71282c8eff80e3"
    }
  }
};

