// Z1 · F5b (13.12.2026) — scènes du groupe « personal » (module 10), données INVENTÉES, aucune personne réelle.
// Chaque entrée : { el } ou { rechne, daten, ueber } — voir f5b-szenen.js.
import { nachweisBefund, psaBefund, unterweisungBefund, bestaetigungBefund, urlaubBefund, stammBefund } from "../../verhalten/personalZwilling.js";
import { risikoBild } from "../../verhalten/bestaetigungRisiko.js";

const HEUTE = "2026-12-14";
const MA = [
  { id: "m1", name: "Anna Beispiel", funktionen: ["100 SI"] },
  { id: "m2", name: "Bero Probe", funktionen: ["100 SI"] },
  { id: "m3", name: "Carl Muster", funktionen: ["375 HIB"] },
  { id: "m4", name: "Dora Test", funktionen: ["100 SI"] },
  { id: "m5", name: "Emil Erfunden mit einem sehr langen Doppelnamen", funktionen: ["375 HIB"] },
];
const s = (i, datum, x = {}) => ({ maId: MA[i].id, name: MA[i].name, datum, funktion: MA[i].funktionen[0], von: "07:00", bis: "15:30", baustelle: "Baustelle Nord", ...x });
const PLAN = [
  s(0, "2026-12-15"), s(0, "2026-12-21"), s(0, "2026-12-22"), s(1, "2026-12-16"), s(1, "2026-12-28"),
  s(2, "2026-12-17", { baustelle: "Baustelle West an der Autobahnausfahrt mit langem Namen" }), s(2, "2026-12-29"),
  s(3, "2026-12-18"), s(4, "2026-12-21"), s(4, "2026-12-22"),
];
const T = (id, name, kategorie, x = {}) => ({ id, name, kategorie, pflicht: true, ...x });
const TYPEN = [T("t1", "Sicherungsposten-Schein", "schein"), T("t2", "Erste-Hilfe-Nachweis", "schein"), T("t3", "Vorsorge (erfunden)", "medizinisch"), T("t4", "PSA-Quittung Grundausstattung", "psa_quittung")];
const D = (id, mi, typId, ablaufAm, x = {}) => ({ id, mitarbeiterId: MA[mi].id, typId, ablaufAm, pruefung: { status: "geprueft" }, createdAt: "2026-11-01T09:00:00Z", ...x });
const DOKS = [
  D("d1", 0, "t1", "2026-12-19"), D("d2", 0, "t2", "2027-08-01"), D("d3", 0, "t3", "2026-12-20"), D("d4", 0, "t4", "2027-08-01"),
  D("d5", 1, "t1", "2026-12-10"), D("d6", 1, "t2", "2027-08-01"), D("d7", 1, "t3", "2027-08-01"), D("d8", 1, "t4", "2026-12-24"),
  D("d9", 2, "t1", "2027-08-01"), D("d10", 2, "t2", "2027-08-01", { pruefung: { status: "unklar" } }), D("d11", 2, "t3", "2026-12-27"), D("d12", 2, "t4", "2027-08-01"),
  D("d13", 3, "t1", "2027-08-01"), D("d14", 3, "t2", "2027-08-01"), D("d15", 3, "t3", "2027-08-01"), D("d16", 3, "t4", "2027-08-01"),
  D("d17", 4, "t1", "2027-08-01"), D("d18", 4, "t2", "2027-08-01"), D("d19", 4, "t3", "2027-08-01"), D("d20", 4, "t4", "2027-08-01"),
];
const NW = { mitarbeiter: MA, maDokumente: DOKS, dokumentTypen: TYPEN, maFunktionen: {}, schichten: PLAN, heute: HEUTE, oeffnen: () => {} };
const RUHIG_NW = { ...NW, maDokumente: DOKS.map((d) => ({ ...d, ablaufAm: "2027-08-01", pruefung: { status: "geprueft" } })) };

const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ...x });
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord", ...x });
const MONDAY = "2026-12-21";
const BILD = risikoBild({
  zeilen: [
    z("Anna Beispiel", { offen: [e("a1", 0)], ueberfaellig: true, erinnerungen: ["x", "y"] }),
    z("Bero Probe", { abgelehnt: [e("b1", 1, { baustelle: "Baustelle West an der Autobahnausfahrt mit langem Namen" })] }),
    z("Carl Muster", { pendeln: [e("c1", 3)], erinnerungen: ["x", "y"] }),
    z("Dora Test", { offen: [e("d1", 4)] }),
  ],
  conf2: {}, monday: MONDAY, jetzt: new Date("2026-12-19T10:00:00Z"),
});

const UL = (id, mi, von, bis, status = "beantragt") => ({ id, typ: "urlaub", maId: MA[mi].id, name: MA[mi].name, von, bis, status });

