// ============================================================
//  T44 · P1 P54 (d1) — LA RÈGLE DU DROIT À CONGÉS EST RÉGLABLE.
//
//  Correction du propriétaire (16.11.2026) : « il doit y avoir un réglage où je
//  peux changer la RÈGLE ». Deux nombres ne suffisaient pas (P54c). M6 (0m0r)
//  décide P54d « Urlaubsregel » ; M5 (8ozg) le relit en droit et le coupe en
//  deux, parce qu'une moitié serait FAUSSE livrée seule :
//
//   · (d1) — CE FICHIER : la règle « Feste Tage je Vertragsart » (celle
//     d'aujourd'hui : Vollzeit 24, Teilzeit 12), plus les trois options
//     (Untergrenze, arrondi, Minijob).
//   · (d2) — PAS ICI : les règles « anteilig nach Arbeitstagen » et
//     « gesetzliches Minimum ». Elles donnent un droit en JOURS DE TRAVAIL DE
//     LA PERSONNE, et le compte Urlaub décompte aujourd'hui du lundi au
//     vendredi pour TOUT LE MONDE (verwaltung/logic.js#urlaubstageListe). Un
//     3 jours/semaine à qui l'on donnerait 12 jours ne prendrait que
//     2,4 semaines : SOUS LE MINIMUM LÉGAL. Ces deux règles ne sont donc même
//     pas PROPOSÉES à l'écran tant que les jours de la personne n'existent pas.
//     `URLAUB_REGELN` ne contient qu'une entrée, et c'est voulu.
//
//  L'INTERRUPTEUR : `lohn:urlaub_regel`, AUS par défaut. AUS, ce module rend
//  `null` partout et `lib/vertrag.js` garde ses 24 / 12 à l'octet.
//
//  LA DATE : les valeurs vivent dans les Lohn-Einstellungen datées (gültig ab,
//  par mois) et se lisent au **1er janvier de l'année du compte Urlaub**
//  (règle M5 D). Changer la règle ne réécrit donc jamais une année passée, et
//  une version « gültig ab 2027-01 » ne touche pas 2026.
//
//  CE QUE CE MODULE NE FAIT PAS : il ne regarde jamais `ma.urlaubTage`. La
//  saisie d'une personne passe avant la règle, et c'est `vertrag.js` qui le
//  dit, à un seul endroit.
//
//  Fiche : docs/schalter/lohn-urlaub-regel.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { lohnEinstellungWert } from "./lohnEinstellungenWirkung.js";
import { heuteIso } from "./dates.js";

export const URLAUB_REGEL_SCHALTER = "lohn:urlaub_regel";

//  Les clés des réglages Lohn (datées, append-only, dans state:lohneinstellungen).
export const URLAUB_REGEL_SCHLUESSEL = "urlaub.regel";
export const URLAUB_VOLLZEIT_SCHLUESSEL = "urlaub.tageVollzeit";
export const URLAUB_TEILZEIT_SCHLUESSEL = "urlaub.tageTeilzeit";
export const URLAUB_UNTERGRENZE_SCHLUESSEL = "urlaub.untergrenze";
export const URLAUB_RUNDUNG_SCHLUESSEL = "urlaub.rundung";
export const URLAUB_MINIJOB_SCHLUESSEL = "urlaub.minijobEinbeziehen";

//  LES DÉFAUTS SONT CEUX DU CODE D'AUJOURD'HUI, pas des nombres réécrits ici.
export const URLAUB_VOLLZEIT_STANDARD = 24;
export const URLAUB_TEILZEIT_STANDARD = 12;

//  Les règles. `anteilig` et `gesetzliches_minimum` arrivent avec (d2) — voir
//  l'en-tête : les proposer sans les jours de la personne serait les proposer
//  fausses.
export const REGEL_FESTE_TAGE = "feste_tage";
export const URLAUB_REGELN = [REGEL_FESTE_TAGE];

//  L'arrondi ne va JAMAIS vers le bas (M5 : la loi n'arrondit pas un prorata ;
//  le §5 Abs. 2 BUrlG ne vaut que pour le Teilurlaub d'une année incomplète).
export const RUNDUNG_KEINE = "keine";
export const RUNDUNG_HALBER_TAG = "halber_tag";
export const RUNDUNG_GANZER_TAG = "ganzer_tag";
export const URLAUB_RUNDUNGEN = [RUNDUNG_KEINE, RUNDUNG_HALBER_TAG, RUNDUNG_GANZER_TAG];

//  LE MINIMUM LÉGAL EST EN SEMAINES (BUrlG §3 Abs. 1 : 24 Werktage comptés sur
//  six jours = QUATRE SEMAINES). Il doit se dire dans l'unité du décompte. En
//  (d1), ce décompte est le seul qui existe : du lundi au vendredi, pour tout
//  le monde. Quatre semaines y valent donc vingt jours.
export const URLAUB_MINIMUM_WOCHEN = 4;
export const ZAEHLUNG_TAGE_JE_WOCHE = 5;
export const URLAUB_UNTERGRENZE_TAGE = URLAUB_MINIMUM_WOCHEN * ZAEHLUNG_TAGE_JE_WOCHE;

