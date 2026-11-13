// M3 · 11.11.2026 · PR-verw-l-06 (invalidation :has).
// Ref de rappel STABLE posée sur la racine `.maapp` (App.jsx) : tant que l'app Mitarbeiter est montée,
// <html data-maapp>. Les feuilles lisent `html[data-maapp] …` au lieu de `body:has(.maapp) …` :
// même cible, même spécificité (0,1,1), et plus aucun `:has` hors sujet qui ferait restyler tout le
// document à chaque frappe (le trait `b`, `button`, `.btn-ghost` des règles .frage-bg partait dans
// l'ensemble d'invalidation :has du navigateur). Fonction de module : React ne l'appelle qu'au montage
// (élément) et au démontage (null), jamais à chaque rendu.
export function maAppMarke(el) {
  if (typeof document === "undefined") return;
  document.documentElement.toggleAttribute("data-maapp", !!el);
}
