/* ---------- Ein Vorschlag ist sofort als Vorschlag zu sehen (Chef, 26.12.2026, über COORD) ----------
   Vor dem Ja steht über jedem Vorschlag das Schild „Vorschlag“ und „Im Plan ist noch nichts geändert.“ ; die Sätze sagen „könnte einspringen“ (teile/a1-grund.js). Knöpfe behalten ihren Namen.
   Zeigt ein Motor oben keinen Vorschlag, steht das Schild dort, wo der erste steht: unter „Mehr“. Nach dem Ja („Erledigt“) steht es nicht. */
const VORSCHILD = (() => {
  const VOR = /könnten? (?:[^<]{0,160} )?einspringen|würden? (?:[^<]{0,160} )?(?:wechseln|fahren)|data-do="opt:\d/, ERSATZ = /Ein Ersatz ist gefunden|reicht der Ersatz nicht ganz/;
  function dazu(h) {
    if (typeof h !== 'string' || h.includes('class="vs-noch"') || /<section class="zp"[^>]*data-zp="c"/.test(h)) return h;
    const z = h.indexOf('<section class="zp'); if (z < 0) { const i = h.search(/<button class="wahl simw/); return i < 0 ? h : h.slice(0, i) + NOCHV + h.slice(i); }
    const d = h.indexOf('<details class="zp-mehr', z), oben = h.slice(z, d < 0 ? h.length : d), mk = (/data-mk="(\d)"/.exec(oben) || [])[1], h2 = h.indexOf('<h2', z);
    if (h2 > 0 && (VOR.test(oben) || (mk === '3' && /class="zp-l"/.test(oben)) || (mk === '4' && ERSATZ.test(oben)) || (mk === '6' && /data-do="motor:3"/.test(h)))) return h.slice(0, h2) + NOCHV + h.slice(h2);
    const a = '<div class="zp-innen">', i = d < 0 ? -1 : h.indexOf(a, d); return i < 0 || !VOR.test(h.slice(i)) ? h : h.slice(0, i + a.length) + NOCHV + h.slice(i + a.length);
  }
  const huelle = f => (...a) => dazu(f(...a)); pSim = huelle(pSim); pFolgen = huelle(pFolgen); pVoraus = huelle(pVoraus);
  return { dazu };
})();
