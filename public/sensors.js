/* Sensoren van de gsm voor post 4 (locatie) en post 5 (beweging). Alles met een testmodus (?test=1). */
const Sensors = (() => {
  let geoId = null, motionHandler = null, timer = null, levelTimer = null, last = null, testMode = false;
  const listeners = {};
  const rad = (d) => d * Math.PI / 180;
  const dist = (a, b, c, d) => { const R = 6371000, dp = rad(c - a), dl = rad(d - b); const x = Math.sin(dp / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dl / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* iPhone ondersteunt trillen niet */ } };

  /* Moet vanuit een tik van de gebruiker worden aangeroepen (iPhone vraagt dan toestemming). */
  async function request() {
    try { if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') await DeviceMotionEvent.requestPermission(); } catch (e) { /* geweigerd */ }
    try { navigator.geolocation && navigator.geolocation.getCurrentPosition(() => {}, () => {}, { enableHighAccuracy: true, timeout: 4000 }); } catch (e) { /* */ }
  }
  function needsPermission() { return typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function'; }

  /* Microfoon (post 5): meet hoe luid het is. */
  let micStream = null, micCtx = null, micTimer = null;
  function stopMic() {
    clearInterval(micTimer); micTimer = null;
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    if (micCtx) { try { micCtx.close(); } catch (e) { /* */ } }
    micStream = micCtx = null;
  }
  async function startMic(onRms, onDenied) {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      micCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (micCtx.state === 'suspended') await micCtx.resume();
      const an = micCtx.createAnalyser(); an.fftSize = 1024;
      micCtx.createMediaStreamSource(micStream).connect(an);
      const buf = new Float32Array(an.fftSize);
      micTimer = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        onRms(Math.sqrt(sum / buf.length));
      }, 100);
    } catch (e) { onDenied(); }
  }

  function stop() {
    if (geoId != null && navigator.geolocation) navigator.geolocation.clearWatch(geoId);
    if (motionHandler) removeEventListener('devicemotion', motionHandler);
    clearInterval(timer); clearInterval(levelTimer); levelTimer = null; clearInterval(statusTimer); statusTimer = null; stopMic(); statusMsg = ''; showStatus(); geoId = motionHandler = timer = null;
  }

  /* Korte melding onder de opdracht (bv. locatie niet toegestaan). */
  let statusMsg = '', statusTimer = null;
  function showStatus() {
    const el = document.getElementById('geostatus');
    if (el && el.textContent !== statusMsg) el.textContent = statusMsg;
  }
  function setStatus(msg) { statusMsg = msg; showStatus(); }

  /* Post 4: onLevel(0..1), onFound() */
  function startPost4(cfg, onLevel, onFound) {
    stop(); let hits = 0, done = false;
    /* Dichtbij verandert de thermometer sneller: zo zie je elke meter. */
    const feed = (m, acc) => {
      if (done) return; onLevel(Math.max(0, Math.min(1, 1 - Math.sqrt(Math.max(0, m) / cfg.rangeM))));
      hits = m <= cfg.foundM ? hits + 1 : 0;
      /* minder nauwkeurige gps: vraag een paar metingen meer voor we 'gevonden' zeggen */
      if (hits >= (acc > (cfg.maxAcc || 15) ? 5 : 3)) { done = true; onLevel(1); buzz([300, 100, 300]); onFound(); }
    };
    listeners.dist = feed;
    if (cfg.lat == null) return;
    if (!navigator.geolocation) { setStatus('Deze browser kan je locatie niet gebruiken. Probeer Safari of Chrome.'); return; }
    setStatus('Locatie zoeken... Tik op "Toestaan" als je telefoon erom vraagt.');
    statusTimer = setInterval(showStatus, 1000);
    /* watchPosition zelf vraagt automatisch om toestemming zodra de opdracht opent. */
    geoId = navigator.geolocation.watchPosition((p) => {
      const m = dist(p.coords.latitude, p.coords.longitude, cfg.lat, cfg.lng);
      const maxAcc = cfg.maxAcc || 15;
      const acc = p.coords.accuracy;
      if (acc > (cfg.maxAccFind || maxAcc)) {
        setStatus('Gps zoekt nog (±' + Math.round(acc) + ' m). Ga even weg van muren en bomen.');
        if (!done && acc <= 80) onLevel(Math.max(0, Math.min(.9, 1 - Math.sqrt(m / cfg.rangeM))));
        hits = 0; return;
      }
      setStatus('Nog ongeveer ' + Math.round(m) + ' m (gps ±' + Math.round(p.coords.accuracy) + ' m)' + (testMode ? ' | jij staat op ' + p.coords.latitude.toFixed(7) + ', ' + p.coords.longitude.toFixed(7) : ''));
      feed(m, acc);
    }, (err) => {
      if (err.code === 1) setStatus('Locatie is geweigerd. Tik op het slotje of de instellingen naast de webadresbalk, kies Locatie > Toestaan en laad de pagina opnieuw.');
      else if (err.code === 2) setStatus('Je locatie is niet beschikbaar. Zet de locatie (gps) van je telefoon aan.');
      else setStatus('Even geduld, de gps zoekt je positie... Sta buiten, niet onder een dak.');
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  }

  /* Post 5: onLevel(0..1), onFail(), onFinish() */
  function startPost5(cfg, onLevel, onFail, onFinish) {
    stop(); let ema = 0, over = 0, done = false, micLvl = 0, lastMove = 0; const t0 = cfg.startedAt || Date.now();
    const micMax = cfg.micMax || 0.025, micFloor = 0.006;
    startMic((rms) => { micLvl = micLvl * 0.4 + Math.max(0, Math.min(1, (rms - micFloor) / (micMax - micFloor))) * 0.6; },
      () => { statusTimer = statusTimer || setInterval(showStatus, 1000); setStatus('Microfoon staat uit. Zet hem aan voor de volle opdracht: tik naast de webadresbalk op Instellingen > Microfoon > Toestaan.'); });
    const feed = (a) => {
      if (done) return;
      ema = ema * 0.6 + a * 0.4; lastMove = Date.now();
    };
    /* Los van de bewegingssensor controleren, zodat ook alleen de microfoon je kan verraden. */
    const check = () => {
      if (done) return;
      if (Date.now() - lastMove > 400) ema *= 0.7;   /* sensor zwijgt: balk zakt weer */
      const lvl = Math.max(0, Math.min(1, Math.max(ema / cfg.noiseMax, micLvl))); onLevel(lvl);
      if (lvl > 0.8) buzz(60);
      over = lvl >= 0.95 ? over + 1 : 0;   /* door het afvlakken wordt exact 1 bijna nooit gehaald */
      if (over >= 2) { done = true; buzz([400]); onFail(); }
    };
    listeners.noise = feed;
    levelTimer = setInterval(check, 80);
    motionHandler = (e) => {
      const g = e.acceleration && e.acceleration.x != null ? e.acceleration : null;
      let a;
      if (g) a = Math.hypot(g.x || 0, g.y || 0, g.z || 0);
      else { const q = e.accelerationIncludingGravity; if (!q || q.x == null) return;   /* toestel zonder bewegingssensor */
        a = Math.abs(Math.hypot(q.x || 0, q.y || 0, q.z || 0) - 9.81); }
      feed(a);
    };
    addEventListener('devicemotion', motionHandler);
    const finish = () => { if (!done) { done = true; buzz([300, 100, 300]); onFinish(); } };
    listeners.finish = finish;
    if (cfg.endLat != null && navigator.geolocation) {
      let hits = 0;
      geoId = navigator.geolocation.watchPosition((p) => { hits = dist(p.coords.latitude, p.coords.longitude, cfg.endLat, cfg.endLng) <= cfg.endM ? hits + 1 : 0; if (hits >= 2) finish(); }, () => {}, { enableHighAccuracy: true, maximumAge: 1000 });
    } else {
      timer = setInterval(() => { if (Date.now() - t0 >= cfg.secondsIfNoEnd * 1000) { clearInterval(timer); finish(); } }, 500);
    }
  }

  /* Testpaneel (alleen met ?test=1): doet alsof de gsm beweegt of ergens staat. */
  function testPanel() {
    testMode = true;
    const d = document.createElement('div');
    d.id = 'testpanel';
    d.innerHTML = `<b>Test</b>
      <label for="tdist">Afstand tot voorwerp <output id="tdo">80 m</output></label>
      <input id="tdist" type="range" min="0" max="80" value="80">
      <label for="tshake">Beweging <output id="tso">0</output></label>
      <input id="tshake" type="range" min="0" max="8" step="0.5" value="0">
      <button id="tfin" type="button">Pad klaar</button>`;
    document.body.appendChild(d);
    d.querySelector('#tdist').oninput = (e) => { d.querySelector('#tdo').textContent = e.target.value + ' m'; listeners.dist && listeners.dist(Number(e.target.value)); };
    d.querySelector('#tshake').oninput = (e) => { d.querySelector('#tso').textContent = e.target.value; };
    d.querySelector('#tfin').onclick = () => listeners.finish && listeners.finish();
    setInterval(() => listeners.noise && listeners.noise(Number(d.querySelector('#tshake').value)), 100);
  }
  return { request, needsPermission, startPost4, startPost5, stop, testPanel, _listeners: listeners };
})();