'use strict';
/*
 * متحكّم Chrome خفيف بلا أي مكتبات خارجية:
 *   - يشغّل Google Chrome (أو Edge) بنافذة حقيقية وملف تعريف خاص بالأداة.
 *   - يتصل به عبر Chrome DevTools Protocol باستخدام WebSocket المدمج في Node.js 22+.
 * نافذة حقيقية ضرورية لأن Cloudflare Turnstile في elahmad.ru يرفض المتصفحات المخفية/الآلية،
 * وبعد أول تحقق ناجح يبقى في ملف التعريف ما يسمح بمرور بقية الصفحات تلقائيًا.
 */
const fs = require('fs');
const path = require('path');
const net = require('net');
const { spawn, execFileSync } = require('child_process');

function findChrome() {
  const pf = process.env.PROGRAMFILES || 'C:\\Program Files';
  const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
  const local = process.env.LOCALAPPDATA || '';
  const linux = process.platform === 'linux' ? [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/opt/google/chrome/chrome',
  ] : [];
  const list = [
    process.env.CHROME_PATH || '',
    process.env.CHROME_BIN || '',
    ...linux,
    path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    local ? path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
    path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    local ? path.join(local, 'Microsoft', 'Edge', 'Application', 'msedge.exe') : '',
  ].filter(Boolean);
  for (const p of list) {
    try { if (fs.existsSync(p)) return p; } catch (e) { /* ignore */ }
  }
  return '';
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const p = srv.address().port;
      srv.close(() => resolve(p));
    });
  });
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Set();
    this.closed = false;
  }

  connect() {
    return new Promise((resolve, reject) => {
      let done = false;
      let ws;
      try { ws = new WebSocket(this.wsUrl); } catch (e) { reject(e); return; }
      this.ws = ws;
      ws.onopen = () => { if (!done) { done = true; resolve(); } };
      ws.onerror = () => { if (!done) { done = true; reject(new Error('تعذّر الاتصال بـ Chrome عبر CDP')); } };
      ws.onclose = () => {
        this.closed = true;
        for (const p of this.pending.values()) p.reject(new Error('انقطع الاتصال بـ Chrome'));
        this.pending.clear();
      };
      ws.onmessage = async (ev) => {
        let txt;
        try {
          if (typeof ev.data === 'string') txt = ev.data;
          else if (ev.data && typeof ev.data.text === 'function') txt = await ev.data.text();
          else txt = Buffer.from(ev.data).toString('utf8');
        } catch (e) { return; }
        let m;
        try { m = JSON.parse(txt); } catch (e) { return; }
        if (m.id) {
          const p = this.pending.get(m.id);
          if (!p) return;
          this.pending.delete(m.id);
          if (m.error) p.reject(new Error(m.error.message || 'CDP error'));
          else p.resolve(m.result || {});
          return;
        }
        for (const fn of [...this.listeners]) {
          try { fn(m); } catch (e) { /* ignore listener error */ }
        }
      };
    });
  }

  send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      if (this.closed || !this.ws) { reject(new Error('انقطع الاتصال بـ Chrome')); return; }
      const id = this.nextId++;
      const timer = setTimeout(() => {
        if (this.pending.has(id)) { this.pending.delete(id); reject(new Error('مهلة CDP: ' + method)); }
      }, 30000);
      this.pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });
      const msg = { id, method, params };
      if (sessionId) msg.sessionId = sessionId;
      try { this.ws.send(JSON.stringify(msg)); }
      catch (e) { this.pending.delete(id); clearTimeout(timer); reject(e); }
    });
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  close() { try { if (this.ws) this.ws.close(); } catch (e) { /* ignore */ } this.closed = true; }
}

class ChromeBrowser {
  constructor(opts) {
    this.profileDir = opts.profileDir;
    this.chromePath = opts.chromePath || findChrome();
    this.log = opts.log || (() => {});
    this.proc = null;
    this.port = 0;
    this.cdp = null;
  }

  get running() { return !!(this.cdp && !this.cdp.closed && this.proc && this.proc.exitCode === null); }

