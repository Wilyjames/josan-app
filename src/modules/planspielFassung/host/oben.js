// PLANSPIEL-FASSUNG · HÔTE — les bandeaux de l'app (« Kein Netz », « Quelle fehlt ») passent au-dessus du cadre : ils disent aussi ce qui attend d'être envoyé.
//  Le cadre se pose donc SOUS eux, sinon ils couvrent « zurück » au téléphone. La part de l'écran, en % : 0 sans bandeau.
export const BAENDER = '.off-leiste,.netz-band'
export function bandAnteil(dok, hoehe) {
  let u = 0; for (const b of dok.querySelectorAll(BAENDER)) { const r = b.getBoundingClientRect(); if (r.height > 0 && r.top <= u + 1 && r.top < hoehe / 2) u = Math.max(u, r.bottom) }
  return hoehe > 0 ? Math.round(Math.min(.5, Math.max(0, u / hoehe)) * 1e4) / 100 : 0
}
/** Suit les bandeaux tant que le cadre est ouvert. → arrêter */
export function untenBleiben(el, { dok = document, fenster = window } = {}) {
  let bild = 0; const messen = () => { bild = 0; const t = bandAnteil(dok, fenster.innerHeight) + '%'; if (el.style.top !== t) el.style.top = t }, bald = () => { if (!bild) bild = fenster.requestAnimationFrame(messen) }
  const M = new fenster.MutationObserver(bald); M.observe(dok.body, { childList: true, subtree: true }); fenster.addEventListener('resize', bald); messen()
  return () => { M.disconnect(); fenster.removeEventListener('resize', bald); if (bild) fenster.cancelAnimationFrame(bild) }
}
