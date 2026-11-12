// ============================================================
//  08.10.2026 · Wortlaut 451 : POUR LA CHECKLISTE ET LA BAUSTELLENKONTROLLE,
//  SEUL L'ORIGINAL DE LE PROPRIÉTAIRE EST UN DOCUMENT DE LA CATÉGORIE.
//
//  « Ca ne doit pas etre parmis les document des leistungsnachweis..pareil
//  pour lrs checkliste et le baustelle kontrol..pour ces 3 cathegories de
//  document c est le template que je t ai donné qui fait foi..pas celui
//  erzeugt par l app » (le propriétaire, 08.10.2026, 0 h 30).
//
//  CE QUE CE FICHIER TRANCHE, ET LUI SEUL (le moteur PDF, la porte qui range
//  la pièce et le Datencenter le lisent, aucun ne recopie la règle) :
//
//   ① UNE PIÈCE DE CES DEUX CATÉGORIES SORT SUR L'ORIGINAL, ET SUR LUI SEUL.
//     Plus de « Beiblatt zur Vorbereitung · nicht Teil der Vorlage » joint au
//     formulaire (clause 450 appliquée à ces deux catégories), et jamais la
//     feuille redessinée par la maison quand l'original manque : la sortie
//     lève avec `KEIN_ORIGINAL_TEXT`, et l'écran le dit.
//   ② UNE PIÈCE DÉJÀ RANGÉE QUI N'EST PAS L'ORIGINAL SEUL EST « VOM SYSTEM
//     ERZEUGT ». Avant ce jour, la porte ne notait pas sur quel papier la
//     pièce était sortie : une `ausgabe` sans `original`, ou avec des pages
//     annexes, a donc été produite (au moins en partie) par l'app. Elle reste
//     au magasin (rien n'est effacé) ; elle quitte la catégorie et vit dans
//     sa rubrique à part.
//   ③ LE SCAN SIGNÉ REVENU (`rueckgabe`) RESTE UN DOCUMENT DE LA CATÉGORIE :
//     c'est le papier de le propriétaire, signé à la main.
//
//  Le Leistungsnachweis, troisième catégorie de la clause, est tenu par un
//  autre lot (clauses 449 et 450) : il n'est pas nommé ici, et la table se
//  prolonge d'une ligne le jour où les deux lots se rejoignent.
//
//  FICHIER PUR, SANS IMPORT : les identifiants sont écrits ici en toutes
//  lettres pour que le moteur PDF puisse le lire sans tirer `checkliste.js`
//  et `kontrolle.js` ; le banc `wortlaut-451-nur-das-original` vérifie qu'ils
//  sont les mêmes que ceux de ces deux fichiers.
// ============================================================

// 08.10.2026 · Wortlaut 448 à 451, lot du Leistungsnachweis : « la version du
// leistungsnachweis est uniquement celui du template que j ai donné » (449).
// Les trois Leistungsnachweise (FWD, FSG, InfraGO) entrent dans les deux
// listes, et le Papier-LN aussi : c'est un scan, le système ne lui dessine
// jamais de feuille (sans original, la sortie refuse, `pdf.js`).
const LNW_GABARITE = ["LNW-FWD", "LNW-FSG", "LNW-INFRAGO", "LNW-PAPIER"];

/** Les identifiants de GABARIT (ceux de `original/tabelle.js`). */
export const NUR_ORIGINAL_GABARITE = Object.freeze(["Baustellen-Checkliste", "JOS-QM-FB-IBK-001", ...LNW_GABARITE]);
/** Les modèles des DOCUMENTS rangés (`CHECKLISTE_VORLAGE`, `KONTROLLE_VORLAGE_ID`,
 *  et les modèles de Leistungsnachweis, qui sont les mêmes identifiants). */
export const NUR_ORIGINAL_VORLAGEN = Object.freeze(["baustellen-checkliste", "JOS-QM-FB-IBK-001", ...LNW_GABARITE]);

export const KEIN_ORIGINAL_TEXT = "Für diese Vorlage ist kein Original hinterlegt. Das Cockpit erzeugt keine eigene Vorlage.";
export const SYSTEM_ERZEUGT_LABEL = "Vom System erzeugt";
export const KATEGORIE_SYSTEM_ERZEUGT = "systemerzeugt";

export const AUSGABE_STAND = Object.freeze({ ORIGINAL: "original", VOM_SYSTEM: "vom_system" });

const txt = (v) => String(v == null ? "" : v).trim();

/** Ce gabarit ne sort-il QUE sur l'original ? */
export function nurOriginalGabarit(gabarit) {
  const id = txt(gabarit && gabarit.id);
  // Lot 448 : tout modèle de Leistungsnachweis (« LNW-… »), même un
  // identifiant que la liste ne connaît pas, ne sort que sur un original.
  return NUR_ORIGINAL_GABARITE.includes(id) || /^LNW-/i.test(id);
}

/** Ce document rangé est-il d'une des deux catégories ? */
export function nurOriginalDokument(dok) {
  return NUR_ORIGINAL_VORLAGEN.includes(txt(dok && dok.vorlage));
}

/**
 *  La pièce tirée (`ausgabe`) d'un document de ces catégories : l'original
 *  seul, ou une pièce engendrée par le système. `null` quand le document
 *  n'est pas de ces catégories, ou qu'aucune pièce n'a été tirée : on ne
 *  qualifie pas une pièce qui n'existe pas.
 */
export function ausgabeStand(dok) {
  if (!nurOriginalDokument(dok)) return null;
  const a = dok.ausgabe && typeof dok.ausgabe === "object" ? dok.ausgabe : null;
  if (!a || !txt(a.dateiId)) return null;
  const nurDasOriginal = !!txt(a.original) && Number(a.beiblattSeiten || 0) === 0;
  return nurDasOriginal ? AUSGABE_STAND.ORIGINAL : AUSGABE_STAND.VOM_SYSTEM;
}

/** La pièce tirée de ce document a-t-elle été engendrée par le système ? */
export function vomSystemErzeugt(dok) {
  return ausgabeStand(dok) === AUSGABE_STAND.VOM_SYSTEM;
}
