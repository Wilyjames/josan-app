// FAUTE-A2-partiels-07 (audit 13.11) — l'identifiant du remplaçant, pour l'hôte du Wochenplan (App.jsx).
// `maByName` rend le PREMIER homonyme : passé tel quel en `maIdVon`, il annulait REVUE-1111 R-2 (deux homonymes =
// « nicht eindeutig », jamais le premier venu) et la confirmation partait chez une autre personne.
// Ici : un seul porteur du nom → son id ; zéro ou plusieurs → null (l'hôte n'invente rien).
import { gleicherName } from "../../lib/format.js";

export function maIdEindeutig(stammdaten, name) {
  const ids = [...new Set(((stammdaten && stammdaten.mitarbeiter) || [])
    .filter((m) => m && m.id && gleicherName(m.name, name)).map((m) => String(m.id)))];
  return ids.length === 1 ? ids[0] : null;
}
