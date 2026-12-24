/* Pagina voor de gsm: een gezin kiest een diertje en bestuurt alleen de eigen sessie. */
'use strict';
const pEl = document.getElementById('pscreen');
const KEY = 'ename.sid';
const testMode = new URLSearchParams(location.search).get('test') === '1';
const storage = testMode ? sessionStorage : localStorage;
let sid = null, state = null, ctx = { free: null }, es = null, sensorKey = '', permAsked = false;
let lastJson = '', fetching = false, p5Start = 0, p5Timer = null;

try { sid = storage.getItem(KEY); } catch (_) { sid = null; }
function saveSid(value) {
  sid = value;
  try { value ? storage.setItem(KEY, value) : storage.removeItem(KEY); } catch (_) { ctx.error = 'Deze browser kan de spelsessie niet bewaren.'; }
}
async function request(url, data) {
  const response = await fetch(url, data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  } : { cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || 'De server is tijdelijk niet bereikbaar.');
    error.status = response.status;
    throw error;
  }
  return result;
}
function setFeedback(message) {
  const old = pEl.querySelector('.api-feedback');
  if (old) old.remove();
  if (!message) return;
  const note = document.createElement('div');
  note.className = 'api-feedback';
  note.setAttribute('role', 'status');
  note.textContent = message;
  pEl.appendChild(note);
}
function render() {
  const id = Flow.view(state).p, screen = PHONE[id];
  document.getElementById('pbox').className = 'full' + (screen.tone ? ' ' + screen.tone : '');
  pEl.className = 'screen clean-phone' + (state && state.stage === 'opdr' ? ' has-phone-return' : '') + (screen.tone ? ' ' + screen.tone : '');
  let body = typeof screen.body === 'function' ? screen.body(state || {}, ctx) : screen.body;
  if (sid && state) body += phoneProgress(state);
  if (state && state.stage === 'opdr') {
    body += `<button class="a link phone-return-link" type="button" data-act="back_to_info">Terug naar de kaart en uitleg</button>`;
  }
  if (testMode && state && state.stage === 'opdr') {
    body += `<div class="phone-temp-actions"><button class="tmpbtn" type="button" data-act="back">&lt; Terug</button><button class="tmpbtn" type="button" data-act="solve">Opdracht voltooien</button></div>`;
  }
  if (testMode && state && state.stage === 'leg') body += `<button class="a btn" data-act="open_scan">Test: open scanscherm</button>`;
  if (state && state.stage === 'opdr' && state.item >= 4 && Sensors.needsPermission() && !permAsked) body += `<button class="a btn perm" data-act="perm">&gt; Sensoren toestaan</button>`;
  pEl.innerHTML = `<div class="phone-body">${body}</div>`;
  if (ctx.error) setFeedback(ctx.error);
  syncSensors();
}

function syncSensors() {
  const key = state && state.stage === 'opdr' && state.item >= 4 ? 'p' + state.item : '';
  if (key === sensorKey) { tickPost5(); return; }
  sensorKey = key; Sensors.stop();
  clearInterval(p5Timer); p5Timer = null;
  if (key === 'p5') { p5Start = Date.now(); p5Timer = setInterval(tickPost5, 250); tickPost5(); }
  if (key === 'p4') Sensors.startPost4(CONFIG.POST4, (lvl) => {
    const fill = document.getElementById('thfill');
    if (fill) { fill.setAttribute('y', 312 - 282 * lvl); fill.setAttribute('height', 282 * lvl); }
  }, () => sendAct('solve', 4));
  if (key === 'p5') Sensors.startPost5(CONFIG.POST5, (lvl) => {
    const noise = document.getElementById('noise');
    if (noise) noise.style.width = Math.round(lvl * 100) + '%';
  }, () => sendAct('fail', 5), () => sendAct('solve', 5));
}

/* Post 5: zichtbare aftelklok (zelfde duur als CONFIG.POST5.secondsIfNoEnd). */
function tickPost5() {
  const el = document.getElementById('p5time');
  if (!el || !p5Start) return;
  const total = CONFIG.POST5.secondsIfNoEnd || 60;
  const left = Math.max(0, total - (Date.now() - p5Start) / 1000);
  const s = Math.ceil(left);
  el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const ring = el.parentElement;
  if (ring) ring.style.setProperty('--left', (left / total * 100).toFixed(1) + '%');
}

