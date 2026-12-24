// ============================================================
//  A6 (24.12.2026) — KRANK UND SCHICHT AM SELBEN TAG: EINE ANTWORT, EIN LOHN.
//  Hier la journée Krank était payée EN PLUS des heures de la Schicht, jusqu'à ce que quelqu'un corrige l'Antrag ou le constat. Décision COORD4 du 24.12 (proposition
//  d'A2-TERRAIN) : au constat, l'app demande ce qui est vrai. La réponse vit sur le constat de la Schicht (`tagAntwort`, mots neutres : d'autres écrans lisent cet objet) :
//   · « gearbeitet »      : la Schicht est payée, Krank ne compte pas ce jour-là ;
//   · « frueher_weg »     : partie malade pendant la Schicht : les heures faites sont payées, Krank ne compte pas ce jour-là. Vaut seulement avec une Ist-Zeit freigegeben :
//                           sans elle, la paie compterait la Schicht entière ;
//   · pas travaillé       : le constat « nicht durchgeführt », comme toujours : Krank est payé, la Schicht non.
//  Sans réponse, rien ne change : les deux restent payés et le Prüfassistent garde son alerte, qui empêche de clore le mois. La Krankmeldung n'est jamais réécrite.
//  Schalter lohn:krank_tag_antwort_1224 (read_from = "an") ; AUS = la paie d'aujourd'hui. Fiche : docs/schalter/lohn-krank-tag-antwort-1224.md
// ============================================================
import { lohnEntscheidAn } from "./lohnEntscheide1111.js";
import { durchfuehrungEintrag } from "./woche.js";
import { istEinsatz, konstatOffen, statusWirkung } from "./lohn.js";
import { dayDate, isoDay } from "./dates.js";
import { gleicherName } from "./format.js";

export const KRANK_TAG_SCHALTER = "lohn:krank_tag_antwort_1224";
export const krankTagAn = () => lohnEntscheidAn(KRANK_TAG_SCHALTER);
export const TAG_ANTWORTEN = Object.freeze(["gearbeitet", "frueher_weg"]);

/** Les jours du mois où cette personne a travaillé malgré un Krank, réponse donnée ET Schicht payée. `istFuer(e)` : la case Ist de la Schicht.
 *  Une Schicht que la paie ne paie pas (pas confirmée, storniert) ne retire jamais le jour Krank : il ne resterait rien. */
export function krankTageGearbeitet({ einsaetze = [], name, monat = "", heute = "", istFuer = null } = {}) {
  const tage = new Set(); if (!krankTagAn()) return tage;
  for (const e of einsaetze || []) {
    if (!e || !gleicherName(e.name, name) || e.lohnZaehltNicht || !(e.wirk || statusWirkung(e.status) || {}).lohn) continue;
    const r = durchfuehrungEintrag(e.weekTag, e.name, e.block, e.tag, e.pi); if (!r || r.st !== "durchgefuehrt" || !TAG_ANTWORTEN.includes(r.tagAntwort)) continue;
    const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag); if (!d || isNaN(d)) continue;
    const iso = isoDay(d), ist = istFuer ? istFuer(e) : null;
    if ((monat && iso.slice(0, 7) !== monat) || (heute && iso > heute) || konstatOffen(e, ist, d)) continue;
    if (r.tagAntwort === "frueher_weg" && !istGiltFuerLohn(e, ist, iso)) continue;
    tage.add(iso);
  }
  return tage;
}
/** La paie compte-t-elle l'heure réelle de cette Schicht ? (Ist freigegeben, ou décompte du Lohn-Manager : la question de la paie elle-même) */
export const istGiltFuerLohn = (e, ist, tag) => istEinsatz(e, ist, tag).ist === true;
