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
const sprite = (name, left, top, width, extra) => `<img class="a sprite${extra ? ' ' + extra : ''}" src="img/ui/${name}.png" style="left:${left}px;top:${top}px;width:${width}px" alt="">`;
const mcard = (top, height, inner, extra) => `<section class="a mcard${extra ? ' ' + extra : ''}" style="top:${top}px${height ? ';height:' + height + 'px' : ''}">${inner}</section>`;
const mpill = (text, n) => `<span class="mpill${n ? ' acc' + n : ''}">${text}</span>`;
const postPill = (n) => mpill(`Post ${n} · ${POST_NAMES[n - 1]}`, n);
const mh = (text, cls) => `<h1 class="mh${cls ? ' ' + cls : ''}">${text}</h1>`;
const mp = (text, cls) => `<p class="mp${cls ? ' ' + cls : ''}">${text}</p>`;
const mbtn = (label, act, top) => `<button class="a btn mbtn" type="button" data-act="${act}"${top ? ` style="top:${top}px"` : ''}>${label}</button>`;
const helpTip = (text) => `<details class="a help-tip"><summary>Ik heb hulp nodig</summary><p>${text}</p></details>`;
const glow = (n, top, size) => `<div class="a treasure-glow" style="top:${top}px;width:${size}px;height:${size}px;left:${(390 - size) / 2}px">${treasureImg(n, Math.round(size * .62))}</div>`;

