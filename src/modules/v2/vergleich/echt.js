// ============================================================
//  V2 · VERGLEICH · echt.js (C2-VERGLEICH, lot F2 = R11) — la comparaison V1 ↔ V2 sur la semaine RÉELLE déposée.
//  Lit, sans rien modifier, le calcul partagé de l'anschluss (echt.js `lauf` et `echteVerdikte` : même calcul, même cache
//  que les écrans) puis appelle `v1v2Vergleichen` (pur). La réponse V1 n'existe que si l'outil `wochePruefen` est déposé
//  (anschluss/werkzeugTor.js) ; sinon « nicht gemessen ». Rien n'est écrit ni envoyé.
//  Appelé par personne tant que la clé concept:v2_vergleich_1219 est AUS (vergleich/schalter.js).
// ============================================================
import { lauf, echteVerdikte } from "../anschluss/echt.js";
import { rechnungsId } from "../anschluss/neuberechnen.js";
import { v1v2Vergleichen } from "./vergleich.js";

/** → le résultat de `v1v2Vergleichen` pour la semaine montrée (`heute` : le jour de l'écran, aucune horloge ici). */
export function vergleichEcht(stand, { heute = "" } = {}) {
  if (!stand) return v1v2Vergleichen({ v2: null });
  const l = lauf(stand, { heute });
  const v2 = echteVerdikte(stand, { heute });
  return v1v2Vergleichen({ v2, v1: l.v1, versionen: { rechnungsId: l.a && l.a.basis ? rechnungsId(l.a.basis) : null, quellen: l.a && l.a.quellen ? l.a.quellen : {} } });
}
