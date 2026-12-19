// ============================================================
//  V2 · VERGLEICH · echt.js (C2-VERGLEICH, lot F2 = R11) — la comparaison V1 ↔ V2 sur la semaine RÉELLE déposée.
//  PUR : ne lit PAS le calcul partagé lui-même. Règle anschluss (sicht-1218 ④, « une seule porte ») : hors des lecteurs
//  LAUF_LESER de l'anschluss, nul n'importe anschluss/echt.js. L'appelant (un lecteur LAUF_LESER, compte 1) passe la
//  sortie de `lauf(stand, { heute })` et `echteVerdikte(stand, { heute })` (même calcul, même cache que les écrans), puis
//  filtre le résultat par `vergleichSicht(r, L)` (anschluss/sicht.js). La réponse V1 n'existe que si l'outil `wochePruefen`
//  est déposé (anschluss/werkzeugTor.js) ; sinon « nicht gemessen ». Rien n'est écrit ni envoyé.
//  Appelé par personne tant que la clé concept:v2_vergleich_1219 est AUS (vergleich/schalter.js).
// ============================================================
import { rechnungsId } from "../anschluss/neuberechnen.js";
import { v1v2Vergleichen } from "./vergleich.js";

/** → le résultat de `v1v2Vergleichen` pour la semaine montrée. `l` = lauf(stand, { heute }), `v2` = echteVerdikte(stand, { heute }) ;
 *  rien lu (`l` absent) → « nicht gemessen ». */
export function vergleichEcht(l, v2 = null) {
  if (!l) return v1v2Vergleichen({ v2: null });
  return v1v2Vergleichen({ v2, v1: l.v1, versionen: { rechnungsId: l.a && l.a.basis ? rechnungsId(l.a.basis) : null, quellen: l.a && l.a.quellen ? l.a.quellen : {} } });
}