function phoneAnimalChoices(free, error) {
  if (error) return mcard(262, 0, mp(error));
  if (!free) return mcard(262, 0, mp('Beschikbare diertjes laden…'));
  if (!free.length) return mcard(262, 0, mh('Even wachten…', 'small') + mp('Alle diertjes zijn op pad. Zodra een gezin klaar is, komt hier vanzelf een diertje vrij.'));
  return free.map((animal, i) => `<button class="a animal-choice" type="button" data-act="choose_animal" data-animal="${animal.id}" style="left:${32 + i % 2 * 186}px;top:${256 + Math.floor(i / 2) * 136}px"><span class="animal-circle">${animal.name}</span></button>`).join('');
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
  { id: 'welkom', name: '1 · Welkom', role: ROLE_ALL, body: (st, ctx) =>
    scene('abdij') +
    `<div class="a brand"><span>De muizen van</span><b>Ename</b></div>` +
    mcard(112, 128, mh('Welk diertje ben jij?') + mp(ctx && ctx.message || 'Kies een vrij diertje. Zo vindt het grote scherm jullie terug.')) +
    phoneAnimalChoices(ctx && ctx.free, ctx && ctx.error) +
    sprite('familie', 70, 690, 250) },

  { id: 'post1', name: '3 · Post 1 · Kabels', role: ROLE_DUO, body: () =>
    scene('kabelpost') +
    mcard(84, 236, postPill(1) + mh('Verbind de kabels') +
      mp('<b>Kind:</b> steek elke kabel in het contact met hetzelfde symbool.<br><b>Volwassene:</b> lees het patroon voor.')) +
    mcard(334, 150, `<div class="mlabel">Patroon voor de volwassene</div><div class="symbol-row">${[I.circle, I.triangle, I.square, I.star].map((s) => `<span class="tile">${s}</span>`).join('')}</div>`) +
    sprite('muis_kind', 24, 498, 120) +
    `<div class="a bubble" style="left:150px;top:530px;width:216px">Klaar? Dan gaat het kistje vanzelf open.</div>` +
    helpTip('Kijk naar het symbool aan het einde van elke kabel. Hetzelfde symbool staat bij het juiste contact. Duw de stekker goed aan.') },

  { id: 'post2', name: '4 · Post 2 · Recept', role: ROLE_DUO, body: () =>
    scene('receptpost') +
    mcard(84, 236, postPill(2) + mh('Leg het recept') +
      mp('<b>Kind:</b> zoek de stroken waarvan de randen in elkaar passen.<br><b>Volwassene:</b> lees de tekst om de volgorde te controleren.')) +
    mcard(334, 300, `<div class="mlabel">5 stroken, 5 gleufjes</div>${[1, 2, 3, 4, 5].map((n) => `<div class="strip-row"><b>${n}</b><svg viewBox="0 0 180 30" width="180" height="30" aria-hidden="true"><path d="M2 4h${30 + n * 14}l8 -3 8 3H178v22H${48 + n * 14}l-8 3 -8 -3H2z" fill="#F3DDB7" stroke="#1E2140" stroke-width="2"/></svg></div>`).join('')}`, 'narrow') +
    sprite('muis_oma', 262, 470, 112) +
    helpTip('Duw elke strook goed plat in zijn gleufje, met de blauwe kant naar beneden. Gaat het kistje niet open? Haal de stroken eruit en leg ze opnieuw.') },

  { id: 'post3', name: '5 · Post 3 · Luisterpost', role: ROLE_DUO, body: () =>
    scene('luisterpost') +
    mcard(84, 214, postPill(3) + mh('Luister samen') +
      mp('Jullie staan elk bij een ander paaltje. Praat met elkaar en vind samen het juiste geluid.')) +
    `<section class="a mcard half" style="left:20px;top:312px">${I.ear}<div class="mlabel">Paal A</div><p class="mp small">Hou je oor tegen het doosje en luister.</p></section>` +
    `<section class="a mcard half" style="left:201px;top:312px">${I.hand}<div class="mlabel">Paal B</div><p class="mp small">Druk op de knop van het dier dat je hoort.</p></section>` +
    sprite('muis_kind', 30, 520, 110) +
    `<div class="a bubble" style="left:150px;top:540px;width:216px">Aan het einde hoor je een code. Onthoud ze goed!</div>` +
    helpTip('Druk op eender welke knop om te starten. Lukt het niet? Wissel van plaats en probeer opnieuw.') },

  { id: 'post4', name: '6 · Post 4 · Zoek de locatie', role: ROLE_DUO, body: () =>
    scene('warmkoud') +
    mcard(84, 0, postPill(4) + mh('Warm of koud?') + mp('Wandel rond. Hoe hoger de thermometer, hoe dichterbij. Je gsm trilt als je er bent.')) +
    `<div class="a mcard thermo" style="left:240px;top:300px;width:130px;height:386px;padding:0"><svg class="a" style="left:5px;top:-14px" width="120" height="406" viewBox="0 0 120 406" role="img" aria-label="Thermometer die laat zien hoe dichtbij je bent">
      <defs><linearGradient id="thg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3E7CB1"/><stop offset=".55" stop-color="#C9506A"/><stop offset="1" stop-color="#E5543A"/></linearGradient></defs>
      <rect x="44" y="24" width="32" height="294" rx="16" fill="#fff" stroke="#1E2140" stroke-width="3"/><rect x="50" y="30" width="20" height="282" rx="10" fill="#E3E6EE"/>
      <clipPath id="tc"><rect x="50" y="30" width="20" height="282" rx="10"/></clipPath><rect id="thfill" clip-path="url(#tc)" x="50" y="312" width="20" height="0" fill="url(#thg)"/>
      <g stroke="#1E2140" stroke-opacity=".35" stroke-width="2">${Array.from({ length: 16 }, (_, i) => `<path d="M80 ${50 + i * 16} h${i % 4 ? 6 : 12}"/>`).join('')}</g>
      <circle cx="60" cy="350" r="38" fill="#3E7CB1" stroke="#1E2140" stroke-width="3"/><text x="60" y="358" text-anchor="middle" font-family="Fira Sans" font-weight="700" font-size="22" fill="#FFF6E8">°</text></svg>
      <span class="thermo-lab hot">warm</span><span class="thermo-lab cold">koud</span></div>` +
    sprite('muis_kind', 50, 450, 130) +
    helpTip('Sta buiten, niet onder een dak, en wacht even tot de gps je vindt. Staat de locatie uit? Zet ze aan in de instellingen van je browser.') },

  { id: 'post5', name: '7 · Post 5 · Word niet gevangen', role: ROLE_DUO, body: () =>
    scene('kattenpost', 'dark') +
    mcard(84, 214, postPill(5) + mh('Word niet gevangen') + mp('Loop muisstil het pad af. Praat niet en beweeg rustig, anders hoort de kat je!')) +
    `<section class="a mcard timer-card" style="top:312px;height:164px"><div class="timer-ring"><span id="p5time">1:00</span></div><div class="timer-txt"><div class="mlabel">Nog muisstil blijven</div><div class="track"><i id="noise" style="width:0"></i></div><div class="scale"><span>muisstil</span><span>te luid</span></div></div></section>` +
    sprite('kat', 60, 530, 270, 'cat') +
    helpTip('Hou de gsm stil in je hand en fluister niet. De gsm trilt als je bijna te luid bent.') },

  { id: 'gelukt', name: '8 · Gelukt (post 1 tot 3)', role: ROLE_ALL, tone: 'ok', body: (st) => {
    const n = itemNo(st);
    return scene(POST_SCENES[n - 1], 'happy') + glow(n, 96, 230) + sprite('muis_kind_blij', 14, 236, 110) +
      mcard(352, 0, mpill('Post ' + n + ' gelukt', 'ok') + mh('Gelukt!', 'ok') +
        mp(`Het kistje gaat nu open. Neem ${ITEM_THE[n - 1]} eruit.`) +
        `<div class="next-step"><b>Daarna</b>Hou je gsm tegen ${ITEM_THE[n - 1]} om hem te scannen.</div>`) +
      mbtn('Ik heb ' + ITEM_THE[n - 1] + ' vast', 'to_leg');
  } },

  { id: 'code', name: '9 · Goed gedaan met code (post 4 en 5)', role: ROLE_ALL, tone: 'ok', body: (st) => {
    const n = itemNo(st), code = CONFIG.CODES[n] || ['?', '?', '?'];
    const extra = n === 5
      ? `<section class="a kaart-card" style="top:372px"><div class="mlabel">Hier ligt het kistje</div>${Kaart.html({ doel: 5, found: st && st.found, titel: 'Hier ligt het kistje van de kattenpost', zoom: 2.6, cls: 'h270' })}</section>`
      : sprite('muis_kind_blij', 40, 400, 140) + `<div class="a bubble" style="left:190px;top:440px;width:176px">Het kistje staat binnen 5 meter van jullie!</div>`;
    return scene(POST_SCENES[n - 1], 'happy') +
      mcard(84, 274, mpill('Post ' + n + ' gelukt', 'ok') + mh('Goed gedaan!', 'ok') + mp('De code van het slotje is:') +
        `<div class="code-row" role="group" aria-label="Code: ${code.join(' ')}">${code.map((c) => `<span class="codebox">${c}</span>`).join('')}</div>`) +
      extra + mbtn('Ik heb ' + ITEM_THE[n - 1] + ' vast', 'to_leg');
  } },

  { id: 'oei', name: '10 · Oei, fout', role: ROLE_DUO, tone: 'bad', body: (st) => {
    const n = itemNo(st), cat = n === 5;
    return scene(POST_SCENES[n - 1], 'sad') +
      (cat ? sprite('kat', 60, 150, 270, 'cat awake') + sprite('muis_kind_verdrietig', 150, 300, 90) : sprite('muis_kind_verdrietig', 125, 140, 140)) +
      mcard(440, 0, mh(cat ? 'Oei, de kat hoorde je!' : 'Oei, nog niet juist', 'bad') +
        mp(cat ? 'Geen nood. Ga terug naar het begin van het pad en probeer het nog eens, nog stiller.' : 'Geen nood. Probeer het opnieuw, stap voor stap.')) +
      mbtn('Probeer opnieuw', 'retry');
  } },

  { id: 'einde', name: '11 · Einde · De muizen zijn thuis', role: ROLE_ALL, body: () =>
    scene('heuvel', 'happy') +
    mcard(84, 0, mh('De muizen zijn thuis!') + mp('Jullie vonden alle vijf de schatten. Kijk op het grote scherm hoe het verhaal afloopt.')) +
    `<div class="a treasure-row">${[1, 2, 3, 4, 5].map((n) => treasureImg(n, 56)).join('')}</div>` +
    sprite('familie', 25, 420, 340) +
    mbtn('Klaar! Terug naar het begin', 'restart') }
];

