// ============================================================
//  planSpeicherWarten — l'état de l'attente du magasin du plan (mémoire de
//  module), lu par src/components/PlanSpeicherWartet.jsx. Séparé du composant
//  pour que le fichier .jsx n'exporte qu'un composant (react-refresh), sans
//  désactiver la règle. Le pourquoi : voir l'en-tête du composant.
// ============================================================
import { planungBackendBereit } from "../data/repositories/planung.js";

export const PLAN_SPEICHER_VERZUG_MS = 250;

let zustand = "still";      // "still" (rien à dire) | "wartet" (la décision n'a pas tranché)
let laeuft = null;          // l'observation en cours, partagée
const hoerer = new Set();

function melden(z) {
  if (zustand === z) return;
  zustand = z;
  for (const f of [...hoerer]) f();
}

/** Observe la décision d'équipe du magasin du plan. Rend la promesse de
 *  l'observation en cours (une seule à la fois) ; résout sur le magasin
 *  décidé, ou `null` si la question est tombée. */
export function planSpeicherBeobachten({ bereit = planungBackendBereit, verzug = PLAN_SPEICHER_VERZUG_MS } = {}) {
  if (laeuft) return laeuft;
  let fertig = false;
  const uhr = setTimeout(() => { if (!fertig) melden("wartet"); }, verzug);
  laeuft = Promise.resolve()
    .then(() => bereit())
    .catch(() => null)   // la porte dit elle-même son motif (planungKonfigGrund, console)
    .then((magasin) => { fertig = true; clearTimeout(uhr); laeuft = null; melden("still"); return magasin; });
  return laeuft;
}

/** « wartet » tant que la décision n'a pas tranché (après le délai), sinon « still ». */
export const planSpeicherZustand = () => zustand;

/** Bancs seulement : l'état de module revient à zéro. */
export function _planSpeicherZuruecksetzen() { zustand = "still"; laeuft = null; hoerer.clear(); }

/** L'abonnement de `useSyncExternalStore` : s'abonner lance l'observation. */
export function planSpeicherAbonnieren(f) {
  hoerer.add(f);
  planSpeicherBeobachten();
  return () => { hoerer.delete(f); };
}

