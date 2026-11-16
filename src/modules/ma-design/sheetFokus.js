// ============================================================
//  11.11.2026 · REVUE MA-DESIGN — la feuille de Heute (Sheet, MaHeute.jsx) à l'ouverture et à la fermeture.
//  Avant : aria-modal sans focus (le lecteur d'écran et le clavier restaient derrière la feuille), et l'écoute d'Échap
//  se défaisait et se refaisait à CHAQUE rendu (onZu est une fonction neuve à chaque fois).
//  Maintenant : une seule écoute pour toute la vie de la feuille, qui appelle le onZu du moment (zuRef) ; le focus va
//  au bouton « Schließen » à l'ouverture et revient à l'élément d'avant à la fermeture. Pur (document injecté).
//  Banc : src/__tests__/mod-rev-ma-design-1111/sheet-fokus.test.js.
// ============================================================
const fokus = (el) => { if (el && typeof el.focus === "function") { try { el.focus({ preventScroll: true }); } catch { /* élément parti */ } } };

/** Ouvre la feuille : rend la fonction de fermeture (à rendre par useEffect). */
export function sheetOeffnen({ doc = null, zuRef = null, knopf = null } = {}) {
  if (!doc || typeof doc.addEventListener !== "function") return () => {};
  const vorher = doc.activeElement || null;
  const esc = (ev) => { if (ev && ev.key === "Escape" && zuRef && typeof zuRef.current === "function") zuRef.current(); };
  doc.addEventListener("keydown", esc);
  fokus(knopf);
  return () => {
    doc.removeEventListener("keydown", esc);
    if (vorher && vorher !== knopf && (typeof doc.contains !== "function" || doc.contains(vorher))) fokus(vorher);
  };
}
