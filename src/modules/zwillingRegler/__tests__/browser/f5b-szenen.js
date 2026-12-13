// Z1 · F5b (13.12.2026) — les données INVENTÉES des scènes, module par module (aucune personne réelle).
import { createElement as h } from "react";
import { erinnerungBefund } from "../../verhalten/erinnerungZeitpunkt.js";
import { ZeitbefundAbgleichPanel } from "../../verhalten/PlanIstAbgleich.jsx";
import { lnBefund } from "../../verhalten/lnZwilling.js";
import { fuhrparkLage, fuhrparkBefund } from "../../verhalten/fuhrparkZwilling.js";
import { unterkunftBefund } from "../../verhalten/unterkunftZwilling.js";
import { fahrgemeinschaftBefund } from "../../verhalten/fahrgemeinschaftZwilling.js";
import { materialBefund } from "../../verhalten/materialZwilling.js";
import { projekteBefund, projektierungBefund } from "../../verhalten/projekteZwilling.js";
import { kraftstoffBefund, eigeneAnfrageHinweis } from "../../verhalten/kraftstoffZwilling.js";
import { periodeBefund } from "../../verhalten/periodeZwilling.js";
import { PlanHinweisZeile } from "../../verhalten/KraftstoffZwilling.jsx";
import { SZENEN_PERSONAL } from "./f5b-szenen-personal.js";
import { SZENEN_QM } from "./f5b-szenen-qm.js";
import { SZENEN_GEDAECHTNIS } from "./f5b-szenen-gedaechtnis.js";
import { SZENEN_MESSUNG } from "./f5b-szenen-messung.js";
import { SZENEN_GELD } from "./f5b-szenen-geld.js";
import { SZENEN_AUFGABEN } from "./f5b-szenen-aufgaben.js";
import { SZENEN_ALARM } from "./f5b-szenen-alarm.js";

const JETZT = new Date("2026-12-13T16:30:00Z");   // dimanche 17:30 à Berlin ; la semaine regardée commence lundi 14.12
const MONDAY = "2026-12-14";
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord", ...x });
const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ...x });
const antw = (name, wochen) => Object.fromEntries(wochen.map(([tag, ts]) => [`${tag}_${name.toLowerCase()}`, { schichten: { a: { st: "bestaetigt", ts } } }]));

const WA = {
  zeilen: [
    z("Anna Beispiel", { offen: [e("a1", 2)] }),
    z("Bero Probe", { offen: [e("b1", 0, { von: "06:00", uhrzeit: "06:00-14:00" })] }),
    z("Carl Muster", { pendeln: [e("c1", 3, { baustelle: "Baustelle West an der Autobahnausfahrt mit langem Namen" })] }),
    z("Dora Test", { offen: [e("d1", 4)], erinnerungen: ["2026-12-13T12:00:00Z"] }),
    z("Emil Versuch", { offen: [e("e1", 1)] }),
  ],
  conf2: {
    ...antw("Anna Beispiel", [["30.11-06.12.26", "2026-11-29T17:20:00Z"], ["23.11-29.11.26", "2026-11-22T17:05:00Z"], ["16.11-22.11.26", "2026-11-15T16:40:00Z"]]),
    ...antw("Carl Muster", [["30.11-06.12.26", "2026-11-30T05:10:00Z"], ["23.11-29.11.26", "2026-11-23T05:30:00Z"], ["16.11-22.11.26", "2026-11-16T05:00:00Z"], ["09.11-15.11.26", "2026-11-09T05:20:00Z"]]),
    ...antw("Dora Test", [["30.11-06.12.26", "2026-11-28T09:00:00Z"], ["23.11-29.11.26", "2026-11-21T09:30:00Z"], ["16.11-22.11.26", "2026-11-14T10:00:00Z"]]),
  },
  monday: MONDAY, jetzt: JETZT, waehlen: () => {},
};

const ORT = { weekTag: "14.12-20.12.26", bi: 0, d: 1 };
const zl = (name, maId, x = {}) => ({ tag: "2026-12-15", ort: ORT, person: { name, maId }, baustelle: "Baustelle Nord", plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "anwesend" }, durchfuehrung: { status: "offen" }, ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, abwesenheit: null, ...x });
const ci = (maId, am) => ({ zuweisungRef: `14.12-20.12.26:0:1:${maId}`, mitarbeiterId: maId, am });
const ZEIT = [zl("Anna Beispiel", "m1"), zl("Bero Probe", "m2", { praesenz: { status: "abwesend" } }), zl("Carl Muster", "m3", { praesenz: { status: "offen" } }), zl("Dora Test", "m4"), zl("Emil Versuch", "m5", { ist: { von: "07:05", bis: "15:00", abgleich: "offen" } })];
const CHECKINS = [ci("m1", "2026-12-15T05:52:00Z"), ci("m2", "2026-12-15T05:58:00Z"), ci("m3", "2026-12-15T06:45:00Z"), ci("m5", "2026-12-15T06:01:00Z")];

