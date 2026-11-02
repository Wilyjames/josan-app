// ============================================================
//  01.10.2026 · B3 — `state:qualis` A TROIS ÉTATS, JAMAIS DEUX.
//
//  LE FAIT. L'hôte tenait les qualifications dans `useState([])` et chargeait
//  `state:qualis` avec un repli `[]`. Entre le premier rendu et la réponse du
//  magasin, chaque lecteur recevait `[]` et en concluait, de bonne foi, que la
//  maison n'avait AUCUNE qualification : « Schein fehlt » pour un homme dont
//  la pièce n'était simplement pas encore lue, « aucun Nachweis » à l'écran,
//  et — pire — un écrivain qui AJOUTE (`[...qualis, nouveau]`) réécrivait le
//  magasin avec une liste d'un seul élément.
//
//  LES TROIS ÉTATS, dits par la FORME de la valeur et jamais par un drapeau
//  que personne ne passerait :
//
//      null / undefined   PAS ENCORE LU     (`UNGELESEN`)
//      []                 LU ET VIDE        (`LEER`)
//      [ … ]              LU                (`GELESEN`)
//
//  `null` n'est pas `[]`. Un inconnu ne se montre jamais comme un fait, et le
//  repli « ou liste vide » est donc INTERDIT sur cette clé : ce garde-fou-là
//  rend un manque inerte au lieu de le montrer (banc
//  `b3-qualis-ungelesen-garde`).
//
//  Ce module est PUR : ni réseau, ni KV, ni React. Il est l'unique endroit où
//  la maison décide ce que « lu » veut dire pour les qualifications.
// ============================================================

export const QUALIS_STAND = Object.freeze({
  UNGELESEN: "ungelesen",
  LEER: "leer",
  GELESEN: "gelesen",
});

/** L'état d'une valeur de `state:qualis`. Une valeur qui n'est pas une liste
 *  (un objet, une chaîne, un nombre) n'est PAS lue : on ne la prend pas pour
 *  un registre vide. */
export function qualisStand(qualis) {
  if (!Array.isArray(qualis)) return QUALIS_STAND.UNGELESEN;
  return qualis.length ? QUALIS_STAND.GELESEN : QUALIS_STAND.LEER;
}

/** Vrai dès que le registre a RÉPONDU (vide ou non). */
export const qualisGelesen = (qualis) => Array.isArray(qualis);

/** La phrase que l'écran écrit à la place d'une liste qu'il n'a pas. Une clé
 *  de traduction (`tt`) : elle n'est jamais composée à partir d'un code. */
export const QUALIS_UNGELESEN_TEXT = "Nachweise werden noch geladen — noch nichts bewertet";

/** Les titres d'UNE personne, triés par échéance (sans échéance en dernier).
 *  `null` quand le registre n'est pas lu : l'appelant montre alors
 *  `QUALIS_UNGELESEN_TEXT`, jamais « noch keine Nachweise ». */
export function qualisVon(qualis, maId) {
  if (!Array.isArray(qualis)) return null;
  return qualis
    .filter((q) => q && q.maId === maId)
    .sort((a, b) => String(a.ablauf || "9999").localeCompare(String(b.ablauf || "9999")));
}

/** Le registre AVEC un titre de plus. `null` quand il n'est pas lu : un
 *  écrivain qui ajoute à ce qu'il n'a pas lu réécrirait le magasin avec un
 *  seul élément et effacerait toutes les pièces de la maison. Il REFUSE, il
 *  ne devine pas. */
export function qualisMit(qualis, neu) {
  if (!Array.isArray(qualis)) return null;
  return [...qualis, neu];
}

/** Le registre SANS le titre `id`. `null` quand il n'est pas lu (même raison
 *  que `qualisMit`). */
export function qualisOhne(qualis, id) {
  if (!Array.isArray(qualis)) return null;
  return qualis.filter((x) => !x || x.id !== id);
}

/** Les titres qui portent un fichier — pour un COMPTE. `null` quand le registre
 *  n'est pas lu : un compte de « 0 Datei(en) » sur un registre qui n'a pas
 *  répondu est un chiffre faux. */
export function qualisMitDatei(qualis) {
  if (!Array.isArray(qualis)) return null;
  return qualis.filter((q) => q && q.fileId);
}

/** Le registre tel que la FILE DE DÉCISION et les sondes le reçoivent : la
 *  liste quand elle est lue (même vide), `null` sinon. Remplace
 *  le test « liste non vide », qui faisait passer « lu et
 *  vide » pour « pas lu » — l'erreur inverse, tout aussi fausse. */
export const qualisOderNull = (qualis) => (Array.isArray(qualis) ? qualis : null);

/** Ce qu'une LECTURE du magasin dit de l'état du registre. `sGet(clé, repli)`
 *  rend le repli dans DEUX cas que rien ne distingue : la clé est absente (le
 *  serveur a répondu, rien n'a jamais été saisi) et la lecture est tombée
 *  (hors ligne, 401). Le premier est « lu et vide » ; le second est « pas lu ».
 *  `frisch` (`frischGelesen("state:qualis")`, lib/storage.js) les sépare : vrai
 *  quand la dernière lecture a abouti au serveur — et, hors mode équipe ou en
 *  démo, toujours vrai, la mémoire locale faisant foi.
 *
 *    liste           → la liste (lu, vide ou non)
 *    autre + frais   → `[]`   (le serveur a répondu, la clé est absente)
 *    autre + pas frais → `null` (la lecture n'a PAS abouti : on ne dit pas « vide »)
 *
 *  L'appelant qui recharge périodiquement (l'hôte) ne remplace PAS une liste
 *  déjà lue par ce `null` : une lecture ratée ne reprend pas ce qu'une lecture
 *  réussie a donné. */
export function qualisAusLesung(wert, frisch) {
  if (Array.isArray(wert)) return wert;
  return frisch ? [] : null;
}
