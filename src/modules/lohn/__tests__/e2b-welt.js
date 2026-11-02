// ============================================================
//  01.10.2026 · MISSION E2b — LE MONDE DU BANC, ET SES OCTETS.
//
//  Un module d'aide, pas un banc : il bâtit UN monde inventé (une semaine du
//  plan à cheval sur le 1er octobre 2026, deux hommes, des Zuschläge, des
//  absences payées, du Büro) et rend ce que CHAQUE surface de la paie en dit.
//
//  Il n'importe QUE des fonctions qui existaient avant la mission E2b : c'est
//  ce qui permet de le jouer tel quel sur le commit d'hier (43fe18af) pour
//  figer les octets de référence (`e2b-octets-hier.json`), puis sur le code
//  d'aujourd'hui pour prouver qu'une maison SANS Kondition datée rend les
//  MÊMES octets.
//
//  MONDE INVENTÉ, aucune donnée personnelle : « P-E2B-Muster » et
//  « Q-E2B-Beispiel », chantier « E2B Musterstadt ».
// ============================================================
import { emptyBlock, allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { statusWirkung, kategorienLohn, rateFor, satzHerkunft } from "../../../lib/lohn.js";
import { buildGeld } from "../../../lib/geld.js";
import {
  berechneLohnMonat, maVerlauf, maMonatDetail, csvMonat, csvDatev, csvLohnGesamt, datevZeilen,
} from "../logic.js";
import { nachweisMonat } from "../nachweis.js";
import { bueroLohnMonat, bueroMonat, bueroCsvDatev } from "../buero.js";
import { scoreBeitraege } from "../../einsatzsteuerung/logic.js";
import { kandidatScore } from "../../../lib/planungsAssistent.js";

// 28.10.2026 · EXT-06b (Koordinator #23) — le DATEV lit désormais SEULEMENT `datevPersonalnr`
// (aucun repli sur `personalnr`). Ce monde reçoit le même numéro dans le nouveau champ :
// les octets de référence d'hier restent identiques, sortie par sortie.
export const MA_A = { id: "e2b-a", name: "P-E2B-Muster", vertrag: "vollzeit_168", steuerklasse: "1", personalnr: "9101", datevPersonalnr: "9101" };
export const MA_B = { id: "e2b-b", name: "Q-E2B-Beispiel", vertrag: "vollzeit_168", steuerklasse: "3", personalnr: "9102", datevPersonalnr: "9102" };

/** Le barème des Stammdaten : Grundlohn individuel, un taux fixe, un Zusatz
 *  individuel, un Zusatz global. Les quatre arts de Kondition y ont prise. */
export const SD = Object.freeze({
  mitarbeiter: [MA_A, MA_B],
  loehne: {
    "e2b-a": { std: 15, zusaetze: { "250": 1.5 } },
    "e2b-b": { std: 14, "150 SA": 20 },
  },
  funktionsZusaetze: { "100": 2, "150": 1.2, "250": 1 },
  zuschlaege: {
    feiertage: [],
    regeln: [
      { name: "Nachtzuschlag", typ: "nacht", von: "22:00", bis: "06:00", proz: 25, aktiv: true },
      { name: "Sonntagszuschlag", typ: "tag", tage: [6], von: "", bis: "", proz: 50, aktiv: true },
    ],
  },
  vertragStunden: {},
});

/** La semaine du lundi 28.09 au dimanche 04.10.2026. */
export const WOCHE_TAG = "28.09-04.10.26";
const MONTAG = new Date(2026, 8, 28);
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

export function welt() {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) b.titles[d] = "E2B Musterstadt";
  const tag = (d, uhrzeit) => { b.days[d] = { ...b.days[d], uhrzeit, kunde: "Kunde Musterstadt", anr: "A-E2B-" + d }; };
  // Mardi 29.09, mercredi 30.09, jeudi 01.10, vendredi 02.10, dimanche 04.10.
  tag(1, "07:00-15:30"); tag(2, "07:00-15:30"); tag(3, "07:00-15:30"); tag(4, "07:00-15:30");
  tag(6, "18:00-23:30");
  const a = Array(7).fill(null).map(leer);
  const bb = Array(7).fill(null).map(leer);
  a[1] = { ...leer(), funktion: "100 SI", gemeldet: MA_A.name };
  a[3] = { ...leer(), funktion: "100 SI", gemeldet: MA_A.name };
  a[4] = { ...leer(), funktion: "250 BE", gemeldet: MA_A.name };
  a[6] = { ...leer(), funktion: "100 SI", gemeldet: MA_A.name };
  bb[2] = { ...leer(), funktion: "150 SA", gemeldet: MA_B.name };
  bb[3] = { ...leer(), funktion: "150 SA", gemeldet: MA_B.name };
  bb[4] = { ...leer(), funktion: "100 SI", gemeldet: MA_B.name };
  b.pers = [{ perDay: a }, { perDay: bb }];
  return { stammdaten: SD, weeks: [{ tag: WOCHE_TAG, monday: MONTAG.toISOString(), blocks: [b] }] };
}