/* ======================================================================
   Telefoon: overstap-schermen (kijk naar het muizenhol, uitleg per schat)
   ====================================================================== */
const monitorIcon = '<svg width="44" height="44" viewBox="0 0 56 56" fill="none" stroke="#1E2140" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="10" width="44" height="30" rx="4"/><path d="M20 48h16M28 40v8"/></svg>';
const PHONE = Object.fromEntries(SCREENS.map(s => [s.id, s]));
PHONE.kijkVerhaal = { id: 'kijkVerhaal', role: ROLE_ALL, body: (st) => {
  const animal = st && st.animal && typeof st.animal === 'object' ? st.animal : CONFIG.ANIMALS.find((entry) => entry.id === (st && st.animal));
  return scene('muizenhol') +
    mcard(84, 0, mpill('Overstap', 0) + `<div class="with-icon">${monitorIcon}${mh('Kijk naar het grote scherm')}</div>` +
      mp('Tik daar op jullie diertje. Daarna vertellen de muizen hun verhaal.')) +
    `<div class="a phone-animal-badge"><span class="mlabel">Jullie diertje</span><span class="animal-circle big">${animal ? animal.name : '?'}</span></div>` +
    sprite('familie', 45, 600, 300);
} };
PHONE.kijkKeuze = { id: 'kijkKeuze', role: ROLE_ALL, body: (st) =>
  scene('muizenhol_schatten') +
  mcard(84, 0, mh('Wat zoeken we?') + mp('Kies er één. Daarna wandel je naar die post.')) +
  orderedItems(st).map((it, i) => {
    const n = ITEMS.indexOf(it) + 1;
    const found = st && Array.isArray(st.found) && st.found.includes(n);
    return `<button type="button" class="a phone-item-choice acc${n}" data-act="pick" data-item="${n}"${found ? ' disabled aria-label="' + it.name + ', al gevonden"' : ''} style="top:${236 + i * 96}px">${treasureImg(n, 60)}<span class="pic-txt"><b>${it.name}</b><small>Post ${n} · ${POST_NAMES[n - 1]}</small></span><span class="pic-go">${found ? 'gevonden ✓' : '›'}</span></button>`;
  }).join('') };
