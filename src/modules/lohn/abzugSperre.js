// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN n°10 / n°11 : PAS D'EXPORT NI DE CLÔTURE
//  SANS LES RETENUES.
//
//  Le Lohn-Monat applique les retenues (`mitAbzuegen`) à partir de trois
//  lectures : les Vorschüsse (`vorQ`), les Kraftstoff-Abzüge (`az`) et, sous
//  `fuhrpark:bussgeld_abzug`, les Fuhrpark-Abzüge confirmés (`fpAbzQ`). Tant
//  qu'une lecture court — ou si elle est tombée — `|| []` la remplace par une
//  liste VIDE : le CSV, le DATEV, la Gesamt-Datei, le PDF, l'Excel et la photo
//  de clôture partaient alors sans Lohnart 2000, Auszahlung = Brutto.
//
//  Même modèle que `azkDatevSperre` (azkAuszahlungRegel.js) : `null` = rien à
//  dire ; sinon `{ art: "laedt" | "fehler", text, detail }`. Aucun montant
//  n'est calculé ici : la garde dit seulement si les entrées sont là.
// ============================================================

export const ABZUG_SPERRE_FEHLER = "Abzüge nicht geladen — Export und Abschluss gesperrt, sonst fehlten Vorschuss-, Kraftstoff- und Fuhrpark-Abzüge. Seite neu laden.";
export const ABZUG_SPERRE_LAEDT = "Abzüge werden geladen — gleich noch einmal versuchen.";

/** `abfragen` : `[{ isError, error, isLoading }]` — une entrée `null`/`undefined` (lecture éteinte) ne compte pas. */
export function abzugSperreVon(abfragen = []) {
  const qs = (abfragen || []).filter(Boolean);
  const fehler = qs.find((q) => q.isError);
  if (fehler) {
    const m = fehler.error && fehler.error.message ? String(fehler.error.message) : "";
    return { art: "fehler", text: ABZUG_SPERRE_FEHLER, detail: m };
  }
  if (qs.some((q) => q.isLoading)) return { art: "laedt", text: ABZUG_SPERRE_LAEDT };
  return null;
}
