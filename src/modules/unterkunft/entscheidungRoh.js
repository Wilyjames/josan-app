// ============================================================
//  UK-08 (audit 08-B4, repris le 14.11.2026) — LA CLÉ DES DÉCISIONS SE LIT
//  UNE FOIS. L'écran, son onglet et le veilleur lisaient `liste()` et
//  `kandidatenListe()` sous DEUX clés de requête : deux lectures du MÊME objet
//  (`state:unterkunft_entscheidungen`, qui porte les deux listes — voir le pavé
//  de `entscheidungRoh()` dans repository.js). Ils partagent désormais
//  `UK_ENTSCHEIDUNG_ROH_QK` (une seule lecture, `beides()`) et en tirent
//  chacun sa liste par `select`.
//
//  Le préfixe « unterkunft » de la clé garde l'invalidation commune du module :
//  `queryClient.invalidateQueries(["unterkunft"])` touche toujours les deux.
//  Fichier à part, sans dépendance à repository.js : les écrans et les bancs
//  le lisent même là où le magasin est simulé.
// ============================================================
export const UK_ENTSCHEIDUNG_ROH_QK = Object.freeze(["unterkunft", "entscheidung-roh"]);
/** Les décisions. */
export const ukEntscheidungenAus = (roh) => (roh && Array.isArray(roh.entscheidungen) ? roh.entscheidungen : []);
/** Les candidats ajoutés à la main, RETIRÉS COMPRIS : un retrait garde son motif.
 *  Le veilleur en a besoin entiers ; l'écran filtre lui-même les `entfernt`. */
export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
