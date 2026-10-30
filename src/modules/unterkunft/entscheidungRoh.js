// ============================================================
//  K3-FIX-WAECHTER-SERVER · 30.10.2026 (Audit 08-B4) — LA CLÉ DES DÉCISIONS
//  SE LIT UNE FOIS. L'écran, ses onglets et le veilleur lisaient `liste` et
//  `kandidatenListe` sous deux clés de requête : deux lectures du même objet
//  (`state:unterkunft_entscheidungen`). Ils partagent désormais
//  `UK_ENTSCHEIDUNG_ROH_QK` (une lecture, `beides()`) et en tirent leur liste
//  par `select`. Le préfixe « unterkunft » de la clé garde l'invalidation
//  commune du module.
// ============================================================
export const UK_ENTSCHEIDUNG_ROH_QK = Object.freeze(["unterkunft", "entscheidung-roh"]);
export const ukEntscheidungenAus = (roh) => (roh && Array.isArray(roh.entscheidungen) ? roh.entscheidungen : []);
/** La liste ENTIÈRE, retirés compris : le veilleur en a besoin, l'écran filtre lui-même. */
export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
