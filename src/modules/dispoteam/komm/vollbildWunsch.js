// ============================================================
//  HOTFIX 11.11 · BOUTON TEAM DE LA KOPFLEISTE → TEAM EN VOLLBILD (ordre de le propriétaire).
//  HOTFIX 11.11 (14:55Z, le propriétaire : « voici comment doit s'ouvrir le Team Dispo DE FAÇON STANDARD : le menu caché ») :
//  Team s'ouvre TOUJOURS en Vollbild, quelle que soit l'entrée, et le choix « Zurück » ne survit pas à l'ouverture
//  (plus de mémoire de session). Ce module ne garde que le signal « Vollbild ! » du bouton Kopf quand Team est DÉJÀ
//  ouvert, menus visibles (au bureau). Minuscule, sans React : la Kopfleiste (bundle de départ) l'importe sans tirer Team.
// ============================================================
export const BUREAU = "(min-width:761px) and (min-height:600px)";
export const VERLANGT = "komm:vollbild-verlangt";

export const istBureau = () => {
  try { return !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia(BUREAU).matches); } catch { return false; }
};
export function vollbildVerlangen() {
  if (typeof window !== "undefined" && typeof Event === "function") window.dispatchEvent(new Event(VERLANGT));
}