//  L'interrupteur, et la main que seuls les bancs prennent.
let URLAUB_REGEL = null;
export function urlaubRegelSetzen(an) { URLAUB_REGEL = an == null ? null : !!an; }
export function urlaubRegelAn() {
  if (URLAUB_REGEL !== null) return URLAUB_REGEL;
  try { return schalterAn(URLAUB_REGEL_SCHALTER) === true; } catch { return false; }
}

/** Le 1er janvier de l'année d'une date — le jour où se lit un droit à congés. */
export const urlaubJahresAnfang = (datum = null) => {
  const m = /^(\d{4})/.exec(String(datum || heuteIso()));
  return `${m ? m[1] : String(new Date().getFullYear())}-01-01`;
};

/** La valeur d'un réglage pour l'ANNÉE de `datum`. Rien de posé : `standard`. */
const regelWert = (schluessel, datum, standard) => {
  try { return lohnEinstellungWert(schluessel, urlaubJahresAnfang(datum), standard); }
  catch { return standard; }
};
const zahlWert = (schluessel, datum, standard) => {
  const n = Number(regelWert(schluessel, datum, standard));
  return Number.isFinite(n) && n >= 0 ? n : standard;
};
const jaNein = (schluessel, datum, standard) => {
  const v = regelWert(schluessel, datum, standard);
  return v === true || v === "an" || v === "true";
};

/** Arrondir — vers le HAUT ou pas du tout. Jamais vers le bas. */
export function urlaubAufrunden(tage, modus) {
  if (!Number.isFinite(tage)) return tage;
  if (modus === RUNDUNG_HALBER_TAG) return Math.ceil(tage * 2) / 2;
  if (modus === RUNDUNG_GANZER_TAG) return Math.ceil(tage);
  return tage;
}

/** La règle choisie, pour l'année de `datum`. */
export const urlaubRegelGewaehlt = (datum = null) => {
  const r = String(regelWert(URLAUB_REGEL_SCHLUESSEL, datum, REGEL_FESTE_TAGE));
  return URLAUB_REGELN.includes(r) ? r : REGEL_FESTE_TAGE;
};

/** Le droit annuel que la RÈGLE donne à une sorte de contrat, ou `null`.
 *
 *  `art` : "vollzeit" · "teilzeit" · "minijob" · null (pas de contrat connu).
 *  `null` veut dire « la règle n'a rien à dire » — l'interrupteur est AUS, le
 *  contrat n'est pas servi par la règle, ou il lui manque une donnée. Le
 *  décider ici, en un seul endroit, c'est ce qui permet à `vertrag.js` de
 *  rester lisible et à « nicht erfasst » de garder son sens.
 */
export function urlaubRegelTage(art, datum = null) {
  if (!urlaubRegelAn()) return null;
  if (urlaubRegelGewaehlt(datum) !== REGEL_FESTE_TAGE) return null;   // (d2)

  const vollzeitTage = zahlWert(URLAUB_VOLLZEIT_SCHLUESSEL, datum, URLAUB_VOLLZEIT_STANDARD);
  const teilzeitTage = zahlWert(URLAUB_TEILZEIT_SCHLUESSEL, datum, URLAUB_TEILZEIT_STANDARD);

  //  Minijob : la règle ne le sert QUE si le propriétaire a coché la case. La
  //  règle « feste Tage je Vertragsart » n'a pas de ligne « Minijob » ; sous la
  //  case, c'est la ligne Teilzeit qui vaut pour lui, et l'écran le dit.
  //  RÉSERVE LÉGALE DE M5 (8ozg) : le BUrlG s'applique AUSSI au Minijob, et la
  //  case devrait donc être cochée. Je la livre DÉCOCHÉE — à l'allumage, rien
  //  ne doit changer en silence — et la décision revient au propriétaire.
  const tage = art === "vollzeit" ? vollzeitTage
    : art === "teilzeit" ? teilzeitTage
    : art === "minijob" && jaNein(URLAUB_MINIJOB_SCHLUESSEL, datum, false) ? teilzeitTage
    : null;
  if (tage == null) return null;

  //  L'arrondi d'abord, l'Untergrenze ensuite : le minimum a le dernier mot,
  //  et comme l'arrondi ne descend jamais, l'ordre ne peut pas faire perdre un
  //  jour à personne.
  const gerundet = urlaubAufrunden(tage, String(regelWert(URLAUB_RUNDUNG_SCHLUESSEL, datum, RUNDUNG_KEINE)));
  return jaNein(URLAUB_UNTERGRENZE_SCHLUESSEL, datum, false)
    ? Math.max(gerundet, URLAUB_UNTERGRENZE_TAGE) : gerundet;
}
