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

// ------------------------------------------------------------
//  14.11.2026, rouge mesuré par M4 (…dkol) — CES EXTRACTEURS SONT
//  IDEMPOTENTS, ET C'EST LEUR TRAVAIL.
//
//  `select` ne tourne pas partout : le banc des écrans
//  (`src/__tests__/audit-schirm-rendu.test.js`, pavé ①) remplace `useQuery`
//  par un double qui rend la valeur BRUTE du cache et ignore `select`. Le
//  cockpit y recevait donc `{ entscheidungen, kandidaten }` au lieu d'une
//  liste : trois lecteurs se gardaient par `Array.isArray` et rendaient VIDE
//  en silence, le quatrième appelait `.filter` sur l'objet et cassait l'écran.
//
//  Une liste qui entre ressort donc telle quelle, et chaque lecteur applique
//  l'extracteur sur `q.data`. Avec `select` c'est un passage à vide ; sans
//  lui, c'est la lecture qui manquait. Aucune règle d'affaires ne change.
// ------------------------------------------------------------
const listeAus = (roh, feld) => (Array.isArray(roh) ? roh
  : (roh && Array.isArray(roh[feld]) ? roh[feld] : []));

/** Les décisions. */
export const ukEntscheidungenAus = (roh) => listeAus(roh, "entscheidungen");
/** Les candidats ajoutés à la main, RETIRÉS COMPRIS : un retrait garde son motif.
 *  Le veilleur en a besoin entiers ; l'écran filtre lui-même les `entfernt`. */
export const ukKandidatenAus = (roh) => listeAus(roh, "kandidaten");
