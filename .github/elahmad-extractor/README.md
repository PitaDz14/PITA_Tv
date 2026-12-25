# مستخرج روابط elahmad.ru/tv — PITA TV

أداة تشغّل **Google Chrome حقيقيًا** (محليًا أو تلقائيًا عبر GitHub Actions مع Xvfb) لاستخراج روابط البث الحقيقية من صفحات `elahmad.ru/tv`
التي تحمِيها Cloudflare Turnstile، ثم تتحقق من كل رابط (عبر وسيط PITA TV، أو مباشرةً بمحاكاة متصفح الموقع عند رفض الوسيط) وتكتب خريطة جاهزة للموقع.

## الفكرة باختصار

1. صفحات elahmad لم تعد تسلّم رابط البث للطلب المباشر (Worker) بلا توكن Turnstile؛ الطلب بلا توكن يرجع ملف اختبار وهمي.
2. الأداة تفتح صفحة المصدر نفسها داخل Chrome بنافذة مرئية وملف تعريف خاص بها (`.github/elahmad-extractor/.profile`).
   صفحة المصدر تنشئ توكن Turnstile بنفسها. في أول تشغيل فقط قد يظهر مربع **«التحقق من أنك إنسان»** —
   اضغط عليه مرة واحدة داخل نافذة Chrome، وبعدها يُحفظ التصريح في ملف التعريف وتنجح بقية الصفحات غالبًا بشكل تلقائي.
3. الأداة تعترض ردود `POST` المشفّرة (AES-CBC) وتفكّها، وتراقب أيضًا طلبات `m3u8/MPD` الصريحة التي يطلبها مشغّل الصفحة.
4. تتحقق من كل رابط عبر وسيط الموقع (`https://pita-proxy.khaled26101992.workers.dev/?u=...&type=hls`) — نفس المسار الذي سيشغّل به الموقع الرابط.
   إن رفض الوسيط الرابط (403) تحاول الأداة محاكاة طلب المتصفح من الموقع (Origin + Referer + CORS)؛ إن نجح يُنشر الرابط بعلامة `directOnly: true`.
   وتُستبعد بثوث MPD المحمية بـ Widevine/PlayReady لأن مشغّل الموقع لا يملك ترخيص DRM.
5. تكتب `elahmad-streams.js` في جذر المشروع: خريطة `صفحة elahmad ← رابط البث الصالح`.

## المتطلبات

- Windows + Node.js 22 أو أحدث (المُجرَّب: Node 24).
- Google Chrome (أو Microsoft Edge) مثبّت في مساره الافتراضي.
- اتصال إنترنت. لا تحتاج تثبيت أي مكتبات npm — الأداة تستعمل WebSocket وfetch المدمجَين في Node.

## التشغيل

من جذر المشروع، انقر نقرًا مزدوجًا:

- `.github\elahmad-extractor\start.bat` — يفحص **الصفحات الجديدة/المفقودة فقط** (أول تشغيل = كل الصفحات).
- `.github\elahmad-extractor\start-renew.bat` — **تجديد الروابط المؤقتة فقط** (التي تحمل `expiresAt` أو `directOnly`، نحو 93 صفحة ≈ 11–13 دقيقة) — استعمله دوريًا كل ~15 دقيقة، ثم ارفع `elahmad-streams.js` المحدَّث.
- `.github\elahmad-extractor\start-refresh.bat` — يعيد فحص **كل الصفحات** (191 صفحة ≈ 15–18 دقيقة).

أو من الطرفية:

```powershell
node .github/elahmad-extractor/extract.js
node .github/elahmad-extractor/extract.js --expiring
node .github/elahmad-extractor/extract.js --refresh
node .github/elahmad-extractor/extract.js --only alfajer --limit 5
node .github/elahmad-extractor/extract.js --retry-failed
node .github/elahmad-extractor/extract.js --list
```

### أول تشغيل (مهم)

