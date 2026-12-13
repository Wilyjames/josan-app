// Z1 · F5b (13.12.2026) — scènes du groupe « alarm » (module 10, tour 2), données INVENTÉES, aucune personne réelle.
// Chaque entrée : { rechne, daten, ueber } — voir f5b-szenen.js. Clés : dokumentation, datencenter (vues), et deux scènes
// nommées pour les panneaux montés ailleurs : abwesenheit_ersatz (Bestätigung, Einsatzleitung), arbeitsunfall_gf (GF-Cockpit).
import { dokumentationBefund, datencenterBefund, ersatzBefund, unfallBefund } from "../../verhalten/alarmZwilling.js";
import { abwesenheitsPruefer } from "../../../abwesenheit/deckung.js";

const HEUTE = "2026-12-14";
const MA = [
  { id: "m1", name: "Anna Beispiel", funktionen: ["SiPo"] }, { id: "m2", name: "Bero Probe", funktionen: ["SiPo"] },
  { id: "m3", name: "Carl Muster", funktionen: ["SiPo"] }, { id: "m4", name: "Dora Test", funktionen: ["HFP"] },
  { id: "m5", name: "Emil Versuch", funktionen: ["HFP"] },
];
const FZ = [{ id: "f1", kennzeichen: "B-JS 101" }, { id: "f2", kennzeichen: "B-JS 202" }];
const st = (id, nummer, fokus, erstelltAm, x = {}) => ({ id, nummer, version: 1, art: "monat", schluessel: "2026-11", fokus, erstelltAm, stand: "vorlaeufig", dateiId: "d-" + id, ...x });
export const ALARM_ARCHIV = [
  st("a1", "DOK-2026-FP-0012", "B-JS 101", "2026-12-10T09:00:00Z", { version: 2 }),
  st("a2", "DOK-2026-FP-0011", "B-JS 101", "2026-12-01T09:00:00Z"),
  st("a3", "DOK-2026-FP-0010", "Anna Beispiel", "2026-12-08T09:00:00Z", { stand: "endgueltig" }),
  st("a4", "DOK-2026-FP-0009", "Baustelle West an der Autobahnausfahrt", "2026-12-05T09:00:00Z"),
  st("a5", "DOK-2026-FP-0008", "", "2026-12-02T09:00:00Z"),
  st("a6", "DOK-2026-FP-0007", "", "2026-11-30T09:00:00Z"),
];

const dok = (id, kategorie, x = {}) => ({ id, kategorie, name: "Dokument", bezug: "", datum: "2026-12-12T08:00:00Z", bearbStatus: "neu", herkunft: {}, ...x });
export const ALARM_DOKS = [
  dok("md:e2", "ma_dokument", { name: "Führerschein Anna Beispiel.pdf", bezug: "Anna Beispiel", herkunft: { view: "stamm", id: "m1" }, datum: "2026-12-12T00:00:00Z" }),
  dok("ln:14.12-20.12.26|0|1", "ln", { name: "LN Baustelle Nord.pdf", bezug: "Baustelle Nord", herkunft: { view: "ln", key: "14.12-20.12.26|0|1" } }),
  dok("re:14.12-20.12.26|1", "rechnung", { name: "Rechnung 2026-118.pdf", bezug: "Baustelle West an der Autobahnausfahrt", herkunft: { view: "ln", key: "14.12-20.12.26|1" }, datum: "2026-12-11T08:00:00Z" }),
  dok("fz:x1", "fahrzeug", { name: "HU-Bericht.pdf", bezug: "B-JS 202", herkunft: { view: "fzpostfach", id: "f2" }, datum: "2026-12-10T08:00:00Z" }),
  dok("tb:t1", "tankbeleg", { name: "Tankbeleg 12.12.pdf", bezug: "", datum: "2026-12-12T07:00:00Z" }),
  dok("pr:p1", "protokoll", { name: "Übernahme · B-JS 101 · 81200 km", bezug: "Bero Probe", datum: "2026-12-09T08:00:00Z", bearbStatus: "bearbeitet" }),
];
export const ALARM_EINTRAEGE = [
  { id: "e1", mitarbeiterId: "m1", typId: "fs", ausgestelltAm: "2025-01-10", ablaufAm: "2026-12-20" },
  { id: "e2", mitarbeiterId: "m1", typId: "fs", ausgestelltAm: "2026-12-11", ablaufAm: "2031-12-11", createdAt: "2026-12-12T08:00:00Z" },
];
export const ALARM_TYPEN = [{ id: "fs", name: "Führerschein", kategorie: "fuehrerschein" }];
export const ALARM_ANFRAGEN = [{ id: "unterlage-angefordert:md:e1", typ: "unterlage_angefordert", an: "ma:m1", created_at: "2026-12-03T09:00:00Z" }];

