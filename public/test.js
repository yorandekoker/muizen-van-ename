'use strict';
const sessionBox = document.getElementById('testSessions');
const itemBox = document.getElementById('testItems');
const messageBox = document.getElementById('testMessage');
const sessionKey = 'ename.sid';

async function request(url, data) {
  const target = `${url}${url.includes('?') ? '&' : '?'}test=1`;
  const response = await fetch(target, data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  } : { cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'De server is tijdelijk niet bereikbaar.');
  return result;
}
function setMessage(text) { messageBox.textContent = text || ''; }
function scanUrl(token) { return `${location.origin}/scan.html?t=${encodeURIComponent(token)}&test=1`; }
function renderItems() {
  itemBox.innerHTML = `<div class="test-item-grid">${CONFIG.ITEMS.map((item) => `<article class="test-item"><h3>${item.name}</h3><p>Reservecode: <b>${item.reserveCode}</b></p><p>Token: <code>${item.token}</code></p><a href="${scanUrl(item.token)}" target="_blank" rel="noopener">Volledige scanlink</a></article>`).join('')}</div>`;
}
function renderSessions(sessions) {
  if (!sessions.length) {
    sessionBox.innerHTML = '<p>Er zijn geen actieve gezinnen.</p>';
    return;
  }
  sessionBox.innerHTML = sessions.map((session) => {
    const animal = session.animal.name;
    const found = session.found.map((n) => CONFIG.ITEMS[n - 1].name).join(', ') || 'Nog niets';
    const order = session.order.map((n) => CONFIG.ITEMS[n - 1].name).join(' → ');
    const scans = CONFIG.ITEMS.map((item) => `<div class="test-scan"><button type="button" data-session="${session.id}" data-token="${item.token}">Scan ${item.name}</button><a href="${scanUrl(item.token)}" target="_blank" rel="noopener">Volledige scanlink</a></div>`).join('');
    return `<article class="test-session"><h2>${animal}</h2><p>Stap: <b>${session.stage}</b></p><p>Gevonden: ${found}</p><p>Volgorde: ${order}</p><div class="test-scan-list">${scans}</div><button type="button" class="expire-session" data-expire="${session.id}">Laat gezin verlopen</button></article>`;
  }).join('');
}
async function refresh() {
  try {
    const result = await request('/api/test/state');
    renderSessions(result.sessions);
    renderItems();
    setMessage('');
  } catch (error) { setMessage(error.message); }
}
document.addEventListener('click', async (event) => {
  const scan = event.target.closest('[data-session][data-token]');
  const expire = event.target.closest('[data-expire]');
  if (scan) {
    try {
      sessionStorage.setItem(sessionKey, scan.dataset.session);
      location.href = scanUrl(scan.dataset.token);
    } catch (error) { setMessage('Kan sessie niet bewaren in deze tab.'); }
    return;
  }
  if (expire) {
    try { await request('/api/test/expire', { id: expire.dataset.expire }); await refresh(); }
    catch (error) { setMessage(error.message); }
  }
});
document.getElementById('refreshTest').addEventListener('click', refresh);
document.getElementById('resetTest').addEventListener('click', async () => {
  try { await request('/api/test/reset', {}); await refresh(); }
  catch (error) { setMessage(error.message); }
});
renderItems();
refresh();
setInterval(refresh, 2000);