- ستفتح نافذة Chrome تلقائيًا وتظهر صفحة قناة **الفجر 1** (التحقق).
- إذا ظهر مربع **«التحقق من أنك إنسان»** اضغط عليه مرة واحدة داخل نافذة Chrome ولا تغلق النافذة.
- بعد نجاح التحقق تُحفظ الكوكيز في `.github/elahmad-extractor/.profile`، وتُكمل الأداة فتح بقية الصفحات (191 صفحة) تلقائيًا.
- إذا لم يكتمل التحقق في الصفحة الأولى تتوقف الأداة برسالة واضحة؛ اضغط المربع ثم أعد تشغيل `start.bat`.
- لا تفتح Chrome بملف التعريف نفسه في نافذة أخرى أثناء التشغيل. لإيقاف مؤقت اضغط `Ctrl+C` (يُحفظ التقدم بعد كل صفحة).

### التشغيل التلقائي عبر GitHub Actions (بدون فتح الحاسوب)

الملف `.github/workflows/update-elahmad.yml` يشغّل الأداة تلقائيًا على GitHub:

- **كل 10 دقائق** (`cron: "*/10 * * * *"`) أو يدويًا من تبويب **Actions → Update elahmad streams (auto) → Run workflow**.
- يشغّل Chrome حقيقيًا داخل شاشة افتراضية (`xvfb-run`) مع ملف تعريف جديد، ويجدد الروابط المؤقتة فقط (`--expiring`، نحو 91 صفحة).
  عند عدم وجود ملف الحالة `out/elahmad-streams.json` في نسخة المستودع النظيفة، تبني الأداة الحالة تلقائيًا من `elahmad-streams.js` المنشور
  لتعرف صفحات `directOnly` وذات `expiresAt` التي يجب تجديدها.
- يتحقق من الروابط عبر الوسيط/المتصفح، ثم **يعمل commit وpush تلقائيًا** لملف `elahmad-streams.js` فقط (بنفس أسلوب `update-alwan.yml`).
- عند نجاح التجديد تُرفع الخريطة الجديدة إلى GitHub Pages خلال دقيقة تقريبًا، فيقرأها الموقع مباشرة.

> **تنبيه مهم:** Cloudflare Turnstile على `elahmad.ru` قد يرفض متصفح GitHub (IP مركز بيانات) أو يطلب تحققًا تفاعليًا لا يستطيع
> الروبوت إكماله. الأداة تحاول تلقائيًا النقر على مربع التحقق (`ELAHMAD_TURNSTILE_AGGRESSIVE=1`) عدة مرات، لكن هذا **غير مضمون**.
> إن فشل التحقق تتوقف الجلسة بسرعة دون تعديل الخريطة (exit code 1)، فلا يُحذف أي رابط دائم:
> - الروابط الدائمة عبر الوسيط (~77 قناة) تبقى تعمل من آخر خريطة ناجحة.
> - الروابط المؤقتة تنتهي صلاحيتها فيتجاهلها الموقع ويعود تلقائيًا إلى الإطار/النافذة المنبثقة.
>
> لضمان تجديد موثوق 100% يلزم تشغيل Chrome من عنوان سكني/جهاز دائم التشغيل: حاسوب دائم التشغيل عليه **Task Scheduler** يشغّل
> `start-renew.bat` + `git push` تلقائيًا، أو VPS صغير، أو GitHub **self-hosted runner** على جهازك. يمكنك تجربة
> Actions أولًا: بعد رفع الملفات اضغط **Run workflow** وراقب سجل الخطوة؛ إن ظهر `Turnstile لم يكتمل` فهو مرفوض من GitHub.

### الخيارات

