// A1 · 25.12.2026 (COORD) — « Ablehnen » sans motif : UNE règle pour l'écran, le Zwilling et Wily. Urlaub, Krank, Vorschuss : le motif est facultatif ;
// Tausch, Gespräch, Sonstiges le demandent toujours. La personne qui reçoit un Vorschuss refusé sans motif le lit en toutes lettres, jamais un motif vide (n°221).
const FREI = new Set(["urlaub", "krank", "vorschuss"]);
export const ohneGrundOk = (typ) => FREI.has(String(typ || ""));
export const KEIN_GRUND = "Kein Grund angegeben.";
