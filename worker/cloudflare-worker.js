// PITA TV - HTTPS proxy for HTTP HLS streams (Cloudflare Workers)
// الاستخدام:
//   ?u=<رابط HTTP مُرمَّز بـ encodeURIComponent>   روابط عامة (تظهر في شيفرة الموقع)
//   ?url=<رابط HTTP مُرمَّز>                        اسم بديل لـ ?u=
//   ?u=<رابط>&debug=stream                         تشخيص الاستجابة/HLS بدون كشف بيانات حساسة
//   ?u=<رابط>&debug=codec                          فحص أول مقطع HLS وتحديد Codec الفيديو/الصوت (MPEG-TS)
//   ?c=<معرّف قصير>                                 قنوات الاشتراك: الرابط الحقيقي محفوظ هنا كسرّ (Secret) باسم CHANNELS
//   ?r=<معرّف قناة>                                 قنوات تُستخرج روابطها عند الطلب (الفجر): alfajertv1 … alfajertv5
//   ?r=<معرّف>&debug=1                              تشخيص مراحل الاستخراج (JSON، الـ token مخفي)
//   ?r=e:<مسار أو رابط elahmad.ru/tv/…>              أي قناة من elahmad.ru/tv: يكتشف الـ Worker آلية الصفحة تلقائيًا
//                                                    (تشفير داخل الصفحة / csrf+POST / m3u8 مباشر / iframe) ويعيد HLS.
//                                                    مثال: ?r=e:mobiletv/glarb.php?id=cbc_tv (مُرمَّزًا بـ encodeURIComponent)
//                                                    + &debug=1 يعرض مراحل المحاولة وملخص الصفحة عند الفشل.
//   ?d=duhok                                        معرّف فيديو ok.ru الحالي لقناة Duhok (JSON) — يُضمَّن في iframe
//   ?s=liveonsat&k=<SAT_KEY>                        صفحة جدول liveonsat الخام (لدليل الساتلايت)
//   ?s=liveonsat&k=<SAT_KEY>&debug=1                تشخيص JSON: يجرّب عدة أنماط طلب ويعرض حالة/ترويسات/مقتطف رد المصدر (دون المفتاح)
//   ?d=duhok&debug=1                                نفسه مع ما فُحص وما وُجد (لتشخيص الاكتشاف)
//
// ملاحظة (تعديل): لإضافة موقعك أضف نطاقه في ALLOWED_ORIGINS أو في متغيّر البيئة EXTRA_ORIGINS (مفصولة بفاصلة).
//   كما يعمل الوسيط على المسار /proxy?url=... أيضًا (المسار يُتجاهل).
// ملاحظة (تعديل): عند 401/403 من المصدر في روابط ?u=/?url= تُعاد المحاولة تلقائيًا مرة واحدة بـ Referer/Origin/User-Agent متصفح.

// شكل السرّ CHANNELS (JSON):  {"w9":"http://server/live/user/pass/1.ts","sport1":"http://..."}

// السيرفرات المسموح بها. "*" = أي سيرفر (الأبسط: لا تحتاج تعديل الوسيط عند إضافة قنوات).
// لتقييدها اكتب مثلاً: ["4kgood.org", "5.180.164.197:8080"]  (المنفذ 80 لا يُكتب)
const ALLOWED_TARGETS = ["*"];
// الـ User-Agent الذي يُرسَل إلى سيرفر البث
const UPSTREAM_UA = "VLC/3.0.18 LibVLC/3.0.18";
// المواقع المسموح لها باستعمال هذا الوسيط
const ALLOWED_ORIGINS = [
  "https://pitadz14.github.io",
  // ▼ أضف هنا نطاق موقعك الخاص (بدون / في النهاية)، مثال: "https://example.com", "https://www.example.com"
  // يمكن استعمال نمط للنطاقات الفرعية: "https://*.example.com"
  // أو بدلاً من التعديل هنا: عرّف متغيّر البيئة EXTRA_ORIGINS في Cloudflare (قيم مفصولة بفاصلة).
];

// يبني قائمة الأصول المسموحة (الثابتة + EXTRA_ORIGINS من إعدادات Cloudflare) مع دعم الأنماط "*.domain".
// يُعيد مصفوفة عادية، فكل استعمالات origins.includes(...) في الملف تعمل دون أي تغيير.
function makeOrigins(env) {
  const extra = String((env && env.EXTRA_ORIGINS) || "").split(",").map((x) => x.trim().replace(/\/+$/, "")).filter(Boolean);
  const list = [...ALLOWED_ORIGINS, ...extra];
  const exact = new Set(list.filter((x) => !x.includes("*")));
  const patterns = list.filter((x) => x.includes("*") && x !== "*").map((x) =>
    new RegExp("^" + x.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[a-z0-9-]+(?:\\.[a-z0-9-]+)*") + "$", "i"));
  const any = list.includes("*");
  const out = [...list.filter((x) => x !== "*" && !x.includes("*")), ...exact];
  const uniq = [...new Set(out)];
  uniq.includes = (o) => !!o && (any || exact.has(o) || patterns.some((re) => re.test(o)));
  return uniq;
}

// خريطة القنوات الخاصة: معرّف مبهم ← { url, type, mode }.
// تُملأ تلقائيًا بواسطة tools/protect.py داخل ملف worker/dist/worker.js (لا تضع الروابط الحقيقية هنا في GitHub).
//   mode "proxy"  : الوسيط يجلب البث بنفسه، فلا يصل الرابط الحقيقي (ولا بيانات الاشتراك) إلى المتصفح أبدًا.
//   mode "direct" : يُسلَّم الرابط للمشغّل لحظة الضغط على القناة فقط (لا يوجد في الصفحة قبل ذلك).
const PRIVATE_CHANNELS = {"82f066dfee8f":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212312","type":"ts","mode":"proxy"},"3828fa66f208":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212311","type":"ts","mode":"proxy"},"e7d0a2bc4585":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212313","type":"ts","mode":"proxy"},"572f5c835ce5":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212314","type":"ts","mode":"proxy"},"de1cb905de89":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212316","type":"ts","mode":"proxy"},"c4fd3cbd6898":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212317","type":"ts","mode":"proxy"},"031dac3de77b":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212318","type":"ts","mode":"proxy"},"2a9b0028bdee":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212319","type":"ts","mode":"proxy"},"640554a27942":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212320","type":"ts","mode":"proxy"},"d16efcdc0e32":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212321","type":"ts","mode":"proxy"},"17cca2a42ff2":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212322","type":"ts","mode":"proxy"},"61ee25d2a9b9":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/660922","type":"ts","mode":"proxy"},"452dcbe6ff9e":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/660921","type":"ts","mode":"proxy"},"e3484a917746":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/660920","type":"ts","mode":"proxy"},"7df6441290ac":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/660919","type":"ts","mode":"proxy"},"b2fedb9a616c":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/660918","type":"ts","mode":"proxy"},"defaadf2d8f2":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750904","type":"ts","mode":"proxy"},"9f019160cc3a":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750854","type":"ts","mode":"proxy"},"5f7f0e3e08bf":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750800","type":"ts","mode":"proxy"},"bb68e40f2d1c":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750776","type":"ts","mode":"proxy"},"fb424cddc50a":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750903","type":"ts","mode":"proxy"},"dc9a637741a6":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750853","type":"ts","mode":"proxy"},"e481a35acaa2":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750799","type":"ts","mode":"proxy"},"644df9a76c61":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750775","type":"ts","mode":"proxy"},"ec719da579a9":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212310","type":"ts","mode":"proxy"},"2e1d78e3fc54":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212325","type":"ts","mode":"proxy"},"2b40043af0f6":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212326","type":"ts","mode":"proxy"},"372842f8f5e6":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212328","type":"ts","mode":"proxy"},"d77e3261f4ce":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212329","type":"ts","mode":"proxy"},"a8deeb57d523":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212330","type":"ts","mode":"proxy"},"682bc3a7db72":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212331","type":"ts","mode":"proxy"},"a6c65af4cca6":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212332","type":"ts","mode":"proxy"},"390499ea3519":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212333","type":"ts","mode":"proxy"},"7375ad980c18":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212334","type":"ts","mode":"proxy"},"0045117d3257":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212337","type":"ts","mode":"proxy"},"8b6b7ee44831":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212338","type":"ts","mode":"proxy"},"ac3199d8d31d":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212340","type":"ts","mode":"proxy"},"4ec915c6d5b8":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212341","type":"ts","mode":"proxy"},"27b6cd360c3f":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212342","type":"ts","mode":"proxy"},"1839e84a8519":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212343","type":"ts","mode":"proxy"},"53f740e7f2e3":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212344","type":"ts","mode":"proxy"},"2c8f0f37844a":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212345","type":"ts","mode":"proxy"},"14b9d59901e3":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212346","type":"ts","mode":"proxy"},"95e162c32622":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212349","type":"ts","mode":"proxy"},"b48357fe56c5":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212350","type":"ts","mode":"proxy"},"8c03ac2aedd0":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212352","type":"ts","mode":"proxy"},"de6133017856":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212353","type":"ts","mode":"proxy"},"d8ee9b3fa2f3":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212354","type":"ts","mode":"proxy"},"c32eb653e6f7":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212355","type":"ts","mode":"proxy"},"0d4b48b8e54c":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212356","type":"ts","mode":"proxy"},"d3ce371faaf9":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/522358","type":"ts","mode":"proxy"},"a01bb3cfaeab":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/522357","type":"ts","mode":"proxy"},"6e009a584b26":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/653841","type":"ts","mode":"proxy"},"f3294df3818a":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/670925","type":"ts","mode":"proxy"},"a65f20d6916b":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/670926","type":"ts","mode":"proxy"},"8958dae566e1":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/670927","type":"ts","mode":"proxy"},"17084728e85e":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/670928","type":"ts","mode":"proxy"},"ea155709af32":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/670929","type":"ts","mode":"proxy"},"6a78c191a91e":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/670930","type":"ts","mode":"proxy"},"22c4c5b367c0":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/653845","type":"ts","mode":"proxy"},"ba8df7155d2e":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/653844","type":"ts","mode":"proxy"},"2acd061d464e":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/653843","type":"ts","mode":"proxy"},"0243daf17ff4":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212351","type":"ts","mode":"proxy"},"cf3debd1eeab":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/212339","type":"ts","mode":"proxy"},"adf330515ff2":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/653842","type":"ts","mode":"proxy"},"5883c9325c99":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596737","type":"ts","mode":"proxy"},"7db78d6f3d72":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596736","type":"ts","mode":"proxy"},"55641a11594f":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596735","type":"ts","mode":"proxy"},"ef120debd731":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596734","type":"ts","mode":"proxy"},"001595965754":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596733","type":"ts","mode":"proxy"},"75d3b82950e8":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596732","type":"ts","mode":"proxy"},"18689c5b1d45":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596731","type":"ts","mode":"proxy"},"518b7cb22d3b":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596730","type":"ts","mode":"proxy"},"aa1da8e70834":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596729","type":"ts","mode":"proxy"},"271731af8eb6":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596728","type":"ts","mode":"proxy"},"209ed19d5470":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596727","type":"ts","mode":"proxy"},"29144773e1fa":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596726","type":"ts","mode":"proxy"},"a14ab3887bc3":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596725","type":"ts","mode":"proxy"},"5e8e46d1a7ae":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596724","type":"ts","mode":"proxy"},"8acb7e282f97":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596723","type":"ts","mode":"proxy"},"8bbea8603266":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/596722","type":"ts","mode":"proxy"},"dd211570d214":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750852","type":"ts","mode":"proxy"},"ac12ac9e1d50":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750798","type":"ts","mode":"proxy"},"688bc539506a":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750774","type":"ts","mode":"proxy"},"db1003b53e34":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750895","type":"ts","mode":"proxy"},"d3dbc5bacd1a":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750845","type":"ts","mode":"proxy"},"6b0bc6e3aa9b":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750901","type":"ts","mode":"proxy"},"9b3bf94f3511":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750851","type":"ts","mode":"proxy"},"53a6d81fcd58":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750900","type":"ts","mode":"proxy"},"fb0f26ad9141":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750850","type":"ts","mode":"proxy"},"9f8fa5ea6a57":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750899","type":"ts","mode":"proxy"},"254129514a81":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750849","type":"ts","mode":"proxy"},"493f83aeb03e":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750898","type":"ts","mode":"proxy"},"c42a53352971":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750848","type":"ts","mode":"proxy"},"0b0287792c7f":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750897","type":"ts","mode":"proxy"},"3297cc2f9b96":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750847","type":"ts","mode":"proxy"},"4ca0ffef22a8":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750896","type":"ts","mode":"proxy"},"92358a7c0a59":{"url":"http://falcon-sa.xyz:80/5987441942/3275942594/750846","type":"ts","mode":"proxy"}};

