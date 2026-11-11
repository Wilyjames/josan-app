// ============================================================
//  l-revue-b (11.11.2026) · n°47 — « CETTE SCHICHT EST ANNULÉE », À UN SEUL
//  ENDROIT.
//
//  LE FAIT. Le statut d'une Schicht n'est JAMAIS plié avant d'être rangé :
//  `unpackWeek` le garde tel qu'il a été écrit (`status: a[6] || ""`,
//  woche.js l.576) et `weekEinsaetze` le passe tel quel. La maison plie
//  pourtant ce qu'elle juge : `kritisch` est lu
//  `clean(D.kritisch).toUpperCase() === "JA"` (woche.js l.845), et la PAIE lit
//  le statut plié depuis toujours — `lohn.js#statusSchluessel` : minuscules,
//  espaces repliés — avec, en tête de sa branche, la raison écrite : « une
//  donnée entrée par une autre porte » ne passe pas par la traduction de
//  `excel.js`.
//
//  CE QUI ÉTAIT MESURÉ. Trois endroits comparaient le statut à « Storniert »
//  caractère pour caractère, et laissaient donc passer « storniert » :
//   · `dokument/teilen.js#dokumentEmpfaenger` — le Sakra d'une Schicht annulée
//     redevenait DESTINATAIRE du document (le défaut même que BUGS-947/S057-2
//     a nommé, réparé pour une seule graphie) ;
//   · `dokument/unterschrift.js#personenMitCodes` — la personne d'une vacation
//     qui n'a pas eu lieu était nommée AYANT DROIT d'une zone de signature ;
//   · `impakt.js#abwesenheitsImpakt` — la vacation annulée comptait parmi ce
//     qu'une absence touche.
//
//  CE MODULE EST LE CORPS UNIQUE DE CETTE LECTURE, et rien d'autre : pas
//  d'import, pas d'état, pas d'horloge. Il ne REMPLACE pas `statusWirkung`,
//  qui dit ce qu'un statut PAIE ; il répond à la seule question « cette
//  vacation a-t-elle été annulée ? », que trois de mes fichiers posent. Son
//  accord avec la paie est ÉPINGLÉ par un banc, graphie par graphie
//  (`l-revue-b-eine-stornierte-schicht-nennt-niemanden`, cas ④) : deux copies
//  d'une règle finissent par différer, celle-ci rougira avant.
//
//  CE QU'IL NE JUGE PAS. Le mot « Storniert » n'appartient qu'au vocabulaire
//  des SCHICHTEN. Une Fahrgemeinschaft a le sien (Vorschlag, Bestätigt,
//  Abgelehnt, « Änderung erforderlich », Problem, Beendet) et c'est la leçon
//  de BUGS-947/S066-2 : emprunter ce mot là-bas acceptait TOUT. N'appelez donc
//  ceci que sur le statut d'une Schicht.
// ============================================================

/** La forme canonique, celle qu'écrit le menu du plan. */
export const SCHICHT_STORNIERT = "Storniert";

/** Les graphies qui circulent, pour le banc qui tient l'accord avec la paie. */
export const STORNIERT_SCHREIBWEISEN = Object.freeze([
  "Storniert", "storniert", "STORNIERT", " Storniert ", "  storniert  ", "StOrNiErT",
]);

/** Le statut, plié exactement comme `lohn.js#statusSchluessel` le plie. */
const gefaltet = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase();

/** Cette Schicht a-t-elle été annulée ? `false` pour tout ce qui n'est pas ce
 *  statut-là — y compris une chaîne vide (« pas de statut » n'est pas
 *  « annulée ») et un statut d'Ausfall, qui a sa propre règle
 *  (`kunden.js#ausfallArt`). */
export const istStorniert = (status) => gefaltet(status) === "storniert";
