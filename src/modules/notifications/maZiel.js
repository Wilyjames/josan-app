// ============================================================
//  05.11.2026 · Lot E5 — LE LIEN PROFOND D'UNE CLOCHE DU MITARBEITER OUVRE
//  TOUJOURS UN ONGLET QUI EXISTE.
//  L'app du salarié a six onglets dans sa barre (App.jsx, tabbar `ma-tabbar`) et deux écrans hors barre. Le clic de
//  la cloche faisait `setTab(z.tab)` tel quel : un `tab` inconnu (« lohn »,
//  « unbest », « assistent » ont déjà existé dans des avis, voir lohn/
//  repository.js l.749, durchfuehrung/repository.js l.417, assistent/
//  veille.js l.240) posait un écran VIDE ; un avis sans `tab` mais avec sa
//  semaine laissait l'homme sur l'onglet où il était. Ici : l'onglet s'il
//  existe, sinon le Plan pour un avis qui vise une Schicht, les Anträge pour
//  un avis qui vise un panneau ou une fenêtre, sinon « Heute ».
// ============================================================
// 07.11.2026 · hotfix rouges prod — la barre du bas de l'app MA (v22) : Heute, Plan, Stunden, Team (« chat »),
// Tank, Material. « tank » manquait : un avis de cloche vers le Tank retombait sur « Heute ». « antr » (Anträge)
// et « profil » ne sont plus dans la barre, mais restent des écrans (App.jsx `tab==="antr"` / `tab==="profil"`) :
// ils restent des cibles valables d'un lien profond.
export const MA_LEISTE = Object.freeze(["heute", "plan", "stunden", "chat", "tank", "material"]);
export const MA_TABS = Object.freeze([...MA_LEISTE, "antr", "profil"]);

export function maZielTab(z) {
  if (!z || typeof z !== "object") return null;
  if (z.tab && MA_TABS.includes(z.tab)) return z.tab;
  if (z.weekTag || (z.block != null && z.tag != null)) return "plan";
  if (z.bereich || z.modal) return "antr";
  return "heute";
}
