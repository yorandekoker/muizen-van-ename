'use strict';
const app = document.getElementById('scanApp');
const testMode = new URLSearchParams(location.search).get('test') === '1';
const storage = testMode ? sessionStorage : localStorage;
const sessionKey = 'ename.sid';
const token = new URLSearchParams(location.search).get('t') || '';
let sid = null, active = [], message = '', codeOpen = false, busy = false, pendingCredentials = null;

try { sid = storage.getItem(sessionKey); } catch (_) { sid = null; }
async function request(url, data) {
  const response = await fetch(url, data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  } : { cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'De server is tijdelijk niet bereikbaar.');
  return result;
}
function saveSid(value) {
  sid = value;
  try { storage.setItem(sessionKey, value); } catch (_) { message = 'Deze browser kan de spelsessie niet bewaren.'; }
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
  app.innerHTML = `<h1>Voorwerp scannen</h1><p class="scan-message" role="status">${message || 'Houd je gsm bij het voorwerp.'}</p>${animals}${noAnimals}${buttons}
    <button class="scan-code-link" type="button" data-code-open>${codeOpen ? 'Reservecode' : 'Lukt scannen niet?'}</button>
    ${codeOpen ? '<form class="scan-code-form"><label for="reserveCode">Voer de reservecode in</label><input id="reserveCode" name="code" maxlength="4" autocomplete="one-time-code"><button class="scan-button" type="submit">Code gebruiken</button></form>' : ''}
    <p class="scan-back"><a href="phone.html${testMode ? '?test=1' : ''}">Terug naar het spel</a></p>`;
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
    await request(`/api/sessions/${sid}/scan`, credentials);
    location.replace(`phone.html${testMode ? '?test=1' : ''}`);
  } catch (error) {
    message = error.message;
    busy = false;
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
  if (!String(code || '').trim()) { message = 'Vul de reservecode in.'; render(); return; }
  if (sid) await scanWithSession({ code });
  else {
    pendingCredentials = { code: String(code).trim() };
    message = 'Kies eerst het diertje dat bij jouw gezin hoort.';
    await loadActive();
  }
});

if (sid) {
  if (!token) { message = 'Deze scan is niet herkend. Probeer de reservecode.'; render(); }
  else scanWithSession({ token });
} else {
  if (!token) message = 'Deze scan is niet herkend. Probeer de reservecode.';
  loadActive();
}
