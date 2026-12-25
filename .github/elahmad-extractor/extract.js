#!/usr/bin/env node
'use strict';
/*
 * مستخرج روابط بث elahmad.ru/tv لموقع PITA TV
 * ---------------------------------------------------------------------------
 * - يشغّل Chrome حقيقيًا بنافذة مرئية وملف تعريف خاص بالأداة (.profile).
 * - يفتح صفحات القنوات المطلوبة في channels.js (المحلي + نسخة GitHub المنشورة).
 * - صفحة المصدر نفسها تُنشئ توكن Turnstile؛ أول مرة فقط قد تحتاج نقرة يدوية
 *   على مربع التحقق، وبعدها يُحفظ التصريح في ملف التعريف وتنجح بقية الصفحات.
 * - يلتقط ردود POST المشفّرة ويفكّها + طلبات m3u8/MPD الصريحة.
 * - يتحقق من الرابط عبر وسيط PITA TV (Worker) — نفس مسار تشغيل الموقع — وإن رفضه الوسيط
 *   يتحقق منه بمحاكاة طلب المتصفح من الموقع (Origin + Referer + CORS) وينشره بعلامة directOnly.
 * - يستبعد بثوث MPD المحمية بـ Widevine/PlayReady (لا تعمل في مشغّل الموقع بلا ترخيص DRM).
 * - يكتب elahmad-streams.js في جذر المشروع (خريطة: صفحة ← رابط بث صالح).
 *
 * الاستعمال:
 *   node .github/elahmad-extractor/extract.js                  (المفقود/الجديد فقط)
 *   node .github/elahmad-extractor/extract.js --retry-failed   (المفقود + الفاشل)
 *   node .github/elahmad-extractor/extract.js --expiring       (تجديد الروابط المؤقتة فقط)
 *   node .github/elahmad-extractor/extract.js --refresh        (إعادة فحص الكل)
 *   node .github/elahmad-extractor/extract.js --only alfajer   (صفحات محددة)
 *   node .github/elahmad-extractor/extract.js --list           (عرض الخطة فقط)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ChromeBrowser, sleep } = require('./lib/cdp');
const { scanChannels, ELAHMAD_TV } = require('./lib/channels');
const { capturePage, hostOf } = require('./lib/capture');
const { verifyCandidates, DEFAULT_WORKER } = require('./lib/verify');

const TOOL_DIR = __dirname;
const ROOT = path.resolve(TOOL_DIR, '..', '..');
const OUT_DIR = path.join(TOOL_DIR, 'out');
const OUT_JSON = path.join(OUT_DIR, 'elahmad-streams.json');
const OUT_REPORT = path.join(OUT_DIR, 'report.md');
const OUT_SITE = path.join(ROOT, 'elahmad-streams.js');
const DEFAULT_PROFILE = path.join(TOOL_DIR, '.profile');
const DEFAULT_REMOTE = 'https://raw.githubusercontent.com/PitaDz14/PITA_Tv/main/channels.js';

function parseArgs(argv) {
  const o = {
    refresh: false, retryFailed: false, expiring: false, list: false, help: false, noRemote: false,
    only: [], limit: 0, timeout: 35, firstTimeout: 150, wait: 0.9, delay: 250,
    profile: DEFAULT_PROFILE, worker: DEFAULT_WORKER, extra: [], chrome: '',
    remoteUrl: DEFAULT_REMOTE,
  };
  const need = (i, name) => { if (i + 1 >= argv.length) throw new Error('قيمة مفقودة بعد ' + name); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--refresh' || a === '--all') o.refresh = true;
    else if (a === '--retry-failed') o.retryFailed = true;
    else if (a === '--expiring') o.expiring = true;
    else if (a === '--list') o.list = true;
    else if (a === '--help' || a === '-h') o.help = true;
    else if (a === '--no-remote') o.noRemote = true;
    else if (a === '--only') { o.only.push(...need(i++, a).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)); }
    else if (a === '--limit') o.limit = Math.max(0, parseInt(need(i++, a), 10) || 0);
    else if (a === '--timeout') o.timeout = Math.max(5, parseInt(need(i++, a), 10) || 35);
    else if (a === '--first-timeout') o.firstTimeout = Math.max(10, parseInt(need(i++, a), 10) || 150);
    else if (a === '--wait') o.wait = Math.max(0.2, Number(need(i++, a)) || 0.9);
    else if (a === '--delay') o.delay = Math.max(0, parseInt(need(i++, a), 10) || 0);
    else if (a === '--profile') o.profile = path.resolve(need(i++, a));
    else if (a === '--worker') o.worker = need(i++, a);
    else if (a === '--extra') o.extra.push(...need(i++, a).split(',').map((s) => s.trim()).filter(Boolean));
    else if (a === '--chrome') o.chrome = need(i++, a);
    else if (a === '--remote-url') o.remoteUrl = need(i++, a);
    else throw new Error('خيار غير معروف: ' + a);
  }
  return o;
}

function usage() {
  console.log([
    'مستخرج روابط elahmad.ru/tv — PITA TV',
    '',
    'الخيارات:',
    '  --refresh / --all     إعادة فحص كل الصفحات حتى الناجحة',
    '  --retry-failed        إعادة فحص الصفحات الفاشلة أيضًا',
    '  --expiring            تجديد الروابط المؤقتة فقط (التي تحمل expiresAt أو directOnly)',
    '  --only a,b            فحص الصفحات التي يحتوي مفتاحها/اسمها على a أو b (يفرض الفحص)',
    '  --limit N             حد أقصى لعدد الصفحات في الجلسة',
    '  --timeout N           مهلة انتظار البث لكل صفحة بالثواني (افتراضي 35)',
    '  --first-timeout N     مهلة الصفحة الأولى بالثواني (افتراضي 150)',
    '  --wait S              مهلة تثبيت بعد أول مرشّح قبل إغلاق الصفحة (0.9)',
    '  --delay MS            انتظار بين الصفحات (250)',
    '  --profile DIR         مجلد ملف تعريف Chrome (افتراضي .github/elahmad-extractor/.profile)',
    '  --worker URL          رابط وسيط PITA TV المستعمل في التحقق',
    '  --extra "key1,key2"   صفحات إضافية بصيغة mobiletv/glarb.php?id=...',
    '  --no-remote           لا تجلب channels.js من GitHub (اكتفِ بالملف المحلي)',
    '  --list                عرض الخطة والإحصاءات دون تشغيل Chrome',
    '  --help                هذه الرسالة',
  ].join('\n'));
}

async function fetchRemoteChannels(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { signal: ctl.signal, headers: { 'User-Agent': 'pita-elahmad-extractor' } });
    if (!r.ok) return null;
    const t = await r.text();
    return t.length > 500 && /CHANNELS/.test(t) ? t : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// عند غياب ملف الحالة المحلي (مثل نسخة GitHub Actions النظيفة) نبني الحالة من خريطة الموقع المنشورة
// elahmad-streams.js حتى تعرف --expiring أي الصفحات روابطها مؤقتة (directOnly/expiresAt) فتجددها.
function seedStateFromSite(workerBase) {
  let doc = null;
  try {
    const src = fs.readFileSync(OUT_SITE, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(src, sandbox, { timeout: 3000 });
    doc = sandbox.window && sandbox.window.ELAHMAD_STREAMS;
  } catch (e) { /* no map yet */ }
  if (!doc || !doc.streams || typeof doc.streams !== 'object') return null;
  const entries = {};
  const generatedAt = doc.generatedAt || new Date().toISOString();
  for (const [key, item] of Object.entries(doc.streams)) {
    if (!item || typeof item.url !== 'string' || !/^https?:\/\//i.test(item.url)) continue;
    const directOnly = item.directOnly === true;
    entries[key] = {
      key,
      pageUrl: '',
      title: item.title || '',
      url: item.url,
      type: item.type || 'hls',
      via: item.via || null,
      directOnly: directOnly || undefined,
      directBrowserOk: directOnly,
      workerOk: !directOnly,
      expiresAt: item.expiresAt || null,
      extractedAt: generatedAt,
      seededFromMap: true,
    };
  }
  return {
    updatedAt: generatedAt,
    workerBase: workerBase || doc.worker || DEFAULT_WORKER,
    entries,
    lastRun: null,
    seededFromMap: true,
  };
}