/** Les Einsätze tels que la paie les reçoit de l'hôte : le plan, daté. */
export function einsaetzeVon(data) {
  return allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag), wirk: e.wirk || statusWirkung(e.status) }))
    .filter((e) => e.date);
}

/** Les absences payées de P-E2B-Muster : un Urlaub de part et d'autre du 1er. */
export const KATEGORIEN_A = Object.freeze([
  { datum: "2026-09-30", kuerzel: "Urlaub", stunden: 8 },
  { datum: "2026-10-05", kuerzel: "Urlaub", stunden: 8 },
]);
export const kategorienJeMa = () => new Map([[MA_A.name, KATEGORIEN_A.map((k) => ({ ...k }))]]);

/** Le Büro de Q-E2B-Beispiel, validé, de part et d'autre du 1er. */
export const BUERO = Object.freeze([
  { id: "e2b-bo-1", maId: MA_B.id, datum: "2026-09-29", von: "08:00", bis: "12:00", stunden: 4, geprueft: { von: "Lohn Beispiel", ts: "t" } },
  { id: "e2b-bo-2", maId: MA_B.id, datum: "2026-10-06", von: "08:00", bis: "12:00", stunden: 4, geprueft: { von: "Lohn Beispiel", ts: "t" } },
]);

const nurZahlen = (x) => JSON.parse(JSON.stringify(x));

/** CE QUE CHAQUE SURFACE DIT, pour un mois. Des chaînes et des JSON : les
 *  octets mêmes qu'un fichier ou un écran recevrait. */
export function oktette(monat, sd = SD) {
  const data = { ...welt(), stammdaten: sd };
  const einsaetze = einsaetzeVon(data);
  const res = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat, kategorienJeMa: kategorienJeMa() });
  const nwA = nachweisMonat({ monat, name: MA_A.name, sd, einsaetze,
    kategorien: KATEGORIEN_A.filter((k) => k.datum.slice(0, 7) === monat) });
  const nwB = nachweisMonat({ monat, name: MA_B.name, sd, einsaetze, kategorien: [] });
  const geld = buildGeld(data, null, {});
  const bueroLohn = bueroLohnMonat(BUERO, sd, monat, {});
  const tagAm = monat === "2026-09" ? new Date(2026, 8, 30) : new Date(2026, 9, 2);
  return {
    csvMonat: csvMonat(res, sd, null),
    csvDatev: csvDatev(res, sd, null),
    csvLohnGesamt: csvLohnGesamt(res, sd, null, { abgerechnet: {} }),
    datevZeilen: JSON.stringify(nurZahlen(datevZeilen(res, sd))),
    lohnMonat: JSON.stringify(nurZahlen(res.rows.map((r) => ({ name: r.name, netMin: r.netMin,
      grund: r.grund, zuschlagSum: r.zuschlagSum, brutto: r.brutto, katBetrag: r.katBetrag })))),
    verlauf: JSON.stringify(nurZahlen(maVerlauf({ einsaetze, sd, konfig: {}, name: MA_A.name, periode: "tag" }))),
    detail: JSON.stringify(nurZahlen(maMonatDetail({ einsaetze, sd, konfig: {}, name: MA_A.name, monat }))),
    nachweisA: JSON.stringify(nurZahlen({ kopf: nwA.kopf, lohnkosten: nwA.lohnkosten, azk: nwA.azk })),
    nachweisB: JSON.stringify(nurZahlen({ kopf: nwB.kopf, lohnkosten: nwB.lohnkosten, azk: nwB.azk })),
    statistik: JSON.stringify(nurZahlen(geld.lohnBy || null)),
    buero: JSON.stringify(nurZahlen({ lohn: bueroLohn, erfasst: bueroMonat(BUERO, sd, monat) })),
    bueroDatev: bueroCsvDatev(bueroLohn, sd, monat),
    kategorien: JSON.stringify(nurZahlen(kategorienLohn(sd, MA_A,
      KATEGORIEN_A.filter((k) => k.datum.slice(0, 7) === monat)))),
    planung: JSON.stringify([
      scoreBeitraege(MA_A.name, { sd }, { datum: tagAm, funktion: "100 SI" }).beitraege,
      kandidatScore(MA_A.name, { sd }, { datum: tagAm, funktion: "100 SI" }),
      rateFor(sd, MA_A.id, "100 SI"), satzHerkunft(sd, MA_B.id, "150 SA"),
    ]),
  };
}
