// ============================================================
//  G5 (14.11.2026) — L'INTERRUPTEUR DES SAISIES HORS LIGNE PÉRIMÉES,
//  DANS SON PROPRE MODULE-FEUILLE.
//
//  POURQUOI ICI, ET PAS DANS storage.js. L'état de cet interrupteur a
//  d'abord vécu à la fin de `lib/storage.js`, et `data/backendFlag.js`
//  venait y poser son lecteur. Mesuré : 8 bancs ROUGES d'un coup
//  (lib/__tests__/f3-die-zeile-schreibt-zuerst, agenten-konf2-S10).
//  Ces bancs remplacent `storage.js` par une doublure (`vi.mock`), et
//  `backendFlag.js` cherchait alors sur cette doublure un export qu'elle
//  n'a pas : « No "ausstandVerfallSchalterSetzen" export is defined on
//  the "../storage.js" mock ». Vingt-trois bancs doublent storage.js :
//  tout export neuf que backendFlag.js y appelle les casse TOUS.
//
//  Ce fichier suit donc le patron de `data/netzTot.js`, qui ne pose pas
//  ce problème : un module-feuille, SANS AUCUN IMPORT. Personne ne le
//  double, backendFlag.js y pose son lecteur sans toucher à storage.js,
//  et storage.js ne fait que le LIRE. Au passage, plus de zone morte :
//  la feuille est entièrement évaluée avant tout le reste.
//
//  AUS tant qu'aucun lecteur n'est posé : le rejeu reste alors exactement
//  celui d'aujourd'hui (une saisie vieille part comme avant).
//  Fiche : docs/schalter/offline-ausstand_verfall.md
// ============================================================
export const AUSSTAND_VERFALL_SCHALTER = "offline:ausstand_verfall";

let schalterLesen = null;

/** Pose le lecteur de l'interrupteur (data/backendFlag.js). */
export function ausstandVerfallSchalterSetzen(f) { schalterLesen = typeof f === "function" ? f : null; }

/** EIN seulement si l'interrupteur est à « an ». Sans lecteur : AUS. */
export function ausstandVerfallAn() {
  try { return !!(schalterLesen && schalterLesen(AUSSTAND_VERFALL_SCHALTER)); } catch { return false; }
}

/** Pour les bancs : remet le lecteur à AUS. */
export function _ausstandVerfallFuerBank() { schalterLesen = null; }