function closeStream() { if (es) { es.close(); es = null; } }
function setState(next) {
  const serialized = JSON.stringify(next);
  if (serialized === lastJson) {
    if (ctx.error) { ctx.error = ''; render(); }
    return;
  }
  lastJson = serialized;
  if (next === null && sid) {
    saveSid(null); closeStream(); state = null;
    ctx = { free: null, message: 'Je sessie is verlopen. Kies opnieuw een diertje.' };
    refreshChoices();
    return;
  }
  state = next;
  ctx.error = '';
  render();
}
function openStream() {
  closeStream();
  if (!sid) return;
  es = new EventSource(`/api/sessions/${sid}/stream`);
  es.onmessage = (event) => setState(JSON.parse(event.data));
}
async function refreshChoices() {
  if (sid || fetching) return;
  fetching = true;
  try {
    const result = await request('/api/sessions');
    ctx.free = result.free;
    ctx.error = '';
  } catch (error) { ctx.error = error.message; }
  fetching = false;
  if (!sid) render();
}
async function loadSession() {
  if (!sid) return refreshChoices();
  try {
    const current = await request(`/api/sessions/${sid}`);
    openStream();
    setState(current);
  } catch (error) {
    if (error.status === 404) {
      saveSid(null);
      ctx = { free: null, message: 'Je sessie is verlopen. Kies opnieuw een diertje.' };
      return refreshChoices();
    }
    ctx.error = error.message;
    render();
  }
}
async function sendAct(type, item) {
  if (!sid) return;
  try {
    const result = await request(`/api/sessions/${sid}/action`, { type, item });
    if (result && result.stage) setState(result);
  } catch (error) { ctx.error = error.message; render(); }
}

pEl.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-act]');
  if (!button || button.disabled) return;
  const action = button.dataset.act;
  if (action === 'choose_animal') {
    try {
      const session = await request('/api/sessions', { animal: button.dataset.animal });
      saveSid(session.id);
      ctx = {};
      openStream();
      setState(session);
    } catch (error) {
      ctx = { error: error.message, free: null };
      await refreshChoices();
    }
    return;
  }
  if (action === 'perm') { permAsked = true; await Sensors.request(); render(); return; }
  if (action === 'open_code') {
    location.href = `scan.html?code=1${testMode ? '&test=1' : ''}`;
    return;
  }
  if (action === 'open_scan') {
    location.href = `scan.html${testMode ? '?test=1' : ''}`;
    return;
  }
  if (action === 'restart') {
    await sendAct('restart');
    saveSid(null); closeStream(); state = null; lastJson = '';
    ctx = { free: null };
    await refreshChoices();
    return;
  }
  if (action === 'to_task' && state && state.item >= 4) { permAsked = true; Sensors.request(); }
  sendAct(action, button.dataset.item ? Number(button.dataset.item) : state && state.item);
});

function fit() {
  const box = document.getElementById('pbox').getBoundingClientRect();
  const viewport = window.visualViewport;
  const width = viewport ? viewport.width : box.width;
  const height = viewport ? viewport.height : box.height;
  pEl.style.transform = `scale(${Math.min(width / 390, height / 844)})`;
}
addEventListener('resize', fit);
if (window.visualViewport) visualViewport.addEventListener('resize', fit);
if (testMode) Sensors.testPanel();
setInterval(async () => {
  if (!sid) return refreshChoices();
  try {
    const response = await fetch(`/api/sessions/${sid}`, { cache: 'no-store' });
    if (response.status === 404) { setState(null); return; }
    if (!response.ok) {
      const result = await response.json();
      ctx.error = result.error || 'De verbinding is tijdelijk onderbroken.';
      render();
      return;
    }
    setState(await response.json());
  } catch (_) {
    ctx.error = 'De verbinding is tijdelijk onderbroken. Er wordt opnieuw geprobeerd.';
    render();
  }
}, 2500);
fit(); render(); loadSession();
