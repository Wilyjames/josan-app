// ============================================================
//  L'EXCEPTION DU TANKMANAGER — ORDRE DE WILFRID DU 24.10.2026
//
//  « quand il y a Schicht storniert, Ausfallschicht (bezahlt & unbezahlt)
//    usw… les Mitarbeiter sont sommés de rembourser l'argent du Tank. Mais le
//    Tankmanager peut accorder une exception si le Mitarbeiter est trotzdem
//    allé au Schicht parce qu'il ne savait pas. Mais l'exception est streng
//    dokumentiert et vue par le Geschäftsführung, Teamleiter, Einsatzleiter et
//    QM-Manager. »
//
//  CE QUI EXISTAIT DÉJÀ, ET QUI NE SE RÉÉCRIT PAS. La créance naît toute
//  seule : `rueckzahlungsFaelle` (logic.js) relit le plan à l'adresse
//  `schichtId` de chaque Anfrage dont l'argent est parti, et pose un motif dès
//  que la Schicht est Storniert / Ausfallschicht* / effacée / non exécutée, ou
//  que l'homme n'y est plus planifié. Son cycle `offen → erledigt` vit dans le
//  dépôt depuis le Wortlaut 23.07 (8). Rien de tout cela ne bouge ici.
//
//  CE QUI MANQUAIT ENTIÈREMENT : la porte de sortie. Le module réclamait la
//  TOTALITÉ dans les cinq cas, sans un seul chemin pour dire « celui-là y est
//  quand même allé, il ne savait pas ». Le champ `status:"storniert"` que le
//  filtre de `rueckzahlungsFaelle` écarte laissait croire à un mécanisme
//  d'annulation : aucune porte du code ne l'écrit jamais. C'était un champ
//  mort, pas une exception.
//
//  TROIS CHOIX, ET LEUR RAISON.
//
//  ① UN TROISIÈME TERMINAL, PAS UN REGISTRE À PART. L'exception se pose SUR la
//     créance (`rueckzahlungen[]`, `status:"ausnahme"`), jamais dans une table
//     voisine. Une seconde table aurait fait deux vérités sur le même euro —
//     la leçon de la décision n°7 (une dette dérivée ne se duplique pas,
//     sinon la paie retient deux fois le même argent). Et le filtre `schon` de
//     `rueckzahlungsFaelle` (« tout statut sauf storniert ») absorbe ce
//     terminal SANS UNE LIGNE DE CHANGEMENT : le cas cesse d'être re-signalé
//     parce qu'il est tranché, pas parce qu'on l'a caché.
//
//  ② LE MOTIF EST PFLICHT, COMME PARTOUT AILLEURS DANS LA MAISON. Huit modules
//     portent le même garde — `if (!clean(grund)) throw new Error("Grund ist
//     Pflicht")`. Une exonération muette serait pire qu'un refus muet : elle
//     efface de l'argent dû et ne dit pas pourquoi. `rueckzahlungAnfordern`
//     laisse son motif facultatif (`grund || null`) ; l'exception ne le peut
//     pas — c'est elle que la Geschäftsführung relira six mois plus tard.
//
//  ③ LA KENNUNG EST DÉTERMINISTE (critère I1 du Gate Sweep). `uid()` ne tient
//     l'unicité que par une garde métier annexe (« Rückzahlung bereits
//     angefordert »), qu'une quatrième porte posée un jour sans elle
//     contournerait. Une exception porte donc l'id de l'Anfrage qu'elle
//     exonère — `ausnahme:<anfrageId>` — et s'écrit en UPSERT : un rejeu
//     réseau du même geste réécrit la même ligne, il n'en empile pas une
//     seconde. L'unicité ne dépend plus de personne.
// ============================================================
import { clean } from "../../lib/format.js";
import { darfSchreiben } from "../../lib/roles.js";

/** Le troisième terminal d'une Rückzahlung : « offen » → « erledigt » | « ausnahme ».
 *  Lu par le filtre `schon` de `rueckzahlungsFaelle` exactement comme
 *  « erledigt » — un cas tranché ne se re-signale pas. */
export const AUSNAHME_STATUS = "ausnahme";

/** Le domaine de LECTURE de l'exception, dans la matrice des droits
 *  (`SCHREIB_BEREICHE`, roles.js). Un droit de lire dans une table de droits
 *  d'écriture : même choix que `berichte_lesen`, et pour la même raison — le
 *  tableau des Schreibrechte est la seule matrice que la Geschäftsführung
 *  règle à l'écran ; un second tableau pour un seul domaine serait une
 *  deuxième vérité. */
export const AUSNAHME_EINSICHT = "kraftstoff_rueckzahlung_ausnahme";

