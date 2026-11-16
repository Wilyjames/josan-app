// ============================================================
//  AUDIT gemeinsam 11.11.2026 · D2 — LE TIROIR DE FILTRES DU TÉLÉPHONE EST UNE VRAIE FENÊTRE MODALE.
//  <ModulNavigation> l'annonce role="dialog" aria-modal="true" ; il doit donc en tenir les trois
//  promesses : le focus y entre à l'ouverture, Tab y tourne, Échap le ferme (lui seul — l'Échap ne
//  monte pas jusqu'aux fenêtres qui l'écoutent sur window) et le focus revient au bouton « Filter ».
//  Un ref à nettoyage (React 19), STABLE (fonction de module) : il n'est posé qu'à l'ouverture du
//  tiroir et retiré à sa fermeture — pas de hook de plus dans le composant (il reste jouable au banc
//  sans DOM), pas d'écouteur sur window.
// ============================================================
const FOKUSSIERBAR = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function blattFokus(n) {
  if (!n || typeof n.addEventListener !== "function") return undefined;
  const kopf = typeof n.closest === "function" ? n.closest(".modnav") : null;
  const ziele = () => [...n.querySelectorAll(FOKUSSIERBAR)];
  const taste = (e) => {
    if (e.key === "Escape") {
      const fertig = n.querySelector('[data-modnav="fertig"]');
      if (fertig) { e.preventDefault(); e.stopPropagation(); fertig.click(); }
      return;
    }
    if (e.key !== "Tab") return;
    const z = ziele();
    if (!z.length) return;
    const jetzt = n.ownerDocument.activeElement, draussen = !n.contains(jetzt);
    if (e.shiftKey && (draussen || jetzt === z[0])) { e.preventDefault(); z[z.length - 1].focus(); }
    else if (!e.shiftKey && (draussen || jetzt === z[z.length - 1])) { e.preventDefault(); z[0].focus(); }
  };
  n.addEventListener("keydown", taste);
  const erstes = ziele()[0];
  if (erstes) erstes.focus();
  return () => {
    n.removeEventListener("keydown", taste);
    const knopf = kopf ? kopf.querySelector(".fsearch-fbtn") : null;
    if (knopf && typeof knopf.focus === "function") knopf.focus();
  };
}
