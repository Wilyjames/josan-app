// ============================================================
//  MA-TELEFON · 23.12.2026 — LE BANDEAU « Kein Netz » NE COUVRE PLUS L'EN-TÊTE.
//  Vu à 360 × 780 : dans un chat plein écran, « Zurück » et le titre étaient sous le bandeau (98 de haut, collé en haut,
//  z 9800) : sans réseau, on ne pouvait plus sortir du fil. Pareil pour l'en-tête collant en défilant.
//  Ici : la hauteur réelle du bandeau, en variable (`--off-h`), et la marque `data-off` sur <html>. Les règles qui
//  s'en servent sont ici, posées dans <head> au premier bandeau. Sans bandeau : ni marque, ni variable, rien ne bouge.
//  Banc : components/__tests__/ma-telefon-off-hoehe-1223.test.js
// ============================================================
/** 23.12.2026 : la barre fermée tient en UNE ligne de 2,5 rem ; le reste est sous « Mehr » (OfflineLeiste.jsx). */
export const OFF_EINE_CSS = `
.off-leiste.off-eine.off-eine{flex-wrap:nowrap;box-sizing:border-box;gap:.5rem;height:calc(2.5rem + env(safe-area-inset-top));padding-top:env(safe-area-inset-top);padding-bottom:0;overflow:hidden}
.off-leiste.off-eine.off-eine>b{flex:0 1 auto;min-width:0;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.off-leiste.off-eine.off-eine>span:not(.off-punkt){flex:1 1 0;min-width:0;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.off-leiste.off-eine.off-eine>span:not(.off-punkt)~span{display:none}
.off-leiste.off-eine.off-eine>.off-btn{flex:none;margin-left:0;min-height:2rem;padding-top:0;padding-bottom:0;white-space:nowrap}
.off-leiste.off-eine.off-eine>.off-btn:last-child{margin-left:auto}
`;
export const OFF_HOEHE_CSS = `${OFF_EINE_CSS}
html[data-off] .maapp .mx-top{top:var(--off-h)}
@media (max-width:63.9375em){html[data-off] .maapp .mx-team.mx-team-sakra,html[data-off] .maapp .mx-team.mx-team-gruppe{top:var(--off-h);height:auto;padding-top:0}}
html[data-off] .maapp .ma-c2-hote.ma-c2-fix{top:var(--off-h)}
html[data-off] .maapp .ma-c2-hote .mx-sheet{max-height:min(90%,calc(100% - var(--off-h)))}
html[data-off] :is(.maapp .modal-bg,body:has(.maapp)>.modal-bg){top:var(--off-h)}
html[data-off] :is(.maapp .modal-bg,body:has(.maapp)>.modal-bg)>.modal{max-height:min(92svh,calc(100svh - var(--off-h) - 1rem))}
`;
function stilEinsetzen(doc) {
  try { if (!doc.head || doc.getElementById("off-hoehe-1223")) return; const s = doc.createElement("style"); s.id = "off-hoehe-1223"; s.textContent = OFF_HOEHE_CSS; doc.head.appendChild(s); } catch { /* sans <head> */ }
}
let beobachter = null;
/** Mesure les bandeaux du haut et pose (ou retire) la variable. Rend la hauteur. */
export function offHoeheMessen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.documentElement) return 0;
  const h = [...doc.querySelectorAll(".off-leiste")].reduce((n, e) => Math.max(n, e.offsetHeight || 0), 0);   // chacun colle à top:0 : ils se recouvrent, le plus haut compte
  const w = doc.documentElement;
  if (h > 0) { stilEinsetzen(doc); w.setAttribute("data-off", ""); w.style.setProperty("--off-h", h + "px"); }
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