/** Les QUATRE profils que Wilfrid nomme (24.10) : ils VOIENT chaque exception,
 *  ils n'en accordent aucune. L'ordre est celui de sa phrase.
 *  `master` n'y est pas : `dispo:master` n'est l'adresse de personne dans ce
 *  code (notifications/logic.js), et son droit de lecture lui vient du
 *  standard du domaine, pas de la cloche. */
export const AUSNAHME_ZEUGEN = ["chefin", "teamleiter", "einsatzleiter", "qm"];

/** `ausnahme:<anfrageId>` — la Kennung déterministe (I1). Deux appels du même
 *  geste portent la même, donc écrivent la même ligne. */
export const ausnahmeKennung = (anfrageId) => "ausnahme:" + String(anfrageId || "");

/** Le motif est Pflicht — idiome maison, mot pour mot. */
export function ausnahmeGrundFehler(grund) {
  return clean(grund) ? null : "Grund ist Pflicht";
}

/** La ligne d'exception, dérivée de la créance existante quand il y en a une.
 *  `basis` = la Rückzahlung déjà ouverte pour cette Anfrage (ou null : le
 *  Tankmanager exonère un cas RECONNU que personne n'a encore réclamé — c'est
 *  le chemin normal quand il sait tout de suite que l'homme y est allé).
 *  La créance garde son motif (`grund`, pourquoi l'argent était dû) ;
 *  l'exception porte le sien (`ausnahmeGrund`, pourquoi il ne l'est plus). */
export function ausnahmeEintrag({ basis = null, anfrageId, maId = null, maName = null,
  betrag = 0, forderungGrund = null, grund, wer = null, jetzt = null } = {}) {
  const t = jetzt || new Date().toISOString();
  const b = basis || {};
  return {
    ...b,
    id: ausnahmeKennung(anfrageId),
    anfrageId,
    maId: b.maId || maId || null,
    maName: b.maName || maName || null,
    betrag: Math.round((+(b.betrag != null ? b.betrag : betrag) || 0) * 100) / 100,
    grund: b.grund || forderungGrund || null,
    status: AUSNAHME_STATUS,
    ausnahmeGrund: clean(grund),
    // Un rejeu ne redate pas une décision déjà prise.
    ausnahmeAm: b.ausnahmeAm || t,
    ausnahmeWer: b.ausnahmeWer || wer || null,
    createdAt: b.createdAt || t,
  };
}

/** La créance ouverte (ou l'exception déjà posée) pour cette Anfrage. C'est
 *  elle que l'exception reprend, pour ne pas laisser une réclamation ouverte
 *  derrière une exonération accordée. */
export function ausnahmeBasis(rueckzahlungen, anfrageId) {
  return (rueckzahlungen || []).find((r) => r && r.anfrageId === anfrageId
    && (r.status === "offen" || r.status === AUSNAHME_STATUS)) || null;
}

/** L'UPSERT par Kennung déterministe : la ligne de `neu.id` est remplacée si
 *  elle existe, et celle que l'exception reprend (une créance `offen` née d'un
 *  `uid()`) disparaît DANS LE MÊME MOUVEMENT — jamais une exonération accordée
 *  au-dessus d'une réclamation restée ouverte. */
export function ausnahmeSetzen(rueckzahlungen, neu, basis = null) {
  const liste = (rueckzahlungen || []).filter((r) => r
    && r.id !== neu.id && !(basis && r.id === basis.id));
  return [...liste, neu];
}

/** Le registre, tel que les quatre profils le lisent — le plus récent d'abord. */
export function ausnahmen(rueckzahlungen) {
  return (rueckzahlungen || []).filter((r) => r && r.status === AUSNAHME_STATUS)
    .sort((a, b) => String(b.ausnahmeAm || "").localeCompare(String(a.ausnahmeAm || "")));
}

/** DÉCIDER : le seul Tankmanager (et les deux profils que le standard du
 *  domaine `kraftstoff` porte depuis la décision du 08.08 — la
 *  Geschäftsführung devait pouvoir répondre un jour d'absence). Même porte que
 *  réclamer et que solder : qui peut réclamer peut exonérer, et les séparer
 *  obligerait la maison à se donner un second droit pour un geste plus petit
 *  (la raison écrite au domaine `nichtkonformitaet_massnahme`). */
export const darfAusnahmeGewaehren = (drole, schreibRechte) =>
  darfSchreiben("kraftstoff", drole, schreibRechte);

/** VOIR : les quatre profils nommés, plus le Tankmanager qui décide. */
export const darfAusnahmeSehen = (drole, schreibRechte) =>
  darfSchreiben(AUSNAHME_EINSICHT, drole, schreibRechte);