const dd = (iso) => new Date(`${iso}T00:00:00`);
const kasten = (key, iso, x = {}) => ({ key, dd: dd(iso), zaehlt: true, title: "Baustelle Nord", kunde: "Bahnbau Kunde A", anr: "4711-01", sakra: "Sara Aufsicht", teamFns: [{ name: "Anna Beispiel", funktion: "SiPo" }], rec: null, ...x });
const zurueck = (key, iso, ts) => kasten(key, iso, { rec: { st: "hochgeladen", ts } });
const LN_ALT = [zurueck("a", "2026-11-02", "2026-11-05T10:00:00Z"), zurueck("b", "2026-11-09", "2026-11-12T10:00:00Z"), zurueck("c", "2026-11-16", "2026-11-20T10:00:00Z")];
const LN_LISTE = [
  kasten("k1", "2026-12-07"), kasten("k2", "2026-12-11", { title: "Baustelle West an der Autobahnausfahrt mit einem langen Namen" }),
  kasten("k3", "2026-12-10", { anr: "", teamFns: [{ name: "Bero Probe", funktion: "" }] }), kasten("k4", "2026-12-09", { rec: { st: "abgelehnt" }, motiv: "Unterschrift der Aufsicht fehlt" }),
  kasten("k5", "2026-12-12"), kasten("k6", "2026-12-08"),
];

const fzWoche = (monday, tagTeam) => ({ tag: "W", monday, blocks: tagTeam.map(([tag, bst, wer]) => ({ titles: Array.from({ length: 7 }, (_, d) => (d === tag ? bst : "")), days: Array.from({ length: 7 }, (_, d) => ({ status: d === tag ? "Erfolgreich" : "", uhrzeit: d === tag ? "07:00-15:00" : "" })), pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? { funktion: "SiPo", gemeldet: n, abgerechnet: n, auto: "x", maId: id } : {})) })) })) });
const FZ_DATA = { weeks: [fzWoche("2026-12-14", [[1, "Baustelle Nord", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"]]], [3, "Baustelle West an der Autobahnausfahrt", [["Carl Muster", "m3"]]]]), fzWoche("2027-01-11", [[0, "Baustelle Süd", [["Dora Test", "m4"]]]])], stammdaten: {} };
const FZ_MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }, { id: "m3", name: "Carl Muster" }, { id: "m4", name: "Dora Test" }];
const FZ_FP = {
  fahrzeuge: [{ id: "f1", kennzeichen: "B-JS 101", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-30" }, { id: "f2", kennzeichen: "B-JS 202", typ: "auto", status: "verfuegbar", tuevBis: "2027-08-30" }, { id: "f3", kennzeichen: "B-JS 303", typ: "bus", status: "verfuegbar", tuevBis: "2026-12-31" }, { id: "f4", kennzeichen: "B-JS 404", typ: "auto", status: "verfuegbar", tuevBis: "2027-09-30" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-12-01", bis: null }, { id: "z3", fahrzeugId: "f3", mitarbeiterId: "m4", von: "2026-12-01", bis: null }],
  ereignisse: [{ fahrzeugId: "f1", typ: "panne", panneStatus: "gemeldet", datum: "2026-12-12" }],
  fuehrerscheine: { m1: { nummer: "N1", gueltigBis: "2030-01-01" }, m2: { nummer: "N2", gueltigBis: "2030-01-01" }, m3: { nummer: "N3", gueltigBis: "2026-12-15" }, m4: { nummer: "N4", gueltigBis: "2030-01-01" } },
  versicherungen: [],
};
const FZ_LAGE = fuhrparkLage({ data: FZ_DATA, mitarbeiter: FZ_MA, fp: FZ_FP, heute: "2026-12-13" });

const UK = [
  { id: "u1", name: "Pension am Bahnhof", baustelle: "Baustelle Nord", plaetze: 3, kostenMonat: 1200, status: "Aktiv", belegungen: [{ id: "b1", maId: "m1", name: "Anna Beispiel", von: "2026-12-13", bis: "2026-12-19" }, { id: "b2", maId: "m2", name: "Bero Probe", von: "2026-12-01", bis: "" }] },
  { id: "u2", name: "Monteurwohnung West", baustelle: "Baustelle West", plaetze: 1, kostenMonat: 700, status: "Aktiv", belegungen: [{ id: "b3", maId: "m3", name: "Carl Muster", von: "2026-12-14", bis: "2026-12-16" }, { id: "b4", maId: "m4", name: "Dora Test", von: "2026-12-15", bis: "2026-12-16" }] },
];
const UK_S = [["m1", "2026-12-14"], ["m1", "2026-12-15"], ["m1", "2026-12-16"], ["m3", "2026-12-15"], ["m3", "2026-12-16"], ["m4", "2026-12-16"]].map(([maId, datum]) => ({ maId, datum }));

const FG_WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [{ titles: ["", "Baustelle Nord", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, d) => ({ status: d === 1 ? "Erfolgreich" : "", uhrzeit: d === 1 ? "07:00-15:00" : "" })),
  pers: [["Anna Beispiel", "m1"], ["Carl Muster", "m3"], ["Dora Test", "m4"]].map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 1 ? { funktion: "SiPo", gemeldet: n, abgerechnet: n, maId: id } : {})) })) }] };
