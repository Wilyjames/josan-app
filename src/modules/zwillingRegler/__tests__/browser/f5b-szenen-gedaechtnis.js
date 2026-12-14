// Z1 · F5b (13.12.2026) — scènes du groupe « gedaechtnis » (module 10), données INVENTÉES, aucune personne réelle.
// Chaque entrée : { el } ou { rechne, daten, ueber } — voir f5b-szenen.js.
import { verlaufBefund, speicherBefund } from "../../verhalten/gedaechtnisZwilling.js";
import { diagnoseBefund } from "../../verhalten/diagnoseZwilling.js";
import { msgsBefund } from "../../verhalten/msgsZwilling.js";
import { berichteBefund, kettenBefund } from "../../verhalten/leitungZwilling.js";

const leer = () => {};
const ev = (id, ts, aktion, akteur, ref, x = {}) => ({ id, ts, aktion, akteur, rolle: akteur ? "einsatzleiter" : "", domaene: "plan", ref, ...x });
const SCHICHT = { tag: "15.12.", name: "Baustelle Nord" };
export const VL = [
  ev("v1", "2026-12-10T07:10:00Z", "schicht_angelegt", "Anna Beispiel", SCHICHT),
  ev("v2", "2026-12-10T09:30:00Z", "schicht_geaendert", "Bero Probe", SCHICHT),
  ev("v3", "2026-12-11T06:05:00Z", "schicht_geaendert", "Anna Beispiel", SCHICHT),
  ev("v4", "2026-12-12T14:45:00Z", "schicht_bestaetigt", "Carl Muster", SCHICHT),
  ev("v5", "2026-12-12T15:00:00Z", "fahrzeug_geloescht", "Dora Test", "B-JS 303 (erfunden)"),
  ev("v6", "2026-12-13T05:20:00Z", "material_ausgabe", "", "Bake 12 (erfunden)", { rolle: "" }),
];
export const LN_STATE = {
  "07.12-13.12.26|0|1": { fileId: "f1", st: "hochgeladen" }, "07.12-13.12.26|0|2": { fileId: "f2", st: "geprueft" },
  "07.12-13.12.26|1|3": { fileId: "f3", st: "hochgeladen" }, "30.11-06.12.26|0|0": { fileId: "f4", st: "geprueft" },
  "30.11-06.12.26|0|1": { fileId: "f5", st: "geprueft" }, "23.11-29.11.26|0|0": { fileId: null, freigegeben: true, st: "geprueft" },
};
const JETZT = Date.parse("2026-12-13T16:30:00Z");
export const DIAG = {
  pruefung: { befunde: Array.from({ length: 9 }, (_, i) => ({ pruefung: `p${i}`, stufe: "hinweis" })), nichtGeprueft: ["Kosten", "Rollen", "Meldungen"] },
  fehler: [
    { typ: "fehler", kategorie: "promise", message: "Verbindung zum Server unterbrochen", quelle: "unhandledrejection", ts: "2026-12-13T15:58:00Z" },
    { typ: "fehler", kategorie: "promise", message: "Verbindung zum Server unterbrochen", quelle: "unhandledrejection", ts: "2026-12-13T12:10:00Z" },
    { typ: "fehler", kategorie: "render", message: "Kachel konnte nicht gezeichnet werden", quelle: "Cockpit", ts: "2026-12-13T09:02:00Z" },
    { typ: "fehler", kategorie: "js", message: "alt", ts: "2026-12-10T09:00:00Z" },
  ],
  sync: { kanalStatus: "CLOSED", kanalSeit: "2026-12-13T16:05:00Z", abgleichLabel: "alle 20 s, nur geänderte Einträge" },
  serverSpeicher: { status: "ok" }, jetzt: JETZT,
};
const MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }, { id: "m3", name: "Carl Muster" }, { id: "m4", name: "Dora Test" }];
const msg = (id, maId, from, ts, topic, rd = true) => ({ id, maId, from, ts, topic, rd, text: "erfunden" });
export const MSGS = [
  msg("n1", "m1", "dispo", "2026-12-12T08:00:00Z", "allgemein"), msg("n2", "m1", "ma", "2026-12-13T07:00:00Z", "allgemein", false),
  msg("n3", "m2", "ma", "2026-12-11T10:00:00Z", "problem", false),
  msg("n4", "m3", "ma", "2026-12-13T15:00:00Z", "material"), msg("n5", "m4", "ma", "2026-12-10T10:00:00Z", "allgemein"), msg("n6", "m4", "dispo", "2026-12-10T12:00:00Z", "allgemein"),
];
const pd = (d, n, id) => Array.from({ length: 7 }, (_, i) => (i === d ? { gemeldet: n, abgerechnet: n, maId: id, funktion: "SiPo" } : {}));
const blk = (titel, d, leute, x = {}) => ({ titles: Array.from({ length: 7 }, (_, i) => (i === d ? titel : "")), days: Array.from({ length: 7 }, (_, i) => (i === d ? { status: "Erfolgreich", uhrzeit: "07:00-15:00", ...x } : {})), pers: leute.map(([n, id]) => ({ perDay: pd(d, n, id) })) });
export const WOCHE_KOMMEND = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [blk("Baustelle Nord", 0, [["Anna Beispiel", "m1"]]), blk("Baustelle West an der Autobahnausfahrt", 2, [["Bero Probe", "m2"]])] };
export const WOCHE_LAUFEND = { tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [
  blk("Baustelle Nord", 1, [["Anna Beispiel", "m1"], ["Bero Probe", "m2"]], { ln: "x" }), blk("Baustelle West an der Autobahnausfahrt", 3, [["Carl Muster", "m3"], ["Dora Test", "m4"]]),
  blk("Baustelle Süd", 4, [["Emil Versuch", "m5"]], { status: "Storniert" }) ] };