  async ensure() {
    if (this.running) return;
    if (!this.chromePath || !fs.existsSync(this.chromePath)) {
      throw new Error('لم يُعثر على Google Chrome. ثبّت Chrome أو اضبط المتغير CHROME_PATH لمسار chrome.exe');
    }
    await this.close();
    fs.mkdirSync(this.profileDir, { recursive: true });
    // إزالة أقفال قديمة إن تُرك Chrome السابق مفتوحًا بالقوة
    for (const f of ['SingletonLock', 'SingletonCookie', 'SingletonSocket', 'DevToolsActivePort', 'lockfile']) {
      try { fs.rmSync(path.join(this.profileDir, f), { force: true }); } catch (e) { /* ignore */ }
    }
    this.port = await freePort();
    const args = [
      '--remote-debugging-port=' + this.port,
      '--remote-allow-origins=*',
      '--user-data-dir=' + this.profileDir,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-sync',
      '--disable-background-networking',
      '--disable-blink-features=AutomationControlled',
      '--lang=ar',
      '--window-size=1120,840',
      '--window-position=70,40',
      '--autoplay-policy=no-user-gesture-required',
      '--mute-audio',
    ];
    // بيئات CI (مثل GitHub Actions مع Xvfb): Chrome يعمل بمستخدم غير تفاعلي وبلا GPU حقيقي.
    if (process.platform !== 'win32' && (process.env.CI || process.env.ELAHMAD_NO_SANDBOX === '1')) {
      args.push('--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage');
    }
    args.push('about:blank');
    let stderr = '';
    try {
      this.proc = spawn(this.chromePath, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: false });
      if (this.proc.stderr) this.proc.stderr.on('data', (d) => { stderr += String(d); if (stderr.length > 4000) stderr = stderr.slice(-2000); });
      this.proc.on('error', () => { /* handled by polling */ });
    } catch (e) {
      throw new Error('تعذّر تشغيل Chrome: ' + e.message);
    }
    let ver = null;
    for (let i = 0; i < 90; i++) {
      if (this.proc.exitCode !== null) break;
      try {
        const r = await fetch('http://127.0.0.1:' + this.port + '/json/version');
        if (r.ok) { ver = await r.json(); if (ver && ver.webSocketDebuggerUrl) break; }
      } catch (e) { /* not ready */ }
      await sleep(200);
    }
    if (!ver || !ver.webSocketDebuggerUrl) {
      await this.close();
      const extra = stderr ? (' — ' + stderr.split(/\r?\n/).filter(Boolean).slice(-2).join(' | ').slice(0, 240)) : '';
      throw new Error('لم تستجب نافذة Chrome خلال المهلة (قد تكون نافذة الأداة مفتوحة من قبل — أغلقها ثم أعد المحاولة)' + extra);
    }
    this.cdp = new CDP(ver.webSocketDebuggerUrl);
    await this.cdp.connect();
    this.cdp.on((m) => {
      if (m.method === 'Target.detachedFromTarget' || m.method === 'Target.targetDestroyed') { /* pages clean themselves */ }
    });
  }

  async newPage() {
    if (!this.running) await this.ensure();
    const { targetId } = await this.cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.cdp.send('Target.attachToTarget', { targetId, flatten: true });
    await this.cdp.send('Page.enable', {}, sessionId);
    await this.cdp.send('Network.enable', {}, sessionId);
    await this.cdp.send('Runtime.enable', {}, sessionId);
    await this.cdp.send('Network.setCacheDisabled', { cacheDisabled: true }, sessionId).catch(() => {});
    const self = this;
    const page = {
      targetId,
      sessionId,
      send(method, params = {}) { return self.cdp.send(method, params, sessionId); },
      onEvent(fn) { return self.cdp.on((m) => { if (m.sessionId === sessionId) fn(m); }); },
      async evaluate(expression) {
        const r = await self.cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
        if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || 'JS error');
        return r.result ? r.result.value : undefined;
      },
      async navigate(url) {
        const r = await self.cdp.send('Page.navigate', { url }, sessionId);
        if (r.errorText) throw new Error('Navigation failed: ' + r.errorText);
      },
      async close() {
        try { await self.cdp.send('Target.closeTarget', { targetId }); } catch (e) { /* ignore */ }
      },
    };
    return page;
  }

  async close() {
    if (this.cdp && !this.cdp.closed) {
      try { await Promise.race([this.cdp.send('Browser.close'), sleep(1500)]); } catch (e) { /* ignore */ }
      this.cdp.close();
    }
    this.cdp = null;
    if (this.proc) {
      const pid = this.proc.pid;
      await sleep(400);
      try { if (this.proc.exitCode === null) this.proc.kill(); } catch (e) { /* ignore */ }
      if (process.platform === 'win32' && pid) {
        try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', timeout: 5000 }); } catch (e) { /* already gone */ }
      }
      this.proc = null;
    }
  }
}

module.exports = { ChromeBrowser, findChrome, sleep };
