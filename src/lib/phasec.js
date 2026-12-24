// ============================================================
//  LA PORTE UNIQUE DES ÉCRANS DE LA PHASE C — ouvrir, refuser, fermer.
//
//  POURQUOI CE FICHIER EXISTE (29.09.2026 · C5, clause 219). La phase C a
//  livré cinq écrans dans quatre arbres séparés : Dokument-Ansicht (F4),
//  Baustellen-Checkliste (update 3), Kontrolle vorbereiten (update 4),
//  LNW-Vorbereitung et Kunden-Stammdaten (update 5). Le concept demande
//  qu'ils s'ouvrent depuis SIX endroits déjà existants : le Baustellen-
//  Postfach, le Datencenter, le chantier, sa Schicht (SchichtDetail), le
//  module ln et les Stammdaten. Six endroits qui ne se connaissent pas, et
//  qui vivent dans six fichiers différents.
//
//  La solution évidente — faire descendre six props depuis `App.jsx` — est
//  précisément ce que la section 7 du concept interdit : « App.jsx se réduit
//  à chaque phase par déplacement des vues vers leurs modules ». Six props
//  de plus, traversant quatre niveaux, l'auraient fait grossir.
//
//  Ce module est donc LA MÊME MÉCANIQUE QUE `frage.js` : aucun JSX, une
//  file d'attente, un hôte qui s'abonne. L'appelant écrit une ligne ; l'hôte
//  (`modules/phasec/PhaseCSchirme.jsx`), monté UNE fois par `App.jsx`, rend
//  l'écran demandé.
//
//  CE QUI VOYAGE ET CE QUI NE VOYAGE PAS. Le descripteur ne porte que des
//  CLÉS — `baustelleKey`, `dokumentId`, `tag`. Jamais un objet de données,
//  jamais un nœud React, jamais une fonction. L'hôte re-dérive tout depuis
//  `data`, qui est la source unique : un descripteur qui transporterait une
//  copie du chantier montrerait l'état d'AVANT dès que le plan bouge sous
//  lui, et personne ne le verrait.
//
//  ET TROIS CHAMPS DE MOINS QU'AU PREMIER JET. Le descripteur portait aussi
//  `weekTag` et `bi`. PERSONNE NE LES LISAIT : l'hôte tire la semaine et le
//  bloc du Kasten, qu'il retrouve par `baustelleKey` — laquelle S'ÉCRIT
//  `${week.tag}|${bi}` et contient donc déjà les deux. Les garder aurait
//  posé une SECONDE identité pour le même fait, celle qui diverge au premier
//  correctif (F1). Le banc d'unité les a trouvés en comptant les champs.
//
//  UN REFUS EXIGE SON MOTIF (09.08). Un descripteur incomplet ne « ne fait
//  rien » pas : il rend `{ refus: { code, text } }`, que l'appelant affiche.
//  Un clic en silence est le défaut que cette maison a fermé partout
//  ailleurs ; il ne rentre pas par cette porte.
// ============================================================

/** Les quatre écrans que cette porte sait ouvrir. Les deux autres livraisons
 *  de la phase C — LNW-Vorbereitung et Kunden-Stammdaten — ne passent PAS
 *  par ici : elles vivent dans leur module, en onglet, parce que le concept
 *  les y a demandées (section 4A : « Stammdaten reçoit l'onglet Kunden »,
 *  et la LNW-Vorbereitung est un écran du module ln). Une porte qui les
 *  porterait aussi prétendrait que ce sont des panneaux flottants. */
export const PHASEC_SCHIRME = Object.freeze({
  AKTE: "akte",
  DOKUMENT: "dokument",
  CHECKLISTE: "checkliste",
  KONTROLLE: "kontrolle",
});

/** Ce que CHAQUE écran exige pour savoir de quoi il parle. Une table, pas
 *  quatre `if` dispersés : on peut la lire et la discuter. */
export const PHASEC_PFLICHT = Object.freeze({
  [PHASEC_SCHIRME.AKTE]: ["baustelleKey"],
  [PHASEC_SCHIRME.DOKUMENT]: ["dokumentId"],
  [PHASEC_SCHIRME.CHECKLISTE]: ["baustelleKey"],
  [PHASEC_SCHIRME.KONTROLLE]: ["baustelleKey"],
});

/** Les motifs de refus, nommés. Un code se teste ; un texte se lit. */
export const PHASEC_REFUS = Object.freeze({
  UNBEKANNT: "phasec_schirm_unbekannt",
  OHNE_ZIEL: "phasec_ohne_ziel",
});

