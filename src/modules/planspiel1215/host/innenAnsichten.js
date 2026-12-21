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
  // P-V2-DOSSIER-INNEN 1221 : le niveau « Dossier » (les écrans V2 montés) — clé planspiel:v2_dossier_innen_1221 AUS : jamais chargé
  v2dossier: () => import("./DossierInnen1221.jsx"),
  // L6 P-V2-GEDAECHTNIS-ORT 1221 : le lieu « Gedächtnis » avec les écrans V2 (clé planspiel:v2_gedaechtnis_ort_1221 AUS : jamais chargée)
  gedaechtnis_ort: () => Promise.all([import("./gedaechtnisOrtAnsicht1221.jsx"), ansichtFuer("zwilling")]).then(([m, Z]) => ({ default: m.mitBasis(Z) })),
});
import { universFuer } from "../lesen/innen/ansicht/univers/universSchalter.js";
export const ALLGEMEIN = () => import("../lesen/innen/ansicht/InnenAnsicht.jsx");

/** Le composant de la vue d'un domaine ; null = pas chargé (la couche le dit : « Ansicht nicht geladen »). */
export async function ansichtFuer(domaene, { ansichten = ANSICHTEN, allgemein = ALLGEMEIN, univers = UNIVERS } = {}) {
  const laden = (Object.prototype.hasOwnProperty.call(ansichten, domaene) && ansichten[domaene]) || allgemein;
  let A = null;
  try { const m = await laden(); A = (m && typeof m.default === "function" && m.default) || null; } catch { return null; }
  return A && universFuer(domaene) ? universUm(A, domaene, univers) : A;   // P-INNEN-UNIVERS 1220 (clé AUS : A tel quel)
}

// P-INNEN-UNIVERS · 20.12.2026 (ordre n°92) : clé concept:planspiel_innen_univers_1220 AN et domaine dans UNIVERS_DOMAENEN → la vue
// est enveloppée (onglets « Bild » | « Liste », lesen/innen/ansicht/univers/UniversAnsicht.jsx) ; une enveloppe par vue et domaine.
// AUS : le morceau n'est jamais chargé. Chargement tombé : la vue d'hier.
export const UNIVERS = () => import("../lesen/innen/ansicht/univers/UniversAnsicht.jsx");
const HUELLEN = new WeakMap();
async function universUm(A, domaene, univers) {
  const je = HUELLEN.get(A) || new Map();
  if (je.has(domaene)) return je.get(domaene);
  let W = A;
  try { const m = await univers(); if (m && typeof m.universHuelle === "function") W = m.universHuelle(A, domaene); } catch { return A; }
  je.set(domaene, W); HUELLEN.set(A, je);
  return W;
}
