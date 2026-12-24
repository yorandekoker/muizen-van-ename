/* Pagina voor het scherm in het muizenhol (Raspberry Pi, volledig scherm). */
'use strict';
const kEl = document.getElementById('kscreen');
const testMode = new URLSearchParams(location.search).get('test') === '1';
let snapshot = null, idleTimer = null, lastJson = '';

async function request(url, data) {
  let response;
  try {
    response = await fetch(url, data ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    } : { cache: 'no-store' });
  } catch (_) { throw Object.assign(new Error('De verbinding is even weg. We proberen het opnieuw…'), { net: true }); }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'De server is tijdelijk niet bereikbaar.');
  return result;
}
let errorTimer = null;
function hideError() { clearTimeout(errorTimer); const note = kEl.querySelector('.kiosk-error'); if (note) note.remove(); }
/* net = verbinding weg: blijft staan tot ze terug is. Andere meldingen verdwijnen na 5 seconden. */
function showError(message, net) {
  clearTimeout(errorTimer);
  if (!net) errorTimer = setTimeout(hideError, 5000);
  let note = kEl.querySelector('.kiosk-error');
  if (!note) {
    note = document.createElement('div');
    note.className = 'kiosk-error';
    note.setAttribute('role', 'status');
    kEl.appendChild(note);
  }
  note.textContent = message;
  note.dataset.net = net ? '1' : '';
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
let lastHtml = '';
function render() {
  const session = snapshot && snapshot.selected;
  const id = session ? Flow.view(session).k : 'welkom';
  document.getElementById('kbox').className = 'full kfull kx-' + id.replace(/\d+$/, '');
  kEl.className = 'kscreen kx-' + id.replace(/\d+$/, '');
  const found = new Set((session && session.found || []).map((n) => ITEMS[n - 1].id));
  const html = id === 'welkom'
    ? KIOSK.welkom(snapshot || { active: [] }, testMode)
    : KIOSK[id](found, session, testMode);
  // zelfde scherm = niet opnieuw tekenen, zodat een lopende video niet stopt
  if (html === lastHtml) { syncIdle(); return; }
  lastHtml = html;
  kEl.querySelectorAll('video').forEach((v) => { v.pause(); v.innerHTML = ''; v.load(); });   // oude video's loslaten
  kEl.innerHTML = html;
  if (id === 'welkom') renderQr();
  autoPlay();
  syncIdle();
}
/* Video's spelen met geluid. Na een eerdere tik op de kiosk mag de browser meestal meteen starten;
   lukt dat niet, dan blijft de grote speelknop staan. */
function kioskRerender() { lastHtml = ''; render(); }
function videoBox(video) { return video && video.closest('.kx-video'); }
async function playVideo(video) {
  if (!video) return;
  const box = videoBox(video);
  video.muted = false;
  try {
    await video.play();
    if (box) box.classList.add('is-playing');
  } catch (_) { if (box) box.classList.remove('is-playing'); }
}
function autoPlay() {
  const video = kEl.querySelector('.kx-video video');
  if (video) playVideo(video);
}
function videoPlaying() {
  const video = kEl.querySelector('.kx-video video');
  return !!(video && !video.paused && !video.ended);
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
  if (!session || session.stage === 'verhaal' || session.stage === 'einde' || videoPlaying()) { clearIdle(); return; }
  if (idleTimer) return;
  idleTimer = setTimeout(async () => {
    idleTimer = null;
    try { setState(await request('/api/kiosk/home', {})); }
    catch (error) { showError(error.message, error.net); syncIdle(); }
  }, session.stage === 'keuze' || session.stage === 'gev' ? CONFIG.KIOSK_IDLE_MS : CONFIG.KIOSK_IDLE_INFO_MS);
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
    catch (error) { showError(error.message, error.net); }
    return;
  }
  if (button.dataset.act === 'play_video' || button.dataset.act === 'replay_video') {
    const video = document.getElementById(button.dataset.video);
    if (video && button.dataset.act === 'replay_video') video.currentTime = 0;
    await playVideo(video);
    clearIdle();
    return;
  }
  if (button.dataset.act === 'home') {
    try { setState(await request('/api/kiosk/home', {})); }
    catch (error) { showError(error.message, error.net); }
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
  } catch (error) { showError(error.message, error.net); }
});
kEl.addEventListener('ended', async (event) => {
  const box = videoBox(event.target);
  if (box) { box.classList.remove('is-playing'); box.classList.add('is-ended'); }
  syncIdle();
  if (event.target.id !== 'introVideo') return;
  const session = selectedSession();
  if (!session || session.stage !== 'verhaal') return;
  try { setState(await request('/api/kiosk/action', { id: session.id, type: 'story_done' })); }
  catch (error) { showError(error.message, error.net); }
}, true);
kEl.addEventListener('pause', (event) => {
  const box = videoBox(event.target);
  if (box && !event.target.ended) box.classList.remove('is-playing');
  syncIdle();
}, true);
kEl.addEventListener('play', (event) => {
  const box = videoBox(event.target);
  if (box) { box.classList.add('is-playing'); box.classList.remove('is-ended'); }
  clearIdle();
}, true);

function fit() {
  const box = document.getElementById('kbox').getBoundingClientRect();
  const k = Math.min(box.width / 1920, box.height / 1080) || 1;
  kEl.style.transform = `scale(${k})`;
  /* overschot rond het 16:9-vlak: daar loopt de achtergrond gewoon door */
  kEl.style.setProperty('--rx', Math.max(0, (box.width / k - 1920) / 2) + 'px');
  kEl.style.setProperty('--ry', Math.max(0, (box.height / k - 1080) / 2) + 'px');
}
const resizeObserver = new ResizeObserver(fit);
resizeObserver.observe(document.getElementById('kbox'));
addEventListener('resize', fit);
if (window.visualViewport) visualViewport.addEventListener('resize', fit);
fit(); render();
const es = new EventSource('/api/kiosk/stream');
es.onmessage = (event) => setState(JSON.parse(event.data));
setInterval(() => request('/api/kiosk').then((next) => {
  const note = kEl.querySelector('.kiosk-error');
  if (note && note.dataset.net) hideError();
  setState(next);
}).catch((error) => showError(error.message, true)), 1500);
