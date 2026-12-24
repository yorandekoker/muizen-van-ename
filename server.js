/* De muizen van Ename — Node-server voor de website en gedeelde spelsessies. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const Flow = require('./public/flow.js');
const CONFIG = require('./public/config.js');

const PORT = process.env.PORT || 3000;
const HW_KEY = process.env.HW_KEY || '';
const IDLE_MS = Number(process.env.IDLE_MS || CONFIG.SESSION_IDLE_MS);
const PUBLIC = path.join(__dirname, 'public');
const sessions = new Map();
const kioskClients = new Set();
let selectedSessionId = null, previousOrder = null;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.gif': 'image/gif', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const now = () => Date.now();
const newId = () => crypto.randomBytes(8).toString('hex');
const animalById = (id) => CONFIG.ANIMALS.find((animal) => animal.id === id);
const itemByToken = (token) => CONFIG.ITEMS.findIndex((item) => item.token === token) + 1;
const itemByCode = (code) => CONFIG.ITEMS.findIndex((item) => item.reserveCode === code) + 1;
const publicState = (s) => (s ? { id: s.id, animal: s.animal, order: s.order.slice(), active: s.active, ...s.state } : null);
const publicRoster = () => Array.from(sessions.values()).filter((s) => s.active).map((s) => ({
  id: s.id, animal: s.animal, order: s.order.slice(), stage: s.state.stage, found: s.state.found.slice()
}));
const kioskSnapshot = () => ({
  animals: CONFIG.ANIMALS,
  active: publicRoster(),
  selectedId: sessions.has(selectedSessionId) ? selectedSessionId : null,
  selected: sessions.has(selectedSessionId) ? publicState(sessions.get(selectedSessionId)) : null
});

function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function apiError(res, code, message) { return json(res, code, { ok: false, error: message }); }
function send(set, data) {
  const line = `data: ${JSON.stringify(data)}\n\n`;
  for (const res of set) { if (!res.destroyed) res.write(line); }
}
function pushKiosk() { send(kioskClients, kioskSnapshot()); }
function push(s) { send(s.clients, publicState(s)); pushKiosk(); }

function sse(req, res, set, first) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write(`data: ${JSON.stringify(first)}\n\n`);
  set.add(res);
  const ping = setInterval(() => { if (!res.destroyed) res.write(': ping\n\n'); }, 20000);
  req.on('close', () => { clearInterval(ping); set.delete(res); });
}
function body(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0, tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 100000) { tooLarge = true; return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) return reject(Object.assign(new Error('verzoek is te groot'), { status: 413 }));
      if (!chunks.length) return resolve({});
      try {
        const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error();
        resolve(value);
      } catch (_) { reject(Object.assign(new Error('ongeldige JSON'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}
function hwOk(req, url) { return !HW_KEY || url.searchParams.get('key') === HW_KEY || req.headers['x-key'] === HW_KEY; }

function removeSession(s) {
  sessions.delete(s.id);
  if (selectedSessionId === s.id) selectedSessionId = null;
  send(s.clients, null);
  pushKiosk();
}
function sweep() {
  for (const s of sessions.values()) if (now() - s.updated > IDLE_MS) removeSession(s);
}
function createSession(animalId) {
  const animal = animalById(animalId);
  if (!animal) return null;
  if (Array.from(sessions.values()).some((s) => s.active && s.animal.id === animalId)) return null;
  const order = previousOrder ? Flow.nextOrder(previousOrder) : CONFIG.ORDER_START.slice();
  previousOrder = order.slice();
  const s = { id: newId(), animal, order, state: Flow.fresh(), active: true, updated: now(), clients: new Set() };
  sessions.set(s.id, s);
  pushKiosk();
  return s;
}
function applyAction(s, action) {
  const next = Flow.apply(s.state, action);
  if (JSON.stringify(next) === JSON.stringify(s.state)) return false;
  s.state = next;
  s.updated = now();
  if (s.state.stage === 'einde') s.active = false;
  push(s);
  return true;
}
function sessionList() {
  const active = publicRoster();
  const used = new Set(active.map((s) => s.animal.id));
  return { animals: CONFIG.ANIMALS, active, free: CONFIG.ANIMALS.filter((animal) => !used.has(animal.id)) };
}

async function api(req, res, url) {
  sweep();
  const p = url.pathname, m = req.method;
  let match;

  if (p === '/api/sessions' && m === 'GET') return json(res, 200, sessionList());
  if (p === '/api/sessions' && m === 'POST') {
    const b = await body(req);
    if (!animalById(b.animal)) return apiError(res, 400, 'Kies een geldig diertje.');
    if (publicRoster().length >= CONFIG.ANIMALS.length) return apiError(res, 409, 'Alle diertjes zijn op pad. Even geduld, er komt er snel eentje vrij.');
    if (Array.from(sessions.values()).some((s) => s.active && s.animal.id === b.animal)) return apiError(res, 409, 'Dit diertje is al op pad.');
    return json(res, 201, publicState(createSession(b.animal)));
  }
  if (p === '/api/sessions/claim' && m === 'POST') {
    const b = await body(req), s = Array.from(sessions.values()).find((session) => session.active && session.animal.id === b.animal);
    if (!s) return apiError(res, 404, 'Dit diertje is niet op pad. Kies een actief diertje.');
    s.updated = now();
    return json(res, 200, publicState(s));
  }

  if ((match = p.match(/^\/api\/sessions\/([a-f0-9]+)(?:\/(stream|action|scan))?$/))) {
    const s = sessions.get(match[1]), suffix = match[2];
    if (!s) return apiError(res, 404, 'Deze spelsessie bestaat niet meer.');
    if (!suffix && m === 'GET') return json(res, 200, publicState(s));
    if (suffix === 'stream' && m === 'GET') return sse(req, res, s.clients, publicState(s));
    if (suffix === 'action' && m === 'POST') {
      const a = await body(req);
      if (a.type === 'restart') { removeSession(s); return json(res, 200, { ok: true }); }
      if (!s.active) return apiError(res, 409, 'Dit gezin heeft het spel al afgerond.');
      if (a.type === 'scan' || a.type === 'detect') return apiError(res, 400, 'Gebruik de scanlink van het voorwerp.');
      if (!applyAction(s, a)) return apiError(res, 409, 'Deze actie past nu niet.');
      return json(res, 200, publicState(s));
    }
    if (suffix === 'scan' && m === 'POST') {
      const b = await body(req);
      if (!s.active) return apiError(res, 409, 'Dit gezin heeft het spel al afgerond.');
      const token = typeof b.token === 'string' ? b.token.trim() : '';
      const code = typeof b.code === 'string' ? b.code.trim().toUpperCase() : '';
      const item = token ? itemByToken(token) : itemByCode(code);
      if (!item) return apiError(res, 400, 'Deze scan is niet herkend. Controleer het voorwerp of probeer de reservecode.');
      if (!applyAction(s, { type: 'scan', item })) {
        if (s.state.found.includes(item)) return apiError(res, 409, 'Dit voorwerp is al gevonden.');
        if (s.state.item && s.state.item !== item) return apiError(res, 409, 'Dit is een ander voorwerp. Scan het voorwerp dat jullie hebben gekozen.');
        return apiError(res, 409, 'Kies eerst deze schat op je gsm of op het grote scherm. Scan hem daarna opnieuw.');
      }
      return json(res, 200, { ok: true, state: publicState(s) });
    }
  }

  if (p === '/api/kiosk' && m === 'GET') return json(res, 200, kioskSnapshot());
  if (p === '/api/kiosk/stream' && m === 'GET') return sse(req, res, kioskClients, kioskSnapshot());
  if (p === '/api/kiosk/select' && m === 'POST') {
    const b = await body(req), s = sessions.get(b.id);
    if (!s || !s.active) return apiError(res, 404, 'Dit gezin is niet meer actief.');
    s.updated = now();
    selectedSessionId = s.id;
    pushKiosk();
    return json(res, 200, kioskSnapshot());
  }
  if (p === '/api/kiosk/home' && m === 'POST') {
    selectedSessionId = null;
    pushKiosk();
    return json(res, 200, kioskSnapshot());
  }
  if (p === '/api/kiosk/action' && m === 'POST') {
    const b = await body(req), s = sessions.get(b.id);
    if (!s || !s.active || selectedSessionId !== s.id) return apiError(res, 409, 'Selecteer eerst het gezin op de kiosk.');
    if (b.type === 'scan' || b.type === 'detect') return apiError(res, 400, 'Scan het voorwerp met de gsm.');
    if (!applyAction(s, { type: b.type, item: b.item })) return apiError(res, 409, 'Deze actie past nu niet.');
    return json(res, 200, kioskSnapshot());
  }

  if ((match = p.match(/^\/api\/post\/([^/]*)\/(solved|failed)$/)) && m === 'POST') {
    if (!hwOk(req, url)) return apiError(res, 401, 'Sleutel niet geldig.');
    const n = Number(match[1]), b = await body(req), s = sessions.get(b.sessionId || selectedSessionId);
    if (!Number.isInteger(n) || n < 1 || n > CONFIG.ITEMS.length) return apiError(res, 400, 'Postnummer is ongeldig.');
    if (!s || !s.active || s.state.stage !== 'opdr' || s.state.item !== n) return apiError(res, 409, 'Deze post is nu niet actief voor dit gezin.');
    if (!applyAction(s, { type: match[2] === 'solved' ? 'solve' : 'fail', item: n })) return apiError(res, 409, 'De postactie kon niet worden uitgevoerd.');
    return json(res, 200, { ok: true, state: publicState(s) });
  }

  if (p.startsWith('/api/test/')) {
    if (url.searchParams.get('test') !== '1') return apiError(res, 404, 'Niet gevonden.');
    if (p === '/api/test/state' && m === 'GET') return json(res, 200, { sessions: publicRoster(), previousOrder });
    if (p === '/api/test/expire' && m === 'POST') {
      const b = await body(req), s = sessions.get(b.id);
      if (!s) return apiError(res, 404, 'Deze spelsessie bestaat niet meer.');
      s.updated = now() - IDLE_MS - 1;
      sweep();
      return json(res, 200, { ok: true });
    }
    if (p === '/api/test/reset' && m === 'POST') {
      for (const s of sessions.values()) send(s.clients, null);
      sessions.clear(); selectedSessionId = null; previousOrder = null;
      pushKiosk();
      return json(res, 200, { ok: true });
    }
  }

  if (p === '/api/health' && m === 'GET') return json(res, 200, { ok: true, sessions: publicRoster().length, selectedId: selectedSessionId });
  return apiError(res, 404, 'Niet gevonden.');
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) {
      try { return await api(req, res, url); }
      catch (e) {
        if (res.headersSent) return;
        if (e.status) return apiError(res, e.status, e.message);
        console.error(e);
        return apiError(res, 500, 'Er ging iets mis op de server.');
      }
    }
    if (url.pathname === '/test.html' && url.searchParams.get('test') !== '1') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Niet gevonden');
    }
    let file = decodeURIComponent(url.pathname);
    if (file === '/') file = '/phone.html';
    const full = path.normalize(path.join(PUBLIC, file));
    if (!full.startsWith(PUBLIC + path.sep) && full !== PUBLIC) { res.writeHead(403); return res.end(); }
    fs.stat(full, (e, st) => {
      if (e || !st.isFile()) { res.writeHead(404); return res.end('Niet gevonden'); }
      const etag = `"${st.size.toString(16)}-${Math.round(st.mtimeMs).toString(16)}"`;
      const head = { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: etag, 'Accept-Ranges': 'bytes' };
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); return res.end(); }
      /* Safari (iPhone) speelt een video alleen af als de server losse stukken (Range) kan geven. */
      let start = 0, end = st.size - 1, code = 200;
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (range && (range[1] || range[2]) && (!req.headers['if-range'] || req.headers['if-range'] === etag)) {
        if (range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
        else start = Math.max(0, st.size - Number(range[2]));
        if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
        code = 206;
        head['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
      }
      head['Content-Length'] = st.size ? end - start + 1 : 0;
      res.writeHead(code, head);
      if (req.method === 'HEAD' || !st.size) return res.end();
      const file = fs.createReadStream(full, { start, end });
      file.on('error', () => res.destroy());
      res.on('close', () => file.destroy());
      file.pipe(res);
    });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) return apiError(res, 500, 'Er ging iets mis op de server.');
  }
}).listen(PORT, () => console.log(`De muizen van Ename draait op http://localhost:${PORT} (gsm: /phone.html, kiosk: /kiosk.html)`));