const SD = {
  mitarbeiter: [...MA, { id: "m6", name: "Frida Neu", eintritt: "2026-12-10", email: "" }, { id: "m7", name: "Gero Bald", eintritt: "2027-01-04", email: "g@beispiel.invalid" }],
  austritte: { m9: { name: "Hanno Weg", datum: "2026-12-12" } },
};
const WEEKS = [{ tag: "KW52", monday: "2026-12-21", blocks: [{ titles: ["Baustelle Nord", "Baustelle Nord", "Baustelle Nord"], pers: [{ perDay: [{ gemeldet: "Hanno Weg", maId: "m9", funktion: "100 SI" }, { gemeldet: "Hanno Weg", maId: "m9", funktion: "100 SI" }, null] }] }] }];

export const SZENEN_PERSONAL = {
  dokumente: [
    { rechne: nachweisBefund, daten: { ...NW, art: "dokumente" }, ueber: "Zwilling · Nachweise" },
    { rechne: nachweisBefund, daten: { ...RUHIG_NW, art: "dokumente" }, ueber: "Zwilling · Nachweise" },
  ],
  medizinisch: [
    { rechne: nachweisBefund, daten: { ...NW, art: "medizinisch", oeffnen: null }, ueber: "Zwilling · Vorsorge" },
    { rechne: nachweisBefund, daten: { ...RUHIG_NW, art: "medizinisch" }, ueber: "Zwilling · Vorsorge" },
  ],
  psakleidung: [
    { rechne: psaBefund, daten: { ...NW, psaArtikel: [{ id: "a1", name: "Warnweste Kl. 3", bestand: 2, mindest: 10 }, { id: "a2", name: "Schutzhelm", bestand: 1, mindest: 4 }], psaBestellungen: [{ id: "b1", artikelId: "a2", menge: 6, status: "bestellt", datum: "2026-12-11" }] }, ueber: "Zwilling · PSA" },
    { rechne: psaBefund, daten: { ...RUHIG_NW, psaArtikel: [], psaBestellungen: [] }, ueber: "Zwilling · PSA" },
  ],
  schulungen: [
    { rechne: unterweisungBefund, daten: { mitarbeiter: MA, schichten: PLAN, heute: HEUTE, schulungen: [
      { id: "u1", mitarbeiterId: "m1", thema: "Jährliche Sicherheitsunterweisung", datum: "2025-12-20", ablaufAm: "2026-12-20" },
      { id: "u2", mitarbeiterId: "m2", thema: "Jährliche Sicherheitsunterweisung", datum: "2026-03-01", ablaufAm: "2027-03-01" },
      { id: "u3", mitarbeiterId: "m3", thema: "Unterweisung Gleisbereich", datum: "2025-12-01", ablaufAm: "2026-12-01" },
      { id: "u4", mitarbeiterId: "m5", thema: "Jährliche Sicherheitsunterweisung", datum: "2026-05-01", ablaufAm: "2027-05-01" },
    ] }, ueber: "Zwilling · Unterweisungen" },
    { rechne: unterweisungBefund, daten: { mitarbeiter: MA, schichten: PLAN, heute: HEUTE, schulungen: [{ id: "g", thema: "Gruppenunterweisung", datum: "2026-06-01" }] }, ueber: "Zwilling · Unterweisungen" },
  ],
  urlaubverw: [
    { rechne: urlaubBefund, daten: { mitarbeiter: MA, maFunktionen: {}, schichten: [...PLAN, s(3, "2026-12-22", { baustelle: "Baustelle Süd" })], heute: HEUTE, antraege: [UL("a1", 0, "2026-12-21", "2026-12-23"), UL("a2", 2, "2026-12-29", "2026-12-31", "pruefung"), UL("a3", 3, "2027-01-11", "2027-01-15"), UL("g1", 1, "2026-12-22", "2026-12-22", "genehmigt")] }, ueber: "Zwilling · Urlaub" },
    { rechne: urlaubBefund, daten: { mitarbeiter: MA, schichten: PLAN, heute: HEUTE, antraege: [] }, ueber: "Zwilling · Urlaub" },
  ],
  bestaetigungen: [
    { rechne: bestaetigungBefund, daten: { bild: BILD, monday: MONDAY, oeffnen: () => {} }, ueber: "Zwilling · Bestätigungen" },
    { rechne: bestaetigungBefund, daten: { bild: risikoBild({ zeilen: [], conf2: {}, monday: MONDAY }), monday: MONDAY }, ueber: "Zwilling · Bestätigungen" },
  ],
  stamm: [
    { rechne: stammBefund, daten: { ...NW, sd: SD, weeks: WEEKS, maFunktionen: { m6: ["100 SI"] } }, ueber: "Zwilling · Stammdaten" },
    { rechne: stammBefund, daten: { ...RUHIG_NW, sd: { mitarbeiter: MA }, weeks: [] }, ueber: "Zwilling · Stammdaten" },
  ],
};
