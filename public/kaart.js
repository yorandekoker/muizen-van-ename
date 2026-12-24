/* De muizen van Ename: getekende kaart van de abdij, met in- en uitzoomen zoals Google Maps.
   Gebruik in een scherm:  Kaart.html({ doel: 3, found: [1], mode: 'preview' | 'full' | 'panel', titel: '…' })
   - 'preview': klein kaartje, tik erop en de kaart opent over het hele scherm.
   - 'full' / 'panel': slepen, knijpen of scrollen om te zoomen, knoppen + / − / centreren.
   Nieuwe kaarten in de pagina worden vanzelf actief (MutationObserver). */
'use strict';
const Kaart = (() => {
  const W = 3040, H = 2520;
  const POSTEN = [
    { n: 1, naam: 'Kabelpost', schat: 'lampje', x: 710, y: 890, kleur: '#3E7CB1' },
    { n: 2, naam: 'Receptpost', schat: 'receptboekje', x: 1330, y: 400, kleur: '#4E9A4A' },
    { n: 3, naam: 'Luisterpost', schat: 'muziekdoosje', x: 2697, y: 1790, kleur: '#2E7D78' },
    { n: 4, naam: 'Warm-koudpost', schat: 'kompas', x: 1958, y: 2050, kleur: '#C9506A' },
    { n: 5, naam: 'Kattenpost', schat: 'sleutel', x: 362, y: 1812, kleur: '#7A5AA6' }
  ];
  const HOL = { x: 1236, y: 1330 };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function pins(doel, found) {
    const f = Array.isArray(found) ? found : [];
    const hol = `<div class="kpin kpin-hol${doel === 'hol' ? ' doel' : ''}" data-x="${HOL.x}" data-y="${HOL.y}">` +
      (doel === 'hol' ? '<span class="kpin-pulse"></span>' : '') +
      `<span class="kpin-hol-card"><img src="img/ui/familie.png" alt=""></span><span class="kpin-lab">Muizenhol</span></div>`;
    const ps = POSTEN.map((p) => {
      const klaar = f.includes(p.n), isDoel = doel === p.n;
      const st = isDoel ? 'doel' : klaar ? 'klaar' : (doel ? 'rest' : '');
      const inner = klaar && !isDoel ? '<span class="kpin-check" aria-hidden="true"></span>' : `<img src="img/ui/schat_${p.schat}.png" alt="">`;
      return `<div class="kpin ${st}" style="--c:${p.kleur}" data-x="${p.x}" data-y="${p.y}" aria-label="${p.naam}${klaar ? ', al gevonden' : ''}">` +
        (isDoel ? '<span class="kpin-pulse"></span>' : '') +
        `<span class="kpin-dot">${inner}</span><span class="kpin-lab">${p.n} · ${p.naam}</span></div>`;
    });
    // het doel als laatste, zodat het bovenop ligt
    const order = ps.map((h, i) => [h, doel === i + 1]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
    return hol + order.join('');
  }

  /* opts: doel (1..5 of 'hol'), found, mode, titel, zoom (extra zoom op het doel) */
  function html(opts) {
    const o = Object.assign({ mode: 'preview', found: [], zoom: 1 }, opts || {});
    const data = esc(JSON.stringify({ doel: o.doel || null, found: o.found || [], titel: o.titel || '', zoom: o.zoom }));
    const ctrl = o.mode === 'preview'
      ? ''
      : `<div class="kaart-ctrl"><button type="button" data-k="in" aria-label="Inzoomen">+</button><button type="button" data-k="out" aria-label="Uitzoomen">−</button><button type="button" data-k="doel" aria-label="Toon het doel">◎</button></div>`;
    return `<div class="kaart kaart-${o.mode}${o.cls ? ' ' + o.cls : ''}" data-kaart="${data}" role="img" aria-label="Kaart van de abdij${o.titel ? ': ' + esc(o.titel) : ''}">` +
      `<svg class="kaart-world" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${KAART_BASIS}</svg>` +
      `<div class="kaart-pins">${pins(o.doel || null, o.found)}</div>${ctrl}</div>`;
  }

  function doelPunt(d) {
    if (d === 'hol') return HOL;
    const p = POSTEN.find((q) => q.n === d);
    return p || { x: W / 2, y: H / 2 };
  }

  function init(el) {
    if (el._kaart) return;
    const cfg = JSON.parse(el.dataset.kaart || '{}');
    const world = el.querySelector('.kaart-world');
    const pinEls = [...el.querySelectorAll('.kpin')];
    const v = { s: 1, tx: 0, ty: 0 };
    const preview = el.classList.contains('kaart-preview');
    let moved = false;
    const size = () => ({ w: el.clientWidth, h: el.clientHeight });
    const fitS = () => { const z = size(); return Math.max(z.w / W, z.h / H); };
    const minS = () => Math.min(size().w / W, size().h / H) * 0.95;
    const maxS = () => Math.max(1.2, minS() * 4);
    function clamp() {
      const z = size(), mw = W * v.s, mh = H * v.s;
      /* je mag tot een eind voorbij de rand: zo staat elke post met zijn naam volledig in beeld */
      const px = z.w * 0.45, py = z.h * 0.45;
      v.tx = Math.min(px, Math.max(z.w - mw - px, v.tx));
      v.ty = Math.min(py, Math.max(z.h - mh - py, v.ty));
      if (mw <= z.w && !cfg.doel) v.tx = (z.w - mw) / 2;
      if (mh <= z.h && !cfg.doel) v.ty = (z.h - mh) / 2;
    }
    function draw() {
      clamp();
      const z = size();
      world.setAttribute('viewBox', `${-v.tx / v.s} ${-v.ty / v.s} ${z.w / v.s} ${z.h / v.s}`);
      for (const p of pinEls) p.style.transform = `translate(${v.tx + p.dataset.x * v.s}px,${v.ty + p.dataset.y * v.s}px)`;
      el.classList.toggle('ver', v.s < 0.14);
    }
    function center(pt, s) {
      const z = size();
      v.s = Math.max(minS(), Math.min(maxS(), s));
      v.tx = z.w / 2 - pt.x * v.s; v.ty = z.h * (preview ? 0.38 : 0.44) - pt.y * v.s;   /* iets hoger: onder de pin staat de naam */
      draw();
    }
    function home() {
      if (cfg.doel) center(doelPunt(cfg.doel), preview ? 0.115 : fitS() * (cfg.zoom || 1));
      else center({ x: W / 2, y: H / 2 }, minS());
    }
    function zoomAt(f, px, py) {
      const ns = Math.max(minS(), Math.min(maxS(), v.s * f));
      v.tx = px - (px - v.tx) * ns / v.s; v.ty = py - (py - v.ty) * ns / v.s; v.s = ns; moved = true;
      draw();
    }
    el._kaart = { home, draw };
    if (!el.clientWidth) { requestAnimationFrame(() => { el._kaart = null; init(el); }); return; }
    home();
    new ResizeObserver(() => { if (el.clientWidth) (moved ? draw : home)(); }).observe(el);

    if (el.classList.contains('kaart-preview')) {
      el.addEventListener('click', (e) => { e.stopPropagation(); open(cfg, el); });
      return;
    }
    // scherm kan geschaald zijn (gsm-layout): reken schermpixels om naar kaartpixels
    const scale = () => el.getBoundingClientRect().width / el.clientWidth || 1;
    const local = (e) => { const r = el.getBoundingClientRect(), k = scale(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
    const ptrs = new Map();
    let last = null, lastDist = 0, lastTap = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.kaart-ctrl')) return;
      el.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, local(e));
      if (ptrs.size === 1) {
        const now = Date.now();
        if (now - lastTap < 300) { const p = local(e); zoomAt(2, p.x, p.y); }
        lastTap = now;
      }
      last = null; lastDist = 0;
    });
    el.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, local(e));
      const pts = [...ptrs.values()];
      const mid = pts.length > 1 ? { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } : pts[0];
      if (last) { moved = true; v.tx += mid.x - last.x; v.ty += mid.y - last.y; }
      if (pts.length > 1) {
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastDist) { zoomAt(d / lastDist, mid.x, mid.y); }
        lastDist = d;
      }
      last = mid; draw();
    });
    const up = (e) => { ptrs.delete(e.pointerId); last = null; lastDist = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); const p = local(e); zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y); }, { passive: false });
    el.querySelector('.kaart-ctrl').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      e.stopPropagation();
      const z = size();
      if (b.dataset.k === 'in') zoomAt(1.6, z.w / 2, z.h / 2);
      if (b.dataset.k === 'out') zoomAt(1 / 1.6, z.w / 2, z.h / 2);
      if (b.dataset.k === 'doel') home();
    });
  }

  /* Kaart over het hele scherm (vanuit een klein kaartje). */
  function open(cfg, from) {
    const host = from.closest('.screen, .kscreen') || document.body;
    const old = host.querySelector('.kaart-overlay'); if (old) old.remove();
    const ov = document.createElement('div');
    ov.className = 'kaart-overlay';
    ov.innerHTML = `<div class="kaart-overlay-top"><span class="kaart-overlay-titel">${esc(cfg.titel || 'Kaart')}</span><button type="button" class="kaart-close">Sluit kaart ✕</button></div>` +
      html({ doel: cfg.doel, found: cfg.found, mode: 'full', zoom: 0.55 });
    ov.addEventListener('click', (e) => { if (e.target.closest('.kaart-close')) { e.stopPropagation(); ov.remove(); } });
    ov.addEventListener('pointerdown', (e) => e.stopPropagation());
    host.appendChild(ov);
  }

  function scan(root) { (root.querySelectorAll ? root : document).querySelectorAll('.kaart').forEach(init); }
  if (typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.classList.contains('kaart')) init(n); else scan(n); } });
    const start = () => { mo.observe(document.body, { childList: true, subtree: true }); scan(document); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  return { html, init, open, POSTEN, HOL };
})();
