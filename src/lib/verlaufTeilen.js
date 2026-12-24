// 24.12.2026 · MA-1 — EINE UNVOLLSTÄNDIGE LESUNG BLEIBT ALS SOLCHE ERKENNBAR, AUCH NACH DEM NEULESEN.
// React Query baut beim Neulesen das Ergebnis nach (replaceEqualDeep). Die Marke `unvollstaendig` (verlauf.js#verlaufMarkiert) steht
// nicht aufzählbar an der Liste und ging dabei verloren : eine beim zweiten Mal gefallene Lesung sah aus wie « keine Einträge »,
// und eine gelungene leere Lesung behielt die alte Marke. Sobald eine Seite die Marke trägt, gilt die neue Liste, wie sie kam.
import { replaceEqualDeep } from "@tanstack/react-query";
export const verlaufTeilen = (alt, neu) => ((alt && alt.unvollstaendig) || (neu && neu.unvollstaendig) ? neu : replaceEqualDeep(alt, neu));
/** Für jede Abfrage unter ["eventlog"]. Ein Banc mit einem nachgebauten Client bleibt, wie er war. */
export function verlaufTeilenAnmelden(client) {
  try { client.setQueryDefaults(["eventlog"], { structuralSharing: verlaufTeilen }); } catch { /* nachgebauter Client */ }
}
