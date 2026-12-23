// ============================================================
//  MA-TELEFON · 23.12.2026 — LE BANDEAU « Kein Netz » NE COUVRE PLUS L'EN-TÊTE.
//  Vu à 360 × 780 : dans un chat plein écran, « Zurück » et le titre étaient sous le bandeau (98 de haut, collé en haut,
//  z 9800) : sans réseau, on ne pouvait plus sortir du fil. Pareil pour l'en-tête collant en défilant.
//  Ici : la hauteur réelle du bandeau, en variable (`--off-h`), et la marque `data-off` sur <html>. Les règles qui
//  s'en servent sont dans styles/offPremium1214.js. Sans bandeau : ni marque, ni variable, rien ne bouge.
//  Banc : components/__tests__/ma-telefon-off-hoehe-1223.test.js
// ============================================================
let beobachter = null;
/** Mesure les bandeaux du haut et pose (ou retire) la variable. Rend la hauteur. */
export function offHoeheMessen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.documentElement) return 0;
  const h = [...doc.querySelectorAll(".off-leiste")].reduce((n, e) => Math.max(n, e.offsetHeight || 0), 0);   // chacun colle à top:0 : ils se recouvrent, le plus haut compte
  const w = doc.documentElement;
  if (h > 0) { w.setAttribute("data-off", ""); w.style.setProperty("--off-h", h + "px"); }
  else if (w.hasAttribute("data-off")) { w.removeAttribute("data-off"); w.style.removeProperty("--off-h"); }
  return h;
}
/** Après chaque rendu du bandeau : mesurer, et suivre sa taille (texte sur deux lignes, téléphone tourné). */
export function offHoeheFolgen(doc = typeof document !== "undefined" ? document : null) {
  if (beobachter) { beobachter.disconnect(); beobachter = null; }
  if (offHoeheMessen(doc) > 0 && typeof ResizeObserver !== "undefined") {
    beobachter = new ResizeObserver(() => offHoeheMessen(doc));
    for (const e of doc.querySelectorAll(".off-leiste")) beobachter.observe(e);
  }
}
