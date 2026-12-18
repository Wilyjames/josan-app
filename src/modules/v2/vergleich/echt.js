// ============================================================
//  V2 · VERGLEICH · echt.js (C2-VERGLEICH, lot F2 = R11) — la comparaison V1 ↔ V2 sur la semaine RÉELLE déposée.
//  Lit, sans rien modifier, le calcul partagé de l'anschluss (`lauf` et `echteVerdikte` d'anschluss/echt.js : même calcul,
//  même cache que les écrans) puis appelle `v1v2Vergleichen` (pur). C2-ROUGES-POSE-N (banc sicht-1218 ④) : ce fichier,
//  hors anschluss, n'importe PAS echt.js ; l'hôte qui le montera, lecteur inscrit dans LAUF_LESER, passe `lauf` et
//  `echteVerdikte`. Sans eux : « nicht gemessen ». La réponse V1 n'existe que si l'outil `wochePruefen` est déposé
//  (anschluss/werkzeugTor.js) ; sinon « nicht gemessen ». Rien n'est écrit ni envoyé.
//  Appelé par personne tant que la clé concept:v2_vergleich_1219 est AUS (vergleich/schalter.js).
// ============================================================
import { rechnungsId } from "../anschluss/neuberechnen.js";
import { v1v2Vergleichen } from "./vergleich.js";

/** → le résultat de `v1v2Vergleichen` pour la semaine montrée (`heute` : le jour de l'écran, aucune horloge ici ;
 *  `lauf`, `echteVerdikte` : passés par l'hôte, lecteur LAUF_LESER de l'anschluss). */
export function vergleichEcht(stand, { heute = "", lauf = null, echteVerdikte = null } = {}) {
  if (!stand || typeof lauf !== "function" || typeof echteVerdikte !== "function") return v1v2Vergleichen({ v2: null });
  const l = lauf(stand, { heute });
  const v2 = echteVerdikte(stand, { heute });
  return v1v2Vergleichen({ v2, v1: l.v1, versionen: { rechnungsId: l.a && l.a.basis ? rechnungsId(l.a.basis) : null, quellen: l.a && l.a.quellen ? l.a.quellen : {} } });
}
