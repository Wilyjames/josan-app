// K7 (24.12.2026, COORD4) — LE MOTIF D'UN RÉGLAGE EST FACULTATIF. Personne n'avait demandé « 3 à 300 signes ».
// Le serveur et ses journaux gardent leur contrôle (3 à 300) : sans motif, le journal dit « Ohne Grund », jamais une raison inventée.
export const GRUND_LAENGE = 300, OHNE_GRUND = "Ohne Grund";
const rein = (g) => String(g ?? "").trim();
/** Peut-on enregistrer ainsi ? Vide : oui. */
export const grundFrei = (g) => rein(g).length <= GRUND_LAENGE;
/** Ce qui part au serveur et au journal. Un mot très court est gardé tel quel, derrière « Grund: ». */
export const grundSatz = (g) => { const t = rein(g); return !t ? OHNE_GRUND : t.length < 3 ? `Grund: ${t}` : t; };
