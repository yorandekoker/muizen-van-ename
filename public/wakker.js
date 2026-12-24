/* Houdt het scherm aan zolang het spel zichtbaar is (tablet en gsm). Oude browsers negeren dit. */
'use strict';
(() => {
  if (!('wakeLock' in navigator)) return;
  let lock = null, bezig = false;
  const vraag = async () => {
    if (bezig || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
    bezig = true;
    try { lock = await navigator.wakeLock.request('screen'); } catch (_) { /* bv. batterij bijna leeg */ }
    bezig = false;
  };
  document.addEventListener('visibilitychange', vraag);
  document.addEventListener('pointerdown', vraag);
  vraag();
})();
