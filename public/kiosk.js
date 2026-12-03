/* Pagina voor het scherm in het muizenhol (Raspberry Pi, volledig scherm). */
'use strict';
const kEl = document.getElementById('kscreen');
const testMode = new URLSearchParams(location.search).get('test') === '1';
let snapshot = null, idleTimer = null, lastJson = '';

async function request(url, data) {
  const response = await fetch(url, data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  } : { cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'De server is tijdelijk niet bereikbaar.');
  return result;
}
function showError(message) {
  let note = kEl.querySelector('.kiosk-error');
  if (!note) {
    note = document.createElement('div');
    note.className = 'kiosk-error';
    note.setAttribute('role', 'status');
    kEl.appendChild(note);
  }
  note.textContent = message;
}
function showNotice(message) {
  const overlay = document.createElement('div');
  overlay.className = 'kiosk-notice-overlay';
  overlay.innerHTML = `<section class="kiosk-notice" role="alertdialog" aria-modal="true" aria-labelledby="kioskNoticeTitle"><h2 id="kioskNoticeTitle">Even wachten</h2><p></p><button type="button" data-act="close_notice">Begrepen</button></section>`;
  overlay.querySelector('p').textContent = message;
  kEl.appendChild(overlay);
  overlay.querySelector('button').focus();
}
function closeNotice() {
  const overlay = kEl.querySelector('.kiosk-notice-overlay');
  if (overlay) overlay.remove();
}
function render() {
  const session = snapshot && snapshot.selected;
  const id = session ? Flow.view(session).k : 'welkom';
  document.getElementById('kbox').className = 'full kfull' + (id.startsWith('gevonden') ? ' ok' : '');
  kEl.className = 'kscreen' + (id.startsWith('gevonden') ? ' ok' : '');
  const found = new Set((session && session.found || []).map((n) => ITEMS[n - 1].id));
  kEl.innerHTML = id === 'welkom'
    ? KIOSK.welkom(snapshot || { active: [] }, testMode)
    : KIOSK[id](found, session, testMode);
  if (id === 'welkom') renderQr();
  syncIdle();
}
function renderQr() {
  const url = `${location.origin}/phone.html${testMode ? '?test=1' : ''}`;
  const link = document.getElementById('qrPhoneLink');
  const textLink = document.getElementById('qrTextLink');
  const label = document.getElementById('qrUrlText');
  const qrTarget = document.getElementById('qrCode');
  if (!link || !textLink || !qrTarget) return;
  link.href = textLink.href = url;
  if (testMode) { link.target = textLink.target = '_blank'; link.rel = textLink.rel = 'noopener'; }
  if (label) label.textContent = url;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  qrTarget.innerHTML = qr.createSvgTag(4, 0);
}
function setState(next) {
  const serialized = JSON.stringify(next);
  if (serialized === lastJson) return;
  lastJson = serialized;
  snapshot = next;
  render();
}
function selectedSession() { return snapshot && snapshot.selected; }
function clearIdle() { clearTimeout(idleTimer); idleTimer = null; }
function syncIdle() {
  const session = selectedSession();
  if (!session || session.stage === 'verhaal' || session.stage === 'einde') { clearIdle(); return; }
  if (idleTimer) return;
  idleTimer = setTimeout(async () => {
    idleTimer = null;
    try { setState(await request('/api/kiosk/home', {})); }
    catch (error) { showError(error.message); syncIdle(); }
  }, CONFIG.KIOSK_IDLE_MS);
}
function kioskTouched() {
  const session = selectedSession();
  if (!session || session.stage === 'verhaal' || session.stage === 'einde') return;
  clearIdle();
  syncIdle();
}
document.addEventListener('pointerdown', kioskTouched);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { closeNotice(); return; }
  if (event.key === 'Enter' || event.key === ' ') kioskTouched();
});

kEl.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-act], [data-session]');
  if (!button || button.disabled) return;
  if (button.dataset.act === 'close_notice') { closeNotice(); return; }
  if (button.dataset.act === 'continue') {
    const active = snapshot && snapshot.active || [];
    showNotice(active.length
      ? 'Tik op het diertje van jouw gezin om verder te gaan.'
      : 'Registreer eerst een gezin: scan de QR-code met je gsm en kies een diertje.');
    return;
  }
  if (button.dataset.session) {
    try { setState(await request('/api/kiosk/select', { id: button.dataset.session })); }
    catch (error) { showError(error.message); }
    return;
  }
  if (button.dataset.act === 'play_intro') {
    const video = document.getElementById('introVideo');
    if (video) {
      try {
        await video.play();
        button.classList.add('is-playing');
        setTimeout(() => { button.hidden = true; }, 320);
      } catch (_) { button.classList.remove('is-playing'); }
    }
    return;
  }
  if (button.dataset.act === 'home') {
    try { setState(await request('/api/kiosk/home', {})); }
    catch (error) { showError(error.message); }
    return;
  }
  const session = selectedSession();
  if (!session) return;
  try {
    setState(await request('/api/kiosk/action', {
      id: session.id,
      type: button.dataset.act,
      item: button.dataset.item ? Number(button.dataset.item) : undefined
    }));
  } catch (error) { showError(error.message); }
});
kEl.addEventListener('ended', async (event) => {
  if (event.target.id !== 'introVideo') return;
  const session = selectedSession();
  if (!session || session.stage !== 'verhaal') return;
  try { setState(await request('/api/kiosk/action', { id: session.id, type: 'story_done' })); }
  catch (error) { showError(error.message); }
}, true);

function fit() {
  const box = document.getElementById('kbox').getBoundingClientRect();
  kEl.style.transform = `scale(${Math.min(box.width / 1920, box.height / 1080)})`;
}
const resizeObserver = new ResizeObserver(fit);
resizeObserver.observe(document.getElementById('kbox'));
addEventListener('resize', fit);
if (window.visualViewport) visualViewport.addEventListener('resize', fit);
fit(); render();
const es = new EventSource('/api/kiosk/stream');
es.onmessage = (event) => setState(JSON.parse(event.data));
setInterval(() => request('/api/kiosk').then(setState).catch((error) => showError(error.message)), 1500);
