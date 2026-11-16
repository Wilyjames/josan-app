// ============================================================
//  Une seule racine React par conteneur (audit 09.11.2026, ④ de A, ak5u).
//
//  CAUSE MESURÉE : en dev, une modification d'un fichier que main.jsx importe
//  (storage.js…) fait rejouer main.jsx par le HMR de Vite, sans recharger la
//  page ; createRoot() était rappelé sur #root, et React levait « removeChild :
//  The node to be removed is not a child of this node » (QM qmcockpit →
//  abweichungen, antr Ablehnen, en 412). En prod main.jsx ne s'exécute qu'une
//  fois : la racine est créée une fois, rien ne change.
//  Le geste : la racine est gardée sur le conteneur ; un second appel la rend,
//  et appelle `nochmal` (en dev : recharger la page — sinon une seconde instance
//  de l'app tourne à côté de la première, et ses écritures se heurtent).
// ============================================================
import { createRoot } from "react-dom/client";

const CLE = "__josanWurzel";

/** La racine React de `conteneur`, créée au premier appel, rendue ensuite (et `nochmal()` alors). */
export function eineWurzel(conteneur, erzeugen = createRoot, nochmal = null) {
  if (!conteneur) throw new Error("eineWurzel : conteneur absent");
  if (conteneur[CLE]) { if (typeof nochmal === "function") nochmal(); return conteneur[CLE]; }
  conteneur[CLE] = erzeugen(conteneur);
  return conteneur[CLE];
}