function loadState(workerBase) {
  try {
    const s = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
    if (s && s.entries && typeof s.entries === 'object') {
      if (workerBase) s.workerBase = workerBase;
      return s;
    }
  } catch (e) { /* first run or clean CI checkout */ }
  const seeded = seedStateFromSite(workerBase);
  if (seeded && Object.keys(seeded.entries).length) {
    console.log('لا يوجد ملف حالة محلي — بُني من خريطة elahmad-streams.js المنشورة (' + Object.keys(seeded.entries).length + ' رابط).');
    return seeded;
  }
  return { updatedAt: null, workerBase: workerBase || DEFAULT_WORKER, entries: {}, lastRun: null };
}

// بعض الروابط (مثل live.kwikmotion.com عبر watchtv.php) تحمل توكنًا ينتهي خلال ثوانٍ (8–60 ثانية)؛
// لا تصلح للنشر في خريطة ثابتة لأنها تنتهي قبل أن يفتحها أي مشاهد، لذلك تُستبعد وتُعرض على الإطار/النافذة.
const SHORT_LIVED_MS = 3 * 60 * 1000;
function isShortLived(e) {
  if (!e) return false;
  if (e.shortLived === true) return true;
  if (!e.expiresAt || !e.extractedAt) return false;
  const exp = Date.parse(e.expiresAt), ext = Date.parse(e.extractedAt);
  return isFinite(exp) && isFinite(ext) && (exp - ext) < SHORT_LIVED_MS;
}

