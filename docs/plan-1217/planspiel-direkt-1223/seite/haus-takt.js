/* ---------- Pause und Tempo gelten auch im Haus (887-I4.2) ----------
   Dach, Türen und die Figur im Haus liefen bisher nach der Uhr des Browsers: Pause hielt sie nicht an, „2×“ machte sie nicht schneller.
   Jetzt führt sie der eine Takt der Seite (teile/c3-bild.js): gleiche Zeit, gleiches Tempo, gleiche Pause ; ist das Fenster verdeckt, stehen sie auch.
   Wird unterwegs neu gezeichnet (eine Rechnung ist fertig), bleibt das Bild stehen, bis die Figur am Ziel ist ; dann kommt die neue Zeichnung. Vorher sprang die Figur dabei ans Ziel.
   Wer in der Pause ein Haus öffnet, sieht gleich den Endzustand: Es bleibt nie etwas verborgen. */
const HAUSTAKT = (() => {
  let svg = null, t = 0, ende = 0, wo = '', halt = false, neuer = false;
  const sek = v => parseFloat(v) || 0, laeuft = () => !!svg && svg.isConnected && t < ende;
  const steht = () => halt || !!(S.live && S.live.halt) || !!(S.tour && S.tour.halt && haltHier()), bild = () => INN.h + '|' + INN.k + '|' + S.raum + '|' + S.ding + '|' + S.nah;
  function neu() {
    svg = $('schnitt').querySelector('svg'); t = ende = 0; neuer = false; if (!svg || !svg.pauseAnimations) { svg = null; return; }
    svg.querySelectorAll('animate,animateMotion,animateTransform,set').forEach(e => { ende = Math.max(ende, sek(e.getAttribute('begin')) + sek(e.getAttribute('dur'))); }); if (!ende) { svg = null; return; }
    svg.pauseAnimations(); if (steht()) { t = ende; svg.setCurrentTime(t); } else wecken();   /* frisch gezeichnet steht sie bei 0 */
  }
  const alt = innen; innen = (...a) => {
    const v = laeuft() ? svg : null, w = wo, h = INN.h; alt(...a); wo = S.haus ? bild() : ''; if (!S.haus || S.haus !== h) halt = false;
    if (v && wo === w) { const n = $('schnitt').querySelector('svg'); if (n) { n.replaceWith(v); v.pauseAnimations(); v.setCurrentTime(t); neuer = true; wecken(); return; } }
    /* Kein Haus offen: nichts zu takten. Die alte Zeichnung darf keinen Klick kosten. */
    if (S.haus) neu(); else { svg = null; t = ende = 0; neuer = false; }
  };
  TAKTE.push((dt, frei) => { if (!laeuft() || steht()) return false; if (frei) { t = Math.min(ende, t + dt * S.tempo); svg.setCurrentTime(t); } if (t < ende) return true; if (neuer) { neuer = false; innen(false); } return false; });
  /* Pause gedrückt, während ein Haus offen ist */
  { const ac = act; act = s => { if (s !== 'los') return ac(s); const an = S.spielt && !!S.haus; if (an) halt = true; const r = ac(s); if (S.spielt || !S.haus) halt = false; return r; }; }
  return { stand: () => ({ t, ende, laeuft: laeuft(), steht: steht() }) };
})();
window.HAUSTAKT = HAUSTAKT;
