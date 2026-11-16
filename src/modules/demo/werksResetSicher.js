// ============================================================
//  H3 · tour 5 de la relecture (06.11.2026), décision du coordinateur —
//  LA SORTIE D'USINE NE RÉÉCRIT PLUS UN MAGASIN MIXTE DEPUIS UN REPLI.
//  `werksReset` (Master, monde réel) garde la configuration des magasins
//  MIXTES et n'en vide que les opérations : il lit state:material,
//  state:fuhrpark, state:verwaltung et state:statistik, puis réécrit
//  `{ ...lu, <opérations>: [] }`. `sGet` ne jette jamais : une lecture tombée
//  rendait le repli `{}`, et la réécriture effaçait ce que le geste promet de
//  garder (catalogue des types, pièces, fonctions, articles PSA, inventaire du
//  Lager, véhicules, Kostenmodell) — la photo prise juste avant avait lu la
//  même clé en échec, elle ne les portait pas non plus (relecteur, T3).
//  (1) AVANT TOUTE DESTRUCTION, juste après la photo : si l'un des quatre
//  magasins n'a pas été lu au serveur, la sortie d'usine est REFUSÉE, nommée,
//  rien n'est effacé ni écrit (la photo creuse n'est pas posée).
//  (2) Au moment d'écrire, la relecture du magasin doit être sûre aussi ;
//  sinon CE magasin n'est pas réécrit (il garde tout : rien n'est perdu), et
//  le retour le nomme (`nichtGelesen`). Fichier neuf : global.js est cité par
//  numéro de ligne.
//  TOUR 6 (mineurs 3, 4, 5 du relecteur ; 4 INCLUS par le coordinateur) :
//  · les quatre n'étaient pas « les » magasins mixtes : state:unterkunft (les
//    logements), state:finanzen (Kostenmodell, margeZiel, matpreise),
//    state:dokumentationen (le compteur des numéros AKTE), state:fuelreq et
//    state:koordination se réécrivaient encore depuis le repli `{}`. Ils
//    suivent la même règle : refus avant destruction, et pas de réécriture si
//    la relecture est tombée ;
//  · la photo est jugée clé par clé AU MOMENT de sa lecture (`h3Notiz` de
//    `sammleBackup`, lib/backup.js) : une clé tombée puis relue par un autre
//    lecteur avant la fin de la photo refuse aussi ;
//  · le refus nomme les données en clair (et la clé entre parenthèses), au
//    pluriel ; un magasin non réécrit se dit à l'écran
//    (`werksResetNichtGelesenText`, DiagnoseView), plus seulement au retour.
// ============================================================
import { frischGelesen } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";

export const WERKSRESET_GEMISCHT = ["state:material", "state:fuhrpark", "state:verwaltung", "state:statistik",
  "state:unterkunft", "state:finanzen", "state:dokumentationen", "state:fuelreq", "state:koordination"];   // tour 6 : les cinq derniers
const NAMEN = { "state:material": "Material", "state:fuhrpark": "Fuhrpark", "state:verwaltung": "Verwaltung",
  "state:statistik": "Statistik", "state:unterkunft": "Unterkünfte", "state:finanzen": "Finanzen",
  "state:dokumentationen": "Dokumentationen (Nummernzähler)", "state:fuelreq": "Tankanfragen", "state:koordination": "Koordination" };
const benennen = (l) => l.map((k) => `${NAMEN[k] || k} (${k})`).join(", ");
const sicher = (k) => frischGelesen(k) && !leseFehlerFuer(k);

/** (1) Juste après la photo : lève un refus nommé si un magasin mixte n'est pas
 *  sûrement lu. `notiz` (tour 6) : les issues notées par `sammleBackup` à
 *  chaque lecture ; une clé que la photo n'a pas lue est jugée maintenant. */
export function h3WerksResetVorher(notiz = null) {
  const l = WERKSRESET_GEMISCHT.filter((k) => (notiz && notiz.versucht.has(k) ? notiz.unsicher.has(k) : !sicher(k)));
  if (!l.length) return;
  const e = new Error(`Werksreset abgebrochen: Folgende Daten konnten nicht sicher gelesen werden: ${benennen(l)} — es wurde nichts gelöscht. Bitte erneut versuchen, sobald die Verbindung steht.`);
  e.verweigert = true; e.werksResetUnlesbar = l;
  throw e;
}

/** (2) Au moment d'écrire : vrai si la relecture de `k` est sûre ; sinon note `k` dans `aus`. */
export function h3MischSicher(k, aus) {
  if (sicher(k)) return true;
  aus.push(k);
  console.warn("[werksReset] nicht sicher gelesen, nicht überschrieben:", k);
  return false;
}

/** (3) La ligne de l'écran pour un retour qui porte `nichtGelesen` (tour 6) ;
 *  `null` quand tout a été réécrit. */
export function werksResetNichtGelesenText(r) {
  const l = r && Array.isArray(r.nichtGelesen) ? r.nichtGelesen : [];
  if (!l.length) return null;
  return `Diese Daten wurden nicht zurückgesetzt (nicht sicher gelesen, unverändert): ${benennen(l)}. Bitte den Werksreset wiederholen, sobald die Verbindung steht.`;
}
