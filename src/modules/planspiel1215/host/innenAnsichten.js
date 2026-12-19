// ============================================================
//  PLANSPIEL V2 1218 · INTÉRIEURS — les vues, telles que PLANSPIEL-2 et PLANSPIEL-3 les dessinent (COORD 20:19Z : « Au
//  branchement, tu MONTES ces vues ; tu ne les dessines pas toi-même »). Un morceau à part, chargé à la première ouverture
//  d'un intérieur (clé planspiel:innen_ansicht_1218 AUS : jamais chargé).
//   · Baustelle, Mitarbeiter, Wochenplan, Profil : les vues spéciales de PLANSPIEL-3 (lesen/innen/ansicht/<domaine>.jsx) ;
//   · tous les autres domaines : la vue générique de PLANSPIEL-2 (lesen/innen/ansicht/InnenAnsicht.jsx).
// ============================================================
export const ANSICHTEN = Object.freeze({
  baustelle: () => import("../lesen/innen/ansicht/baustelle.jsx"),
  mitarbeiter: () => import("../lesen/innen/ansicht/mitarbeiter.jsx"),
  wochenplan: () => import("../lesen/innen/ansicht/wochenplan.jsx"),
  profil: () => import("../lesen/innen/ansicht/profil.jsx"),
  // MONTAGES 1218 : la Zentrale (E6) et les Quartiere (E5) de PLANSPIEL-2, par host/montageAnsichten.jsx (clés AUS : jamais ouverts)
  zentrale: () => import("./montageAnsichten.jsx").then((m) => ({ default: m.ZentraleStufe })),
  quartiere: () => import("./montageAnsichten.jsx").then((m) => ({ default: m.QuartiereStufe })),
  // ABLÄUFE 1218 : la vue d'un Ablauf de PLANSPIEL-2 (curseur de la semaine, « Danach ») ; l'hôte lui passe onKw et onAblauf
  // (host/innenMotor.jsx#ansichtMit) — clé planspiel:ablauf_innen_1218 AUS : jamais chargée
  ablauf: () => import("../lesen/innen/ansicht/AblaufAnsicht.jsx"),
});
export const ALLGEMEIN = () => import("../lesen/innen/ansicht/InnenAnsicht.jsx");

/** Le composant de la vue d'un domaine ; null = pas chargé (la couche le dit : « Ansicht nicht geladen »). */
export async function ansichtFuer(domaene, { ansichten = ANSICHTEN, allgemein = ALLGEMEIN } = {}) {
  const laden = (Object.prototype.hasOwnProperty.call(ansichten, domaene) && ansichten[domaene]) || allgemein;
  try { const m = await laden(); return (m && typeof m.default === "function" && m.default) || null; } catch { return null; }
}