const FG = [
  { id: "g1", datum: "2026-12-15", baustelle: "Baustelle Nord", status: "Bestätigt", fahrer: { maId: "m2", name: "Bero Probe" }, mitfahrer: [{ maId: "m1", name: "Anna Beispiel" }, { maId: "m3", name: "Carl Muster" }] },
  { id: "g2", datum: "2026-12-15", baustelle: "Baustelle Nord", status: "Problem", fahrer: { maId: "m4", name: "Dora Test" }, mitfahrer: [{ maId: "m5", name: "Emil Versuch" }], absagen: { m5: { name: "Emil Versuch" } } },
];
const FG_V = [{ datum: "2026-12-15", baustelle: "Baustelle Nord", fahrer: { maId: "m3", name: "Carl Muster" }, mitfahrer: [{ name: "Anna Beispiel" }], kmReferenz: 164, kmFahrgemeinschaft: 96, kmErsparnis: 68 },
  { datum: "2026-12-17", baustelle: "Baustelle West an der Autobahnausfahrt", fahrer: { name: "Dora Test" }, mitfahrer: [{ name: "Emil Versuch" }, { name: "Fritz Probe" }], kmReferenz: 210, kmFahrgemeinschaft: 88, kmErsparnis: 122 }];

const mb = (artikelId, menge, ts, typ = "ausgabe") => ({ artikelId, typ, menge, ts });
const MAT_BEW = [mb("a1", 40, "2026-11-20T08:00:00Z"), mb("a1", 30, "2026-12-03T08:00:00Z"), mb("a4", 12, "2026-11-25T08:00:00Z"), mb("a4", 18, "2026-12-08T08:00:00Z")];
const MAT_INV = [{ id: "a1", name: "Absperrbake mit Leuchte", einheit: "Stück", verfuegbar: 64, mindest: 40 }, { id: "a2", name: "Warnleuchte gelb", einheit: "Stück", verfuegbar: 6, mindest: 12 }, { id: "a4", name: "Leitkegel 75 cm", einheit: "Stück", verfuegbar: 30, mindest: 20 }];
const MAT_RG = [{ artikelId: "a3", name: "Signalhorn", baustelle: "Baustelle West an der Autobahnausfahrt", menge: 4, ueberfaellig: true, einsatzVorbei: true, ende: "2026-12-04T00:00:00.000Z", grund: "Baustelle beendet — Rückgabe fällig" }];

const pjTag = (monday, wtag, fn, d, bst, anr) => ({ tag: wtag, monday, blocks: [{ titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")), days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-17:00" : "", anr: i === d ? anr : "" })), pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: fn, gemeldet: "Anna Beispiel", abgerechnet: "Anna Beispiel" } : {})) }, { perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: fn, gemeldet: "Bero Probe", abgerechnet: "Bero Probe" } : {})) }] }] });
const PJ_WEEKS = [pjTag("2026-12-07", "07.12-13.12.26", "100", 0, "Baustelle Nord", "4711"), pjTag("2026-12-07", "07.12-13.12.26", "100", 1, "Baustelle Nord", "4711"), pjTag("2026-12-14", "14.12-20.12.26", "425", 2, "Baustelle Nord", "4711"), pjTag("2026-12-14", "14.12-20.12.26", "250", 3, "Baustelle West an der Autobahnausfahrt", "5522")];
const PJ = [
  { id: "p1", titel: "Gleiserneuerung Nord", kunde: "Bahnbau Kunde A", anrs: ["4711"], zeitraum: { von: "2026-12-01", bis: "2026-12-31" }, sollStunden: { 100: 30 } },
  { id: "p2", titel: "Brückensanierung West", kunde: "Netz Kunde B", anrs: ["5522"], zeitraum: { von: "2026-11-01", bis: "2027-02-28" }, sollStunden: { 100: 400 } },
];
const PJ_BEDARF = { personal: { rollen: [{ rolle: "sicherungsaufsicht", anzahl: 1, codes: ["150"] }, { rolle: "sicherungsposten", anzahl: 3, codes: ["100"] }, { rolle: "bediener_warnsystem", mindestens: 1, codes: ["400"] }] }, material: { summe: { positionen: 9 } } };