// صالح للنشر: إما ينجح عبر وسيط PITA TV (workerOk)، أو يرفضه الوسيط لكنه ينجح مباشرة من متصفح الموقع مع CORS (directBrowserOk)،
// وبشرط ألا يكون رابطه قصير الصلاحية جدًا.
function isUsable(e) {
  return !!(e && typeof e.url === 'string' && /^https?:\/\//i.test(e.url) && (e.workerOk === true || e.directBrowserOk === true) && !isShortLived(e));
}

function summarizeEntries(entries) {
  const all = Object.values(entries || {});
  const usable = all.filter(isUsable);
  const viaWorker = usable.filter((e) => e.workerOk === true).length;
  const directOnly = usable.filter((e) => e.workerOk !== true && e.directBrowserOk === true).length;
  return { total: all.length, usable: usable.length, viaWorker, directOnly, failed: all.length - usable.length };
}

function buildSiteDoc(state) {
  const usable = Object.values(state.entries || {}).filter(isUsable);
  usable.sort((a, b) => ((a.priority || 0) - (b.priority || 0)) || ((a.order || 0) - (b.order || 0)) || String(a.key).localeCompare(String(b.key)));
  const streams = {};
  for (const e of usable) {
    const item = { url: e.url, type: e.type || 'hls' };
    if (e.workerOk !== true && e.directBrowserOk === true) item.directOnly = true;
    if (e.title) item.title = e.title;
    if (e.via) item.via = e.via;
    if (e.expiresAt) item.expiresAt = e.expiresAt;
    streams[e.key] = item;
  }
  return {
    generatedAt: state.updatedAt || new Date().toISOString(),
    worker: state.workerBase || DEFAULT_WORKER,
    count: Object.keys(streams).length,
    streams,
  };
}

function buildReport(state) {
  const s = summarizeEntries(state.entries);
  const lines = [];
  lines.push('# تقرير مستخرج elahmad.ru/tv');
  lines.push('');
  lines.push('- آخر تحديث: ' + (state.updatedAt || '—'));
  lines.push('- إجمالي الصفحات في الخريطة: ' + s.total);
  lines.push('- روابط صالحة تُنشر في `elahmad-streams.js`: ' + s.usable + ' (عبر الوسيط: ' + s.viaWorker + '، مباشر من المتصفح directOnly: ' + s.directOnly + ')');
  lines.push('- صفحات بلا رابط صالح (تبقى على الإطار/النافذة المنبثقة): ' + s.failed);
  if (state.lastRun) {
    lines.push('- آخر جلسة: ' + JSON.stringify(state.lastRun));
  }
  const failed = Object.values(state.entries || {}).filter((e) => !isUsable(e));
  failed.sort((a, b) => ((a.priority || 0) - (b.priority || 0)) || ((a.order || 0) - (b.order || 0)) || String(a.key).localeCompare(String(b.key)));
  if (failed.length) {
    lines.push('');
    lines.push('## صفحات بلا رابط صالح');
    lines.push('');
    lines.push('| الصفحة | القناة | السبب |');
    lines.push('|---|---|---|');
    for (const e of failed) {
      let whyTxt = e.reason || '';
      if (!whyTxt && isShortLived(e)) {
        const ttl = Math.round((Date.parse(e.expiresAt) - Date.parse(e.extractedAt)) / 1000);
        whyTxt = 'رابط قصير الصلاحية جدًا (ينتهي خلال ' + (isFinite(ttl) ? ttl + ' ثانية' : 'ثوانٍ') + ') — لا يصلح للنشر في الخريطة، يبقى الإطار/النافذة';
      }
      const why = String(whyTxt || e.reasonCode || 'غير معروف').replace(/\|/g, '/').replace(/\s+/g, ' ').slice(0, 160);
      const title = String(e.title || '').replace(/\|/g, '/');
      lines.push('| `' + e.key + '` | ' + title + ' | ' + why + ' |');
    }
  }
  lines.push('');
  const byTpl = {};
  for (const e of Object.values(state.entries || {})) {
    const tpl = String(e.key || '').split('?')[0];
    byTpl[tpl] = byTpl[tpl] || { total: 0, usable: 0 };
    byTpl[tpl].total++;
    if (isUsable(e)) byTpl[tpl].usable++;
  }
  lines.push('## حسب القالب');
  lines.push('');
  lines.push('| القالب | صالح | الإجمالي |');
  lines.push('|---|---|---|');
  for (const [tpl, v] of Object.entries(byTpl).sort((a, b) => b[1].total - a[1].total)) lines.push('| `' + tpl + '` | ' + v.usable + ' | ' + v.total + ' |');
  lines.push('');
  return lines.join('\n');
}

function writeOutputs(state) {
  state.updatedAt = new Date().toISOString();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(state, null, 2), 'utf8');
  fs.writeFileSync(OUT_REPORT, buildReport(state), 'utf8');
  const doc = buildSiteDoc(state);
  const js = [
    '/* ==========================================================================',
    '   elahmad-streams.js — مولَّد تلقائيًا بواسطة .github/elahmad-extractor/extract.js',
    '   لا تعدّله يدويًا. خريطة: صفحة elahmad.ru/tv ← رابط البث الحقيقي المتحقق منه عبر الوسيط.',
    '   generatedAt: ' + doc.generatedAt + ' — count: ' + doc.count,
    '   ========================================================================== */',
    'window.ELAHMAD_STREAMS = ' + JSON.stringify(doc, null, 2) + ';',
    '',
  ].join('\n');
  fs.writeFileSync(OUT_SITE, js, 'utf8');
  return doc;
}

