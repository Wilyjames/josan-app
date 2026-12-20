// ============================================================
//  TAGESBERICHT · L'ÉTAT D'UN JOUR ET LES CHIFFRES D'UNE SEMAINE (sans composant).
//  Design TB.2 lot 8 : sortis tels quels de MonatKalender.jsx (tagZustand, wochenZahlen) et de KwLeiste.jsx (wocheVon)
//  pour que la semaine en miniature (MiniWoche.jsx) suive EXACTEMENT la règle de la KW-Leiste, sans lecture ni copie ;
//  un fichier de composants n'exporte que des composants (react-refresh). Aucun changement de règle.
// ============================================================
import { berlinTagPlus } from "../../lib/dates.js";
import { STATUS_OHNE_BERICHT } from "./konstanten.js";
import * as L from "./logic.js";
import { kwVon, monatsGitter, periodenKennzahlen, tagErfasst, tagStunden } from "./logic.js"; import { chiffres1216An } from "../../lib/hotfixChiffres1216.js";   /* FIX-CHIFFRES 16.12 */

/** Les suffixes d'état que la feuille connaît (contrat §4). */
const ZUSTAENDE = ["erfasst", "offen", "heute", "we", "feiertag", "urlaub", "krank", "frei", "leer"];

/** Le premier jour d'affectation de la personne (avant : hors Soll). */
function erstesAb(bericht) {
  const ab = (bericht?.zuordnungen || []).map((z) => z.gueltig_ab).filter(Boolean).sort();
  return ab[0] || null;
}

/** Le Tag rendu par le serveur pour une date, ou null. */
function tagVon(bericht, datum) {
  return (bericht?.tage || []).find((t) => t.datum === datum) || null;
}

/** L'état d'un jour de la grille : suffixe de classe, saisi, ouvert, heures.
 *  `tagStatusKlasse(tag, datum, null, heute, { zuordnungen })` de logic.js décide
 *  (null = fériés RP calculés par logic.js) ; sinon la même règle ici : statut
 *  d'absence > férié > saisi > aujourd'hui > week-end > ouvert (passé, dans le Soll) > vide. */
export function tagZustand(bericht, info, heute) {
  const tag = tagVon(bericht, info.datum);
  const erfasst = !!(tag && tagErfasst(tag));
  const stunden = tag ? tagStunden(tag) : null;
  let klasse = null;
  if (typeof L.tagStatusKlasse === "function") {
    const k = String(L.tagStatusKlasse(tag, info.datum, null, heute, { zuordnungen: bericht?.zuordnungen || null }) || "")
      .replace(/^tb-monat-tag--/, "");
    if (ZUSTAENDE.includes(k)) klasse = k;
  }
  if (!klasse) {
    const ab = erstesAb(bericht);
    const status = tag?.status || null;
    if (status && (STATUS_OHNE_BERICHT.includes(status) || status === "feiertag")) klasse = status;
    else if (info.feiertag) klasse = "feiertag";
    else if (erfasst) klasse = "erfasst";
    else if (heute && info.datum === heute) klasse = "heute";
    else if (info.wochenende) klasse = "we";
    else if (heute && info.datum < heute && (!ab || info.datum >= ab)) klasse = "offen";
    else klasse = "leer";
  }
  if (info.imMonat === false && klasse !== "erfasst") klasse = "leer";
  return { klasse, erfasst, offen: klasse === "offen", tag, stunden };
}

/** Les chiffres d'une semaine : kwUebersicht(bericht, montag, heute).kennzahlen si logic.js l'a,
 *  sinon periodenKennzahlen sur les jours de la semaine. `arbeitstage` = lundi–vendredi
 *  sans les fériés de la grille : le dénominateur de « x / n Tage ». */
export function wochenZahlen(bericht, woche, heute) {
  const montag = woche[0].datum, sonntag = woche[6].datum;
  let k = null;
  if (typeof L.kwUebersicht === "function") { const u = L.kwUebersicht(bericht, montag, heute); k = u ? (u.kennzahlen || u) : null; }
  if (!k) k = periodenKennzahlen(bericht?.tage || [], montag, sonntag, { heute, zuordnungen: bericht?.zuordnungen || [] });
  const arbeitstage = woche.filter((d) => !d.wochenende && !d.feiertag).length;
  return { erfasst: Number(k?.erfasst) || 0, stunden: chiffres1216An() && !(Number(k?.tageMitZeit) > 0) ? null : Number(k?.stunden) || 0, arbeitstage, montag };   /* FIX-CHIFFRES 16.12 G3 (hotfix:chiffres_1216) : aucune heure saisie → null (« — »), jamais « 0 Std. » ; AUS : comme hier */
}

