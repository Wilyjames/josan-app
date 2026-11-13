// FAUTE-A2-partiels-36 (audit 13.11) — le toast de « Archivieren » suit la réponse de la porte
// (chat/repository.js archivieren : { archiviertAm } | { schon: true } | { fehler: "keinFaden" }).
// Avant : « Unterhaltung archiviert » quoi qu'elle rende.
export function archivToast(r) {
  if (r && r.fehler) return { text: "Archivieren fehlgeschlagen", art: "err" };
  if (r && r.schon) return { text: "Unterhaltung war schon archiviert", art: undefined };
  return { text: "Unterhaltung archiviert", art: undefined };
}
