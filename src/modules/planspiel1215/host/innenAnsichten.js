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
  // L10 P-V2-ASSISTENT-STIMME 1221 : « Stimme » = la vue d'hier du lieu (Kommunikation) + le bloc « Josan-Assistent fragen » (clé AUS : jamais chargée)
  assistent_stimme: () => Promise.all([import("./assistentStimmeAnsicht1221.jsx"), ansichtGestern("kommunikation")]).then(([m, K]) => ({ default: m.mitBasis(K) })),
  // ABLÄUFE 1218 : la vue d'un Ablauf de PLANSPIEL-2 (curseur de la semaine, « Danach ») ; l'hôte lui passe onKw et onAblauf
  // (host/innenMotor.jsx#ansichtMit) — clé planspiel:ablauf_innen_1218 AUS : jamais chargée
  ablauf: () => import("../lesen/innen/ansicht/AblaufAnsicht.jsx"),
  // L6 P-V2-GEDAECHTNIS-ORT 1221 : le lieu « Gedächtnis » avec les écrans V2 (clé planspiel:v2_gedaechtnis_ort_1221 AUS : jamais chargée)
  gedaechtnis_ort: () => Promise.all([import("./gedaechtnisOrtAnsicht1221.jsx"), ansichtGestern("zwilling")]).then(([m, Z]) => ({ default: m.mitBasis(Z) })),
});
import { universFuer } from "../lesen/innen/ansicht/univers/universSchalter.js"; import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";
export const ALLGEMEIN = () => import("../lesen/innen/ansicht/InnenAnsicht.jsx");
// L5 P-V2-WENN-R3 1221 : les vues montées hors de la table d'hier (ANSICHTEN reste telle quelle) ; le lieu « Probe »
// (clé planspiel:v2_wenn_r3_1221 AUS : jamais demandée, jamais chargée)
export const ZUSATZ_ANSICHTEN = Object.freeze({ wennr3: () => import("./WennR3Ansicht1221.jsx") });

/** Le composant de la vue d'un domaine ; null = pas chargé (la couche le dit : « Ansicht nicht geladen »).
 *  C2-PS-INTERIEURS-3 1222 (planspiel:innen_modell_1222, AUS : la vue d'hier elle-même, rien chargé) : un lieu avec son bâtiment dessiné montre
 *  le bâtiment, et la vue d'hier sur demande ; les lieux montés avec leur propre vue (Zentrale, Quartiere, un Ablauf) restent.
 *  C2-PS-INNEN-W3 1222 : Stimme, Gedächtnis, Probe et Zeit ouvrent aussi leur bâtiment ; leur outil, entier, est derrière le bouton du haut. */
export async function ansichtFuer(domaene, opt) {
  const A = await ansichtGestern(domaene, opt);
  return !A || opt || EIGENE_VUE.has(domaene) || !innenModellAn() ? A : mitHuelle(A, domaene);
}
/** Une vue d'hier dans son bâtiment ; chargement tombé : la vue d'hier. */
export async function mitHuelle(A, domaene) {
  if (!GEBAEUDE.has(A)) { try { const m = await import("./Modell1222Ansicht.jsx"); if (!GEBAEUDE.has(A)) GEBAEUDE.set(A, m.gebaeudeHuelle(A, WERKZEUG[domaene] || null)); } catch { return A; } }
  return GEBAEUDE.get(A);
}
export const WERKZEUG = Object.freeze({ wennr3: "Und wenn? ausprobieren", zeitort: "Zeit genau ansehen", assistent_stimme: "Josan-Assistent fragen", gedaechtnis_ort: "Ergebnis und Nutzen ansehen" });
const EIGENE_VUE = new Set(["zentrale", "quartiere", "ablauf"]), GEBAEUDE = new WeakMap();
async function ansichtGestern(domaene, { ansichten = ANSICHTEN, allgemein = ALLGEMEIN, univers = UNIVERS } = {}) {
  const laden = (Object.prototype.hasOwnProperty.call(ansichten, domaene) && ansichten[domaene]) || (ansichten === ANSICHTEN && Object.prototype.hasOwnProperty.call(ZUSATZ_ANSICHTEN, domaene) && ZUSATZ_ANSICHTEN[domaene]) || allgemein;   // L5 1221 : ZUSATZ_ANSICHTEN après la table d'hier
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
  const da = HUELLEN.get(A) || je; if (!da.has(domaene)) da.set(domaene, W); HUELLEN.set(A, da);   // deux lectures croisées : une seule enveloppe, la vue n'est pas remontée
  return da.get(domaene);
}