/** Les sept jours de la semaine de `datum`, tels que monatsGitter les rend
 *  (fériés compris) ; à défaut, reconstruits (lundi d'abord). */
export function wocheVon(datum) {
  const w = kwVon(datum);   // { kw, jahr, von, bis, tage } (logic.js) ; une chaîne « lundi » est acceptée aussi
  const montag = typeof w === "string" ? w : w?.von;
  const [j, m] = String(montag).split("-").map(Number);
  const woche = (monatsGitter(j, m) || []).find((w) => w[0]?.datum === montag);
  if (woche) return woche;
  return Array.from({ length: 7 }, (_, i) => ({ datum: berlinTagPlus(montag, i), imMonat: true, wochenende: i >= 5, feiertag: false }));
}

/** L'état montré d'un jour, à partir de la classe de la KW-Leiste (tagZustand). */
export function miniZustand(klasse, info, heute) {
  if (klasse === "erfasst") return "erfasst";
  if (klasse === "offen") return "offen";
  if (klasse === "heute") return info.wochenende || info.feiertag ? "frei" : "offen";
  if (klasse === "leer" && heute && info.datum > heute && !info.wochenende && !info.feiertag) return "kommt";
  return "frei";
}

/** train11 (demande de la propriétaire, 27.11.2026 ; « Diese Woche » de Mein › Tag, clé design) : les sept jours de la KW
 *  de `datum`, chacun avec son VRAI statut (pastille) et l'état de son Bericht, et une somme qui compte EXACTEMENT ce
 *  que la liste montre (hier : un jour Urlaub disait « – frei » mais comptait dans « 3 von 5 »).
 *  `lokal` (facultatif) : { datum, status, von, bis, erfasst } — le jour ouvert dans le TagEditor tel qu'il est saisi,
 *  avant même l'enregistrement ; il remplace ce jour-là lu du serveur (la carte suit le statut tout de suite).
 *  Jour : { datum, wt (0 = lundi), status (clé, ou "feiertag" pour un férié RP sans statut, ou ""), zustand, stunden,
 *  wochenende, feiertag }. zustand : « erfasst » (tagErfasst : un texte, ou Urlaub / Krank / Frei / Schulung) ;
 *  « offen » (jour dû non saisi : passé dans une affectation, ou aujourd'hui) ; « kommt » (jour ouvré à venir) ;
 *  « frei » (week-end, férié ou hors affectation, non saisi). Le week-end n'est JAMAIS « offen » ni dans le Soll, mais
 *  il se saisit : saisi, il dit « erfasst » avec ses heures.
 *  summe : { arbeitstage (lundi–vendredi sans férié RP ni statut Feiertag), erfasst (de ceux-là, saisis),
 *  zusaetzlich (saisis hors de ceux-là : week-end, férié), stunden (les heures des sept jours) }. */
export function wocheAnsicht(bericht, datum, heute, lokal = null) {
  const woche = wocheVon(datum);
  const zuordnungen = bericht?.zuordnungen || null;
  const summe = { arbeitstage: 0, erfasst: 0, zusaetzlich: 0, stunden: 0 };
  const tage = woche.map((info, wt) => {
    const istLokal = !!(lokal && lokal.datum === info.datum);
    const server = tagVon(bericht, info.datum);
    const tag = istLokal
      ? { ...(server || {}), datum: info.datum, status: lokal.status || null, von: lokal.von || null, bis: lokal.bis || null }
      : server;
    const erfasst = istLokal ? lokal.erfasst === true : !!(tag && tagErfasst(tag));
    const status = (tag && tag.status) || (info.feiertag ? "feiertag" : "");
    const feiertag = !!info.feiertag || status === "feiertag";
    const wochenende = !!info.wochenende;
    let zustand;
    if (erfasst) zustand = "erfasst";
    else if (wochenende || feiertag) zustand = "frei";
    else if (heute && info.datum > heute) zustand = "kommt";
    else if (heute && info.datum === heute) zustand = "offen";
    else zustand = heute && (!Array.isArray(zuordnungen) || L.inZuordnung(info.datum, zuordnungen)) ? "offen" : "frei";
    const stunden = tag ? tagStunden(tag) : null;
    if (!wochenende && !feiertag) { summe.arbeitstage += 1; if (erfasst) summe.erfasst += 1; }
    else if (erfasst) summe.zusaetzlich += 1;
    if (stunden != null) summe.stunden += stunden;
    return { datum: info.datum, wt, status, zustand, stunden, wochenende, feiertag };
  });
  summe.stunden = Math.round(summe.stunden * 100) / 100;
  return { tage, summe };
}
