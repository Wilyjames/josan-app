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
import { readFromKarte } from "../../lib/schalterKarte.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";   // nuit 21.11 : le registre des lectures tombées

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

/** Le banc repart d'une maison qui a lu. */
export function lesefehlerVergessen() { LESEFEHLER = false; }

/** Faut-il juger « Prüfung nicht möglich » ? La lecture est tombée ET
 *  l'interrupteur est allumé. C'est la SEULE question que `maPlanbar` pose.
 *  Nuit 21.11 (M8.personal, R9) : `q.isError` ne voit JAMAIS une lecture tombée —
 *  `sGet` ne lève pas, il rend le miroir ou le repli et le dit au registre
 *  (lib/leseFehler.js). Allumée, la clé était donc inerte. Le verdict lit aussi
 *  ce registre, au moment de juger ; l'interrupteur d'abord : éteinte, rien n'est lu. */
export function verwaltungLesefehlerVerdeckt() {
  return lesefehlerNichtPlanbarAn() && (LESEFEHLER || !!leseFehlerFuer("state:verwaltung"));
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
