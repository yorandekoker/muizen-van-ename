// Kioskschermen (afgesplitst uit screens.js). Laad na screens.js.
// Stijl: dezelfde platte vectorwereld als de video's. De achtergrond is een gedimde scène,
// de inhoud staat altijd op een solide crème kaart of navy pill zodat alles leesbaar blijft.
const KPOST = ['Kabelpost', 'Receptpost', 'Luisterpost', 'Warm-koudpost', 'Kattenpost'];
const KBG = ['kabelpost', 'receptpost', 'luisterpost', 'warmkoud', 'kattenpost'];
const KSCHAT = ['lampje', 'receptboekje', 'muziekdoosje', 'kompas', 'sleutel'];
const KLIDW = ['het lampje', 'het receptboekje', 'het muziekdoosje', 'het kompas', 'de sleutel'];
const kImg = (name, cls, alt) => `<img class="${cls || ''}" src="img/ui/${name}" alt="${alt || ''}"${alt ? '' : ' aria-hidden="true"'} draggable="false">`;
const kSchat = (i, cls) => kImg(`schat_${KSCHAT[i]}.png`, cls || 'kx-schat', '');
const kScene = (bg, dim) => `<div class="kx-bg" style="background-image:url(img/ui/bg_${bg}_kiosk.jpg)"></div><div class="kx-veil ${dim || ''}"></div>`;

const kt = (top, text, cls, left) => `<h1 class="a kt ${cls || ''}" style="top:${top}px${left ? ';left:' + left + 'px' : ''}">${text}</h1>`;
const kd = (top, text, left, w) => `<p class="a kd" style="top:${top}px;${left ? 'left:' + left + 'px;' : ''}${w ? 'width:' + w + 'px' : ''}">${text}</p>`;
const kbtn = (label, act, left, top, cls) => `<button class="a kbtn ${cls || ''}" data-act="${act}" style="left:${left || 120}px;top:${top || 880}px">${label}<span class="kx-arrow" aria-hidden="true">›</span></button>`;
const klink = (label, act, left, top) => `<button class="a klink" data-act="${act}" style="left:${left}px;top:${top}px">${label}</button>`;
const kTitle = (text, left, top, cls) => `<h1 class="a kx-title ${cls || ''}" style="left:${left}px;top:${top}px">${text}</h1>`;
const kStep = (n, text, left, top, w, cls) => `<div class="a kx-step ${cls || ''}" style="left:${left}px;top:${top}px;width:${w}px"><b>${n}</b><span>${text}</span></div>`;

/* Video in een crème kader met een grote speelknop. De video speelt met geluid. */
const kVideo = (id, src, left, top, w, label, playLabel) =>
  `<div class="a kx-video" style="left:${left}px;top:${top}px;width:${w}px;height:${Math.round(w * 9 / 16)}px">` +
  `<video id="${id}" playsinline preload="auto" controlslist="nodownload noplaybackrate nofullscreen" disablepictureinpicture aria-label="${label}"><source src="${src}" type="video/mp4"></video>` +
  `<button class="kx-play" type="button" data-act="play_video" data-video="${id}" aria-label="${playLabel}"><span class="kx-play-ico" aria-hidden="true"></span><span class="kx-play-txt">${playLabel}</span></button>` +
  `<button class="kx-replay" type="button" data-act="replay_video" data-video="${id}" aria-label="Opnieuw afspelen"><span aria-hidden="true">↻</span> Opnieuw</button></div>`;

function kioskWelcome(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.active)) {
    return kScene('abdij') + kTitle('Welkom in het muizenhol!', 120, 140, 'big') +
      `<div class="a kx-card" style="left:120px;top:330px;width:780px;padding:40px 48px"><p class="kx-lead">Help de muizenfamilie hun vijf schatten terug te vinden.</p></div>` +
      kImg('familie.png', 'a kx-fam', 'De muizenfamilie') + kbtn('Verder', 'start', 120, 860);
  }
  const active = snapshot.active;
  return kScene('abdij') +
    kTitle('Speel mee met de muizen!', 120, 70) +
    `<div class="a kx-card kx-qrcard"><a class="qr-tap kx-qr" id="qrPhoneLink" href="#"><div id="qrCode" class="qr-code"></div></a>` +
    `<a class="qr-text kx-qrtext" id="qrTextLink" href="#">of open: <span id="qrUrlText"></span></a></div>` +
    kStep(1, 'Scan de QR-code met je gsm', 760, 220, 1040) +
    kStep(2, 'Kies een diertje op je gsm', 760, 340, 1040) +
    kStep(3, 'Tik hieronder op jouw diertje', 760, 460, 1040) +
    (active.length
      ? active.map((s, i) => {
        const animal = CONFIG.ANIMALS.find((entry) => entry.id === s.animal.id);
        const nm = animal ? animal.name : s.animal.name;
        const n = Array.isArray(s.found) ? s.found.length : 0;
        return `<button type="button" class="a kiosk-animal kx-animal" data-session="${s.id}" style="left:${760 + i % 3 * 360}px;top:${590 + Math.floor(i / 3) * 210}px"><span class="kx-animal-name">${nm}</span><span class="kx-animal-sub">${n} van 5 schatten</span></button>`;
      }).join('')
      : `<div class="a kx-card kx-wait" style="left:760px;top:600px;width:1040px">Nog geen gezin op pad. Scan de QR-code om te beginnen!</div>`) +
    kImg('muis_kind_blij.png', 'a kx-peek left', '');
}

