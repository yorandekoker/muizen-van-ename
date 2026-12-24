/* De muizen van Ename — schermen (alleen layout en knoppen, geen sensoren of logica).
   Alle maten volgen de Figma-schermen van 390 x 844. Elk scherm staat hieronder als een lijst met absoluut geplaatste onderdelen. */
'use strict';

const INK = '#2A4F69';

/* ---------- illustraties ---------- */
function mouseInner(sad) {
  const mouth = sad
    ? `<path d="M86 108 Q100 97 114 108" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<path d="M84 102 Q100 114 116 102" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  return `<path d="M132 196 C178 206 198 160 172 140" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="100" cy="150" rx="52" ry="62" fill="#D9D7CE" stroke="${INK}" stroke-width="4"/>
<ellipse cx="100" cy="158" rx="30" ry="42" fill="#F4F2ED"/>
<ellipse cx="47" cy="158" rx="12" ry="30" transform="rotate(8 47 158)" fill="#D9D7CE" stroke="${INK}" stroke-width="3.5"/><ellipse cx="153" cy="158" rx="12" ry="30" transform="rotate(-8 153 158)" fill="#D9D7CE" stroke="${INK}" stroke-width="3.5"/>
<circle cx="52" cy="40" r="30" fill="#D9D7CE" stroke="${INK}" stroke-width="4"/><circle cx="52" cy="40" r="18" fill="#EDD1C7"/>
<circle cx="148" cy="40" r="30" fill="#D9D7CE" stroke="${INK}" stroke-width="4"/><circle cx="148" cy="40" r="18" fill="#EDD1C7"/>
<ellipse cx="100" cy="82" rx="56" ry="48" fill="#D9D7CE" stroke="${INK}" stroke-width="4"/>
<circle cx="80" cy="76" r="4.5" fill="${INK}"/><circle cx="120" cy="76" r="4.5" fill="${INK}"/>
<ellipse cx="100" cy="92" rx="6" ry="4.5" fill="#C88A80"/>${mouth}
<path d="M60 92 L28 86 M60 98 L28 100 M140 92 L172 86 M140 98 L172 100" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
<ellipse cx="78" cy="205" rx="16" ry="8" fill="#D9D7CE" stroke="${INK}" stroke-width="3.5"/>
<ellipse cx="122" cy="205" rx="16" ry="8" fill="#D9D7CE" stroke="${INK}" stroke-width="3.5"/>`;
}
const mouse = (x, y, w, h, sad) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 200 230">${mouseInner(sad)}</svg>`;
const groundEl = (x, y, w, h, fill) => `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${fill || '#E7E5DC'}"/>`;
/* losse muis met grond, 205 x 203 zoals in Figma */
const mouseGroup = (left, top, sad, ground) => `<svg class="a" style="left:${left}px;top:${top}px" width="205" height="203" viewBox="0 0 205 203" role="img" aria-label="${sad ? 'Een droevige muis' : 'Een muis'}">${groundEl(5, 186, 200, 18, ground)}${mouse(27, 0, 167, 192, sad)}</svg>`;
/* gezin 342 x 208 */
function family(left, top, withHole, ground, k) {
  k = k || 1;
  const hole = withHole ? `<path d="M61 196 V120 A110 110 0 0 1 281 120 V196 Z" fill="#F4F2ED" stroke="${INK}" stroke-width="3"/>` : '';
  return `<svg class="a" style="left:${left}px;top:${top}px" width="${342 * k}" height="${208 * k}" viewBox="0 0 342 208" role="img" aria-label="${withHole ? 'De muizenfamilie bij haar muizenhol' : 'De muizenfamilie'}">
${groundEl(10, 178, 322, 24, ground)}${hole}${mouse(12, 26, 132, 152)}${mouse(194, 26, 132, 152)}${mouse(122, 80, 94, 108)}</svg>`;
}

/* ---------- iconen ---------- */
const I = {
  vib: (c) => `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="${c}" stroke-width="2" aria-hidden="true"><rect x="10" y="4" width="12" height="24" rx="2.5"/><path d="M4 10v12M28 10v12M1 13v6M31 13v6"/></svg>`,
  check: '<svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="#356242" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 29l14 14L48 12"/></svg>',
  cross: '<svg width="52" height="52" viewBox="0 0 52 52" fill="none" stroke="#99473F" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="M10 10l32 32M42 10L10 42"/></svg>',
  ear: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#2A4F69" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M14 30c0-4 6-5 6-11a7 7 0 1 0-14 0"/><path d="M20 19c0-6 12-6 12 1 0 5-6 6-6 11a5 5 0 0 1-9 2"/></svg>',
  hand: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#2A4F69" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="20" cy="20" r="12"/><circle cx="20" cy="20" r="4"/></svg>',
  circle: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#2A4F69" stroke-width="3" aria-hidden="true"><circle cx="18" cy="18" r="12"/></svg>',
  triangle: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#2A4F69" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M18 5L32 30H4z"/></svg>',
  square: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#2A4F69" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="24" height="24"/></svg>',
  star: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#2A4F69" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M18 4l4.2 9.4 10.3 1-7.7 6.9 2.2 10.1L18 26l-9 5.4 2.2-10.1-7.7-6.9 10.3-1z"/></svg>'
};
/* ---------- bouwstenen ---------- */
const ROLE_ALL = 'Voor het hele gezin', ROLE_DUO = 'Voor het kind en de volwassene';
const title = (top, text, cls) => `<h1 class="a t ${cls || ''}" style="top:${top}px">${text}</h1>`;
const desc = (top, text, w) => `<p class="a d" style="top:${top}px;margin:0${w ? ';width:' + w + 'px' : ''}">${text}</p>`;
const primary = (label, act) => `<button class="a btn" data-act="${act}">&gt; ${label}</button>`;
const helpLink = () => `<button class="a link" type="button">&gt; Ik heb hulp nodig</button>`;
const hint = (left, top, color, text) => `<div class="a hint" style="left:${left}px;top:${top}px">${I.vib(color)}<span>${text}</span></div>`;
const codeBoxes = (top, code) => `<div class="a" style="left:24px;top:${top}px;width:342px;height:96px" role="group" aria-label="Code: ${code.join(' ')}">${code.map((c, i) => `<div class="a codebox" style="left:${i * 119.33}px">${c}</div>`).join('')}</div>`;
const symbolCircle = (left, top, icon) => `<div class="a symbol" style="left:${left}px;top:${top}px">${icon}</div>`;
const orderedItems = (state) => (state && state.order ? state.order : CONFIG.ORDER_START).map((n) => ITEMS[n - 1]);
const animalBadge = (animal, cls) => `<span class="${cls || 'animal-badge'}">${animal ? animal.name : ''}</span>`;
const phoneAnimation = (n) => `<img class="phone-animation" src="animations/opd${n}.gif" alt="Uitleg opdracht ${n}" loading="eager">`;
const kioskAnimation = (n) => `<img class="kiosk-animation" src="animations/opd${n}.gif" alt="Uitleg opdracht ${n}" loading="eager">`;
const completeAnimation = (n) => `<img class="complete-animation" src="animations/opd${n}_complete.gif" alt="" loading="eager">`;


const OR = '#C86B02';
const ITEM_ART = [
  `<path d="M-8 -14 Q0 -22 8 -14" fill="none" stroke="${INK}" stroke-width="2.5"/><rect x="-11" y="-14" width="22" height="26" rx="5" fill="#FFE08A" stroke="${INK}" stroke-width="2.5"/><rect x="-8" y="12" width="16" height="5" rx="2" fill="${INK}"/><path d="M-4 -3 H4 M0 -3 V8" stroke="${OR}" stroke-width="2.5" stroke-linecap="round"/>`,
  `<rect x="-15" y="-12" width="30" height="24" rx="3" fill="${OR}" stroke="${INK}" stroke-width="2.5"/><path d="M-9 -12 V12" stroke="${INK}" stroke-width="2.5"/><path d="M-3 -4 H9 M-3 2 H9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  `<rect x="-17" y="-8" width="34" height="22" rx="3" fill="#B8864F" stroke="${INK}" stroke-width="2.5"/><path d="M-17 -2 H17" stroke="${INK}" stroke-width="2"/><path d="M17 3 H24 V-6" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="-8" r="3" fill="${OR}" stroke="${INK}" stroke-width="2"/>`,
  `<circle r="16" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M0 -11 L5 0 L0 11 L-5 0 Z" fill="${OR}" stroke="${INK}" stroke-width="2" transform="rotate(40)"/><circle r="2" fill="${INK}"/>`,
  `<circle cx="-9" cy="0" r="8" fill="#E2B33C" stroke="${INK}" stroke-width="2.5"/><circle cx="-9" cy="0" r="3" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-1 0 H17 M11 0 V7 M16 0 V5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-1 0 H17 M11 0 V7 M16 0 V5" stroke="#E2B33C" stroke-width="2.4" stroke-linecap="round"/>`
];
const ITEMS = CONFIG.ITEMS.map((item, i) => ({ ...item, svg: ITEM_ART[i] }));
const itemSvg = (it, size) => `<svg width="${size}" height="${size}" viewBox="-28 -28 56 56" aria-hidden="true">${it.svg}</svg>`;

/* ---------- huisstijl van de video's (gsm) ----------
   Elk scherm = een zachte, gedimde scène uit de video's + crèmekaarten met de tekst.
   De scène is decor: de kaart en de knop zijn altijd het helderste punt. */
const POST_NAMES = ['Kabelpost', 'Receptpost', 'Luisterpost', 'Warm-koudpost', 'Kattenpost'];
const POST_SCENES = ['kabelpost', 'receptpost', 'luisterpost', 'warmkoud', 'kattenpost'];
const TREASURE_FILES = ['lampje', 'receptboekje', 'muziekdoosje', 'kompas', 'sleutel'];
const ITEM_THE = ['het lampje', 'het receptboekje', 'het muziekdoosje', 'het kompas', 'de sleutel'];
const itemNo = (st) => (st && st.item >= 1 && st.item <= 5 ? st.item : 1);
const treasureImg = (n, size, cls) => `<img class="${cls || 'treasure'}" src="img/ui/schat_${TREASURE_FILES[n - 1]}.png" width="${size}" height="${size}" alt="">`;
const scene = (name, mood) => `<div class="scene${mood ? ' ' + mood : ''}" style="background-image:url(img/ui/bg_${name}_gsm.jpg)" aria-hidden="true"></div><div class="scene-dim${mood ? ' ' + mood : ''}" aria-hidden="true"></div>`;
const mpill = (text, n) => `<span class="mpill${n ? ' acc' + n : ''}">${text}</span>`;
const postPill = (n) => mpill(`Post ${n} · ${POST_NAMES[n - 1]}`, n);
const mh = (text, cls) => `<h1 class="mh${cls ? ' ' + cls : ''}">${text}</h1>`;
const mp = (text, cls) => `<p class="mp${cls ? ' ' + cls : ''}">${text}</p>`;
const mcard = (inner, extra) => `<section class="mcard${extra ? ' ' + extra : ''}">${inner}</section>`;
const mbtn = (label, act) => `<button class="btn mbtn" type="button" data-act="${act}">${label}</button>`;
const mlink = (label, act) => `<button class="link mlink" type="button" data-act="${act}">${label}</button>`;
const helpTip = (text) => `<details class="help-tip"><summary>Ik heb hulp nodig</summary><p>${text}</p></details>`;
const deco = (inner, cls) => `<div class="pg-fill deco${cls ? ' ' + cls : ''}">${inner}</div>`;
const img = (name, cls) => `<img class="sprite ${cls || ''}" src="img/ui/${name}.png" alt="">`;
const glow = (n) => `<div class="pg-fill glow"><div class="treasure-glow">${treasureImg(n, 140)}</div></div>`;
const phoneVideo = (src, label) => `<div class="video-card"><video src="animations/${src}.mp4#t=0.8" controls playsinline preload="metadata" aria-label="${label}"></video></div>`;
const mapCard = (label, opts, groot) => `<section class="kaart-card map${groot ? ' groot' : ''}"><div class="kaart-kop"><span class="mlabel">${label}</span><span class="kaart-vergroot" aria-hidden="true">⤢ Vergroot</span></div>${Kaart.html(opts)}</section>`;
/* Elk gsm-scherm: achtergrond over het volledige scherm, daarboven een kolom die meegroeit
   met elk toestel. Past het niet, dan kan je gewoon scrollen; de knoppen onderaan blijven staan. */
const page = (bg, main, foot, bare) => bg + `<div class="pg${bare ? ' bare' : ''}"><div class="pg-in"><div class="pg-main">${main}</div><footer class="pg-foot">${foot || ''}</footer></div></div>`;
const taskFoot = (n, tip) => n <= 3
  ? helpTip(tip) + `<div class="btn-row">${mlink('‹ Kaart', 'back_to_info')}${mbtn('Het kistje is open', 'solve')}</div>`
  : `<div class="btn-row">${mlink('‹ Kaart', 'back_to_info')}${helpTip(tip)}</div>`;

function phoneAnimalChoices(free, error) {
  if (error) return mcard(mp(error));
  if (!free) return mcard(mp('Beschikbare diertjes laden…'));
  if (!free.length) return mcard(mh('Even wachten…', 'small') + mp('Alle diertjes zijn op pad. Zodra een gezin klaar is, komt hier vanzelf een diertje vrij.'));
  return `<div class="animal-grid">${free.map((animal) => `<button class="animal-choice" type="button" data-act="choose_animal" data-animal="${animal.id}"><span class="animal-circle">${animal.name}</span></button>`).join('')}</div>`;
}
function phoneProgress(state) {
  const found = state && state.found || [];
  return `<div class="phone-progress" aria-label="Gevonden schatten: ${found.length} van 5">${ITEMS.map((_, i) => {
    const n = found[i];
    return `<span class="progress-dot${n ? ' found' : ''}"${n ? ` aria-label="${ITEMS[n - 1].name} gevonden"` : ''}>${n ? treasureImg(n, 34, 'dot-img') : ''}</span>`;
  }).join('')}</div>`;
}

/* ---------- schermen ---------- */
const SCREENS = [
  { id: 'welkom', name: '1 · Welkom', role: ROLE_ALL, body: (st, ctx) => page(scene('abdij'),
    `<div class="brand"><span>De muizen van</span><b>Ename</b></div>` +
    mcard(mh('Welk diertje ben jij?') + mp(ctx && ctx.message || 'Kies een vrij diertje. Zo vindt het grote scherm jullie terug.')) +
    phoneAnimalChoices(ctx && ctx.free, ctx && ctx.error) + deco(img('familie')), '', true) },

  { id: 'post1', name: '3 · Post 1 · Kabels', role: ROLE_DUO, body: () => page(scene('kabelpost'),
    mcard(postPill(1) + mh('Verbind de kabels') +
      mp('<b>Volwassene:</b> lees voor welke kabel bij welk symbool hoort.<br><b>Kind:</b> hou elke kabel tegen dat koperen plaatje.')) +
    mcard(`<div class="mlabel">Geheim patroon</div><div class="symbol-row">${[[I.circle, 'bol'], [I.triangle, 'driehoek'], [I.square, 'vierkant'], [I.star, 'ster']].map(([s, naam], i) => `<div class="kabel"><b>Kabel ${i + 1}</b><span class="tile" role="img" aria-label="${naam}">${s}</span></div>`).join('')}</div>`) +
    deco(img('muis_kind') + `<div class="bubble">Hou alle vier de kabels tegelijk vast!</div>`),
    taskFoot(1, 'Raakt elke kabel het blote koper? Alle vier de kabels moeten tegelijk tegen hun plaatje zitten. Dan springt het kistje vanzelf open.')) },

  { id: 'post2', name: '4 · Post 2 · Recept', role: ROLE_DUO, body: () => page(scene('receptpost'),
    mcard(postPill(2) + mh('Leg het recept') +
      mp('<b>Volwassene:</b> luister naar oma muis en vertel wat eerst komt.<br><b>Kind:</b> leg de 5 stroken in de juiste volgorde en duw ze goed aan.')) +
    `<section class="kaart-card"><div class="mlabel">Oma muis vertelt haar recept</div>${phoneVideo('post2_oma', 'Oma muis vertelt haar recept')}</section>` +
    deco(img('muis_oma')),
    taskFoot(2, 'Duw elke strook goed plat in zijn gleufje, met de blauwe kant naar beneden. Gaat het kistje niet open? Haal de stroken eruit en leg ze opnieuw.')) },

  { id: 'post3', name: '5 · Post 3 · Luisterpost', role: ROLE_DUO, body: () => page(scene('luisterpost'),
    mcard(postPill(3) + mh('Luister samen') +
      mp('Jullie staan elk bij een ander paaltje. Praat met elkaar en vind samen het juiste geluid.')) +
    `<div class="duo">${mcard(`${I.ear}<div class="mlabel">Paal A</div>` + mp('Hou je oor tegen het doosje en luister.', 'small'))}${mcard(`${I.hand}<div class="mlabel">Paal B</div>` + mp('Druk op de knop van het dier dat je hoort.', 'small'))}</div>` +
    deco(img('muis_kind') + `<div class="bubble">Aan het einde hoor je een code. Onthoud ze goed!</div>`),
    taskFoot(3, 'Druk op eender welke knop om te starten. Lukt het niet? Wissel van plaats en probeer opnieuw.')) },

  { id: 'post4', name: '6 · Post 4 · Zoek de locatie', role: ROLE_DUO, body: () => page(scene('warmkoud'),
    mcard(postPill(4) + mh('Warm of koud?') + mp('Wandel rond. Hoe hoger de thermometer, hoe dichterbij. Ben je er? Dan krijg je de code.')) +
    `<div class="pg-fill thermo-row"><div class="thermo-side"><div class="geostatus" id="geostatus" role="status"></div><div class="deco">${img('muis_kind')}</div></div>` +
    `<div class="mcard thermo"><span class="thermo-lab hot">warm</span><svg viewBox="16 18 88 374" role="img" aria-label="Thermometer die laat zien hoe dichtbij je bent">
      <defs><linearGradient id="thg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3E7CB1"/><stop offset=".55" stop-color="#C9506A"/><stop offset="1" stop-color="#E5543A"/></linearGradient></defs>
      <rect x="44" y="24" width="32" height="294" rx="16" fill="#fff" stroke="#1E2140" stroke-width="3"/><rect x="50" y="30" width="20" height="282" rx="10" fill="#E3E6EE"/>
      <clipPath id="tc"><rect x="50" y="30" width="20" height="282" rx="10"/></clipPath><rect id="thfill" clip-path="url(#tc)" x="50" y="312" width="20" height="0" fill="url(#thg)"/>
      <g stroke="#1E2140" stroke-opacity=".35" stroke-width="2">${Array.from({ length: 16 }, (_, i) => `<path d="M80 ${50 + i * 16} h${i % 4 ? 6 : 12}"/>`).join('')}</g>
      <circle cx="60" cy="350" r="38" fill="#3E7CB1" stroke="#1E2140" stroke-width="3"/></svg><span class="thermo-lab cold">koud</span></div></div>`,
    taskFoot(4, 'Sta buiten, niet onder een dak, en wacht even tot de gps je vindt. Staat de locatie uit? Zet ze aan in de instellingen van je browser.')) },

  { id: 'post5', name: '7 · Post 5 · Word niet gevangen', role: ROLE_DUO, body: () => page(scene('kattenpost', 'dark'),
    mcard(postPill(5) + mh('Word niet gevangen') + mp('Loop muisstil het pad af. Praat niet en beweeg rustig, anders hoort de kat je!')) +
    `<section class="mcard timer-card"><div class="timer-ring"><span id="p5time">1:00</span></div><div class="timer-txt"><div class="mlabel">Nog muisstil blijven</div><div class="track"><i id="noise" style="width:0"></i></div><div class="scale"><span>muisstil</span><span>te luid</span></div></div></section>` +
    `<div class="geostatus" id="geostatus" role="status"></div>` + deco(img('kat')),
    taskFoot(5, 'Hou de gsm stil in je hand en fluister niet. Blijf je een minuut lang stil, dan krijg je de code.')) },

  { id: 'gelukt', name: '8 · Gelukt (post 1 tot 3)', role: ROLE_ALL, tone: 'ok', body: (st) => {
    const n = itemNo(st);
    return page(scene(POST_SCENES[n - 1], 'happy'), glow(n) +
      mcard(mpill('Post ' + n + ' gelukt', 'ok') + mh('Gelukt!', 'ok') +
        mp(`Het kistje is open. Neem ${ITEM_THE[n - 1]} eruit.`) +
        `<div class="next-step"><b>Daarna</b>Hou je gsm tegen ${ITEM_THE[n - 1]} om hem te scannen.</div>`) + deco(img('muis_kind_blij')),
      mbtn('Ik heb ' + ITEM_THE[n - 1] + ' vast', 'to_leg'));
  } },

  { id: 'code', name: '9 · Goed gedaan met code (post 4 en 5)', role: ROLE_ALL, tone: 'ok', body: (st) => {
    const n = itemNo(st), code = CONFIG.CODES[n] || ['?', '?', '?'];
    return page(scene(POST_SCENES[n - 1], 'happy'),
      mcard(mpill('Post ' + n + ' gelukt', 'ok') + mh('Goed gedaan!', 'ok') + mp('De code van het slotje is:') +
        `<div class="code-row" role="group" aria-label="Code: ${code.join(' ')}">${code.map((c) => `<span class="codebox">${c}</span>`).join('')}</div>`) +
      (n === 5 ? mapCard('Hier ligt het kistje', { doel: 5, found: st && st.found, titel: 'Hier ligt het kistje van de kattenpost' }, true)
        : deco(img('muis_kind_blij') + `<div class="bubble">Het kistje staat binnen 5 meter van jullie!</div>`)),
      mbtn('Ik heb ' + ITEM_THE[n - 1] + ' vast', 'to_leg'));
  } },

  { id: 'oei', name: '10 · Oei, fout', role: ROLE_DUO, tone: 'bad', body: (st) => {
    const n = itemNo(st), cat = n === 5;
    return page(scene(POST_SCENES[n - 1], 'sad'),
      deco(cat ? img('kat') : img('muis_kind_verdrietig')) +
      mcard(mh(cat ? 'Oei, de kat hoorde je!' : 'Oei, nog niet juist', 'bad') +
        mp(cat ? 'Geen nood. Ga terug naar het begin van het pad en probeer het nog eens, nog stiller.' : 'Geen nood. Probeer het opnieuw, stap voor stap.')) +
      (cat ? deco(img('muis_kind_verdrietig')) : ''),
      mbtn('Probeer opnieuw', 'retry'));
  } },

  { id: 'einde', name: '11 · Einde · De muizen zijn thuis', role: ROLE_ALL, body: () => page(scene('heuvel', 'happy'),
    mcard(mh('De muizen zijn thuis!') + mp('Jullie vonden alle vijf de schatten. Kijk op het grote scherm hoe het verhaal afloopt.')) +
    `<div class="treasure-row">${[1, 2, 3, 4, 5].map((n) => treasureImg(n, 56)).join('')}</div>` + deco(img('familie')),
    mbtn('Klaar! Terug naar het begin', 'restart')) }
];

/* ======================================================================
   Telefoon: overstap-schermen (kijk naar het muizenhol, uitleg per schat)
   ====================================================================== */
const monitorIcon = '<svg width="44" height="44" viewBox="0 0 56 56" fill="none" stroke="#1E2140" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="10" width="44" height="30" rx="4"/><path d="M20 48h16M28 40v8"/></svg>';
const PHONE = Object.fromEntries(SCREENS.map(s => [s.id, s]));
PHONE.kijkVerhaal = { id: 'kijkVerhaal', role: ROLE_ALL, body: (st) => {
  const animal = st && st.animal && typeof st.animal === 'object' ? st.animal : CONFIG.ANIMALS.find((entry) => entry.id === (st && st.animal));
  return page(scene('muizenhol'),
    mcard(mpill('Overstap', 0) + `<div class="with-icon">${monitorIcon}${mh('Kijk naar het grote scherm')}</div>` +
      mp('Tik daar op jullie diertje. Daarna vertellen de muizen hun verhaal.')) +
    `<div class="phone-animal-badge"><span class="mlabel">Jullie diertje</span><span class="animal-circle big">${animal ? animal.name : '?'}</span></div>` +
    deco(img('familie')));
} };
PHONE.kijkKeuze = { id: 'kijkKeuze', role: ROLE_ALL, body: (st) => page(scene('muizenhol_schatten'),
  mcard(mh('Wat zoeken we?') + mp('Kies er één. Daarna wandel je naar die post.')) +
  `<div class="item-list">${orderedItems(st).map((it) => {
    const n = ITEMS.indexOf(it) + 1;
    const found = st && Array.isArray(st.found) && st.found.includes(n);
    return `<button type="button" class="phone-item-choice acc${n}" data-act="pick" data-item="${n}"${found ? ' disabled aria-label="' + it.name + ', al gevonden"' : ''}>${treasureImg(n, 60)}<span class="pic-txt"><b>${it.name}</b><small>Post ${n} · ${POST_NAMES[n - 1]}</small></span><span class="pic-go">${found ? 'gevonden ✓' : '›'}</span></button>`;
  }).join('')}</div>`) };
PHONE.kijkLeg = { id: 'kijkLeg', role: ROLE_ALL, body: (st) => {
  const n = itemNo(st);
  return page(scene(POST_SCENES[n - 1]),
    mcard(mpill('Laatste stap', n) + mh('Scan ' + ITEM_THE[n - 1]) +
      mp(`Hou de bovenkant van je gsm tegen het rondje op ${ITEM_THE[n - 1]}. Tik op de link die verschijnt.`)) +
    `<div class="pg-fill scan-target">${treasureImg(n, 150)}<span class="scan-ring"></span><span class="scan-ring r2"></span></div>`,
    mlink('Lukt scannen niet? Typ de code', 'open_code'));
} };
PHONE.kijkGevonden = { id: 'kijkGevonden', role: ROLE_ALL, body: (st) => {
  const n = itemNo(st);
  return page(scene('muizenhol_schatten', 'happy'), glow(n) +
    mcard(mpill('Gevonden', 'ok') + mh('Je vond ' + ITEM_THE[n - 1] + '!', 'ok') +
      `<div class="next-step"><b>Nu</b>Ga terug naar het muizenhol en kijk naar het grote scherm.</div>`) +
    mapCard('Zo wandel je terug', { doel: 'hol', found: st && st.found, titel: 'Wandel terug naar het muizenhol' }));
} };
ITEMS.forEach((it, i) => {
  const n = i + 1;
  PHONE['info' + n] = { id: 'info' + n, role: ROLE_ALL, body: (st) => page(scene(POST_SCENES[i]),
    phoneVideo(`post${n}_uitleg`, 'Uitlegvideo ' + POST_NAMES[i]) +
    mcard(postPill(n) + `<div class="with-icon right">${mh(it.name)}${treasureImg(n, 56)}</div>` +
      mp(`Wandel naar het roze rondje. Ben je er? Tik op <b>Naar de opdracht</b>.`), 'tight') +
    mapCard('Hier moeten jullie naartoe', { doel: n, found: st && st.found, titel: 'Wandel naar de ' + POST_NAMES[i].toLowerCase() }),
    `<div class="btn-row">${mlink('‹ Andere schat', 'back')}${mbtn('Naar de opdracht', 'to_task')}</div>`) };
});

/* ======================================================================
   Kiosk (1920 x 1080): eigen voorstel, er zijn nog geen wireframes
   ====================================================================== */