const kfF = (schichtId, eur, km, datumIso, baustelle) => ({ schichtId, eur, km, datumIso, baustelle });
const KF_WOCHEN = [{ weekTag: "07.12-13.12.26", zeilen: [{ maId: "m1", fahrten: [kfF("s1", 18.4, 46, "2026-12-08", "Baustelle Nord"), kfF("s2", 31.2, 78, "2026-12-09", "Baustelle West an der Autobahnausfahrt"), kfF("s3", 22, 55, "2026-12-10", "Baustelle Nord"), kfF("s4", 25.6, 64, "2026-12-11", "Baustelle Süd")] }] }];
const KF_ANFRAGEN = [
  { id: "k1", status: "eingereicht", schichtId: "s1", name: "Anna Beispiel", betragVorschlag: 19 },
  { id: "k2", status: "eingereicht", schichtId: "s2", name: "Bero Probe", betragVorschlag: 44.5 },
  { id: "k3", status: "eingereicht", schichtId: "s3", name: "Cem Muster", betragVorschlag: 29.9, besonderheitGrund: "Material im Lager abgeholt" },
  { id: "k4", status: "eingereicht", schichtId: "s4", name: "Dora Test", betragVorschlag: 26 },
  { id: "k5", status: "freigegeben", name: "Emil Versuch", betragFreigegeben: 40, beleg: { belegBetrag: 52.3, status: "geprueft" }, schichtInfo: { baustelle: "Baustelle Nord" } },
  { id: "k6", status: "freigegeben", name: "Fritz Probe", betragFreigegeben: 30, beleg: { belegBetrag: 30, status: "geprueft" } },
];
const KF_FZ = [{ fahrzeugId: "f1", kennzeichen: "XX-JS 104", name: "Transporter 4", istVerbrauch: 11.8, sollVerbrauch: 9.2, messungen: 4 }];

const PB = ["Baustelle Nord", "Baustelle West an der Autobahnausfahrt", "Baustelle Süd"];
const pw = (monday, tag, statusVon) => ({ tag, monday, blocks: PB.map((bst, bi) => ({ titles: Array(7).fill(bst),
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 5 ? (bi === 1 ? "06:00-16:00" : "07:00-15:30") : "", status: d < 5 ? statusVon(bi, d) : "" })),
  pers: [0, 1, 2].slice(0, bi + 1).map((pi) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { gemeldet: ["Anna Beispiel", "Bero Probe", "Cem Muster"][pi] } : {})) })) })) });
const P_WEEKS = [pw("2026-11-02", "KW45", () => "Erfolgreich"), pw("2026-11-09", "KW46", () => "Erfolgreich"), pw("2026-11-16", "KW47", () => "Erfolgreich"), pw("2026-11-23", "KW48", () => "Erfolgreich"),
  pw("2026-11-30", "KW49", (bi, d) => (bi === 2 && d === 3 ? "Storniert" : "Erfolgreich")), pw("2026-12-07", "KW50", (bi, d) => (bi === 0 && d >= 3 ? "" : "Erfolgreich")), pw("2026-12-14", "KW51", () => ""), pw("2026-12-21", "KW52", (bi, d) => (d < 3 ? "" : "Storniert"))];