export const PHASEC_REFUS_TEXT = Object.freeze({
  [PHASEC_REFUS.UNBEKANNT]: "Diesen Schirm gibt es nicht.",
  [PHASEC_REFUS.OHNE_ZIEL]: "Ohne Baustelle oder Dokument lässt sich der Schirm nicht öffnen.",
});

const sauber = (v) => (v == null ? "" : String(v).trim());

let abonnent = null;         // l'hôte monté, ou null (bancs, rendu serveur)
let warten = null;           // la demande posée avant que l'hôte n'existe
let letzter = null;          // le descripteur courant, pour qui se monte après

/** L'hôte s'annonce au montage et se retire au démontage. */
export function phaseCHostSetzen(fn) {
  abonnent = fn;
  // Une demande posée avant le montage n'est pas perdue : l'hôte la reçoit
  // en arrivant. Sans cela, un clic pendant le chargement d'un morceau à la
  // demande (`faul(...)`) tomberait dans le vide — et ce vide serait muet.
  if (abonnent && warten) { const d = warten; warten = null; abonnent(d); }
  return () => { if (abonnent === fn) abonnent = null; };
}

/**
 *  OUVRIR UN ÉCRAN DE LA PHASE C.
 *
 *  @param descr { schirm, baustelleKey?, dokumentId?, tag? }
 *  @returns `null` quand c'est ouvert ; `{ refus: { code, text } }` sinon.
 *
 *  `tag` est FACULTATIF et ne sert qu'à viser plus fin : la Kontrolle ouverte
 *  depuis une Schicht arrive avec le jour déjà choisi. Absent, l'écran ouvre
 *  sa portée par défaut — il ne devine pas un jour à la place de qui a
 *  cliqué.
 */
export function phaseCOeffnen(descr = {}) {
  const schirm = sauber(descr && descr.schirm);
  const pflicht = PHASEC_PFLICHT[schirm];
  if (!pflicht) {
    return { refus: { code: PHASEC_REFUS.UNBEKANNT, text: PHASEC_REFUS_TEXT[PHASEC_REFUS.UNBEKANNT] } };
  }
  // Le champ exigé doit être RENSEIGNÉ, pas seulement présent : une clé vide
  // ouvrirait un écran qui ne sait pas de quoi il parle, et qui afficherait
  // un vide sans dire pourquoi.
  for (const f of pflicht) {
    if (!sauber(descr[f])) {
      return { refus: { code: PHASEC_REFUS.OHNE_ZIEL, text: PHASEC_REFUS_TEXT[PHASEC_REFUS.OHNE_ZIEL] } };
    }
  }
  const ziel = {
    schirm,
    baustelleKey: sauber(descr.baustelleKey) || null,
    dokumentId: sauber(descr.dokumentId) || null,
    // `tag` est un INDEX : `0` est une valeur — le lundi —, pas une absence.
    // Un `Number(x) || null` l'aurait effacé, et la Kontrolle ouverte depuis
    // la Schicht du LUNDI aurait perdu son jour sans que rien ne le dise.
    // C'est le garde-fou `x || {}` sous une autre forme, et il ment pareil.
    tag: descr.tag !== null && descr.tag !== undefined && descr.tag !== ""
      && Number.isInteger(Number(descr.tag)) ? Number(descr.tag) : null,
    ...(descr.jetzt === true ? { jetzt: true } : {}),   // 24.12.2026, « Kontrolle jetzt machen » (QM) : le Bogen se remplit ici, dans l'app
  };
  letzter = ziel;
  if (abonnent) abonnent(ziel); else warten = ziel;
  return null;
}

/** Fermer. L'hôte reçoit `null` — jamais `{}` : un descripteur vide serait
 *  un écran ouvert sur rien, et c'est exactement le faux vert que la maison
 *  refuse depuis le n°450. */
export function phaseCSchliessen() {
  letzter = null;
  warten = null;
  if (abonnent) abonnent(null);
}

/** Le descripteur courant — pour un hôte qui se monte après coup, et pour
 *  les bancs. Rend `null` quand rien n'est ouvert. */
export function phaseCStand() { return letzter; }

/** Remise à zéro, RÉSERVÉE AUX BANCS : le module garde un état de fichier,
 *  et deux tests d'affilée le partageraient sans cela. */
export function phaseCZuruecksetzen() { abonnent = null; warten = null; letzter = null; }