export const BERICHTE = [
  { id: "b1", titel: "Lage der Woche Material", abteilung: "material", datum: "2026-12-07", createdAt: "2026-12-07T15:00:00Z", status: "gelesen", baustelle: "Baustelle Nord" },
  { id: "b2", titel: "Fuhrpark: zwei Fahrzeuge in der Werkstatt", abteilung: "fuhrpark", datum: "2026-12-09", createdAt: "2026-12-09T15:00:00Z", status: "in_bearbeitung" },
  { id: "b3", titel: "Unterkunft West", abteilung: "unterkunft", datum: "2026-12-08", createdAt: "2026-12-08T15:00:00Z", status: "neu" },
  { id: "b4", titel: "Erledigt", abteilung: "lohn", datum: "2026-12-01", status: "erledigt" },
];
export const TODOS = [
  { id: "t1", titel: "Baken nachbestellen", status: "blockiert", prioritaet: "kritisch", besitzerRolle: "material", refTabelle: "berichte", refId: "b1", deadline: "2026-12-10" },
  { id: "t2", titel: "Ersatzfahrzeug klären", status: "in_arbeit", prioritaet: "wichtig", besitzerRolle: "fuhrpark", refTabelle: "berichte", refId: "b2", deadline: "2026-12-11" },
];
const FAELLE = [{ id: "x1", regel: "material_nicht_bereit", baustelle: "Baustelle West an der Autobahnausfahrt", tag: "2026-12-10", schwere: "rot", text: "Material nicht bereit" }, { id: "x2", regel: "kraftstoff_offen", schwere: "orange", text: "Kraftstoff offen" }];

export const SZENEN_GEDAECHTNIS = {
  verlauf: [{ rechne: verlaufBefund, daten: { eintraege: VL, nachspielen: leer }, ueber: "Zwilling · Gedächtnis" }, { rechne: verlaufBefund, daten: { eintraege: VL.slice(0, 1) }, ueber: "Zwilling · Gedächtnis" }],
  speicher: [{ rechne: speicherBefund, daten: { lnState: LN_STATE }, ueber: "Zwilling · Belege vor der Freigabe" }, { rechne: speicherBefund, daten: { lnState: {} }, ueber: "Zwilling · Belege vor der Freigabe" }],
  diagnose: [{ rechne: diagnoseBefund, daten: DIAG, ueber: "Zwilling · Gesundheit" }, { rechne: diagnoseBefund, daten: { pruefung: { befunde: [1, 2], nichtGeprueft: [] }, fehler: [], jetzt: JETZT }, ueber: "Zwilling · Gesundheit" }],
  msgs: [{ rechne: msgsBefund, daten: { msgs: MSGS, mitarbeiter: MA, weeks: [WOCHE_KOMMEND], heute: "2026-12-13", jetzt: JETZT, oeffnen: leer }, ueber: "Zwilling · Offene Anfragen" }, { rechne: msgsBefund, daten: { msgs: [], mitarbeiter: MA, weeks: [], heute: "2026-12-13", jetzt: JETZT }, ueber: "Zwilling · Offene Anfragen" }],
  berichte: [{ rechne: berichteBefund, daten: { berichte: BERICHTE, todos: TODOS, jetzt: new Date(JETZT), oeffnen: leer }, ueber: "Zwilling · Kritische Berichte" }, { rechne: berichteBefund, daten: { berichte: [], todos: [], jetzt: new Date(JETZT) }, ueber: "Zwilling · Kritische Berichte" }],
  cockpit_kette: [{ rechne: kettenBefund, daten: { week: WOCHE_LAUFEND, lnState: {}, faelle: FAELLE, heute: "2026-12-13", stand: "2026-12-13T16:30:00Z", zuEntscheidungen: leer }, ueber: "Zwilling · Kette der Stunde" }, { rechne: kettenBefund, daten: { week: null }, ueber: "Zwilling · Kette der Stunde" }],
};
