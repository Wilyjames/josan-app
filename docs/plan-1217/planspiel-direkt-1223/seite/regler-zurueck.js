/* ---------- Was in den neun Motoren eingestellt ist, steht oben, und ein Druck nimmt es zurück ----------
   Auftrag des Chefs über COORD, 26.12.2026: Jede Einstellung ändert das Ergebnis, das man sieht, und man kommt mit einem Druck zurück.
   Die Regler selbst stehen unter „Mehr“. Ist einer verstellt, steht hier gleich unter der Antwort, welcher: ein Knopf je Einstellung und einer für alle.
   Gerechnet wird hier nichts. Annahmen kommen aus anBand (stand.js), der Rest aus S. Ist nichts verstellt, ändert sich an der Ansicht nichts. */
const REGLERZ = (() => {
  if (!DOS.an || typeof MKLAR === 'undefined') return { an: false };
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), vorl = () => L(S.vorl && S.vorl.probe);
  const geld = () => KOSTEN.darf() && S.zd != null, X = (d, t) => `<button type="button" class="anx" data-do="${d}" title="Zurücknehmen">${t}${ico('close')}</button>`;
  /* die Einstellungen, die in DIESEM Motor wirken ; die Annahmen wirken in allen */
  const eigen = i => [
    i === 0 && S.zp === 1 && S.zh != null ? X('rgZur:zh', `Nur ${S.zh.toLocaleString('de-DE')} Std. retten`) : '',
    (i === 0 && S.zp === 1 || i === 6) && geld() ? X('rgZur:zd', `Höchstens ${KOSTEN.zahlE(S.zd)}`) : '',
    i === 3 && S.wert > 0 && KOMB()[S.wert] ? X('rgZur:wert', `Plan ${ABC(S.wert)} statt der Empfehlung`) : '',
    ...(i === 3 ? vorl().map((q, k) => X('vorlLos:' + k, `Vorliebe: ${rein(q.name)}`)) : [])].filter(Boolean);
  const annahmen = () => { const m = /<div class="anl">([\s\S]*?)<\/div>/.exec(anBand('neu')); return m ? m[1] : ''; };
  function band(i) { const e = eigen(i), a = annahmen(); return e.length || a ? `<div class="rg-z" role="status"><div class="rg-k"><span>Eingestellt</span><button type="button" class="mini" data-do="rgZur:alle">Zurücksetzen${ico('undo')}</button></div><div class="anl">${e.join('')}${a}</div></div>` : ''; }
  const offen = () => (S.haus || S.einst || S.live || S.bezug || S.tour ? -1 : MOTV.offen());
  const dazu = h => { const i = offen(); if (i < 0) return h; const b = band(i); if (!b) return h; const m = i === 0 ? /<section class="zp"[\s\S]*?<\/h2>(?:<p class="zp-p">[\s\S]*?<\/p>)?/.exec(h) : /<p class="mk-a"[\s\S]*?<\/p>/.exec(h); return m ? h.slice(0, m.index + m[0].length) + b + h.slice(m.index + m[0].length) : h; };
  const huelle = f => (...a) => dazu(f(...a));
  pSim = huelle(pSim); pFolgen = huelle(pFolgen); pVoraus = huelle(pVoraus); pVerlauf = huelle(pVerlauf); pAuto = huelle(pAuto);
  const ZUR = { zh: () => { S.zh = null; }, zd: () => { S.zd = null; S.zk = S.zkVor || 0; }, wert: () => { S.wert = 0; } };
  ACT.rgZur = (n, k) => { if (ZUR[k]) { ZUR[k](); PROT.neu({ art: 'annahme', titel: { zh: 'Ziel: wieder alle Stunden', zd: 'Obergrenze der Mehrkosten gelöst', wert: 'Wieder der empfohlene Plan' }[k], wer: 'du' }); return malen({ alles: true }); }
    const v = vorl().length; Object.values(ZUR).forEach(f => f()); S.zk = 0; if (v && !AN.genommen.length) { vorl().splice(0); VORLIEB.anwenden(); } if (AN.zahl() + AN.geldZahl()) ACT.anleer(); else { PROT.neu({ art: 'annahme', titel: 'Alle Einstellungen der Motoren zurückgesetzt.', wer: 'du' }); malen({ alles: true }); } };
  return { an: true, band };
})();
