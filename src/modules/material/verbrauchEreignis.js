// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°9 — UNE CLEF D'ÉVÉNEMENT PAR ENVOI.
//
//  Sans `ereignisId`, la porte reconnaît un événement à son CONTENU (article,
//  Schicht, Menge, acteur — `ereignisSchluessel`, bewegung.js) : une vraie
//  seconde pose identique était rendue comme la première, et le bilan perdait
//  la moitié de ce qui avait été posé (banc `audit-mat-09-…`). La clef est
//  frappée par l'ÉMETTEUR, une fois par envoi, et elle voyage avec lui : la
//  file qui rejoue retrouve l'enregistrement, un second envoi est un fait.
// ============================================================
export function verbrauchEreignisId() {
  return (typeof crypto !== "undefined" && crypto.randomUUID)
    ? "vb-" + crypto.randomUUID()
    : "vb-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}