| الخيار | المعنى |
|---|---|
| `--refresh` / `--all` | إعادة فحص كل الصفحات حتى الناجحة سابقًا |
| `--retry-failed` | إعادة فحص الصفحات التي فشلت/لم يُعثر لها على رابط صالح |
| `--expiring` | تجديد الروابط المؤقتة فقط (التي تحمل `expiresAt` أو `directOnly`) دون إعادة فحص بقية الصفحات. يعمل أيضًا بدون ملف حالة محلي فيبني الحالة من `elahmad-streams.js` المنشور |
| `--only a,b` | فحص الصفحات التي يحتوي مفتاحها أو اسمها على `a` أو `b` (يفرض الفحص) |
| `--limit N` | حد أقصى لعدد الصفحات في الجلسة |
| `--timeout N` | مهلة انتظار البث لكل صفحة بالثواني (افتراضي 35) |
| `--first-timeout N` | مهلة الصفحة الأولى بالثواني (افتراضي 150 — للتحقق اليدوي) |
| `--wait S` | مهلة تثبيت بعد أول مرشّح قبل إغلاق الصفحة (افتراضي 0.9) |
| `--profile DIR` | مجلد ملف تعريف Chrome |
| `--worker URL` | رابط وسيط PITA TV المستعمل في التحقق |
| `--extra "key1,key2"` | صفحات إضافية بصيغة `mobiletv/glarb.php?id=...` |
| `--no-remote` | عدم جلب `channels.js` المنشور من GitHub (الافتراضي يدمجه مع المحلي) |
| `--list` | عرض الخطة والتوزيع دون تشغيل Chrome |

> الأداة تجلب نسخة `channels.js` المنشورة على GitHub وتدمج صفحات elahmad فيها مع `channels.js` المحلي،
> لذلك تُغطّى القنوات المضافة من لوحة التحكم دون تعديل يدوي.

## الملفات الناتجة

| الملف | وظيفته | يُرفع إلى GitHub؟ |
|---|---|---|
| `elahmad-streams.js` (جذر المشروع) | خريطة `window.ELAHMAD_STREAMS` يقرأها الموقع؛ تتضمن الروابط الصالحة (عبر الوسيط، أو مباشرة بـ CORS بعلامة `directOnly`) | **نعم** |
| `.github/elahmad-extractor/out/elahmad-streams.json` | كل النتائج التفصيلية (محاولات، أسباب الفشل، صلاحية) | لا (مستبعد في `.gitignore`) |
| `.github/elahmad-extractor/out/report.md` | تقرير عربي: الإحصاءات، الفاشل وأسبابه، التوزيع حسب القالب | لا |
| `.github/elahmad-extractor/.profile/` | كوكيز جلسة Chrome (Turnstile) | **لا إطلاقًا** (مستبعد في `.gitignore`) |

تنسيق الخريطة:

```js
window.ELAHMAD_STREAMS = {
  "generatedAt": "2026-12-25T...",
  "worker": "https://pita-proxy.khaled26101992.workers.dev/",
  "count": 120,
  "streams": {
    "watchtv.php?id=alfajertv": { "url": "https://fajer-4u.b-cdn.net/1.m3u8", "type": "hls", "title": "الفجر 1", "via": "post /tv/result/embed_result_watchtv.php" },
    "algeria_live.php?id=entv_algerie": { "url": "https://games2.elahmad.store/.../index.m3u8?token=...", "type": "hls", "directOnly": true, "expiresAt": "2026-12-25T15:52:19.000Z" }
  }
};
```

بعض الروابط تحمل `expiresAt` (مثل `directOnly` لـ `games*.elahmad.store` و`live/alkass-net.php`، وصلاحيتها نحو 30 دقيقة).
الموقع يتجاهل أي رابط منتهي أو قارب على الانتهاء ويعود تلقائيًا إلى النافذة/الإطار. الروابط التي ليس لها `expiresAt` (معظم قنوات Worker)
دائمة ولا تحتاج تجديدًا. للتجديد المؤقت:
- **تلقائيًا:** اترك `.github/workflows/update-elahmad.yml` يعمل كل 10 دقائق (يتطلب نجاح Turnstile من GitHub؛ إن فشل تبقى القنوات المؤقتة على الإطار/النافذة).
- **محليًا:** شغّل `start-renew.bat` دوريًا (كل ~15 دقيقة) ثم ارفع `elahmad-streams.js` المحدَّث إلى GitHub.