// ───────────────────────── محوّل الاستخراج عند الطلب (?r=) ─────────────────────────
// نفس ما يفعله scripts/extract.py (kind=crypt) لكن داخل الـ Worker:
//   GET صفحة القناة (csrf + كعكة) ← POST إلى endpoint ← فكّ AES-CBC ← رابط m3u8 بـ token طازج.
// الرابط يُستخدم من نفس الـ Worker الذي استخرجه، فلا يضرّ لو كان الـ token مرتبطًا بعنوان IP.
const SOURCE_ELAHMAD = {
  page: "https://www.elahmad.ru/tv/watchtv.php?id={id}",
  endpoint: "https://www.elahmad.ru/tv/result/embed_result_watchtv.php",
  cipherField: "link_4", keyField: "key", ivField: "iv", idField: "id", csrfField: "csrf_token",
};
// الكأس: لا POST ولا csrf — الحمولة المشفّرة داخل الصفحة. نفضّل الرابط المباشر لـ alkassdigital.net
// (بدل وسطاء الطرف الثالث) لأن وسيطنا هو من سيجلبه.
const SOURCE_ALKASS = {
  kind: "page-crypt",
  page: "https://www.elahmad.ru/tv/live/alkass-net.php?id={id}",
  prefer: /(^|\.)alkassdigital\.net$/i,
};
// معرّف القناة عندنا ← معرّف المنصة (alfajertv1 عند المنصة اسمه alfajertv)
const RESOLVERS = {
  alfajertv1: { source: SOURCE_ELAHMAD, sid: "alfajertv" },
  alfajertv2: { source: SOURCE_ELAHMAD, sid: "alfajertv2" },
  alfajertv3: { source: SOURCE_ELAHMAD, sid: "alfajertv3" },
  alfajertv4: { source: SOURCE_ELAHMAD, sid: "alfajertv4" },
  alfajertv5: { source: SOURCE_ELAHMAD, sid: "alfajertv5" },
  // قنوات الكأس: صفحة elahmad تحمل الروابط مشفّرة (encryptedUrls + keyHex + ivHex) داخل HTML نفسه،
  // وفيها توكن hdnts عمره نحو 15 دقيقة — لذلك نستخرجها عند الطلب لا في workflow.
  alkass1: { source: SOURCE_ALKASS, sid: "one" },
  alkass2: { source: SOURCE_ALKASS, sid: "two" },
  alkass3: { source: SOURCE_ALKASS, sid: "three" },
  alkass4: { source: SOURCE_ALKASS, sid: "four" },
  alkass5: { source: SOURCE_ALKASS, sid: "five" },
  alkass6: { source: SOURCE_ALKASS, sid: "six" },
  alkass7: { source: SOURCE_ALKASS, sid: "seven" },
  alkass8: { source: SOURCE_ALKASS, sid: "eight" },
};
// نفس User-Agent الذي نجح مع هذه المنصة في extract.py
const RESOLVER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const RESOLVE_TTL_MS = 5 * 60 * 1000;        // نعيد استعمال الرابط المستخرج 5 دقائق
const RESOLVE_MIN_GAP_MS = 15 * 1000;        // لا نُعيد الاستخراج الإجباري أكثر من مرة كل 15 ثانية (حماية المصدر)