PHONE.kijkLeg = { id: 'kijkLeg', role: ROLE_ALL, body: (st) => {
  const n = itemNo(st);
  return scene(POST_SCENES[n - 1]) +
    mcard(84, 0, mpill('Laatste stap', n) + mh('Scan ' + ITEM_THE[n - 1]) +
      mp(`Hou de bovenkant van je gsm tegen het rondje op ${ITEM_THE[n - 1]}. Er opent vanzelf een pagina.`)) +
    `<div class="a scan-target" style="top:330px">${treasureImg(n, 150)}<span class="scan-ring"></span><span class="scan-ring r2"></span></div>` +
    `<button class="a link mlink" type="button" data-act="open_code">Lukt scannen niet? Typ de code</button>`;
} };
PHONE.kijkGevonden = { id: 'kijkGevonden', role: ROLE_ALL, body: (st) => {
  const n = itemNo(st);
  return scene('muizenhol_schatten', 'happy') + glow(n, 72, 210) + sprite('muis_kind_blij', 268, 180, 96) +
    mcard(300, 0, mpill('Gevonden', 'ok') + mh('Je vond ' + ITEM_THE[n - 1] + '!', 'ok') +
      `<div class="next-step"><b>Nu</b>Ga terug naar het muizenhol en kijk naar het grote scherm.</div>`) +
    `<section class="a kaart-card" style="top:556px"><div class="mlabel">Zo wandel je terug</div>${Kaart.html({ doel: 'hol', found: st && st.found, titel: 'Wandel terug naar het muizenhol', zoom: 1.6, cls: 'h206' })}</section>`;
} };
ITEMS.forEach((it, i) => {
  const n = i + 1;
  PHONE['info' + n] = { id: 'info' + n, role: ROLE_ALL, body: (st) =>
    scene(POST_SCENES[i]) +
    `<div class="a video-card info-video"><video src="animations/post${n}_uitleg.mp4#t=0.8" controls playsinline preload="metadata" aria-label="Uitlegvideo ${POST_NAMES[i]}"></video></div>` +
    mcard(278, 0, `<div class="with-icon right">${treasureImg(n, 64)}<div>${postPill(n)}${mh(it.name)}</div></div>` +
      mp(`Wandel naar de <b>${POST_NAMES[i].toLowerCase()}</b> (roze op de kaart). Ben je er? Tik op <b>Naar de opdracht</b>.`)) +
    `<section class="a kaart-card info-kaart"><div class="mlabel">Hier moeten jullie naartoe</div>${Kaart.html({ doel: n, found: st && st.found, titel: 'Wandel naar de ' + POST_NAMES[i].toLowerCase(), cls: 'h138' })}</section>` +
    `<div class="phone-info-actions"><button class="link mlink" type="button" data-act="back">‹ Kies een andere schat</button>${mbtn('Naar de opdracht', 'to_task')}</div>` };
});

/* ======================================================================
   Kiosk (1920 x 1080): eigen voorstel, er zijn nog geen wireframes
   ====================================================================== */
