// ============================================================
//  K3-FIX W1-h · 30.10.2026 — Audit 05-H1 (Client) : « Woche anlegen » et
//  « Woche kopieren » n'écrivent QUE ce qu'elles changent.
//
//  `persistAll` écrivait `plan:index`, CHAQUE semaine chargée (fenêtre de
//  −240 à +420 jours, archives comprises) puis les Stammdaten : N RPC en
//  série, N semaines en retour, N sauts de version, et une collision sur une
//  vieille semaine étrangère annoncée « Nicht gespeichert » alors que la
//  neuve était bien partie.
//
//  `persistTeile(d, nur)` dit ce qui part :
//    · sans `nur` → tout, comme avant (les cinq autres appelants) ;
//    · `nur.tags` → l'index + ces semaines seulement ;
//    · `nur.stammdaten` → les Stammdaten seulement si vrai.
// ============================================================

/** @returns {{wochen: object[], stammdaten: boolean}} */
export function persistTeile(d, nur) {
  const weeks = (d && d.weeks) || [];
  if (!nur) return { wochen: weeks, stammdaten: true };
  const tags = new Set((nur.tags || []).filter(Boolean));
  return { wochen: weeks.filter((w) => w && tags.has(w.tag)), stammdaten: nur.stammdaten === true };
}
