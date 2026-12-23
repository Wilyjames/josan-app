// ============================================================
//  VW-17 (TRAIN-42 l.112) — QUAND LA LECTURE DE `state:verwaltung` TOMBE,
//  LE DOSSIER EST « Prüfung nicht möglich », PAS « vide ».
//  Interrupteur `verwaltung:lesefehler_nicht_planbar`, AUS.
//
//  LE DÉFAUT, mesuré au gel : `useVerwaltung` (verwaltung/hooks.js) fait
//  `const daten = q.data || LEER;`. La requête TOMBÉE et la maison SANS
//  pièce rendent donc exactement le même objet : des listes vides. Le hook
//  expose `laedt`, et RIEN qui dise l'échec. En aval, `maPlanbar` juge sur
//  des listes vides : sous le régime par défaut (`nur_abgelaufen`, seul un
//  document PRÉSENT et PÉRIMÉ bloque), tout le monde devient planbar — une
//  panne de lecture ouvre la voie à des hommes dont personne n'a lu les
//  habilitations. C'est l'inverse exact de la doctrine fail-closed que le
//  même module applique déjà quand les pièces médicales sont masquées
//  (DROITS-FUITES B2, `medizinUrteil.js` : « Prüfung nicht möglich »).
//
//  LA RÈGLE : une lecture tombée ferme, et se NOMME. Le motif porte le même
//  mot que B2 (`PRUEFUNG_NICHT_MOEGLICH`, une seule phrase pour une seule
//  idée) et ne nomme AUCUNE fonction — `alleFunktionen` vaut donc `true` :
//  un dossier qu'on n'a pas lu ne se découpe pas par fonction.
//
//  LE CHEMIN est celui de B2, et pour la même raison : un drapeau de module
//  lu DANS `maPlanbar`, et non un paramètre de plus à treize appelants.
//  `useVerwaltung` le pose à chaque rendu (`lesefehlerMelden(q.isError)`) ;
//  il n'est donc jamais plus vieux que la dernière lecture.
//
//  AUS (défaut) : `verwaltungLesefehlerVerdeckt()` rend toujours `false`, le
//  drapeau est posé mais personne ne le lit, et l'app est celle d'aujourd'hui
//  à l'identique. Fiche : docs/schalter/verwaltung-lesefehler-nicht-planbar.md.
// ============================================================
import { PRUEFUNG_NICHT_MOEGLICH } from "./medizinUrteil.js";
import { readFromKarte } from "../../lib/schalterKarte.js";

export const LESEFEHLER_SCHALTER = "verwaltung:lesefehler_nicht_planbar";

/** L'interrupteur, lu comme les autres écrans de ce module (`app_config.read_from`,
 *  relu toutes les 5 min). Absent, autre valeur ou carte illisible = AUS. */
export function lesefehlerNichtPlanbarAn() {
  try { return readFromKarte()[LESEFEHLER_SCHALTER] === "ein"; } catch { return false; }
}

//  La dernière lecture de `state:verwaltung` a-t-elle échoué ? Posé par le
//  hook à chaque rendu. Hors navigateur (bancs, rendu serveur) : `false`.
let LESEFEHLER = false;

/** Le hook dit l'état de SA lecture. Tout ce qui n'est pas vrai vaut « lue ». */
export function lesefehlerMelden(da) { LESEFEHLER = da === true; }

/** Pour le banc et pour qui veut l'état brut, interrupteur ou pas. */
export function lesefehlerDa() { return LESEFEHLER; }

//  Nuit 21.11 (M8.personal, R9 ; règle de M6) — LA LECTURE TOMBÉE SANS MIROIR.
//  `q.isError` ne voit jamais une lecture tombée : `sGet` ne lève pas, il rend
//  le MIROIR (dernier état connu) ou, sans miroir, le repli vide — et c'est ce
//  repli vide qui faisait de tout le monde un homme planbar. La porte de
//  lecture (`verwaltungRepository.uebersicht`) le dit ici à chaque lecture.
//  Servie depuis le miroir, la lecture tombée NE ferme PAS : on juge sur le
//  dernier état connu (le bandeau « Quelle fehlt » dit déjà qu'il peut dater).
let OHNE_SPIEGEL = false;

/** La porte de lecture dit : tombée ET rien à servir (ni miroir, ni saisie en attente). */
export function lesungOhneSpiegelMelden(da) { OHNE_SPIEGEL = da === true; }

/** Pour le banc : la dernière lecture est-elle tombée sans miroir ? */
export function lesungOhneSpiegel() { return OHNE_SPIEGEL; }

/** Le banc repart d'une maison qui a lu. */
export function lesefehlerVergessen() { LESEFEHLER = false; OHNE_SPIEGEL = false; LESESTAND = null; }

/** Faut-il juger « Prüfung nicht möglich » ? L'interrupteur est allumé ET la
 *  lecture n'a RIEN rendu : requête en erreur (`q.isError`) ou lecture tombée
 *  sans miroir. C'est la SEULE question que `maPlanbar` pose. L'interrupteur
 *  d'abord : éteinte, aucun drapeau n'est lu. */
export function verwaltungLesefehlerVerdeckt() {
  return lesefehlerNichtPlanbarAn() && (LESEFEHLER || OHNE_SPIEGEL);
}

/** Le verdict d'une lecture tombée : fermé, nommé, sans découpe par fonction.
 *  Même forme que `maPlanbar` (planbar / gruende / gesperrteFunktionen /
 *  alleFunktionen). Pur : ne lit ni le drapeau ni l'interrupteur. */
export function maPlanbarBeiLesefehler() {
  return {
    planbar: false,
    gruende: [{
      dokumentId: null, typId: null, typName: "Verwaltung", lesefehler: true,
      nichtMoeglich: true, pruef: PRUEFUNG_NICHT_MOEGLICH, funktionen: [],
    }],
    gesperrteFunktionen: [],
    alleFunktionen: true,
  };
}

//  23.12 (A1, constat de RECETTE) — « PAS ENCORE LU » N'EST PAS « NON ». Tant que le dossier du personnel n'est pas
//  arrivé, la prévision de la Deckung comptait chaque personne comme pas sûre : « 32 von 35 » au lieu de « 5 von 35 »
//  chez l'Einsatzleitung, une ouverture sur quatre. Le hook dit où en est SA lecture ; la prévision se tait d'ici là.
let LESESTAND = null;
/** « laedt », « fehler », ou null = le dossier est là (ou personne ne l'a demandé ici). */
export function lesestandMelden(stand) { LESESTAND = stand === "laedt" || stand === "fehler" ? stand : null; }
/** MA-TELEFON 23.12 (R24) — la liste que le hook rend quand le dossier n'a AUCUNE valeur (pas encore lu, ou le serveur a répondu « rien ») : la même
 *  liste, reconnue à son identité par celui qui calcule. Un dossier lu et vide est une autre liste. Ne jamais y écrire. */
export const UNGELESENE_LISTE = Object.freeze([]);
/** Une réponse sans valeur se relit seule : 3 s, 15 s, 1 min, puis 3 min, six fois au plus. `n` = réponses reçues. */
export const OHNE_WERT_MS = Object.freeze([3000, 15000, 60000, 180000]);
export const ohneWertNachlesen = (data, n) => (data && data.ohneWert && n <= 6 ? OHNE_WERT_MS[Math.min(Math.max(n, 1), OHNE_WERT_MS.length) - 1] : false);
export const verwaltungLesestand = () => LESESTAND || (OHNE_SPIEGEL ? "fehler" : null);