const e = (name, maId, tag, x = {}) => ({ gemeldet: name, abgerechnet: name, maId, funktion: "SiPo", ...x });
export const ALARM_WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [
  { titles: ["Baustelle Nord", "Baustelle Nord", "Baustelle Nord", "", "", "", ""], days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [e("Anna Beispiel", "m1"), e("Anna Beispiel", "m1"), e("Anna Beispiel", "m1")] }, { perDay: [e("Bero Probe", "m2"), e("Bero Probe", "m2"), null] }] },
  { titles: ["", "Baustelle West an der Autobahnausfahrt", "", "", "", "", ""], days: [{}, { uhrzeit: "06:00-14:00" }],
    pers: [{ perDay: [null, e("Dora Test", "m4", 1, { funktion: "HFP" })] }, { perDay: [null, e("Emil Versuch", "m5", 1, { funktion: "HFP" })] }] },
] };
const ABW = [
  { id: "x1", typ: "abwesend", maId: "m1", name: "Anna Beispiel", von: "2026-12-14", bis: "2026-12-18", status: "genehmigt" },
  { id: "x2", typ: "abwesend", maId: "m4", name: "Dora Test", von: "2026-12-15", bis: "2026-12-15", status: "genehmigt" },
];
const SCH = (() => {
  const out = [];
  ALARM_WOCHE.blocks.forEach((b, bi) => b.pers.forEach((p) => p.perDay.forEach((x, d) => { if (x) out.push({ maId: x.maId, name: x.gemeldet, datum: `2026-12-${String(14 + d).padStart(2, "0")}`, funktion: x.funktion, baustelle: b.titles[d], von: "07:00", bis: "15:00", weekTag: ALARM_WOCHE.tag, block: bi, tag: d }); })));
  return out;
})();
export const ALARM_ERSATZ = { schichten: SCH, abwesend: abwesenheitsPruefer({ antraege: ABW }), mitarbeiter: MA, maDokumente: [], dokumentTypen: [], maFunktionen: {}, einstellungen: null, heute: HEUTE };
// L'impact (concept, ligne 373) : LN du Kasten Nord du mardi déjà envoyé, une Fahrgemeinschaft bestätigt du lundi où Anna
// conduit (Bero et Carl montent), Anna logée du 13 au 20 (Bero aussi, mais il travaille) — tout est INVENTÉ.
export const ALARM_LN = { "14.12-20.12.26|0|1": { st: "eingereicht", ts: "2026-12-15T16:00:00Z" }, "14.12-20.12.26|0|2": {} };
export const ALARM_FG = [
  { id: "fg1", status: "Bestätigt", datum: "2026-12-14", baustelle: "Baustelle Nord", fahrer: { maId: "m1", name: "Anna Beispiel" }, mitfahrer: [{ maId: "m2", name: "Bero Probe" }, { maId: "m3", name: "Carl Muster" }] },
  { id: "fg2", status: "Abgelehnt", datum: "2026-12-15", baustelle: "Baustelle Nord", fahrer: { maId: "m1", name: "Anna Beispiel" }, mitfahrer: [] },
];
export const ALARM_UK = [{ id: "u1", name: "Haus Lindenweg", status: "Aktiv", plaetze: 4, belegungen: [
  { id: "b1", maId: "m1", name: "Anna Beispiel", von: "2026-12-13", bis: "2026-12-20" },
  { id: "b2", maId: "m2", name: "Bero Probe", von: "2026-12-13", bis: "2026-12-20" },
] }];
export const ALARM_ERSATZ_WIRKUNG = { ...ALARM_ERSATZ, lnState: ALARM_LN, fahrgemeinschaften: ALARM_FG, unterkuenfte: ALARM_UK };
export const ALARM_UNFAELLE = [
  { id: "arbeitsunfall_gemeldet-u1", aktion: "arbeitsunfall_gemeldet", ts: "2026-12-14T08:40:00Z", details: "Baustelle: Baustelle Nord", ref: { arbeitsunfallId: "u1" } },
  { id: "arbeitsunfall_gemeldet-u2", aktion: "arbeitsunfall_gemeldet", ts: "2026-12-09T13:15:00Z", details: "Baustelle: Baustelle West an der Autobahnausfahrt", ref: { arbeitsunfallId: "u2" } },
];

export const SZENEN_ALARM = {
  dokumentation: [
    { rechne: dokumentationBefund, daten: { archiv: ALARM_ARCHIV, mitarbeiter: MA, fahrzeuge: FZ, oeffnen: () => {} }, ueber: "Zwilling · Dokumentation" },
    { rechne: dokumentationBefund, daten: { archiv: [], mitarbeiter: MA, fahrzeuge: FZ }, ueber: "Zwilling · Dokumentation" },
  ],
  datencenter: [
    { rechne: datencenterBefund, daten: { dokumente: ALARM_DOKS, eintraege: ALARM_EINTRAEGE, typen: ALARM_TYPEN, anfragen: ALARM_ANFRAGEN, mitarbeiter: MA, schliessen: () => {} }, ueber: "Zwilling · Datencenter" },
    { rechne: datencenterBefund, daten: { dokumente: [], anfragen: [] }, ueber: "Zwilling · Datencenter" },
  ],
  abwesenheit_ersatz: [
    { rechne: ersatzBefund, daten: ALARM_ERSATZ_WIRKUNG, ueber: "Zwilling · Ersatz" },
    { rechne: ersatzBefund, daten: ALARM_ERSATZ, ueber: "Zwilling · Ersatz" },
    { rechne: ersatzBefund, daten: { ...ALARM_ERSATZ, abwesend: () => null }, ueber: "Zwilling · Ersatz" },
  ],
  arbeitsunfall_gf: [
    { rechne: unfallBefund, daten: { eintraege: ALARM_UNFAELLE, heute: HEUTE }, ueber: "Zwilling · Arbeitsunfall" },
    { rechne: unfallBefund, daten: { eintraege: [], heute: HEUTE }, ueber: "Zwilling · Arbeitsunfall" },
  ],
};
