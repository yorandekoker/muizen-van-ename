'use strict';
const app = document.getElementById('scanApp');
const testMode = new URLSearchParams(location.search).get('test') === '1';
const storage = testMode ? sessionStorage : localStorage;
const sessionKey = 'ename.sid';
const token = new URLSearchParams(location.search).get('t') || '';
const params = new URLSearchParams(location.search);
const TREASURES = ['lampje', 'receptboekje', 'muziekdoosje', 'kompas', 'sleutel'];
const THE = ['het lampje', 'het receptboekje', 'het muziekdoosje', 'het kompas', 'de sleutel'];
let sid = null, active = [], message = '', codeOpen = params.get('code') === '1', busy = false, pendingCredentials = null;

try { sid = storage.getItem(sessionKey); } catch (_) { sid = null; }
async function request(url, data) {
  let response;
  try { response = await fetch(url, data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  } : { cache: 'no-store' }); } catch (_) { throw new Error('De verbinding is even weg. Probeer het zo opnieuw.'); }
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error || 'De server is tijdelijk niet bereikbaar.'), { status: response.status });
  return result;
}
function saveSid(value) {
  sid = value;
  try { storage.setItem(sessionKey, value); } catch (_) { message = 'Deze browser kan de spelsessie niet bewaren.'; }
}
const backUrl = () => `phone.html${testMode ? '?test=1' : ''}`;
/* Overstap na een geslaagde scan: eerst duidelijk tonen wat er gevonden is. */
function renderFound(n) {
  const i = Math.max(1, Math.min(5, n || 1)) - 1;
  app.innerHTML = `<div class="scan-found" role="status"><div class="treasure-glow"><img src="img/ui/schat_${TREASURES[i]}.png" width="130" height="130" alt=""></div>
    <h1>Je vond ${THE[i]}!</h1><p class="scan-message">Ga terug naar het muizenhol en kijk naar het grote scherm.</p>
    <a class="scan-button" href="${backUrl()}" style="display:flex;align-items:center;justify-content:center;text-decoration:none">Verder</a></div>`;
  setTimeout(() => location.replace(backUrl()), 4000);
}
function render() {
  const buttons = testMode && sid
    ? `<section class="scan-simulate"><h2>Testmodus</h2>${CONFIG.ITEMS.map((item) => `<button type="button" class="scan-button" data-token="${item.token}">Simuleer scan: ${item.name}</button>`).join('')}</section>`
    : '';
  const animals = !sid && active.length
    ? `<h2>Welk diertje ben jij?</h2><div class="scan-animals">${active.map((entry) => `<button type="button" class="animal-choice" data-animal="${entry.animal.id}"><span class="animal-circle">${entry.animal.name}</span></button>`).join('')}</div>`
    : '';
  const noAnimals = !sid && !active.length
    ? '<p>Er zijn geen actieve diertjes. Start eerst een gezin via de QR-code op het scherm in het muizenhol.</p>'
    : '';
  app.innerHTML = `<h1>${codeOpen ? 'Typ de code' : 'Schat scannen'}</h1><p class="scan-message" role="status">${message || (codeOpen ? 'Kan je gsm niet scannen? Typ de code van 4 tekens die op de schat staat.' : 'Hou je gsm tegen het rondje op de schat.')}</p>${animals}${noAnimals}${buttons}
    <button class="scan-code-link" type="button" data-code-open>${codeOpen ? 'Code verbergen' : 'Lukt scannen niet? Typ de code'}</button>
    ${codeOpen ? '<form class="scan-code-form"><label for="reserveCode">Code van de schat</label><input id="reserveCode" name="code" maxlength="4" autocomplete="one-time-code"><button class="scan-button" type="submit">Code gebruiken</button></form>' : ''}
    <p class="scan-back"><a href="${backUrl()}">‹ Terug naar het spel</a></p>`;
}
async function loadActive() {
  try {
    const result = await request('/api/sessions');
    active = result.active;
    if (!active.length) message = 'Er zijn geen actieve diertjes om aan te koppelen.';
  } catch (error) { message = error.message; }
  render();
}
async function scanWithSession(credentials) {
  if (!sid || busy) return;
  busy = true;
  message = 'Even kijken…';
  render();
  try {
    const result = await request(`/api/sessions/${sid}/scan`, credentials);
    renderFound(result && result.state && result.state.item);
  } catch (error) {
    message = error.message;
    busy = false;
    if (error.status === 404) {   /* oud spel op deze gsm: opnieuw het diertje laten kiezen */
      sid = null; pendingCredentials = credentials;
      try { storage.removeItem(sessionKey); } catch (_) { /* geen opslag */ }
      message = 'Kies jullie diertje, dan telt de schat mee.';
      return loadActive();
    }
    render();
  }
}
async function attachAndScan(animalId, credentials) {
  try {
    const session = await request('/api/sessions/claim', { animal: animalId });
    saveSid(session.id);
    await scanWithSession(credentials);
  } catch (error) {
    message = error.message;
    await loadActive();
  }
}

app.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-code-open')) { codeOpen = !codeOpen; render(); return; }
  if (button.dataset.animal) {
    await attachAndScan(button.dataset.animal, pendingCredentials || (token ? { token } : {}));
    return;
  }
  if (button.dataset.token) { await scanWithSession({ token: button.dataset.token }); }
});
app.addEventListener('submit', async (event) => {
  if (!event.target.matches('.scan-code-form')) return;
  event.preventDefault();
  const code = new FormData(event.target).get('code');
  if (!String(code || '').trim()) { message = 'Vul de code van de schat in.'; render(); return; }
  if (sid) await scanWithSession({ code });
  else {
    pendingCredentials = { code: String(code).trim() };
    message = 'Kies eerst het diertje dat bij jouw gezin hoort.';
    await loadActive();
  }
});

if (sid) {
  if (!token) { if (!codeOpen) message = 'Deze scan is niet herkend. Typ de code die op de schat staat.'; render(); }
  else scanWithSession({ token });
} else {
  if (token) message = 'Kies jullie diertje, dan telt de schat mee.';
  else if (!codeOpen) message = 'Deze scan is niet herkend. Typ de code die op de schat staat.';
  loadActive();
}
