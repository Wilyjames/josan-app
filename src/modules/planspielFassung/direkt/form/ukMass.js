// JUMEAU-2 (25.12.2026) — une seule réponse à « wer braucht ein Bett ? ». La maison Unterkunft de la ville (SAKRA.unterkunft) lit l'écran « Bedarf » et les décisions ;
// le modèle brut suppose encore « Ob sie eine Unterkunft brauchen, ist nicht eingetragen » (ohnehaus:, ohnebett:). La fenêtre « Zeit » et la prévision lisaient le brut :
// une question déjà tranchée (« fährt täglich ») y restait. SAKRA non lu : rien ne change. PUR.
export function mitUnterkunft(BAU, SAKRA) {
  const m = SAKRA && SAKRA.unterkunft, alt = BAU && BAU.unterkunft
  return m && Array.isArray(m.objekte) && alt && alt.m ? { ...BAU, unterkunft: { ...alt, m: { ...alt.m, objekte: m.objekte } } } : BAU
}
