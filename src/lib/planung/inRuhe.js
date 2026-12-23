// ============================================================
//  S6-PLANEN (23.12.2026) — UN LONG CALCUL, EN TRANCHES. PUR (l'horloge et la pause se passent en paramètre pour les bancs).
//  Un calcul écrit en générateur (`yield` entre deux personnes) se joue d'un trait (`amStueck` : le résultat d'hier, tout de
//  suite) ou en laissant la main à l'écran toutes les 40 ms (`inRuhe` → Promise). Un seul calcul, deux façons de l'attendre.
// ============================================================
/** `yield PAUSE` : un gros morceau suit, la main est rendue d'abord. */
export const PAUSE = "pause";
export function amStueck(lauf) {
  for (;;) { const x = lauf.next(); if (x.done) return x.value; }
}
const jetztMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const naechste = () => new Promise((ok) => { setTimeout(ok, 0); });
/** `abgebrochen()` vrai : le calcul s'arrête et rend `null` (l'écran a changé de semaine). */
export async function inRuhe(lauf, { scheibe = 40, pause = naechste, uhr = jetztMs, abgebrochen = null } = {}) {
  let ab = uhr();
  for (;;) {
    const x = lauf.next();
    if (x.done) return x.value;
    if (x.value === PAUSE || uhr() - ab >= scheibe) {
      await pause();
      if (abgebrochen && abgebrochen()) return null;
      ab = uhr();
    }
  }
}
