/* De muizen van Ename — gedeelde spelstroom voor kiosk, gsm en server. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./config.js'));
  else root.Flow = factory(root.CONFIG);
})(typeof self !== 'undefined' ? self : this, function (CONFIG) {
  'use strict';
  const COUNT = CONFIG.ITEMS.length;
  const ITEM_STAGES = ['keuze', 'info', 'opdr', 'res', 'leg', 'oei'];

  const fresh = () => ({ stage: 'verhaal', item: null, found: [] });
  const clone = (s) => JSON.parse(JSON.stringify(s));
  const nextOrder = (previous) => [previous[1], previous[4], previous[3], previous[0], previous[2]];

  function apply(state, action) {
    const s = clone(state), a = action || {}, n = Number(a.item) || null;
    const validItem = (x) => Number.isInteger(x) && x >= 1 && x <= COUNT;
    switch (a.type) {
      case 'story_done':
        if (s.stage === 'verhaal') { s.stage = 'keuze'; s.item = null; } break;
      case 'pick':
        if (s.stage === 'keuze' && validItem(n) && !s.found.includes(n)) { s.stage = 'info'; s.item = n; } break;
      case 'back':
        if (s.stage === 'info' || s.stage === 'opdr') { s.stage = 'keuze'; s.item = null; } break;
      case 'back_to_info':
        if (s.stage === 'opdr' && validItem(s.item)) s.stage = 'info'; break;
      case 'to_task':
        if (s.stage === 'info') s.stage = 'opdr'; break;
      case 'solve':
        if (s.stage === 'opdr' && (!n || n === s.item)) s.stage = 'res'; break;
      case 'fail':
        if (s.stage === 'opdr' && (!n || n === s.item)) s.stage = 'oei'; break;
      case 'retry':
        if (s.stage === 'oei') s.stage = 'opdr'; break;
      case 'to_leg':
        if (s.stage === 'res') s.stage = 'leg'; break;
      case 'scan':
      case 'detect':
        if (ITEM_STAGES.includes(s.stage) && validItem(n) && !s.found.includes(n) && (!s.item || s.item === n)) {
          s.found.push(n); s.stage = 'gev'; s.item = n;
        } break;
      case 'next':
        if (s.stage === 'gev') { s.stage = s.found.length >= COUNT ? 'einde' : 'keuze'; s.item = null; } break;
      default: break;
    }
    return s;
  }

  function view(state) {
    const s = state || { stage: 'welkom', item: null, found: [] }, n = s.item;
    switch (s.stage) {
      case 'welkom': return { k: 'welkom', p: 'welkom' };
      case 'verhaal': return { k: 'verhaal', p: 'kijkVerhaal' };
      case 'keuze': return { k: 'keuze', p: 'kijkKeuze' };
      case 'info': return { k: 'info' + n, p: 'info' + n };
      case 'opdr': return { k: 'info' + n, p: 'post' + n };
      case 'res': return { k: 'keuze', p: n <= 3 ? 'gelukt' : 'code' };
      case 'leg': return { k: 'keuze', p: 'kijkLeg' };
      case 'oei': return { k: 'keuze', p: 'oei' };
      case 'gev': return { k: 'gevonden' + n, p: 'kijkGevonden' };
      case 'einde': return { k: 'einde', p: 'einde' };
      default: return { k: 'welkom', p: 'welkom' };
    }
  }
  return { COUNT, fresh, apply, view, nextOrder };
});
