// ============================================================
//  05.11.2026 · Lot E5 — LE LIEN PROFOND D'UNE CLOCHE DU MITARBEITER OUVRE
//  TOUJOURS UN ONGLET QUI EXISTE.
//  L'app du salarié a sept onglets (App.jsx, tabbar `ma-tabbar`). Le clic de
//  la cloche faisait `setTab(z.tab)` tel quel : un `tab` inconnu (« lohn »,
//  « unbest », « assistent » ont déjà existé dans des avis, voir lohn/
//  repository.js l.749, durchfuehrung/repository.js l.417, assistent/
//  veille.js l.240) posait un écran VIDE ; un avis sans `tab` mais avec sa
//  semaine laissait l'homme sur l'onglet où il était. Ici : l'onglet s'il
//  existe, sinon le Plan pour un avis qui vise une Schicht, les Anträge pour
//  un avis qui vise un panneau ou une fenêtre, sinon « Heute ».
// ============================================================
export const MA_TABS = Object.freeze(["heute", "plan", "stunden", "chat", "material", "antr", "profil"]);

export function maZielTab(z) {
  if (!z || typeof z !== "object") return null;
  if (z.tab && MA_TABS.includes(z.tab)) return z.tab;
  if (z.weekTag || (z.block != null && z.tag != null)) return "plan";
  if (z.bereich || z.modal) return "antr";
  return "heute";
}
