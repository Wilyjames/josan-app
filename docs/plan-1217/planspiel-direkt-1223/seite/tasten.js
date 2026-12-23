/* ---------- Ohne Maus: kurzer Weg in die Tafel, und der Fokus geht beim Neumalen nicht verloren ----------
   Köpfe und Tafeln werden nach jedem Handgriff neu gemalt. Wer mit der Tastatur arbeitet, stand danach auf der leeren Seite und fing von vorn an.
   Nur nach einem Handgriff mit der Tastatur (Klick ohne Zeiger: detail 0) wird der Fokus wieder gesetzt: auf denselben Knopf, sonst auf die Tafel. */
const TASTEN = (() => {
  const T = $('tafelR'), weg = document.createElement('button'); T.tabIndex = -1;
  weg.id = 'zumInhalt'; weg.type = 'button'; weg.textContent = 'Zum Inhalt'; document.body.prepend(weg);
  const inTafel = () => { T.focus({ preventScroll: true }); T.scrollIntoView({ block: 'nearest' }); };
  weg.addEventListener('click', e => { e.stopPropagation(); inTafel(); });
  const verloren = () => { const a = document.activeElement; return !a || a === document.body || a === document.documentElement; };
  let taste = 0; addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') taste = performance.now(); }, true);
  addEventListener('click', e => {
    if (e.detail || !e.isTrusted || performance.now() - taste > 1000) return; const k = e.target.closest && e.target.closest('[data-do]'); if (!k) return;
    const ruf = k.dataset.do, tafel = T.contains(k);
    const setzen = () => { if (!verloren() || $('fenster').open) return; const n = [...document.querySelectorAll(`[data-do="${CSS.escape(ruf)}"]`)].find(b => !b.disabled && b.getBoundingClientRect().width && T.contains(b) === tafel); if (n) n.focus({ preventScroll: true }); else inTafel(); };
    [0, 120, 600].forEach(ms => setTimeout(setzen, ms));
  }, true);
  return { inTafel };
})();