/* legende: vijf rondjes, gevonden schatten vullen de eerste vrije plaats */
function legend(top, state, left, compact) {
  const found = state && state.found || [];
  left = left || 120;
  return `<div class="a kx-legend${compact ? ' compact' : ''}" style="left:${left}px;top:${top}px"><span class="kx-legend-lab">${compact ? '' : 'Gevonden schatten: '}<b>${found.length} van ${ITEMS.length}</b></span><div class="kx-dots">` +
    ITEMS.map((_, i) => {
      const n = found[i];
      return `<div class="kcircle kx-dot ${n ? 'on' : 'off'}" role="img" aria-label="${n ? ITEMS[n - 1].name + ' gevonden' : 'Nog niet gevonden'}">${n ? kSchat(n - 1, 'kx-dot-img') : '?'}</div>`;
    }).join('') + '</div></div>';
}

const KIOSK = {
  welkom: (snapshot) => kioskWelcome(snapshot),
  verhaal: () => kScene('nacht', 'dark') +
    kVideo('introVideo', 'animations/intro.mp4', 240, 90, 1440, 'Intro van het muizenverhaal', 'Speel het verhaal af') +
    `<button class="a intro-skip kx-skip" type="button" data-act="story_done">Verhaal overslaan ›</button>`,
  keuze: (_, state) => kScene('abdij') + kTitle('Welke schat zoeken we?', 120, 60) +
    `<div class="a kx-pill-sub" style="left:120px;top:190px">Tik op een schat om de opdracht te bekijken.</div>` +
    orderedItems(state).map((it, i) => {
      const idx = ITEMS.indexOf(it), item = idx + 1;
      const found = state && Array.isArray(state.found) && state.found.includes(item);
      return `<button type="button" class="a kcard ktile kx-tile${found ? ' is-found' : ''}" data-act="pick" data-item="${item}"${found ? ' disabled aria-label="' + it.name + ', al gevonden"' : ''} style="left:${120 + i * 344}px;top:290px">` +
        `<span class="kx-tile-glow" aria-hidden="true"></span>${kSchat(idx, 'kx-tile-img')}<span class="kx-tile-name">${it.name}</span><span class="kx-tag">${KPOST[idx]}</span>${found ? '<span class="kx-tick" aria-hidden="true">✓</span>' : ''}</button>`;
    }).join('') +
    legend(760, state) + kImg('muis_kind.png', 'a kx-peek right', ''),
  einde: () => kScene('muizenhol_schatten', 'warm') +
    kVideo('outroVideo', 'animations/outro.mp4', 120, 110, 1120, 'Slotverhaal van de muizen', 'Speel het slot af') +
    `<div class="a kx-card kx-side" style="left:1300px;top:110px;width:500px">` +
    `<div class="kx-badge ok">Hoera!</div><h2 class="kx-h2">De muizen zijn thuis!</h2><p class="kx-p">Alle vijf de schatten zijn terug. Bedankt, speurneuzen!</p>` +
    `<div class="kx-cheese"><span aria-hidden="true">🧀</span><p>Ga naar de <b>balie van het museum</b>. Daar wacht er iets lekkers op jullie.</p></div></div>` +
    kbtn('Terug naar het begin', 'home', 1300, 860, 'teal')
};
ITEMS.forEach((it, i) => {
  KIOSK['info' + (i + 1)] = (found, state) => {
    // opdr/res/leg/oei: het gezin is met de gsm op pad
    const stage = state && state.stage, onPhone = !!stage && stage !== 'info';
    const open = stage === 'res' || stage === 'leg';
    const top = kTitle(`${KPOST[i]}`, 120, 50);
    const head = `<div class="a kx-card kx-side" style="left:1300px;top:190px;width:500px">` +
      `<div class="kx-head">${kSchat(i, 'kx-head-img')}<div><span class="kx-small">We zoeken</span><h2 class="kx-h2">${it.name}</h2></div></div>`;
    // tabblad Uitleg / Kaart. Op de gsm bezig = standaard de kaart, zodat iedereen ziet waar ze naartoe moeten.
    const key = (i + 1) + (onPhone ? 'p' : 'i');
    const tab = window.kxTab && window.kxTab.key === key ? window.kxTab.tab : (onPhone ? 'kaart' : 'uitleg');
    const tabKnop = (id, label) => `<button type="button" data-kx-tab="${id}" data-kx-key="${key}" class="${tab === id ? 'on' : ''}">${label}</button>`;
    const tabs = `<div class="a kx-tabs" style="left:640px;top:78px;width:600px">${tabKnop('uitleg', 'Uitleg')}${i === 1 ? tabKnop('oma', 'Oma muis') : ''}${tabKnop('kaart', 'Kaart')}</div>`;
    const media = (playLabel) => tab === 'kaart'
      ? `<div class="a kx-map" style="left:120px;top:190px;width:1120px;height:630px">${Kaart.html({ doel: i + 1, found: state && state.found, mode: 'panel', zoom: 1 })}</div>`
      : tab === 'oma' ? kVideo('omaVideo', 'animations/post2_oma.mp4', 120, 190, 1120, 'Oma muis vertelt haar recept', 'Luister naar oma muis')
      : kVideo('postVideo', `animations/post${i + 1}_uitleg.mp4`, 120, 190, 1120, `Uitleg ${KPOST[i]}`, playLabel);
    if (onPhone) {
      return kScene(KBG[i]) + top + tabs + media('Bekijk de uitleg nog eens') +
        head + `<div class="kx-phone-cta"><div class="kx-phone" aria-hidden="true"><i></i></div><div><b>${open ? 'Bijna klaar!' : 'Ga verder op je telefoon'}</b><p>${open ? `Scan ${KLIDW[i]} met je gsm.` : `Wandel naar de ${KPOST[i].toLowerCase()}: het roze rondje op de kaart.`}</p></div></div>` +
        `<p class="kx-p small">Kistje open? Houd je telefoon tegen ${KLIDW[i]} en tik op de link. Kom daarna terug naar het muizenhol.</p></div>` +
        (stage === 'opdr' ? klink('‹ Kies een andere schat', 'back', 120, 940) : '');
    }
    return kScene(KBG[i]) + top + tabs + media('Speel de uitleg af') +
      head + kStep(1, 'Bekijk de uitleg', 0, 0, 0, 'inline') + kStep(2, 'Tik op <i>Naar de opdracht</i>', 0, 0, 0, 'inline') + kStep(3, 'Ga verder op je telefoon', 0, 0, 0, 'inline') + `</div>` +
      kbtn('Naar de opdracht', 'to_task', 1300, 820) + klink('‹ Kies een andere schat', 'back', 120, 940);
  };
  KIOSK['gevonden' + (i + 1)] = (f, state) => kScene('muizenhol', 'warm') +
    `<div class="a kx-burst" aria-hidden="true"></div>` +
    `<div class="a kx-found-ring">${kSchat(i, 'kx-found-img')}</div>` +
    `<div class="a kx-card kx-side" style="left:1080px;top:150px;width:720px">` +
    `<div class="kx-badge ok">Gevonden!</div><h2 class="kx-h2 big">Je vond ${KLIDW[i]}!</h2>` +
    `<p class="kx-p">De muizen zijn superblij. ${(state && state.found || []).length >= ITEMS.length ? 'Dat was de laatste schat!' : 'Kies nu de volgende schat.'}</p></div>` +
    legend(620, state, 1080, true) + kbtn((state && state.found || []).length >= ITEMS.length ? 'Naar het slot' : 'Kies de volgende schat', 'next', 1080, 860, 'ok') +
    kImg('muis_kind_blij.png', 'a kx-cheer', '');
});

/* tabblad Uitleg / Kaart op de kiosk: keuze onthouden en het scherm opnieuw tekenen */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-kx-tab]');
  if (!b) return;
  e.stopPropagation();
  window.kxTab = { key: b.dataset.kxKey, tab: b.dataset.kxTab };
  if (typeof kioskRerender === 'function') kioskRerender();
}, true);
