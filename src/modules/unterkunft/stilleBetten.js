// ============================================================
//  UNTERKUNFT · RESERVIERT, NOCH NICHT MITGETEILT (ZWILLING-SMART-4, T4, 24.12.2026 ; décision de COORD).
//  Un plan pris par « Ja » réserve le lit sans rien dire à la personne (`still: true` sur le séjour, écrit par belegen).
//  Le bureau le voit et le compte comme les autres. La personne l'apprend avec « Plan senden » (planSenden.js), pas avant :
//  ses écrans passent par `ohneStille`. Ici, rien que du calcul : ce fichier est lu par maHeute/nurIch1219.js, donc par les Workers, qui tiennent
//  en un seul fichier ; un import à la demande du magasin y ferait entrer l'app entière (build : 14 Go). L'annonce : stilleBettenSenden.js.
//  Sans clé propre : aucun séjour n'est muet si personne ne l'a demandé.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);

/** Les maisons sans les séjours pas encore annoncés : ce que la personne peut lire. Rien de muet → la même liste. */
export function ohneStille(unterkuenfte) {
  if (!L(unterkuenfte).some((u) => L(u && u.belegungen).some((b) => b && b.still))) return unterkuenfte;
  return unterkuenfte.map((u) => (L(u && u.belegungen).some((b) => b && b.still) ? { ...u, belegungen: u.belegungen.filter((b) => !(b && b.still)) } : u));
}

/** Les séjours muets de ces personnes qui touchent ces jours : [{ u, b }]. */
export function stilleVon(unterkuenfte, { maIds, von, bis }) {
  const wer = new Set(L(maIds).map(txt).filter(Boolean));
  return L(unterkuenfte).flatMap((u) => L(u && u.belegungen).filter((b) => b && b.still && wer.has(txt(b.maId)) && txt(b.von).slice(0, 10) <= bis && (!txt(b.bis) || txt(b.bis).slice(0, 10) >= von)).map((b) => ({ u, b })));
}