(GitHub Pages يخزّن الملفات ~10 دقائق، لذلك يضمّ الموقع وسمًا زمنيًا عند تحميل الخريطة).

## كيف يستعملها الموقع؟

- `index.html` يحمّل `elahmad-streams.js` قبل `app.js` بوسم زمني (`?t=...`) ليتجاوز كاش GitHub Pages؛ و`sw.js` يخزّنه احتياطيًا للعمل دون إنترنت.
- `app.js`: عند تشغيل أي قناة لها سيرفر من نوع `watch-elahmad-popup.html` / `watch-elahmad.html` أو رابط
  `https://www.elahmad.ru/tv/...`، يبحث عن مفتاح الصفحة في الخريطة. إن وُجد رابط صالح **يضيف سيرفرًا أولًا باسم «بث مباشر»**
  يشغّل HLS/MPD عبر الوسيط، ويُبقي صفحة المصدر (النافذة/الإطار) كسيرفر احتياطي في حال فشل الرابط.
- `watch-elahmad.html`: عند فتحه مباشرة يجرّب أولًا التشغيل من الخريطة، وإن فشل يعود إلى مساره القديم (Turnstile/الإطار).
- `sw.js`: أُضيف `elahmad-streams.js` إلى قائمة التخزين ورُفع رقم الكاش.
- **لا حاجة لتعديل الـ Worker**: الروابط التي تنجح عبره تُشغَّل عبره كما هي (`?u=...&type=hls` أو `type=mpd`)؛
  والروابط `directOnly` تُشغَّل مباشرة من متصفح المشاهد. (تم التحقق باستخدام أحدث نسخة Worker v2.32).

## ملاحظات وحدود

- **روابط `games2.elahmad.store`** (بعض قنوات الجزائرية/الأرضية/الأزهري وغيرها): وسيط Cloudflare يرفضها (403) من عنوان الـ Worker،
  لكنها تدعم CORS وتعمل مباشرة من متصفح المستخدم. الأداة تتحقق منها بمحاكاة طلب المتصفح (Origin + Referer الموقع + CORS) وتنشرها
  بعلامة `directOnly: true` مع `expiresAt` (صلاحيتها نحو 30 دقيقة). الموقع يجرّبها مباشرة أولًا، وإن فشلت يعود تلقائيًا إلى النافذة المنبثقة.
  هذا يوسّع التغطية بعد كل تشغيل، لكن يلزم تجديد الخريطة دوريًا قبل انتهاء صلاحية تلك الروابط.
- **بثوث MPD المحمية بـ Widevine/PlayReady** (مثل MBC 2 / MBC Max عبر Shahid) تُكتشف وتُستبعد لأن مشغّل الموقع بلا ترخيص DRM.
- **روابط `live.kwikmotion.com` القصيرة** (بعض قنوات `watchtv.php` مثل القرآن الكريم وKSA Sports والشارقة): توكن `hdnts` فيها ينتهي خلال
  ثوانٍ (8–60 ثانية) فلا تصلح لخريطة ثابتة؛ تستبعدها الأداة تلقائيًا (`shortLived`) وتبقى تلك القنوات على الإطار/النافذة.
  (استثناء: `radiant.php?id=alarabytv` بلا توكن ويبقى صالحًا.)
- صفحات **YouTube** (`youtube.php`) و`live/channels.php` لا تُنتج بثًا بصيغة HLS فلا تدخل الخريطة وتبقى بسلوكها السابق.
- إذا تغيّر موقع elahmad أو أضاف قالبًا جديدًا: شغّل `--refresh` ثم راجع `out/report.md`.
- عند إعادة رفع الملفات إلى GitHub: ارفع `elahmad-streams.js` و`app.js` و`index.html` و`sw.js` و`watch-elahmad.html`
  (ويمكن رفع مجلد `.github/elahmad-extractor` كاملًا عدا `.profile` و`out`).