function entryReason(cap, ver) {
  if (ver && ver.chosen) {
    const c = ver.chosen;
    if (c.workerOk || c.directBrowserOk) return { code: '', text: '' };
    let text = 'worker HTTP ' + (c.workerStatus || 0) + (c.workerNote ? ' — ' + c.workerNote : '');
    if (c.directBrowserNote) text += ' | direct browser: HTTP ' + (c.directBrowserStatus || 0) + ' — ' + c.directBrowserNote;
    return { code: 'worker', text };
  }
  if (cap.turnstilePending) return { code: 'auth', text: 'Turnstile لم يكتمل (لم يُنشئ المصدر توكن)' };
  if (cap.error) return { code: 'error', text: cap.error };
  if (cap.timedOut) return { code: 'timeout', text: 'انتهت المهلة دون رابط بث (Turnstile=' + (cap.turnstileSeen ? 'ظهر' : 'لا') + ')' };
  return { code: 'no-stream', text: 'لم يُعثر على رابط بث في الصفحة' };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { usage(); return 0; }

  console.log('PITA — مستخرج روابط elahmad.ru/tv');
  let remoteText = null;
  if (!opts.noRemote) {
    remoteText = await fetchRemoteChannels(opts.remoteUrl);
    console.log(remoteText ? 'تم جلب channels.js المنشور من GitHub ودمج صفحاته.' : 'ملاحظة: تعذّر جلب channels.js من GitHub — سيُعتمد المحلي فقط.');
  }
  const scan = scanChannels(ROOT, { remoteChannelsText: remoteText, extraKeys: opts.extra });
  const items = scan.items;
  const state = loadState(opts.worker);
  const entries = state.entries;
  // إكمال بيانات الصفحات المأخوذة من الخريطة (الترتيب/العنوان/الرابط) من قائمة القنوات المفحوصة.
  const itemByKey = new Map(items.map((it) => [it.key, it]));
  for (const [k, e] of Object.entries(entries)) {
    const it = itemByKey.get(k);
    if (!it) continue;
    if (e.priority == null) e.priority = it.priority;
    if (e.order == null) e.order = it.order;
    if (!e.pageUrl) e.pageUrl = it.pageUrl;
    if (!e.title) e.title = it.label;
    if (!Array.isArray(e.channelNames)) e.channelNames = it.channelNames || [];
    if (!Array.isArray(e.groups)) e.groups = it.groups || [];
  }
  const before = summarizeEntries(entries);

  const only = opts.only;
  let plan = items.filter((it) => {
    if (only.length) {
      const hay = (it.key + ' ' + (it.channelNames || []).join(' ') + ' ' + it.label).toLowerCase();
      return only.some((q) => hay.includes(q));
    }
    const prev = entries[it.key];
    if (opts.expiring) {
      if (!prev || isShortLived(prev)) return false;
      // الروابط المؤقتة: games*.elahmad.store (directOnly) و live404.ai.studio (expiresAt) وغيرها مما له صلاحية.
      return !!(prev.expiresAt || prev.directOnly === true || (prev.directBrowserOk === true && prev.workerOk !== true));
    }
    if (opts.refresh) return true;
    if (!prev) return true;
    if (opts.retryFailed && !isUsable(prev) && !isShortLived(prev)) return true;
    return false;
  });
  if (opts.limit > 0) plan = plan.slice(0, opts.limit);

  console.log('الصفحات المكتشفة: ' + items.length + ' (الفجر: ' + scan.stats.alfajerPages + '، فلسطين: ' + scan.stats.palestinianPages + ')');
  console.log('الخريطة الحالية: ' + before.usable + ' صالح من ' + before.total + ' | في هذه الجلسة: ' + plan.length);
  if (opts.list) {
    const tpl = {};
    for (const it of items) { const k = it.key.split('?')[0]; tpl[k] = (tpl[k] || 0) + 1; }
    console.log('التوزيع حسب القالب:');
    for (const [k, n] of Object.entries(tpl).sort((a, b) => b[1] - a[1])) console.log('  ' + String(n).padStart(3) + '  ' + k);
    if (plan.length) {
      console.log('أول صفحات الخطة:');
      plan.slice(0, 15).forEach((it) => console.log('  - ' + it.key + '  [' + it.label + ']'));
    }
    return 0;
  }

  if (!plan.length) {
    writeOutputs(state);
    const s = summarizeEntries(state.entries);
    console.log(opts.expiring ? 'لا توجد روابط مؤقتة تحتاج تجديدًا حاليًا.' : 'لا توجد صفحات جديدة للفحص. الخريطة: ' + s.usable + ' صالح من ' + s.total + '.');
    console.log('اكتب elahmad-streams.js (/ ' + OUT_SITE + ').');
    return 0;
  }

  const browser = new ChromeBrowser({ profileDir: opts.profile, chromePath: opts.chrome || undefined });
  let abort = false;
  let interrupted = false;
  process.on('SIGINT', () => {
    if (abort) process.exit(130);
    abort = true; interrupted = true;
    console.log('\n[إيقاف] سيُحفظ ما جُمع ثم تُغلق نافذة Chrome… (Ctrl+C مرة ثانية للخروج الفوري)');
  });

  const run = { startedAt: new Date().toISOString(), finishedAt: null, planned: plan.length, processed: 0, succeeded: 0, failed: 0, aborted: false };
  let consecutiveAuthFails = 0;
  let authAbort = false;
  let fatal = null;

  try {
    const freshProfile = !fs.existsSync(path.join(opts.profile, 'Default'));
    await browser.ensure();
    if (freshProfile) {
      console.log('');
      console.log('★ أول تشغيل بملف تعريف جديد: ستفتح صفحة «الفجر 1» وقد يظهر مربع «التحقق من أنك إنسان».');
      console.log('★ اضغط على المربع مرة واحدة داخل نافذة Chrome وانتظر حتى يبدأ البث؛ بعدها تُحفظ الجلسة وتكمل الأداة تلقائيًا.');
      console.log('★ المهلة الأولى: ' + Math.max(opts.timeout, opts.firstTimeout) + ' ثانية. لا تغلق نافذة Chrome.');
      console.log('');
    } else {
      console.log('تُفتح الآن نافذة Chrome وتُفحص الصفحات تلقائيًا. إن ظهر مربع تحقق اضغط عليه مرة واحدة.');
    }

    for (let idx = 0; idx < plan.length; idx++) {
      if (abort) { run.aborted = true; break; }
      const it = plan[idx];
      const prev = entries[it.key];
      const isFirst = idx === 0;
      const timeoutSec = isFirst ? Math.max(opts.timeout, opts.firstTimeout) : opts.timeout;
      console.log('\n[' + (idx + 1) + '/' + plan.length + '] ' + it.key + '  «' + it.label + '»' + (isFirst ? '  (مهلة ' + timeoutSec + 'ث)' : ''));

      let cap;
      try {
        cap = await capturePage(browser, it, { timeoutSec, settleMs: Math.round(opts.wait * 1000) });
      } catch (e) {
        cap = { key: it.key, pageUrl: it.pageUrl, candidates: [], postCandidates: [], mediaSeen: [], posts: [], error: String(e && e.message || e).slice(0, 200), turnstilePending: false, timedOut: false, elapsedMs: 0, finalState: null };
      }
      run.processed++;

      let ver = null;
      if (cap.candidates && cap.candidates.length) {
        try {
          ver = await verifyCandidates(cap.candidates, { workerBase: opts.worker });
        } catch (e) {
          ver = { chosen: null, attempts: [], error: String(e && e.message || e).slice(0, 160) };
        }
      }
      const why = entryReason(cap, ver);
      const chosen = ver && ver.chosen ? ver.chosen : null;
      const nowIso = new Date().toISOString();
      let shortLived = false;
      if (chosen && chosen.expiresAt) {
        const ttlMs = Date.parse(chosen.expiresAt) - Date.parse(nowIso);
        if (isFinite(ttlMs) && ttlMs < SHORT_LIVED_MS) {
          shortLived = true;
          why.code = 'short';
          why.text = 'رابط قصير الصلاحية جدًا (ينتهي خلال ' + Math.max(0, Math.round(ttlMs / 1000)) + ' ثانية) — لا يصلح للنشر في الخريطة، يبقى الإطار/النافذة';
        }
      }
      const entry = {
        shortLived,
        key: it.key,
        pageUrl: it.pageUrl,
        title: it.label,
        channelNames: it.channelNames || [],
        groups: it.groups || [],
        priority: it.priority,
        order: it.order,
        url: chosen ? chosen.url : null,
        type: chosen ? (chosen.kind || 'hls') : null,
        via: chosen ? chosen.via : null,
        field: chosen ? chosen.field : null,
        host: chosen ? hostOf(chosen.url) : null,
        directOk: chosen ? !!chosen.directOk : false,
        directStatus: chosen ? chosen.directStatus || 0 : 0,
        directBrowserOk: chosen ? !!chosen.directBrowserOk : false,
        directBrowserStatus: chosen ? chosen.directBrowserStatus || 0 : 0,
        directBrowserNote: chosen ? chosen.directBrowserNote || '' : '',
        directCors: chosen && chosen.directCors ? chosen.directCors : null,
        workerOk: chosen ? !!chosen.workerOk : false,
        workerStatus: chosen ? chosen.workerStatus || 0 : 0,
        workerNote: chosen ? chosen.workerNote || '' : '',
        expiresAt: chosen && chosen.expiresAt ? chosen.expiresAt : null,
        proxyUrl: chosen && chosen.proxyUrl ? chosen.proxyUrl : null,
        extractedAt: nowIso,
        candidateCount: cap.candidates ? cap.candidates.length : 0,
        capture: {
          posts: (cap.posts || []).length, media: (cap.mediaSeen || []).length, html: (cap.htmlCandidates || []).length,
          turnstileSeen: !!cap.turnstileSeen, autoClicked: cap.autoClicked || 0, hardKeys: cap.hardKeys || 0,
          elapsedMs: cap.elapsedMs || 0, timedOut: !!cap.timedOut, finalState: cap.finalState || null,
        },
        attempts: ver ? ver.attempts || [] : [],
        reasonCode: why.code,
        reason: why.text,
      };

      // في الفحص الصريح (--refresh / --only) تُستبدل النتيجة دائمًا بالحقيقة الحالية.
      // أما في الفحص التلقائي فلا نحتفظ بالقديم إلا إذا كان الفشل عابرًا (تحقق/مهلة/خطأ شبكة) وليس رفضًا من المصدر.
      // في --expiring (تجديد دوري/آلي) نبقي الرابط السابق الصالح عند أي فشل: الموقع يتجاهله إن انتهت صلاحيته،
      // ووجوده في الخريطة يضمن أن تعرف الجلسة القادمة (حتى في نسخة GitHub النظيفة) أن الصفحة مؤقتة فتعيد تجديدها.
      const explicitCheck = opts.refresh || only.length > 0;
      const transientNet = why.code === 'worker' && chosen && !chosen.workerOk && !chosen.directBrowserOk && !chosen.directBrowserStatus;
      const transientFail = why.code === 'auth' || why.code === 'timeout' || why.code === 'error' || transientNet;
      const keepPrev = !explicitCheck && !isUsable(entry) && isUsable(prev) && (transientFail || opts.expiring);
      if (keepPrev) {
        entries[it.key] = { ...prev, lastCheckedAt: nowIso, lastError: why.text || 'فشل الفحص الجديد' };
      } else {
        entries[it.key] = entry;
      }
      const effective = entries[it.key];
      const usableNow = isUsable(effective);
      const authFail = entry.reasonCode === 'auth' || cap.turnstilePending;
      if (authFail) consecutiveAuthFails++;

      const capInfo = 'posts=' + entry.capture.posts + ' media=' + entry.capture.media + ' html=' + entry.capture.html + ' ts=' + (cap.turnstileSeen ? 'Y' : 'n') + ' click=' + entry.capture.autoClicked + ' ' + entry.capture.elapsedMs + 'ms';
      if (usableNow) {
        if (keepPrev) {
          // فشل الفحص الجديد نجاحًا عابرًا (تحقق/مهلة/شبكة) فأبقينا الرابط السابق بدل حذفه.
          run.kept = (run.kept || 0) + 1;
          const expTxt = effective.expiresAt ? ('expiresAt=' + effective.expiresAt + (Date.parse(effective.expiresAt) <= Date.now() ? ' (منتهي)' : '')) : 'بلا صلاحية مؤقتة';
          console.log('  KEPT (فشل الفحص الجديد — أُبقيت النتيجة السابقة) ' + (why.text || '') + ' | ' + capInfo);
          console.log('  KEPT link: ' + effective.type + ' | ' + effective.host + ' | ' + expTxt);
        } else {
          run.succeeded++;
          consecutiveAuthFails = 0;
          const modeTxt = effective.workerOk ? ('worker=' + effective.workerStatus) : ('directOnly=' + (effective.directBrowserStatus || 'ok') + ' (worker ' + (effective.workerStatus || 'fail') + ')');
          console.log('  OK  ' + effective.type + ' via ' + effective.via + ' | ' + effective.host + ' | direct=' + (effective.directOk ? 'ok' : effective.directStatus) + ' ' + modeTxt + ' | ' + capInfo);
          if (effective.expiresAt) console.log('  ملاحظة: الرابط يحمل صلاحية مؤقتة حتى ' + effective.expiresAt + ' (أعد التشغيل بـ --refresh قبل انتهائها عند الحاجة).');
        }
      } else {
        run.failed++;
        console.log('  FAIL ' + entry.reason + ' | ' + capInfo);
      }

      // حفظ التقدم بعد كل صفحة حتى لا يضيع أي مجهود عند الإغلاق المفاجئ.
      const keepRun = state.lastRun;
      state.lastRun = { ...run, finishedAt: null, inProgress: true, updatedAt: nowIso };
      writeOutputs(state);
      state.lastRun = keepRun;

      if (idx === 0 && authFail) {
        // أول صفحة لم تُكمل التحقق: لا فائدة من إكمال بقية الصفحات (معظمها محمي).
        authAbort = true;
        if (!keepPrev) delete entries[it.key];
        if (keepPrev) run.kept = Math.max(0, (run.kept || 0) - 1);
        else run.failed = Math.max(0, run.failed - 1);
        run.processed = Math.max(0, run.processed - 1);
        break;
      }
      if (consecutiveAuthFails >= 3) {
        authAbort = true;
        break;
      }
      if (opts.delay && idx < plan.length - 1 && !abort) await sleep(opts.delay);
    }
  } catch (e) {
    fatal = e;
  } finally {
    try { await browser.close(); } catch (e) { /* ignore */ }
    run.finishedAt = new Date().toISOString();
    run.aborted = !!(run.aborted || authAbort || interrupted);
    state.lastRun = run;
    writeOutputs(state);
  }

  const s = summarizeEntries(state.entries);
  console.log('\n================ الخلاصة ================');
  console.log('الجلسة: تمت معالجة ' + run.processed + ' صفحة — نجح ' + run.succeeded + '، أُبقيت ' + (run.kept || 0) + '، فشل ' + run.failed + (run.aborted ? ' (أُوقفت)' : ''));
  console.log('الخريطة الكاملة: ' + s.usable + ' رابط صالح من ' + s.total + ' صفحة.');
  console.log('خريطة الموقع: ' + OUT_SITE);
  if (authAbort) {
    console.log('\nلم يكتمل تحقق Turnstile. اضغط على مربع «التحقق من أنك إنسان» داخل نافذة Chrome إن ظهر، ثم انتظر ثوانٍ وأعد تشغيل الأداة.');
    console.log('ملف التعريف محفوظ في: ' + opts.profile);
    console.log('لإعادة المحاولة فورًا: node .github/elahmad-extractor/extract.js' + (opts.only.length ? ' --only ' + opts.only.join(',') : ''));
  }
  if (fs.existsSync(OUT_REPORT)) console.log('التقرير التفصيلي: ' + OUT_REPORT);
  if (fatal) {
    console.error('\nخطأ: ' + (fatal && fatal.message || fatal));
    return 1;
  }
  return authAbort ? 1 : 0;
}

main().then((code) => { process.exitCode = code; }).catch((e) => { console.error('خطأ غير متوقع:', e && e.message || e); process.exitCode = 1; });