export const SZENEN = {
  monat: [{ rechne: periodeBefund, daten: { weeks: P_WEEKS, heute: "2026-12-13", art: "monat", oeffnen: () => {} }, ueber: "Zwilling · Monat" }, { rechne: periodeBefund, daten: { weeks: [], heute: "2026-12-13", art: "quartal" }, ueber: "Zwilling · Quartal" }],
  ...SZENEN_PERSONAL, ...SZENEN_QM, ...SZENEN_GEDAECHTNIS, ...SZENEN_MESSUNG, ...SZENEN_GELD, ...SZENEN_AUFGABEN, ...SZENEN_ALARM,
  kraftstoff: [
    { rechne: kraftstoffBefund, daten: { anfragen: KF_ANFRAGEN, wochen: KF_WOCHEN, fahrzeugVerbrauch: KF_FZ, zuLexoffice: () => {} }, ueber: "Zwilling · Kraftstoff" },
    { el: h("div", { className: "kfs", "data-kf-design": "1211", style: { maxWidth: 520 } }, h("div", { className: "kf-vorschlag" }, h("div", { className: "kf-vt" }, "Geschätzter Betrag"), h("div", { className: "kf-vv" }, "27,80 €"), h("div", { className: "kf-vh" }, "Vorschlag — wird von der Disposition geprüft"), h(PlanHinweisZeile, { h: eigeneAnfrageHinweis({ plan: { eur: 22, km: 55 }, vorschlag: 27.8 }) }))) },
    { el: h("div", { className: "kfs", "data-kf-design": "1211", style: { maxWidth: 520 } }, h("div", { className: "kf-vorschlag" }, h("div", { className: "kf-vt" }, "Geschätzter Betrag"), h("div", { className: "kf-vv" }, "22,90 €"), h("div", { className: "kf-vh" }, "Vorschlag — wird von der Disposition geprüft"), h(PlanHinweisZeile, { h: eigeneAnfrageHinweis({ plan: { eur: 22, km: 55 }, vorschlag: 22.9 }) }))) },
  ],
  projekte: [{ rechne: projekteBefund, daten: { projekte: PJ, weeks: PJ_WEEKS, heute: "2026-12-13", oeffnen: () => {} }, ueber: "Zwilling · Projekte" }, { rechne: projektierungBefund, daten: { bedarf: PJ_BEDARF, schichten: [{}, {}], titel: "Baustelle Nord" }, ueber: "Zwilling · Projektierung" }],
  material: [{ rechne: materialBefund, daten: { inventar: MAT_INV, bewegungen: MAT_BEW, schichten: [], rueckgaben: MAT_RG, heute: "2026-12-13", zuSeg: () => {} }, ueber: "Zwilling · Material" }, { rechne: materialBefund, daten: { inventar: [], bewegungen: [], rueckgaben: MAT_RG, heute: "2026-12-13", nurRueckgaben: true }, ueber: "Zwilling · Rückgaben" }],
  fahrgemeinschaft: [{ rechne: fahrgemeinschaftBefund, daten: { weeks: [FG_WOCHE], fahrgemeinschaften: FG, vorschlaege: FG_V, heute: "2026-12-13", zuVorschlaegen: () => {} }, ueber: "Zwilling · Fahrgemeinschaft" }],
  unterkunft: [{ rechne: unterkunftBefund, daten: { unterkuenfte: UK, schichten: UK_S, heute: "2026-12-13", oeffnen: () => {} }, ueber: "Zwilling · Unterkunft" }],
  fuhrpark: [{ rechne: fuhrparkBefund, daten: { lage: FZ_LAGE, view: "fzliste", uebernehmen: () => {} }, ueber: "Zwilling · Fuhrpark" }, { rechne: fuhrparkBefund, daten: { lage: FZ_LAGE, view: "fzversicherung" }, ueber: "Zwilling · Fuhrpark" }],
  ln: [{ rechne: lnBefund, daten: { liste: LN_LISTE, alle: [...LN_ALT, ...LN_LISTE], heute: "2026-12-13", anmahnen: () => {} }, ueber: "Zwilling · Leistungsnachweise" }],
  postfach: [{ rechne: (d) => lnBefund({ ...d, postfach: true }), daten: { liste: LN_LISTE, alle: [...LN_ALT, ...LN_LISTE], heute: "2026-12-13" }, ueber: "Zwilling · Erwartete Leistungsnachweise" }],
  zeitbefund: [{ el: h(ZeitbefundAbgleichPanel, { an: true, zeilen: ZEIT, darf: true, onFreigeben: async () => {}, checkins: CHECKINS, ln: { "14.12-20.12.26|0|1": { st: "hochgeladen" } } }) }],
  wa: [{ rechne: erinnerungBefund, daten: WA, ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt" }],
  zustaende: [
    { rechne: erinnerungBefund, daten: { ...WA, zeilen: [] }, ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt" },
    { rechne: () => { throw new Error("kaputt"); }, daten: {}, ueber: "Zwilling · Fuhrpark" },
  ],
};