const CSRF_PATTERNS = [
  /name=["']csrf-token["']\s+content=["']([^"']+)/i,
  /content=["']([^"']+)["']\s+name=["']csrf-token["']/i,
  /name=["']csrf_token["']\s+value=["']([^"']+)/i,
];

class ResolveError extends Error {
  constructor(stage, msg, extra) { super(stage + ": " + msg); this.stage = stage; this.extra = extra || null; }
}

function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 || !/^[0-9a-f]*$/i.test(hex)) throw new Error("hex غير صالح");
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function b64ToBytes(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// AES-CBC + حشو PKCS#7 (WebCrypto يزيل الحشو بنفسه). يدعم مفاتيح 128/192/256 بت.
export async function decryptAesCbc(cipherB64, keyHex, ivHex) {
  const key = await crypto.subtle.importKey("raw", hexToBytes(keyHex), { name: "AES-CBC" }, false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-CBC", iv: hexToBytes(ivHex) }, key, b64ToBytes(cipherB64));
  return new TextDecoder().decode(plain).trim();
}

function cookieHeaderFrom(res) {
  let list = [];
  if (typeof res.headers.getSetCookie === "function") list = res.headers.getSetCookie();
  else { const raw = res.headers.get("set-cookie"); if (raw) list = raw.split(/,(?=\s*[^;,\s]+=)/); }
  return list.map((c) => c.split(";")[0].trim()).filter(Boolean).join("; ");
}

export function mediaTypeFromUrl(u) {
  if (typeof u !== "string") return "unknown";
  const s = u.toLowerCase();
  if (/\.m3u8?(?:$|[?#&])|mpegurl/.test(s)) return "hls";
  if (/\.mpd(?:$|[?#&])|dash/.test(s)) return "dash";
  if (/\.(mp4|m4v|webm|mov|mkv|ts|m4s|mp3|aac|m4a|ogg)(?:$|[?#&])/.test(s)) return "file";
  try {
    const uo = new URL(u);
    for (const v of uo.searchParams.values()) {
      if (/\.m3u8?(?:$|[?#&])|mpegurl/i.test(v)) return "hls";
      if (/\.mpd(?:$|[?#&])|dash/i.test(v)) return "dash";
      if (/\.(mp4|m4v|webm|mov|mkv|ts|m4s|mp3|aac|m4a|ogg)(?:$|[?#&])/i.test(v)) return "file";
    }
  } catch (e) { /* ignore */ }
  return "file"; // الروابط الصريحة غير ذات الامتداد تُعامل كرابط وسائط مباشر
}

export function isStreamish(u) {
  return typeof u === "string" && /^https?:\/\//i.test(u);
}

// صفحات تحمل: var encryptedUrls = "..."; var keyHex = "..."; var ivHex = "..."; (AES-256-CBC → JSON لقائمة روابط)
export async function fromEncryptedPage(html, src, now = () => Date.now()) {
  const grab = (name) => {
    const m = html.match(new RegExp("var\\s+" + name + "\\s*=\\s*\"([^\"]+)\""));
    return m ? m[1].replace(/\\\//g, "/") : "";
  };
  const enc = grab("encryptedUrls"), key = grab("keyHex"), iv = grab("ivHex");
  if (!enc || !key || !iv) throw new ResolveError("fields", "لم تُوجد encryptedUrls/keyHex/ivHex في الصفحة");
  let list;
  try { list = JSON.parse(await decryptAesCbc(enc, key, iv)); }
  catch (e) { throw new ResolveError("decrypt", "فشل فكّ التشفير"); }
  if (!Array.isArray(list)) throw new ResolveError("shape", "الحمولة المفكوكة ليست قائمة");
  const urls = list.filter((u) => isStreamish(u));
  if (!urls.length) throw new ResolveError("shape", "لا رابط m3u8 في الحمولة");
  const hostOf = (u) => { try { return new URL(u).host; } catch (e) { return ""; } };
  const direct = src.prefer ? urls.find((u) => src.prefer.test(hostOf(u))) : null;
  const url = direct || urls[0];
  return { url, at: now(), host: hostOf(url) };
}

// ───────────────────────── مستخرج elahmad.ru/tv العام (?r=e:...) ─────────────────────────
// صفحات elahmad.ru/tv كثيرة الأنواع (glarb.php، radiant.php، algeria_live.php، watchtv.php …) ولا نعرف آلية كل نوع مسبقًا،
// فنجرّب بالترتيب (كل مرحلة تُسجَّل في trace للتشخيص):
//   1) حمولة مشفّرة داخل الصفحة (encryptedUrls + keyHex + ivHex) ← AES-CBC
//   2) csrf + POST إلى result/….php (يُستخرج من الصفحة أو يُشتق من اسمها) ← JSON مشفّر (link_N + key + iv)
//   3) رابط m3u8 صريح داخل الصفحة أو سكربتاتها (نص عادي أو base64)
//   4) iframe من نفس الموقع ← نكرّر على صفحته (حتى مستويين)
// أي فشل ⇒ ResolveError، فتعرض الواجهة صفحة القناة الأصلية كحل ثانوي.
const ELAHMAD_HOST = "www.elahmad.ru";
const ELAHMAD_MAX_FETCHES = 18;               // سقف طلبات المصدر في الاستخراج الواحد (حدّ Cloudflare 50)
const RESOLVE_FAIL_TTL_MS = 60 * 1000;        // نتذكّر الفشل دقيقة حتى لا نُغرق المصدر بالطلبات
const RESOLVE_CACHE_MAX = 200;
const SKIP_SCRIPT_RE = /(jquery|bootstrap|crypto-js|core-js|core\.min|rm\.min|unsandbox|googletag|analytics|adsbygoogle|beacon|cloudflare|fontawesome|polyfill)/i;
const SKIP_URL_RE = /(google|gstatic|doubleclick|facebook|w3\.org|schema\.org|jsdelivr|cdnjs|cloudflare\.com)/i;
const PAYLOAD_FIELDS = ["link_4", "link_1", "link_2", "link_3", "link_5", "link_6", "link_7", "link_8", "link_9",
  "link", "url", "source", "file", "stream", "src", "data", "result"];

// "e:mobiletv/glarb.php?id=x" أو "e:https://www.elahmad.ru/tv/…" ← كائن URL آمن، وإلا null. (حماية SSRF: هذا المضيف فقط، /tv/ فقط)
export function elahmadPageFromRid(rid) {
  if (typeof rid !== "string" || !rid.startsWith("e:") || rid.length > 300) return null;
  const rest = rid.slice(2).trim();
  if (!rest || /[\s\\<>"'`]/.test(rest)) return null;
  let u;
  try {
    u = /^https?:\/\//i.test(rest)
      ? new URL(rest)
      : new URL("https://" + ELAHMAD_HOST + "/tv/" + rest.replace(/^\/+/, "").replace(/^tv\//, ""));
  } catch (e) { return null; }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
  if (u.hostname.toLowerCase() !== ELAHMAD_HOST && u.hostname.toLowerCase() !== "elahmad.ru") return null;
  if (!u.pathname.startsWith("/tv/") || u.pathname.includes("..") || u.pathname.includes("//")) return null;
  u.hostname = ELAHMAD_HOST;
  u.hash = "";
  return u;
}

// روابط m3u8 صريحة داخل نص (مع فكّ \/ و %2F و&amp; ومحاولة فكّ كتل base64 مرة واحدة)
export function findM3u8Urls(text) {
  const out = [];
  const seen = new Set();
  const scan = (raw) => {
    const t = normalizeText(raw);
    for (const m of t.matchAll(/https?:\/\/[^\s"'<>\\`()]+?\.m3u8[^\s"'<>\\`()]*/gi)) {
      let u = m[0].replace(/[,;]+$/, "");
      if (SKIP_URL_RE.test(u) || seen.has(u)) continue;
      seen.add(u); out.push(u);
    }
  };
  scan(text);
  const blobs = String(text).match(/[A-Za-z0-9+/_-]{40,}={0,2}/g) || [];
  for (const b of blobs.slice(0, 40)) {
    try { scan(atob(b.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b.length / 4) * 4, "="))); } catch (e) { /* ليس base64 */ }
  }
  return out;
}

// يقرأ var/let/const NAME = "..." (علامتا اقتباس مفردة أو مزدوجة)
function grabJsString(text, name) {
  const m = String(text).match(new RegExp("(?:var|let|const)\\s+" + name + "\\s*=\\s*[\"']([^\"']+)[\"']"));
  return m ? m[1].replace(/\\\//g, "/") : "";
}

// ناتج فكّ التشفير قد يكون رابطًا أو قائمة أو كائنًا: نُرجع أول رابط بث
function streamFromDecrypted(plain) {
  const t = String(plain).trim();
  if (isStreamish(t)) return t;
  let v;
  try { v = JSON.parse(t); } catch (e) { return ""; }
  const list = Array.isArray(v) ? v : (v && typeof v === "object" ? Object.values(v) : []);
  return list.find((x) => isStreamish(x)) || "";
}

// حمولة JSON من نقطة POST: حقول مشفّرة (link_N) + key + iv، أو روابط صريحة
async function streamFromJsonPayload(data) {
  if (!data || typeof data !== "object") return null;
  const key = typeof data.key === "string" ? data.key : "", iv = typeof data.iv === "string" ? data.iv : "";
  const names = ["link_5", ...PAYLOAD_FIELDS.filter((x) => x !== "link_5"), ...Object.keys(data).filter((k) => !PAYLOAD_FIELDS.includes(k) && k !== "key" && k !== "iv")];
  let url = "";
  for (const f of names) {
    const val = data[f];
    if (typeof val !== "string" || val.length < 8) continue;
    if (isStreamish(val)) { url = val; break; }
    if (key && iv) {
      try { const u = streamFromDecrypted(await decryptAesCbc(val, key, iv)); if (u) { url = u; break; } } catch (e) { /* ليس هذا الحقل */ }
    }
  }
  if (!url) return null;
  let clearKeys = null;
  if (data.text === "true" && typeof data.ck === "string" && data.ck && key && iv) {
    try { clearKeys = JSON.parse(await decryptAesCbc(data.ck, key, iv)); } catch (e) { clearKeys = null; }
  }
  return { url, type: mediaTypeFromUrl(url), clearKeys };
}

// صفحات elahmad تُخفي عنوان نقطة الاستخراج وغيره بمصفوفة أرقام مُشفّرة بـ XOR بمفتاح رقمي (d=[…],k=19) ثم base64 لنص جافاسكربت.
// نفكّها ونُضيف النص الناتج إلى ما نفحصه (فيظهر مثل var embed_result = "/tv/result/embed_result_xxx.php").
export function deobfuscateXorArrays(text) {
  const src = String(text);
  const out = [];
  const printable = /^[\x09\x0a\x0d\x20-\x7e]+$/;
  let arrays = 0;
  for (const m of src.matchAll(/\[(\s*\d{1,3}\s*(?:,\s*\d{1,3}\s*){15,})\]/g)) {
    if (++arrays > 20) break;
    const nums = m[1].split(",").map((x) => parseInt(x, 10));
    if (nums.length > 5000) continue;
    const near = src.slice(m.index + m[0].length, m.index + m[0].length + 60).match(/\bk\s*=\s*(\d{1,3})/);
    const tryKey = (k) => {
      let s = "";
      for (const n of nums) s += String.fromCharCode(n ^ k);
      if (!printable.test(s)) return null;
      let dec = "";
      if (/^[A-Za-z0-9+/=\s]+$/.test(s) && s.length >= 16) {
        try { const d = atob(s.replace(/\s+/g, "")); if (printable.test(d)) dec = d; } catch (e) { /* ليس base64 */ }
      }
      return { s, dec };
    };
    if (near) {                                   // المفتاح ظاهر في الشيفرة: نثق به
      const r = tryKey(parseInt(near[1], 10));
      if (r) { out.push(r.s); if (r.dec) out.push(r.dec); }
      continue;
    }
    // لا مفتاح ظاهر: نجرّب كل المفاتيح ونقبل فقط ما يُفكّ إلى base64 يحمل نص جافاسكربت/مسار معقولًا
    for (let k = 0; k < 256; k++) {
      const r = tryKey(k);
      if (r && r.dec && /(var |function|https?:|\/tv\/|result)/.test(r.dec)) { out.push(r.s, r.dec); break; }
    }
  }
  return out;
}

// مقاطع قصيرة حول كلمات مفتاحية في السكربتات — للتشخيص فقط (debug) حين يفشل الاستخراج
function keywordSnippets(texts, max = 6) {
  const out = [];
  const re = /embed_result|csrf|decrypt|CryptoJS|AES|\.post\(|\$\.ajax|fetch\(|XMLHttpRequest|atob\(/g;
  for (const t of texts) {
    let last = -1000, m;
    re.lastIndex = 0;
    while ((m = re.exec(t)) && out.length < max) {
      if (m.index - last < 300) continue;
      last = m.index;
      out.push(t.slice(Math.max(0, m.index - 120), m.index + 220).replace(/\s+/g, " "));
    }
    if (out.length >= max) break;
  }
  return out;
}

// يحاول عدة صفحات وسكربتات. ctx = { fetchFn, now, budget:{n}, trace:[] }
async function elahmadResolvePage(pageUrl, ctx, depth) {
  const { trace } = ctx;
  const note = (step, ok, msg) => trace.push({ step: (depth ? "iframe" + depth + ":" : "") + step, ok, note: msg });
  const get = async (url, headers, init) => {
    if (ctx.budget.n >= ELAHMAD_MAX_FETCHES) throw new ResolveError("budget", "تجاوزنا حدّ الطلبات");
    ctx.budget.n++;
    return ctx.fetchFn(url, { redirect: "follow", ...(init || {}), headers });
  };
  const base = { "User-Agent": RESOLVER_UA, "Accept-Language": "ar,en;q=0.9", Referer: depth ? pageUrl.origin + "/tv/" : "https://" + ELAHMAD_HOST + "/" };

  let r1;
  try { r1 = await get(pageUrl.href, base); }
  catch (e) { if (e instanceof ResolveError) throw e; throw new ResolveError("page", "تعذّر الاتصال (" + e.message + ")"); }
  if (!r1.ok) throw new ResolveError("page", "HTTP " + r1.status);
  const html = (await r1.text()).slice(0, 1_500_000);
  const cookie = cookieHeaderFrom(r1);
  note("page", true, html.length + " بايت");

  // سكربتات نفس الموقع (غير المكتبات المعروفة) — قد تحمل الحمولة أو عنوان نقطة POST
  const texts = [html];
  const scriptUrls = [];
  for (const m of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) {
    try {
      const a = new URL(m[1], pageUrl);
      if (a.hostname === ELAHMAD_HOST && a.protocol === "https:" && !SKIP_SCRIPT_RE.test(a.pathname)) scriptUrls.push(a.href);
    } catch (e) { /* تجاهل */ }
  }
  for (const su of scriptUrls.slice(0, 4)) {
    try { const r = await get(su, base); if (r.ok) texts.push((await r.text()).slice(0, 600_000)); } catch (e) { if (e instanceof ResolveError) break; }
  }
  const decoded = [];
  for (const tx of texts.slice()) for (const d of deobfuscateXorArrays(tx)) decoded.push(d);
  texts.push(...decoded);
  note("scripts", true, scriptUrls.length ? scriptUrls.slice(0, 4).length + " سكربت" : "0 سكربت");
  if (decoded.length) note("deobfuscate", true, decoded.length + " نص مفكوك");

  // 1) حمولة مشفّرة داخل الصفحة
  for (const t of texts) {
    const enc = grabJsString(t, "encryptedUrls"), key = grabJsString(t, "keyHex"), iv = grabJsString(t, "ivHex");
    if (!enc || !key || !iv) continue;
    try {
      const u = streamFromDecrypted(await decryptAesCbc(enc, key, iv));
      if (u) { note("inline-crypt", true, "فُكّ التشفير"); return { url: u, via: "inline-crypt" }; }
      note("inline-crypt", false, "لا رابط بث في الحمولة");
    } catch (e) { note("inline-crypt", false, "فشل فكّ التشفير"); }
  }

  // 2) csrf + POST
  let csrf = "";
  for (const tx of texts) {
    for (const re of CSRF_PATTERNS) { const m = tx.match(re); if (m) { csrf = m[1]; break; } }
    if (!csrf) { const m = tx.match(/csrf[_-]?token["']?\s*[:=]\s*["']([A-Za-z0-9+/=_\-.]{8,})["']/i); if (m) csrf = m[1]; }
    if (csrf) break;
  }
  const endpoints = [];
  for (const t of texts) {
    for (const m of normalizeText(t).matchAll(/["'`]([^"'`\s]*result\/[A-Za-z0-9_\-]+\.php)["'`]/g)) {
      try { const a = new URL(m[1], pageUrl); if (a.hostname === ELAHMAD_HOST && !endpoints.includes(a.href)) endpoints.push(a.href); } catch (e) { /* تجاهل */ }
    }
  }
  endpoints.sort((a, b) => (/embed_result/.test(b) ? 1 : 0) - (/embed_result/.test(a) ? 1 : 0));
  const baseName = (pageUrl.pathname.split("/").pop() || "").replace(/\.php$/i, "");
  if (baseName) {
    const derived = "https://" + ELAHMAD_HOST + "/tv/result/embed_result_" + baseName + ".php";
    if (!endpoints.includes(derived)) endpoints.push(derived);
  }
  const idVal = pageUrl.searchParams.get("id") || "";
  note("csrf", !!csrf, csrf ? "وُجد" : "غير موجود");
  if (csrf || endpoints.length > 1) {
    for (const ep of endpoints.slice(0, 4)) {
      const form = new URLSearchParams({ id: idVal, ...(csrf ? { csrf_token: csrf } : {}) }).toString();
      const h2 = { ...base, "Content-Type": "application/x-www-form-urlencoded", Referer: pageUrl.href, "X-Requested-With": "XMLHttpRequest", ...(cookie ? { Cookie: cookie } : {}) };
      try {
        const r2 = await get(ep, h2, { method: "POST", body: form });
        if (!r2.ok) { note("post", false, new URL(ep).pathname + " HTTP " + r2.status); continue; }
        let data;
        const raw = await r2.text();
        const head = raw.replace(/[^\x20-\x7E]/g, " ").slice(0, 90);
        try { data = JSON.parse(raw); } catch (e) { note("post", false, new URL(ep).pathname + " ليست JSON: " + head); continue; }
        const media = await streamFromJsonPayload(data);
        if (media) { note("post", true, new URL(ep).pathname + " (" + media.type + ")"); return { ...media, via: "post" }; }
        note("post", false, new URL(ep).pathname + " بلا رابط بث (حقول: " + Object.keys(data || {}).slice(0, 8).join(",") + ") " + head);
      } catch (e) { if (e instanceof ResolveError) throw e; note("post", false, "تعذّر الاتصال"); }
    }
  } else {
    note("post", false, "لا csrf ولا نقطة result في الصفحة");
  }

  // 3) m3u8 صريح
  for (const t of texts) {
    const urls = findM3u8Urls(t);
    if (urls.length) { note("direct", true, urls.length + " رابط"); return { url: urls[0], via: "direct" }; }
  }
  note("direct", false, "لا m3u8 صريح");

  // 4) iframe من نفس الموقع
  if (depth < 2) {
    const frames = [];
    for (const m of html.matchAll(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) {
      try {
        const a = new URL(normalizeText(m[1]), pageUrl);
        if (a.protocol === "https:" && a.hostname === ELAHMAD_HOST && a.pathname.startsWith("/tv/") && a.href !== pageUrl.href) frames.push(a);
        else note("iframe", false, "إطار خارجي: " + a.hostname);
      } catch (e) { /* تجاهل */ }
    }
    for (const f of frames.slice(0, 2)) {
      try { return await elahmadResolvePage(f, ctx, depth + 1); }
      catch (e) { if (e instanceof ResolveError && e.stage === "budget") throw e; }
    }
  }
  throw new ResolveError("none", "لم يُعثر على رابط بث في الصفحة", {
    trace, page: summarizePage(html),
    hints: { endpoints: endpoints.map((u) => new URL(u).pathname), decoded: decoded.map((d) => d.slice(0, 200)), snippets: keywordSnippets(texts.slice(1)) },
  });
}

export async function resolveElahmad(pageUrl, fetchFn, now = () => Date.now()) {
  const trace = [];
  try {
    const r = await elahmadResolvePage(pageUrl, { fetchFn, now, budget: { n: 0 }, trace }, 0);
    return { ...r, at: now(), host: new URL(r.url).host, via: r.via, trace };
  } catch (e) {
    if (e instanceof ResolveError) { e.extra = { ...(e.extra || {}), trace }; throw e; }
    throw new ResolveError("error", String(e && e.message || e).slice(0, 80), { trace });
  }
}

// يُنشئ دالة resolve(id, force) مع كاش داخل الذاكرة ودمج الطلبات المتزامنة.
export function makeResolver(fetchFn = (...a) => fetch(...a), now = () => Date.now()) {
  const cache = new Map();
  const inflight = new Map();

  async function run(rid) {
    if (rid.startsWith("e:")) return await resolveElahmad(elahmadPageFromRid(rid), fetchFn, now);
    const spec = RESOLVERS[rid];
    const src = spec.source;
    const page = src.page.replace("{id}", encodeURIComponent(spec.sid));
    const baseHeaders = { "User-Agent": RESOLVER_UA, "Accept-Language": "ar,en;q=0.9" };

    let r1;
    try { r1 = await fetchFn(page, { headers: baseHeaders, redirect: "follow" }); }
    catch (e) { throw new ResolveError("page", "تعذّر الاتصال (" + e.message + ")"); }
    if (!r1.ok) throw new ResolveError("page", "HTTP " + r1.status);
    const html = await r1.text();
    if (src.kind === "page-crypt") return await fromEncryptedPage(html, src);
    const cookie = cookieHeaderFrom(r1);

    let csrf = "";
    for (const re of CSRF_PATTERNS) { const m = html.match(re); if (m) { csrf = m[1]; break; } }
    if (!csrf) throw new ResolveError("csrf", "لم يُعثر على csrf-token في الصفحة");

    const form = new URLSearchParams({ [src.idField]: spec.sid, [src.csrfField]: csrf }).toString();
    const headers2 = { ...baseHeaders, "Content-Type": "application/x-www-form-urlencoded", Referer: page, "X-Requested-With": "XMLHttpRequest" };
    if (cookie) headers2.Cookie = cookie;
    let r2;
    try { r2 = await fetchFn(src.endpoint, { method: "POST", headers: headers2, body: form }); }
    catch (e) { throw new ResolveError("post", "تعذّر الاتصال (" + e.message + ")"); }
    if (!r2.ok) throw new ResolveError("post", "HTTP " + r2.status);

    let data;
    try { data = JSON.parse(await r2.text()); } catch (e) { throw new ResolveError("json", "الاستجابة ليست JSON"); }
    if (data && data.error) throw new ResolveError("json", "المصدر أرجع خطأ");
    for (const f of [src.cipherField, src.keyField, src.ivField])
      if (!data || !data[f]) throw new ResolveError("fields", "الحقل " + f + " مفقود");

    let url;
    try { url = await decryptAesCbc(data[src.cipherField], data[src.keyField], data[src.ivField]); }
    catch (e) { throw new ResolveError("decrypt", "فشل فكّ التشفير"); }
    if (!isStreamish(url)) throw new ResolveError("shape", "الرابط المفكوك ليس m3u8");

    return { url, at: now(), host: new URL(url).host };
  }

  const failed = new Map();
  return async function resolve(rid, force = false) {
    const dynamic = typeof rid === "string" && rid.startsWith("e:");
    if (dynamic ? !elahmadPageFromRid(rid) : !Object.prototype.hasOwnProperty.call(RESOLVERS, rid))
      throw new ResolveError("id", "قناة غير معروفة");
    const hit = cache.get(rid);
    if (hit) {
      const age = now() - hit.at;
      if (!force && age < RESOLVE_TTL_MS) return hit;
      if (force && age < RESOLVE_MIN_GAP_MS) return hit;
    }
    const bad = failed.get(rid);
    if (bad && now() - bad.at < RESOLVE_FAIL_TTL_MS) throw bad.err;
    if (inflight.has(rid)) return inflight.get(rid);
    const p = run(rid)
      .then((r) => {
        cache.set(rid, r); failed.delete(rid);
        if (cache.size > RESOLVE_CACHE_MAX) cache.delete(cache.keys().next().value);
        return r;
      })
      .catch((e) => {
        if (dynamic) {
          failed.set(rid, { at: now(), err: e });
          if (failed.size > RESOLVE_CACHE_MAX) failed.delete(failed.keys().next().value);
        }
        throw e;
      })
      .finally(() => inflight.delete(rid));
    inflight.set(rid, p);
    return p;
  };
}

// يحدّث token رابط قديم بقيم الرابط المستخرج حديثًا (إن كان من نفس السيرفر)
export function refreshToken(oldHref, freshHref) {
  const o = new URL(oldHref), f = new URL(freshHref);
  if (o.host !== f.host) return oldHref;
  for (const [k, v] of f.searchParams) if (o.searchParams.has(k) || !o.search) o.searchParams.set(k, v);
  return o.href;
}

// إخفاء الـ token في رسائل التشخيص
function maskUrl(href) {
  try { const u = new URL(href); return u.origin + u.pathname + (u.search ? "?…" : ""); } catch (e) { return "?"; }
}

// ───────────────────────── اكتشاف معرّف فيديو ok.ru (?d=) ─────────────────────────
// بعض القنوات (Duhok Sport) تبثّ عبر فيديو على ok.ru يتغيّر رقمه كل فترة، والصفحة تحمّله بالجافاسكربت.
// المكتشف يفحص الصفحة + سكربتاتها + نقاط API التي تظهر فيها، ويبحث عن الرقم بعدّة أنماط
// (ok.ru/videoembed/… ، ok.ru/video/… ، …/mid/… داخل روابط okcdn) ثم يعيده لتضمينه في iframe على موقعك.
// المتصفح يفتح ok.ru بنفسه، فلا مشكلة ربط الرابط بالـ IP.
const DISCOVERERS = {
  duhok: { page: "https://duhoksport.net/", fallbackId: "15891924131507" },
};
const DISCOVER_TTL_MS = 2 * 60 * 1000;
const DISCOVER_MIN_GAP_MS = 10 * 1000;
const OK_PATTERNS = [
  ["embed", /ok\.ru\/videoembed\/(\d{9,})/g],
  ["video", /ok\.ru\/video\/(\d{9,})/g],
  ["live", /ok\.ru\/live\/(\d{9,})/g],
  ["mid", /\/mid\/(\d{9,})(?![\d])/g],
  ["field", /["']?(?:mid|movieId|videoId|okId|okid)["']?\s*[:=]\s*["']?(\d{12,})/g],
];
const SKIP_SCRIPT_HOSTS = /(googleapis|gstatic|cdnjs|jsdelivr|unpkg|jquery|bootstrapcdn|fontawesome|google-analytics|googletagmanager|facebook|fbcdn|tiktok|cloudflareinsights|doubleclick)/i;
const STATIC_EXT = /\.(?:js|css|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|mp4|ts|map)(?:\?|$)/i;

function normalizeText(t) {
  return String(t).replace(/\\\//g, "/").replace(/\\u002[fF]/g, "/").replace(/%2[fF]/g, "/").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
}

// يرجع { kind: [ids…] } من نص واحد (مع محاولة فكّ blobs الـ base64 مرة واحدة)
export function findOkIds(text) {
  const out = {};
  const scan = (raw) => {
    const t = normalizeText(raw);
    for (const [kind, re] of OK_PATTERNS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(t))) (out[kind] = out[kind] || []).push(m[1]);
    }
  };
  scan(text);
  const blobs = String(text).match(/[A-Za-z0-9+/_-]{40,}={0,2}/g) || [];
  for (const b of blobs.slice(0, 60)) {
    try { scan(atob(b.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b.length / 4) * 4, "="))); } catch (e) { /* ليس base64 */ }
  }
  return out;
}

export function rankOkIds(perPayload) {
  // perPayload: [{ kind: [ids] }] → [{id, kind, count}] مرتبة: نوع الرابط أولًا ثم التكرار ثم أول ظهور
  const stat = new Map();
  let order = 0;
  for (const p of perPayload) {
    for (const kind of Object.keys(p)) {
      for (const id of p[kind]) {
        const s = stat.get(id) || { id, kind, count: 0, order: order++ };
        s.count++;
        if (OK_PATTERNS.findIndex((x) => x[0] === kind) < OK_PATTERNS.findIndex((x) => x[0] === s.kind)) s.kind = kind;
        stat.set(id, s);
      }
    }
  }
  const rank = (k) => OK_PATTERNS.findIndex((x) => x[0] === k);
  return [...stat.values()].sort((a, b) => rank(a.kind) - rank(b.kind) || b.count - a.count || a.order - b.order);
}

// ملخص قصير لما استلمه الـ Worker من الصفحة (للتشخيص فقط، مع debug=1)
export function summarizePage(html) {
  const title = ((html.match(/<title[^>]*>([^<]*)/i) || [])[1] || "").trim().slice(0, 80);
  const inline = [];
  for (const m of html.matchAll(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi))
    inline.push({ bytes: m[1].length, head: m[1].trim().slice(0, 400) });
  const external = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)/gi)].map((m) => m[1]).slice(0, 10);
  const iframes = [...html.matchAll(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)/gi)].map((m) => m[1]).slice(0, 5);
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
  return { bytes: html.length, title, external, iframes, inline_count: inline.length, inline: inline.slice(0, 4), text_head: text };
}

export function makeDiscoverer(fetchFn = (...a) => fetch(...a), now = () => Date.now()) {
  const cache = new Map();
  const inflight = new Map();
  const headers = { "User-Agent": RESOLVER_UA, "Accept-Language": "ar,en;q=0.9", Accept: "*/*" };
  const path = (u) => { try { const x = new URL(u); return x.host + x.pathname; } catch (e) { return String(u).slice(0, 60); } };

  async function get(url, trace) {
    try {
      const r = await fetchFn(url, { headers, redirect: "follow" });
      const text = r.ok ? (await r.text()).slice(0, 2_000_000) : "";
      trace.push({ url: path(url), status: r.status });
      return text;
    } catch (e) {
      trace.push({ url: path(url), status: 0, error: String(e.message || e).slice(0, 60) });
      return "";
    }
  }

  async function run(spec) {
    const trace = [];
    const html = await get(spec.page, trace);
    const payloads = [{ url: spec.page, text: html }];
    const pageHost = new URL(spec.page).host;

    // السكربتات الخارجية: نفس الموقع أولًا، ثم القليل من غيره (بلا مكتبات معروفة)
    const srcs = [];
    for (const m of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) {
      try { srcs.push(new URL(m[1], spec.page).href); } catch (e) { /* تجاهل */ }
    }
    const same = srcs.filter((u) => new URL(u).host === pageHost);
    const other = srcs.filter((u) => new URL(u).host !== pageHost && !SKIP_SCRIPT_HOSTS.test(new URL(u).host));
    for (const u of [...same.slice(0, 10), ...other.slice(0, 3)]) payloads.push({ url: u, text: await get(u, trace) });

    // نقاط API/JSON المذكورة داخل النصوص (نفس الموقع فقط)
    const endpoints = new Set();
    for (const p of payloads) {
      const t = normalizeText(p.text);
      for (const m of t.matchAll(/["'`]((?:https?:\/\/[^"'`\s<>]+)|(?:\/[A-Za-z0-9_\-./]+(?:\?[^"'`\s<>]*)?))["'`]/g)) {
        const cand = m[1];
        if (STATIC_EXT.test(cand) || !/(api|json|stream|player|embed|live|channel|source|config|data|match)/i.test(cand)) continue;
        try {
          const abs = new URL(cand, p.url);
          if (abs.host === pageHost && abs.href !== spec.page) endpoints.add(abs.href);
        } catch (e) { /* تجاهل */ }
      }
    }
    for (const u of [...endpoints].slice(0, 6)) payloads.push({ url: u, text: await get(u, trace) });

    const ranked = rankOkIds(payloads.map((p) => findOkIds(p.text)));
    return { ranked, trace, page: summarizePage(html), at: now() };
  }

  return async function discover(did, opts = {}) {
    if (!Object.prototype.hasOwnProperty.call(DISCOVERERS, did)) throw new ResolveError("id", "قناة غير معروفة");
    const spec = DISCOVERERS[did];
    const hit = cache.get(did);
    if (hit) {
      const age = now() - hit.at;
      if (!opts.force && age < DISCOVER_TTL_MS) return hit;
      if (opts.force && age < DISCOVER_MIN_GAP_MS) return hit;
    }
    if (!inflight.has(did)) {
      const p = run(spec).then((res) => {
        const top = res.ranked[0];
        const out = top
          ? { id: top.id, source: "page", kind: top.kind, candidates: res.ranked.slice(0, 5), trace: res.trace, page: res.page, at: res.at }
          : opts.envId && /^\d{9,}$/.test(opts.envId)
            ? { id: opts.envId, source: "env", kind: "env", candidates: [], trace: res.trace, page: res.page, at: res.at }
            : { id: spec.fallbackId, source: "fallback", kind: "fallback", candidates: [], trace: res.trace, page: res.page, at: res.at };
        cache.set(did, out);
        return out;
      }).finally(() => inflight.delete(did));
      inflight.set(did, p);
    }
    return inflight.get(did);
  };
}

// ───────────────────────── الوسيط ─────────────────────────

// Cloudflare Workers ترفض جلب عنوان IP خام (خطأ 1003). الحل: نحوّل http://1.2.3.4 إلى
// http://1-2-3-4.sslip.io (اسم نطاق يشير إلى نفس العنوان)، ونتبع التحويلات يدوياً لنطبّق ذلك عليها أيضاً.
export function defaultIpHost(u) {
  if (u.protocol === "http:" && /^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname)) {
    const n = new URL(u.href);
    n.hostname = u.hostname.replace(/\./g, "-") + ".sslip.io";
    return n;
  }
  return u;
}

// بعض السيرفرات تحوّل الطلب من عنوان IP إلى اسم نطاق (مثل xxx.duckdns.org) يرفض طلبات Cloudflare Workers (403)،
// بينما يقبل الاتصال بالعنوان الرقمي نفسه. لذلك نحلّ الاسم عبر DNS-over-HTTPS ونتصل بالعنوان (عبر sslip.io).
const dohCache = new Map();
async function dohIp(host) {
  const hit = dohCache.get(host);
  if (hit && hit.exp > Date.now()) return hit.ip;
  let ip = null;
  try {
    const r = await fetch("https://cloudflare-dns.com/dns-query?name=" + encodeURIComponent(host) + "&type=A", { headers: { Accept: "application/dns-json" } });
    const j = await r.json();
    const a = (j.Answer || []).find((x) => x.type === 1 && /^\d{1,3}(\.\d{1,3}){3}$/.test(x.data));
    if (a) ip = a.data;
  } catch (e) { /* نُبقي الاسم كما هو */ }
  dohCache.set(host, { ip, exp: Date.now() + 5 * 60 * 1000 });
  return ip;
}
export async function ipifyHost(u, ipHost) {
  if (u.protocol === "http:" && !/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname) && !/\.sslip\.io$/i.test(u.hostname)) {
    const ip = await dohIp(u.hostname);
    if (ip) { const n = new URL(u.href); n.hostname = ip; return ipHost(n); }
  }
  return ipHost(u);
}

async function fetchFollow(url, headers, method, ipHost) {
  let cur = ipHost(new URL(url));
  for (let i = 0; i < 6; i++) {
    const res = await fetch(cur.href, { method, headers, redirect: "manual" });
    const loc = res.headers.get("Location");
    if (res.status >= 300 && res.status < 400 && loc) {
      try { await res.body?.cancel(); } catch (e) { /* ignore */ }
      cur = await ipifyHost(new URL(loc, cur), ipHost);
      continue;
    }
    return { res, url: cur };
  }
  throw new Error("too many redirects");
}


// ───────────────────────── تشخيص آمن للرابط ?u= ─────────────────────────
// يحافظ على أسماء معاملات الرابط لأغراض التشخيص، لكنه يخفي قيمها حتى لا تظهر MAC/token/credentials.
function safeDebugUrl(href) {
  try {
    const u = new URL(href);
    let pathname = u.pathname;

    // نمط شائع في روابط IPTV: /live/<user>/<pass>/<stream>.ts
    // نخفي الجزأين الأوسطين إن وُجدا، لأنهما قد يكونان بيانات دخول.
    const parts = pathname.split("/");
    if (parts.length >= 5 && /^(live|movie|series)$/i.test(parts[1])) {
      parts[2] = "***";
      parts[3] = "***";
      pathname = parts.join("/");
    }

    const keys = [...u.searchParams.keys()];
    const maskedQuery = keys.length
      ? "?" + keys.map((k) => encodeURIComponent(k) + "=***").join("&")
      : "";

    return {
      url: u.origin + pathname + maskedQuery,
      origin: u.origin,
      pathname,
      query_keys: keys,
    };
  } catch (e) {
    return { url: "(invalid URL)", origin: "", pathname: "", query_keys: [] };
  }
}

function debugUParsing(reqUrl, target) {
  const reserved = new Set(["u", "url", "debug", "c", "r", "d"]);
  const outer = [];

  for (const [k, v] of reqUrl.searchParams) {
    if (!reserved.has(k)) outer.push({ key: k, value: "***", length: String(v).length });
  }

  const safe = safeDebugUrl(target || "");
  const malformed = !!target && /^https?:\/\//i.test(target) && outer.length > 0;

  return {
    ok: !malformed,
    mode: "u-debug",
    malformed_u: malformed,
    received_target: safe.url,
    received_origin: safe.origin,
    received_pathname: safe.pathname,
    received_query_keys: safe.query_keys,
    unexpected_outer_params: outer,
    hint: malformed
      ? "The upstream URL was probably not fully encoded. Encode the entire source URL with encodeURIComponent before placing it in ?u=."
      : "No split outer parameters detected. If upstream still returns 403, the rejection is coming from the upstream server rather than URL parsing.",
  };
}


// ───────────────────────── تشخيص HLS / Codec ─────────────────────────

function jsonResponse(obj, cors, status = 200) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function extensionHintFromUrl(u) {
  try { return (new URL(u).searchParams.get("extension") || "").toLowerCase(); }
  catch (e) { return ""; }
}

function firstPlaylistUris(text) {
  const lines = String(text).split(/\r?\n/);
  const out = [];
  let pendingStreamInf = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#EXT-X-STREAM-INF:")) {
      pendingStreamInf = true;
      continue;
    }
    if (line.startsWith("#")) continue;
    out.push({ uri: line, variant: pendingStreamInf });
    pendingStreamInf = false;
  }
  return out;
}

async function readPrefix(res, maxBytes = 512 * 1024) {
  if (!res.body) return new Uint8Array(0);
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || !value.length) continue;
      const take = Math.min(value.length, maxBytes - total);
      chunks.push(value.subarray(0, take));
      total += take;
      if (take < value.length) break;
    }
  } finally {
    try { await reader.cancel(); } catch (e) { /* ignore */ }
  }
  const all = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { all.set(c, off); off += c.length; }
  return all;
}

function streamTypeName(t, descriptors) {
  const names = {
    0x01: "MPEG-1 Video",
    0x02: "MPEG-2 Video",
    0x03: "MPEG-1 Audio",
    0x04: "MPEG-2 Audio",
    0x0f: "AAC (ADTS)",
    0x10: "MPEG-4 Visual",
    0x11: "AAC (LATM)",
    0x1b: "H.264 / AVC",
    0x24: "H.265 / HEVC",
    0x27: "H.264 MVC",
    0x2a: "AVS Video",
    0x42: "AVS Video",
    0x81: "AC-3 (commonly)",
    0x87: "E-AC-3 (commonly)",
  };
  if (names[t]) return names[t];

  // stream_type 0x06 = private PES; descriptors may identify AC-3/E-AC-3.
  if (t === 0x06 && descriptors) {
    for (let i = 0; i + 1 < descriptors.length;) {
      const tag = descriptors[i], len = descriptors[i + 1];
      if (tag === 0x6a) return "AC-3";
      if (tag === 0x7a) return "E-AC-3";
      i += 2 + len;
    }
    return "Private PES";
  }
  return "stream_type 0x" + t.toString(16).padStart(2, "0");
}

function isVideoStreamType(t) {
  return [0x01, 0x02, 0x10, 0x1b, 0x24, 0x27, 0x2a, 0x42].includes(t);
}

function isAudioStreamType(t) {
  return [0x03, 0x04, 0x0f, 0x11, 0x81, 0x87].includes(t);
}

function tsPacketOffset(data) {
  // Find a sync position that repeats every 188 bytes.
  const limit = Math.min(188, Math.max(0, data.length - 188 * 3));
  for (let off = 0; off <= limit; off++) {
    if (data[off] === 0x47 &&
        data[off + 188] === 0x47 &&
        data[off + 376] === 0x47) return off;
  }
  return -1;
}

function parseTsCodecs(data) {
  const start = tsPacketOffset(data);
  if (start < 0) return { container: "unknown", reason: "No MPEG-TS sync pattern found." };

  let pmtPid = null;
  const streams = [];
  const seen = new Set();

  for (let off = start; off + 188 <= data.length; off += 188) {
    if (data[off] !== 0x47) continue;

    const pusi = !!(data[off + 1] & 0x40);
    const pid = ((data[off + 1] & 0x1f) << 8) | data[off + 2];
    const afc = (data[off + 3] >> 4) & 0x03;
    if (afc === 0 || afc === 2) continue;

    let pos = off + 4;
    if (afc === 3) {
      const afl = data[pos];
      pos += 1 + afl;
    }
    if (pos >= off + 188) continue;

    if (pusi) {
      const pointer = data[pos];
      pos += 1 + pointer;
    }
    if (pos + 3 > off + 188) continue;

    if (pid === 0 && data[pos] === 0x00) {
      const sectionLen = ((data[pos + 1] & 0x0f) << 8) | data[pos + 2];
      const end = Math.min(pos + 3 + sectionLen - 4, off + 188);
      let p = pos + 8;
      while (p + 4 <= end) {
        const program = (data[p] << 8) | data[p + 1];
        const mapPid = ((data[p + 2] & 0x1f) << 8) | data[p + 3];
        if (program !== 0) { pmtPid = mapPid; break; }
        p += 4;
      }
      continue;
    }

    if (pmtPid !== null && pid === pmtPid && data[pos] === 0x02) {
      const sectionLen = ((data[pos + 1] & 0x0f) << 8) | data[pos + 2];
      const sectionEnd = Math.min(pos + 3 + sectionLen - 4, off + 188);
      if (pos + 12 > sectionEnd) continue;
      const programInfoLen = ((data[pos + 10] & 0x0f) << 8) | data[pos + 11];
      let p = pos + 12 + programInfoLen;

      while (p + 5 <= sectionEnd) {
        const st = data[p];
        const elementaryPid = ((data[p + 1] & 0x1f) << 8) | data[p + 2];
        const esInfoLen = ((data[p + 3] & 0x0f) << 8) | data[p + 4];
        const descStart = p + 5;
        const descEnd = Math.min(descStart + esInfoLen, sectionEnd);
        const descriptors = data.subarray(descStart, descEnd);
        const key = st + ":" + elementaryPid;
        if (!seen.has(key)) {
          seen.add(key);
          const kind = isVideoStreamType(st) ? "video" : isAudioStreamType(st) ? "audio" : "other";
          streams.push({
            pid: elementaryPid,
            stream_type: "0x" + st.toString(16).padStart(2, "0"),
            codec: streamTypeName(st, descriptors),
            kind,
          });
        }
        p = descStart + esInfoLen;
      }

      if (streams.length) break;
    }
  }

  const video = streams.filter((s) => s.kind === "video");
  const audio = streams.filter((s) => s.kind === "audio");
  return {
    container: "MPEG-TS",
    pmt_pid: pmtPid,
    streams,
    video,
    audio,
  };
}

async function fetchTextFollowing(url, headers, ipHost) {
  const r = await fetchFollow(url, headers, "GET", ipHost);
  if (!r.res.ok) return { ok: false, status: r.res.status, url: r.url.href, text: "" };
  return { ok: true, status: r.res.status, url: r.url.href, text: await r.res.text(), contentType: r.res.headers.get("Content-Type") || "" };
}

async function diagnoseCodec(playlistText, playlistUrl, upstreamHeaders, ipHost) {
  let currentText = playlistText;
  let currentUrl = playlistUrl;
  const path = [];

  // Follow up to two nested variant playlists.
  for (let depth = 0; depth < 3; depth++) {
    const items = firstPlaylistUris(currentText);
    if (!items.length) {
      return { ok: false, stage: "playlist", error: "No media URI found in playlist.", playlist_depth: depth, path };
    }

    const variant = items.find((x) => x.variant);
    if (!variant) {
      const segUrl = new URL(items[0].uri, currentUrl).href;
      path.push({ type: "segment", host: new URL(segUrl).host, pathname: new URL(segUrl).pathname });

      const r = await fetchFollow(segUrl, upstreamHeaders, "GET", ipHost);
      if (!r.res.ok && r.res.status !== 206) {
        return { ok: false, stage: "segment", status: r.res.status, path };
      }

      const ct = r.res.headers.get("Content-Type") || "";
      const data = await readPrefix(r.res, 512 * 1024);
      const parsed = parseTsCodecs(data);

      return {
        ok: true,
        mode: "codec-debug",
        playlist_depth: depth,
        segment_content_type: ct,
        bytes_inspected: data.length,
        ...parsed,
        path,
        note: parsed.container === "MPEG-TS"
          ? "Codec names were read from the MPEG-TS PMT table; the stream was not transcoded."
          : "The first media object did not look like MPEG-TS. It may be fMP4/CMAF or another container.",
      };
    }

    const nextUrl = new URL(variant.uri, currentUrl).href;
    path.push({ type: "playlist", host: new URL(nextUrl).host, pathname: new URL(nextUrl).pathname });
    const next = await fetchTextFollowing(nextUrl, upstreamHeaders, ipHost);
    if (!next.ok) {
      return { ok: false, stage: "variant-playlist", status: next.status, path };
    }
    currentUrl = next.url;
    currentText = next.text;
  }

  return { ok: false, stage: "playlist", error: "Too many nested playlists.", path };
}

// ===== وضع الالتقاط (?mode=capture&u=<رابط الصفحة>) =====
// يجلب صفحة خارجية من الـ Worker ويستخرج منها رابط HLS (m3u8) ويعيده JSON: {ok, url, urls, via}.
// بلا تخزين: كل طلب = جلب جديد وردّ بلا كاش، فالرابط الملتقط خاصّ بذلك الطلب (ذلك المشاهد) فقط.
// &raw=1 يعيد HTML الصفحة كما هو (للتشخيص). مقيَّد بـ ALLOWED_ORIGINS (موقعك فقط).
// يعمل عندما يظهر رابط m3u8 داخل HTML الصفحة أو شيفرتها المضمّنة؛ إن وُلّد الرابط بعد تنفيذ JS فلن يُلتقط.
const CAPTURE_TIMEOUT_MS = 10000;
const CAPTURE_MAX_BYTES = 2 * 1024 * 1024;

function isBlockedCaptureHost(h) {
  h = String(h || "").toLowerCase();
  if (!h || h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^(0|10|127)\./.test(h) || /^169\.254\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  return h === "[::1]" || h === "[::]" || /^\[(fc|fd|fe80)/.test(h);
}

async function readTextCapped(res, max) {
  if (!res.body) return await res.text();
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let out = "", n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    out += dec.decode(value, { stream: true });
    if (n >= max) { try { await reader.cancel(); } catch (e) { /* ignore */ } break; }
  }
  return out + dec.decode();
}

async function handleCaptureMode(target, cors, origins, origin, raw, ref) {
  const jh = { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  const fail = (status, error, extra) => new Response(JSON.stringify({ ok: false, error, ...(extra || {}) }), { status, headers: jh });
  if (!origins.includes(origin)) return fail(403, "origin-not-allowed");
  let u;
  try { u = new URL(target); } catch (e) { return fail(400, "bad-url"); }
  if ((u.protocol !== "http:" && u.protocol !== "https:") || isBlockedCaptureHost(u.hostname)) return fail(403, "target-not-allowed");
  const upHeaders = { "User-Agent": UPSTREAM_UA, Accept: "text/html,*/*" };
  // &ref=<رابط>: ترويسة Referer اختيارية لصفحات تتحقق من الموقع المُضمِّن (لا تُرسَل افتراضيًا)
  if (ref) { try { const ru = new URL(ref); if (ru.protocol === "https:" || ru.protocol === "http:") upHeaders["Referer"] = ru.href; } catch (e) { /* تجاهل */ } }
  let res, html;
  try {
    res = await fetch(u.href, {
      headers: upHeaders,
      redirect: "follow",
      signal: AbortSignal.timeout(CAPTURE_TIMEOUT_MS),
    });
    html = await readTextCapped(res, CAPTURE_MAX_BYTES);
  } catch (e) { return fail(502, "fetch-failed"); }
  if (raw) {
    return new Response(html, { status: res.status, headers: { ...cors, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const base = res.url || u.href;
  const found = findM3u8Urls(html);
  const text = html.replace(/\\\//g, "/");
  for (const m of text.matchAll(/["'](\/[^"'\s<>]+?\.m3u8[^"'\s<>]*)["']/gi)) {
    try {
      const abs = new URL(m[1], base).href;
      if (!SKIP_URL_RE.test(abs) && !found.includes(abs)) found.push(abs);
    } catch (e) { /* مسار غير صالح */ }
  }
  if (!found.length) return fail(404, "no-stream-found", { status: res.status });
  return new Response(JSON.stringify({ ok: true, url: found[0], urls: found.slice(0, 5), via: "capture" }), { status: 200, headers: jh });
}

export async function handle(request, targets = ALLOWED_TARGETS, origins = ALLOWED_ORIGINS, ipHost = defaultIpHost, channels = {}, resolve = null, discover = null) {
  const reqUrl = new URL(request.url);
  const origin = request.headers.get("Origin");
  const cors = {
    "Access-Control-Allow-Origin": origins.includes(origin) ? origin : origins[0],
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range, Content-Type",
    "Access-Control-Expose-Headers": "Content-Length, Content-Range",
    "Vary": "Origin",
  };

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "GET" && request.method !== "HEAD")
    return new Response("Method not allowed", { status: 405, headers: cors });

  // وضع الالتقاط (PITA TV): ?mode=capture&u=<صفحة> — لا يمسّ بقية المسارات
  if (reqUrl.searchParams.get("mode") === "capture") {
    const captureTarget = reqUrl.searchParams.get("u") || reqUrl.searchParams.get("url");
    if (captureTarget) return handleCaptureMode(captureTarget, cors, origins, origin, reqUrl.searchParams.get("raw") === "1", reqUrl.searchParams.get("ref"));
  }

  // ?k=<معرّف>: يُرجع { u, t } لتشغيل القناة. الصفحة لا تحمل أي رابط بث؛ تطلبه من هنا عند الضغط فقط.
  const kid = reqUrl.searchParams.get("k");
  if (kid) {
    const jh = { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    if (!origin || !origins.includes(origin)) return new Response(JSON.stringify({ ok: false, error: "origin not allowed" }), { status: 403, headers: jh });
    const e = Object.prototype.hasOwnProperty.call(channels, kid) ? channels[kid] : null;
    const eu = e && (typeof e === "string" ? e : e.url);
    if (!eu) return new Response(JSON.stringify({ ok: false, error: "unknown channel" }), { status: 404, headers: jh });
    const et = (e && e.type) || "";
    const u = e && e.mode === "proxy" ? reqUrl.origin + reqUrl.pathname + "?c=" + encodeURIComponent(kid) : eu;
    return new Response(JSON.stringify({ ok: true, u, t: et }), { status: 200, headers: jh });
  }

  const cid = reqUrl.searchParams.get("c");
  const rid = reqUrl.searchParams.get("r");
  let target = reqUrl.searchParams.get("u") || reqUrl.searchParams.get("url");

  // عند debug=1 مع ?u= نعرض كيف فُسّر الرابط فعليًا، قبل الاتصال بالسيرفر المصدر.
  // هذا يكشف أخطاء مثل وضع &stream=... خارج قيمة u بسبب نسيان encodeURIComponent.
  if (target && reqUrl.searchParams.get("debug") === "1") {
    const diag = debugUParsing(reqUrl, target);
    return new Response(JSON.stringify(diag, null, 2), {
      status: diag.malformed_u ? 400 : 200,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  // حماية: إن جاء الطلب من موقع آخر غير موقعك يُرفض (يمنع المواقع الأخرى من استعمال وسيطك)
  if (rid && origin && !origins.includes(origin)) return new Response("PROXY: origin not allowed: " + origin, { status: 403, headers: cors });

  // اكتشاف معرّف ok.ru: يرجع JSON فقط (لا يمرّر بثًّا)
  const did = reqUrl.searchParams.get("d");
  if (did) {
    const jsonHeaders = { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" };
    if (origin && !origins.includes(origin)) return new Response("PROXY: origin not allowed: " + origin, { status: 403, headers: cors });
    if (!discover) return new Response("PROXY: discovery not enabled", { status: 501, headers: cors });
    const debug = !!reqUrl.searchParams.get("debug");
    let d;
    try { d = await discover(did, { force: debug }); }
    catch (e) { return new Response(JSON.stringify({ ok: false, error: e.message }), { status: e.stage === "id" ? 404 : 502, headers: jsonHeaders }); }
    const body = {
      ok: d.source !== "fallback", id: d.id, embed: "https://ok.ru/videoembed/" + d.id,
      source: d.source, stale: d.source === "fallback", age_s: Math.round((Date.now() - d.at) / 1000),
    };
    if (debug) { body.kind = d.kind; body.candidates = d.candidates; body.trace = d.trace; body.page = d.page; }
    return new Response(JSON.stringify(body), { status: 200, headers: jsonHeaders });
  }

  let freshResolved = null;
  if (rid) {
    // وضع الاستخراج عند الطلب. بلا u: نبدأ من رابط القناة المستخرج. مع u: وسيط لمقاطع هذه القناة مع تجديد الـ token عند الحاجة.
    if (!resolve) return new Response("PROXY: resolver not enabled", { status: 501, headers: cors });
    const debugRid = reqUrl.searchParams.get("debug");
    if (!Object.prototype.hasOwnProperty.call(RESOLVERS, rid) && !elahmadPageFromRid(rid))
      return new Response("PROXY: unknown channel", { status: 404, headers: cors });
    // طلب مقطع/قائمة فرعية (معه u): لا حاجة لاستخراج جديد؛ نستخرج فقط عند 401/403 (انظر أدناه)
    if (!target || debugRid) {
      try { freshResolved = await resolve(rid, false); }
      catch (e) {
        if (debugRid) return new Response(JSON.stringify({ ok: false, stage: e.stage || "unknown", error: e.message, ...(e.extra || {}) }, null, 2), { status: 502, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
        return new Response("PROXY: could not resolve channel " + rid + " (" + (e.stage || "error") + ")", { status: e.stage === "id" ? 404 : 502, headers: cors });
      }
      // إرجاع رابط HLS المستخرج كـ JSON بدل تمريره مباشرةً،
      // حتى يستطيع الموقع تمريره لاحقًا عبر ?u=...&type=hls.
      if (reqUrl.searchParams.get("extract") === "1") {
        return new Response(JSON.stringify({
          ok: true,
          url: freshResolved.url,
          type: freshResolved.type || mediaTypeFromUrl(freshResolved.url),
          clearKeys: freshResolved.clearKeys || null,
          via: freshResolved.via || null,
          age_s: Math.round((Date.now() - freshResolved.at) / 1000),
        }), {
          status: 200,
          headers: {
            ...cors,
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      }

      if (debugRid) {
        // فحص الرابط المستخرج من جهة الـ Worker: هل يردّ المصدر 200 أم 403 (حماية Referer/IP)؟
        let probe;
        try {
          const ph = { "User-Agent": RESOLVER_UA, Accept: "*/*" };
          if (rid.startsWith("e:")) ph["Referer"] = "https://" + ELAHMAD_HOST + "/";
          const pr = await fetchFollow(freshResolved.url, ph, "GET", ipHost);
          const body = pr.res.ok ? await pr.res.text() : "";
          probe = { status: pr.res.status, content_type: pr.res.headers.get("Content-Type") || "", is_hls: /^\s*#EXTM3U/.test(body), host: new URL(pr.url.href).host };
          if (!pr.res.ok) { try { probe.body = (await pr.res.text()).replace(/[^\x20-\x7E]/g, " ").slice(0, 120); } catch (e) { /* ignore */ } }
        } catch (e) { probe = { error: String(e.message || e).slice(0, 80) }; }
        return new Response(JSON.stringify({ ok: true, stage: "done", url: maskUrl(freshResolved.url), type: freshResolved.type || mediaTypeFromUrl(freshResolved.url), clearKeys: freshResolved.clearKeys || null, via: freshResolved.via || undefined, probe, trace: freshResolved.trace || undefined, age_s: Math.round((Date.now() - freshResolved.at) / 1000) }, null, 2), { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
      }
      if (!target) target = freshResolved.url;
    }
  } else if (cid) {
    const entry = Object.prototype.hasOwnProperty.call(channels, cid) ? channels[cid] : null;
    target = entry && (typeof entry === "string" ? entry : entry.url);
    if (!target) return new Response("PROXY: unknown channel '" + cid + "'", { status: 404, headers: cors });
  }
  if (!target) return new Response("PITA proxy OK", { status: 200, headers: cors });
  // في وضع القناة المحمية لا نكشف اسم السيرفر ولا الرابط في رسائل الخطأ
  const who = (host) => (cid ? "channel " + cid : rid ? "channel " + rid : host);

  let t;
  try { t = new URL(target); } catch { return new Response("Bad url", { status: 400, headers: cors }); }
  if (t.protocol !== "http:" && t.protocol !== "https:")
    return new Response("Bad protocol", { status: 400, headers: cors });
  // حماية: إن جاء الطلب من موقع آخر غير موقعك يُرفض (يمنع المواقع الأخرى من استعمال وسيطك)
  if (origin && !origins.includes(origin)) return new Response("PROXY: origin not allowed: " + origin, { status: 403, headers: cors });
  if (!cid && !rid && !targets.includes("*") && !targets.includes(t.host)) return new Response("PROXY: target not allowed: " + t.host, { status: 403, headers: cors });

  const upstreamHeaders = {};
  const range = request.headers.get("Range");
  if (range) upstreamHeaders["Range"] = range;

  // بعض سيرفرات IPTV ترفض User-Agent المتصفحات وتقبل مشغّلات مثل VLC
  // أما قنوات ?r= فنستعمل نفس User-Agent الذي نجح عند استخراجها
  upstreamHeaders["User-Agent"] = rid ? RESOLVER_UA : UPSTREAM_UA;
  upstreamHeaders["Accept"] = "*/*";
  // قنوات elahmad العامة (?r=e:…): كثير من سيرفرات البث تتحقق من Referer
  if (rid && rid.startsWith("e:")) upstreamHeaders["Referer"] = "https://" + ELAHMAD_HOST + "/";
  // &ref=<رابط>: مصدر يتحقّق من Referer/Origin (آلية alwanlive.stream الجديدة:
  // روابطه تردّ 403 على أي موقع غيره). نرسل الـ Referer المطلوب من أول محاولة،
  // ويُحفظ في روابط القائمة المُعاد كتابتها حتى تحمل المقاطع نفس الـ Referer.
  const refParam = reqUrl.searchParams.get("ref") || "";
  if (!rid && refParam) {
    try {
      const ru = new URL(refParam);
      if (ru.protocol === "http:" || ru.protocol === "https:") {
        upstreamHeaders["Referer"] = ru.href;
        upstreamHeaders["Origin"] = ru.origin;
        upstreamHeaders["User-Agent"] = RESOLVER_UA;
      }
    } catch (e) { /* ref غير صالح: تجاهل */ }
  }


  let upstream, finalUrl;
  try {
    let r = await fetchFollow(t.href, upstreamHeaders, request.method, ipHost);
    // token انتهى أو رُفض: نستخرج رابطًا جديدًا مرة واحدة ونعيد المحاولة
    if (rid && (r.res.status === 401 || r.res.status === 403)) {
      try { await r.res.body?.cancel(); } catch (e) { /* ignore */ }
      let again = null;
      try { again = await resolve(rid, true); } catch (e) { /* نُبقي الرد الأول */ }
      if (again) {
        const retryHref = reqUrl.searchParams.get("u") ? refreshToken(t.href, again.url) : again.url;
        freshResolved = again;
        r = await fetchFollow(retryHref, upstreamHeaders, request.method, ipHost);
      }
    }
    // روابط ?u= العامة: بعض السيرفرات (حماية Hotlink) ترفض بدون Referer/متصفح.
    // المحاولات بالترتيب: (1) Referer نطاق المصدر نفسه، (2) Referer موقع alwanlive.stream
    // — آليته الجديدة: أغلفة البث (still-mouse وغيرها) لا تردّ إلا على Referer موقعه.
    if (!rid && !cid && (r.res.status === 401 || r.res.status === 403)) {
      const attempts = [
        { "User-Agent": RESOLVER_UA, Referer: t.origin + "/", Origin: t.origin },
        { "User-Agent": RESOLVER_UA, Referer: "https://alwanlive.stream/", Origin: "https://alwanlive.stream" },
      ];
      for (const extra of attempts) {
        if (upstreamHeaders["Referer"] === extra.Referer) continue;
        const retryHeaders = { ...upstreamHeaders, ...extra };
        let r2 = null;
        try { r2 = await fetchFollow(t.href, retryHeaders, request.method, ipHost); } catch (e) { /* نُبقي الرد الحالي */ }
        if (r2 && (r2.res.ok || r2.res.status === 206)) {
          try { await r.res.body?.cancel(); } catch (e) { /* ignore */ }
          Object.assign(upstreamHeaders, retryHeaders);
          r = r2;
          break;
        }
        if (r2) { try { await r2.res.body?.cancel(); } catch (e) { /* ignore */ } }
      }
    }
    upstream = r.res;
    finalUrl = r.url.href;
  } catch (e) {
    return new Response("PROXY: could not reach " + who(t.host) + " (" + e.message + ")", { status: 502, headers: cors });
  }
  if (!upstream.ok && upstream.status !== 206) {
    const finalHost = new URL(finalUrl).host;
    const note = !cid && !rid && finalHost !== t.host ? " (redirected from " + t.host + ")" : "";
    // نص الخطأ الذي أرسله السيرفر (إن وُجد) يساعد في معرفة السبب
    let snippet = "";
    try {
      const ct2 = upstream.headers.get("Content-Type") || "";
      if (!ct2 || /text|json|html|xml/i.test(ct2)) {
        snippet = (await upstream.text()).replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
      }
    } catch (e) { /* ignore */ }
    const msg = "PROXY: upstream " + who(finalHost) + " answered " + upstream.status + note +
      (upstream.headers.get("Server") ? " | server: " + upstream.headers.get("Server") : "") +
      (snippet ? " | body: " + snippet : " | body: (empty)");
    return new Response(msg, { status: upstream.status, headers: cors });
  }
  const headers = new Headers(cors);
  const ct = upstream.headers.get("Content-Type") || "";
  const extensionHint = extensionHintFromUrl(t.href);
  let isPlaylist = /mpegurl/i.test(ct) || /\.m3u8?$/i.test(t.pathname);

  // live.php?...&extension=m3u8 شائع في IPTV، وقد يرسل بعض الخوادم Content-Type غير دقيق.
  let body = upstream.body;
  let peekedText = null;
  const shouldSniff = !isPlaylist && upstream.ok && request.method === "GET" && upstream.status === 200 && body &&
    (extensionHint === "m3u8" || !/^(video|audio|image)\//i.test(ct));

  if (shouldSniff) {
    const peek = await peekBody(upstream);
    if (peek.playlist !== null) { isPlaylist = true; peekedText = peek.playlist; }
    else body = peek.stream;
  }

  const debugMode = reqUrl.searchParams.get("debug") || "";

  if (debugMode === "stream") {
    const safe = safeDebugUrl(finalUrl);
    return jsonResponse({
      ok: true,
      mode: "stream-debug",
      upstream_status: upstream.status,
      content_type: ct,
      content_length: upstream.headers.get("Content-Length"),
      accept_ranges: upstream.headers.get("Accept-Ranges"),
      extension_hint: extensionHint,
      sniffed: shouldSniff,
      detected_playlist: isPlaylist,
      final_url: safe.url,
      final_origin: safe.origin,
      final_pathname: safe.pathname,
      final_query_keys: safe.query_keys,
      note: isPlaylist
        ? "The upstream response is being treated as HLS/M3U8."
        : "The upstream response is being passed through as a media stream.",
    }, cors);
  }

  if (isPlaylist && upstream.ok) {
    const text = peekedText !== null ? peekedText : await upstream.text();

    if (debugMode === "codec") {
      const diag = await diagnoseCodec(text, finalUrl, upstreamHeaders, ipHost);
      return jsonResponse(diag, cors, diag.ok ? 200 : 502);
    }

    const self = reqUrl.origin + reqUrl.pathname;
    headers.set("Content-Type", "application/vnd.apple.mpegurl");
    headers.set("Cache-Control", "no-store");
    return new Response(rewritePlaylist(text, finalUrl, self, { rid: rid || undefined, ref: !rid ? (upstreamHeaders["Referer"] || undefined) : undefined }), { status: 200, headers });
  }

  if (debugMode === "codec") {
    return jsonResponse({
      ok: false,
      mode: "codec-debug",
      stage: "not-hls",
      content_type: ct,
      extension_hint: extensionHint,
      error: "The upstream response was not detected as an HLS playlist, so no HLS segment could be inspected.",
    }, cors, 422);
  }

  for (const h of ["Content-Type", "Content-Length", "Content-Range", "Accept-Ranges"]) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  headers.set("Cache-Control", "no-store");
  // بث حيّ (بلا Content-Length ولا Range): نمرّره عبر المرحّل لإعادة الاتصال عند الانقطاع
  if (request.method === "GET" && upstream.status === 200 && body && !range && !upstream.headers.get("Content-Length") &&
      !/^(image|text)\//i.test(ct) && !/mp4|webm|mpegurl/i.test(ct)) {
    const reopenHeaders = { ...upstreamHeaders };
    delete reopenHeaders["Range"];
    const reopen = async () => {
      const r = await fetchFollow(t.href, reopenHeaders, "GET", ipHost);
      if (!r.res.ok || !r.res.body) { try { await r.res.body?.cancel(); } catch (e) { /* ignore */ } throw new Error("reopen " + r.res.status); }
      return r.res;
    };
    body = liveRelay(body, reopen);
  }
  return new Response(body, { status: upstream.status, headers });
}


// ───────────────────────── مرحّل البث الحيّ (MPEG-TS) مع إعادة اتصال ومخزن مؤقت ─────────────────────────
// سيرفرات IPTV كثيرًا ما تقطع الاتصال أو تتباطأ مع عناوين Cloudflare؛ فيتوقف البث أو يتقطّع.
// هنا: (1) إن انقطع الاتصال بالسيرفر نعيد الاتصال تلقائيًا ونكمل الرد نفسه دون أن يلاحظ المشغّل،
// (2) مخزن مؤقت ~3MB يمتصّ تذبذب السرعة، (3) لا نقطع حزمة TS في منتصفها (مضاعفات 188 بايت).
const TS_PACKET = 188;
export function liveRelay(firstBody, reopen, opts = {}) {
  const maxRetries = opts.maxRetries ?? 60;
  const sleep = opts.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const { readable, writable } = new TransformStream(
    undefined,
    new ByteLengthQueuingStrategy({ highWaterMark: 3 * 1024 * 1024 }),
    new ByteLengthQueuingStrategy({ highWaterMark: 1024 * 1024 })
  );
  (async () => {
    const writer = writable.getWriter();
    let reader = firstBody.getReader();
    let carry = new Uint8Array(0);
    let retries = 0, aligned = null;
    try {
      for (;;) {
        let chunk = null, failed = false;
        try {
          const r = await reader.read();
          if (r.done) failed = true; else chunk = r.value;
        } catch (e) { failed = true; }
        if (!failed && chunk && chunk.length) {
          retries = 0;
          if (aligned === null) aligned = chunk[0] === 0x47;      // ليس TS؟ نمرّره كما هو دون إعادة اتصال
          if (!aligned) { await writer.write(chunk); continue; }
          let buf = chunk;
          if (carry.length) { buf = new Uint8Array(carry.length + chunk.length); buf.set(carry, 0); buf.set(chunk, carry.length); }
          const n = buf.length - (buf.length % TS_PACKET);
          if (n > 0) await writer.write(buf.subarray(0, n));
          carry = buf.subarray(n);
          continue;
        }
        if (aligned === false || retries >= maxRetries) break;     // لا نعيد الاتصال إلا لبث TS
        retries++;
        carry = new Uint8Array(0);                                  // نرمي الحزمة الناقصة
        try { reader.cancel().catch(() => {}); } catch (e) { /* ignore */ }
        await sleep(Math.min(250 * retries, 2000));
        try { const res = await reopen(); reader = res.body.getReader(); } catch (e) { /* نعيد المحاولة */ }
      }
      await writer.close();
    } catch (e) {            // المشغّل أغلق الاتصال: ننظّف
      try { reader.cancel().catch(() => {}); } catch (e2) { /* ignore */ }
      try { writer.abort(e); } catch (e2) { /* ignore */ }
    }
  })();
  return readable;
}

// يفحص أول جزء من الرد: إن كان قائمة #EXTM3U يقرؤه كاملاً ويعيده نصًّا، وإلا يعيد stream يكمل البثّ.
// تعديل مهم للبثّ الحيّ (ts): لا نُمرّر البيانات عبر شيفرة JS (pull/enqueue لكل مقطع) لأنها تستهلك CPU طوال البث
// فيقطعه Cloudflare بعد ثوانٍ (Exceeded CPU). بدلاً من ذلك نستعمل tee(): فرع للفحص نلغيه بعد أول مقطع،
// والفرع الآخر يُمرَّر إلى المتصفح مباشرةً (تمرير أصلي بلا JS).
export async function peekBody(res) {
  const [probe, pass] = res.body.tee();
  const reader = probe.getReader();
  const first = await reader.read();
  const chunk = first.value || new Uint8Array(0);
  const head = new TextDecoder().decode(chunk.subarray(0, 16)).replace(/^\uFEFF/, "").trimStart();
  if (head.startsWith("#EXTM3U")) {
    const parts = [chunk];
    let total = chunk.length;
    while (!first.done) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); total += value.length;
      if (total > 5_000_000) break;   // قائمة تشغيل حقيقية لا تكبر هكذا
    }
    pass.cancel().catch(() => {});
    const all = new Uint8Array(total);
    let off = 0;
    for (const p of parts) { all.set(p, off); off += p.length; }
    return { playlist: new TextDecoder().decode(all), stream: null };
  }
  reader.cancel().catch(() => {});   // نُنهي فرع الفحص فقط (دون انتظار: وعد الإلغاء لا يُحلّ حتى يُلغى الفرعان)؛ الفرع pass يكمل
  return { playlist: null, stream: pass };
}

// opts.rid: وضع ?r= — الروابط الداخلية تحمل معرّف القناة (لتجديد الـ token عند انتهائه)،
// ويُنسخ استعلام قائمة التشغيل (token) إلى الروابط النسبية التي بلا استعلام من نفس السيرفر.
export function rewritePlaylist(text, base, self, opts) {
  const rid = opts && opts.rid;
  const ref = opts && opts.ref;
  const baseUrl = new URL(base);
  const wrap = (u) => {
    const abs = new URL(u, base);
    // احتفظ بتوكنات القائمة الأصلية للروابط النسبية حتى في وضع ?u= دون ?r=.
    if (abs.host === baseUrl.host && !abs.search && baseUrl.search) abs.search = baseUrl.search;
    return self + "?" + (rid ? "r=" + encodeURIComponent(rid) + "&" : "") + "u=" + encodeURIComponent(abs.href) + (ref ? "&ref=" + encodeURIComponent(ref) : "");
  };
  return text
    .split(/\r?\n/)
    .map((line) => {
      if (!line.trim()) return line;
      if (line.startsWith("#")) return line.replace(/URI="([^"]+)"/g, (m, u) => `URI="${wrap(u)}"`);
      return wrap(line.trim());
    })
    .join("\n");
}

// ───────────────────────── دليل الساتلايت: ?s=liveonsat ─────────────────────────
// يجلب صفحة liveonsat.com/2day.php (رابط ثابت لا يقبل تغييرًا ← لا ثغرة SSRF) ويعيدها كما هي لسكربت GitHub Actions.
// الحماية: إن عرّفتَ متغيّرًا اسمه SAT_KEY في Cloudflare فلا يُرد إلا على طلب يحمل &k=<نفس القيمة>.
// التشخيص: &debug=1 (يتطلب SAT_KEY معرَّفًا) يعيد JSON بنتيجة كل نمط طلب. المفتاح لا يُرسل للمصدر ولا يظهر في أي مخرجات.
const SAT_SOURCES = { liveonsat: "https://liveonsat.com/2day.php" };
const SAT_HEADERS_SHOWN = ["server", "cf-ray", "cf-mitigated", "cf-cache-status", "content-type", "content-length", "location", "retry-after", "via", "x-powered-by", "x-cache", "age"];

// أنماط الطلب: تُجرَّب بالترتيب حتى ينجح أحدها (الأول = السلوك القديم نفسه)
function satVariants(src) {
  const www = src.replace("//liveonsat.com", "//www.liveonsat.com");
  const browser = {
    "User-Agent": RESOLVER_UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Cache-Control": "no-cache",
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "sec-ch-ua": '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
  };
  return [
    { label: "A-basic", url: src, headers: { "User-Agent": RESOLVER_UA, "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en-US,en;q=0.9" } },
    { label: "B-browser-headers", url: src, headers: browser },
    { label: "C-www-browser-headers", url: www, headers: { ...browser, Referer: "https://www.liveonsat.com/" } },
  ];
}

// صفحة تحدٍّ/حظر قد تأتي بحالة 200؛ لا نعدّها نجاحًا
function satLooksBlocked(head) {
  return /just a moment|attention required|access denied|captcha-delivery|verify you are human|enable javascript and cookies/i.test(head);
}

async function satAttempt(v, env, withCache) {
  const key = (env && env.SAT_KEY) || "";
  const redact = (s) => (key ? String(s).split(key).join("[REDACTED]") : String(s));
  const t0 = Date.now();
  const rec = { variant: v.label, url: v.url };
  try {
    const init = { headers: v.headers, redirect: "follow" };
    // لا نخزّن ردود الفشل (كان cacheEverything يثبّت 403/502 مؤقتًا)
    if (withCache) init.cf = { cacheEverything: true, cacheTtlByStatus: { "200-299": 300, "400-599": 0 } };
    const r = await fetch(v.url, init);
    const body = await r.text();
    const head = body.slice(0, 4000);
    rec.status = r.status;
    rec.finalUrl = r.url;
    rec.redirected = r.redirected;
    rec.headers = {};
    for (const h of SAT_HEADERS_SHOWN) { const val = r.headers.get(h); if (val) rec.headers[h] = redact(val).slice(0, 200); }
    rec.bytes = body.length;
    rec.bodyStart = redact(head.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300));
    rec.blockedPage = satLooksBlocked(head);
    rec.ok = r.ok && !rec.blockedPage && body.length > 2000;
    rec._body = body;
  } catch (e) {
    rec.ok = false;
    rec.error = redact(String((e && e.message) || e)).slice(0, 200);
  }
  rec.ms = Date.now() - t0;
  return rec;
}

async function handleSat(request, env) {
  const u = new URL(request.url);
  const src = SAT_SOURCES[u.searchParams.get("s")];
  const text = (status, body, extra) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...(extra || {}) } });
  if (!src) return text(404, "unknown source");
  if (request.method !== "GET") return text(405, "Method not allowed");
  const key = (env && env.SAT_KEY) || "";
  if (key && u.searchParams.get("k") !== key) return text(403, "forbidden");
  const variants = satVariants(src);

  // وضع التشخيص: يجرّب كل الأنماط دون كاش ويعيد JSON (يتطلب SAT_KEY معرَّفًا كي لا يكون مفتوحًا للعموم)
  if (u.searchParams.get("debug") === "1" && key) {
    const results = [];
    for (const v of variants) { const r = await satAttempt(v, env, false); delete r._body; results.push(r); }
    const cf = request.cf || {};
    return new Response(JSON.stringify({ worker: { colo: cf.colo || null, country: cf.country || null, asn: cf.asn || null }, anyOk: results.some((r) => r.ok), results }, null, 2),
      { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  }

  // الوضع العادي: نجرّب الأنماط بالترتيب ونعيد أول صفحة سليمة
  const failures = [];
  for (const v of variants) {
    const r = await satAttempt(v, env, true);
    if (r.ok) return new Response(r._body, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Sat-Variant": v.label } });
    failures.push(r);
  }
  // فشل الكل: رسالة مفصّلة (حالة + أهم الترويسات + مقتطف الرد) دون أي سر
  const lines = failures.map((r) => {
    if (r.error) return `${r.variant}: fetch error: ${r.error}`;
    const h = Object.entries(r.headers || {}).filter(([k]) => ["server", "cf-ray", "cf-mitigated", "content-type", "location"].includes(k)).map(([k, val]) => `${k}=${val}`).join("; ");
    return `${r.variant}: HTTP ${r.status}${r.blockedPage ? " (challenge/block page)" : ""} [${h}] bytes=${r.bytes} body="${(r.bodyStart || "").slice(0, 160)}"`;
  });
  return text(502, "source failed in all variants\n" + lines.join("\n"), { "X-Sat-Upstream-Status": String(failures[0] && failures[0].status || 0) });
}

// مثيل واحد لكل isolate: الكاش داخل الذاكرة يبقى بين الطلبات ما دام الـ isolate حيًّا
const resolver = makeResolver();
const discoverer = makeDiscoverer();

export default {
  fetch: (request, env) => {
    if (new URL(request.url).searchParams.has("s")) return handleSat(request, env);
    let channels = {};
    try { channels = JSON.parse((env && env.CHANNELS) || "{}"); } catch (e) { /* سرّ غير صالح */ }
    channels = { ...PRIVATE_CHANNELS, ...channels };
    const envId = (env && env.DUHOK_ID) || "";   // متغيّر اختياري في Cloudflare: معرّف يدوي إن فشل الاكتشاف
    return handle(request, ALLOWED_TARGETS, makeOrigins(env), defaultIpHost, channels, resolver,
      (did, opts) => discoverer(did, { ...opts, envId }));
  },
};