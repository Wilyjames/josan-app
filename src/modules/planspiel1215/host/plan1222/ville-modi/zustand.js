// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · zustand.js — le mode choisi, ses filtres et la position de lecture.
//  10.1 : « le retour restitue la vue, les filtres et la position de lecture ». Quitter la ville par une porte des modes garde
//  l'état dans l'onglet du navigateur (sessionStorage, par profil) ; au retour il est repris UNE fois. Aucune donnée métier :
//  seulement le mode (ou « Mein Platz »), les filtres et l'identifiant choisi, revérifié contre la lecture du moment.
// ============================================================
export const LEER = Object.freeze({ modus: null, frage: null, horizont: "t7", stufe: null, auswahl: null, bau: null, tag: null, funktion: null, liste: false, hinweis: null, fall: null, plan: null, netz: false, teil: null, oben: 0 });
const FELDER = Object.keys(LEER);
const schluessel = (profil) => `planspiel:ville_modi_1222:${profil || "ohne"}`;
const lager = () => { try { return window.sessionStorage; } catch { return null; } };

let Z = LEER; const HOERER = new Set();
export const zustand = () => Z;
export const abonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
export function setzen(t) { Z = Object.freeze({ ...Z, ...t }); HOERER.forEach((f) => f()); }
/** La position de lecture : gardée sans réveiller personne. */
export function obenSetzen(oben) { Z = Object.freeze({ ...Z, oben }); }
/** Un autre mode garde l'horizon, jamais la sélection ni la position d'un autre écran. */
export const modusSetzen = (modus) => setzen({ ...LEER, horizont: Z.horizont, modus });

export function merken(profil, ablage = lager()) { try { ablage.setItem(schluessel(profil), JSON.stringify({ ...Z, hinweis: null })); return true; } catch { return false; } }
export function zurueckholen(profil, ablage = lager()) {
  try {
    const k = schluessel(profil), t = ablage.getItem(k); if (!t) return null; ablage.removeItem(k);
    const o = JSON.parse(t); return o && (o.modus || o.frage === "platz") ? Object.fromEntries(FELDER.map((f) => [f, o[f] === undefined ? LEER[f] : o[f]])) : null;
  } catch { return null; }
}
