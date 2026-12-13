// Z1 · F5b (13.12.2026) — scènes du groupe « geld » (module 10), données INVENTÉES, aucune personne réelle.
// Chaque entrée : { el } ou { rechne, daten, ueber } — voir f5b-szenen.js.
import { zuordnungBefund, kostenBefund, wirtschaftBefund, defizitBefund } from "../../verhalten/geldZwilling.js";
import { planFahrten, fzKostenBefund, fzFahrtenBefund, fzPostfachBefund } from "../../verhalten/fuhrparkGeldZwilling.js";

const HEUTE = "2026-12-13";
const tage = (bs, von, n) => Array.from({ length: n }, (_, i) => { const d = new Date(`${von}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i); return { baustelle: bs, datum: d.toISOString().slice(0, 10), zaehlt: true }; });
const LANG = "Baustelle West an der Autobahnausfahrt mit langem Namen";
const EIN = [...tage("Baustelle Nord", "2026-12-01", 10), ...tage("Baustelle Nord", "2026-12-15", 12), ...tage(LANG, "2026-12-01", 10), ...tage(LANG, "2026-12-15", 8),
  ...tage("Baustelle Süd", "2026-12-01", 10), ...tage("Baustelle Süd", "2026-12-16", 3), ...tage("Brücke Ost", "2026-12-03", 2), ...tage("Brücke Ost", "2026-12-20", 4), ...tage("Gleis Mitte", "2026-12-18", 5)];

const kp = (id, x) => ({ id, kategorie: "unterkunft", bezeichnung: "Pension am Bahnhof (Dezember)", betrag: 1200, datum: "2026-12-10", status: "vorschlag", vorschlag: { baustelle: "Baustelle Nord", label: "Baustelle Nord" }, zielBaustelle: "Baustelle Nord", ...x });
const ZUORD = [
  kp("a", { bezeichnung: "Schulung Sicherungsposten", kategorie: "schulung", betrag: 480, vorschlag: { offen: true, label: "A-Nr. 4711-09 — keine Baustelle gefunden" }, zielBaustelle: null }),
  kp("b"), kp("c", { bezeichnung: "Werkstattrechnung Transporter", kategorie: "kfz", betrag: 860, datum: "2026-11-02", vorschlag: { label: "Pauschal-Umlage nach Einsatztagen" }, zielBaustelle: null }),
  kp("d", { bezeichnung: "Absperrmaterial Miete", kategorie: "material", satzModus: "satz", satz: 12, einheit: "einsatztag", vorschlag: { baustelle: LANG, label: LANG }, zielBaustelle: LANG }),
];

const POSTEN = [{ baustelle: "Baustelle Nord", datum: "2026-12-05", betrag: 1500 }, { baustelle: LANG, datum: "2026-12-05", betrag: 1100 }, { baustelle: "Baustelle Süd", datum: "2026-12-06", betrag: 1300 },
  { baustelle: "Brücke Ost", datum: "2026-12-04", betrag: 2200 }, { baustelle: "Lager Altstadt", datum: "2026-12-09", betrag: 650 }];

const RZ = [
  { baustelle: "Baustelle Nord", erloes: 18400, kosten: 14200, kostenJeTag: { "2026-12-05": 14200 } },
  { baustelle: LANG, erloes: 9100, kosten: 11300, kostenJeTag: { "2026-12-05": 11300 } },
  { baustelle: "Baustelle Süd", erloes: 0, kosten: 2600, erloesFehlt: true, kostenJeTag: { "": 2600 } },
  { baustelle: "Brücke Ost", erloes: 3000, kosten: 2400, kostenJeTag: { "2026-12-04": 2400 }, lohnkostenFehlen: true },
];
const DZ = [
  { baustelle: "Baustelle Nord", erloes: 18400, tage: 10, kosten: 14200, kraftstoff: 900, material: 700, unterkunft: 1200, kfz: 300, sonstigeRest: 200, pauschalUmlage: 900, gewinn: 4200, marge: 22.8 },
  { baustelle: "Gleis Mitte", erloes: 12000, tage: 8, kosten: 9800, kraftstoff: 600, material: 500, unterkunft: 800, kfz: 200, sonstigeRest: 100, pauschalUmlage: 700, gewinn: 2200, marge: 18.3 },
  { baustelle: LANG, erloes: 9100, tage: 10, kosten: 11300, kraftstoff: 700, material: 600, unterkunft: 900, kfz: 300, sonstigeRest: 100, pauschalUmlage: 800, gewinn: -2200, marge: -24.2, defizit: true },
  { baustelle: "Brücke Ost", erloes: 6000, tage: 4, kosten: 7400, kraftstoff: 300, material: 300, unterkunft: 3600, kfz: 100, sonstigeRest: 0, pauschalUmlage: 400, gewinn: -1400, marge: -23.3, defizit: true },
  { baustelle: "Baustelle Süd", erloes: 0, tage: 10, kosten: 2600, erloesFehlt: true, gewinn: -2600 },
];

const FZ = [{ id: "f1", kennzeichen: "B-JS 101" }, { id: "f2", kennzeichen: "B-JS 202" }, { id: "f3", kennzeichen: "B-JS 303" }, { id: "f4", kennzeichen: "B-JS 404" }, { id: "f5", kennzeichen: "B-JS 505" }];
const MA = [["m1", "Anna Beispiel"], ["m2", "Bero Probe"], ["m3", "Carl Muster"], ["m4", "Dora Test"]].map(([id, name]) => ({ id, name }));
const ZU = MA.map((m, i) => ({ fahrzeugId: `f${i + 1}`, mitarbeiterId: m.id, von: "2026-01-01" }));
const f = (id, name, datum, x = {}) => ({ id, name, datum, baustelle: "Baustelle Nord", auto: true, zaehlt: true, ...x });
const PLAN = planFahrten({ fahrzeuge: FZ, mitarbeiter: MA, zuordnungen: ZU, einsaetze: [
  ...["01", "02", "03", "04", "08"].map((d) => f(`a${d}`, "Anna Beispiel", `2026-12-${d}`)), ...["15", "16", "17"].map((d) => f(`a${d}`, "Anna Beispiel", `2026-12-${d}`)),
  ...["01", "02", "03", "04"].map((d) => f(`b${d}`, "Bero Probe", `2026-12-${d}`, { baustelle: LANG })), f("b20", "Bero Probe", "2026-12-21"),
  ...["01", "02", "03", "04"].map((d) => f(`c${d}`, "Carl Muster", `2026-12-${d}`)), f("c20", "Carl Muster", "2026-12-18"),
  f("d01", "Dora Test", "2026-12-01"), f("d20", "Dora Test", "2026-12-16"), f("x1", "Anna Beispiel", "2026-12-10", { auto: false }),
] });
const KFZ = [{ fahrzeugId: "f1", betrag: 1450, datum: "2026-06-01" }, { fahrzeugId: "f2", betrag: 980, datum: "2026-06-01" }, { fahrzeugId: "f3", betrag: 1120, datum: "2026-06-01" },
  { fahrzeugId: "f4", betrag: 2600, datum: "2026-06-01" }, { fahrzeugId: "f5", betrag: 740, datum: "2026-11-01" }, { fahrzeugId: "", betrag: 320, datum: "2026-11-01" }];
const A = (id, fahrzeugId, schichtId, x = {}) => ({ id, status: "angenommen", fahrzeugId, schichtId, name: "Anna Beispiel", schichtInfo: { datum: "2026-12-02" }, km: 64, createdAt: "2026-12-02T08:00:00Z", ...x });
const ANF = [A("k1", "f1", "a01"), A("k2", "f5", "a02"), A("k3", "f2", null, { name: "Bero Probe", zielAdresse: "Lager Altstadt", schichtInfo: { datum: "2026-12-09" } }),
  A("k4", "f1", "x1", { schichtInfo: { datum: "2026-12-10" } }), A("k5", "f3", "c02", { name: "Carl Muster" }), A("k6", "f2", null, { name: "Bero Probe", besonderheit: true, besonderheitGrund: "Material im Lager abgeholt", createdAt: "2026-12-11T09:00:00Z" })];
const voll = (id) => [{ id: `${id}s`, fahrzeugId: id, art: "fahrzeugschein", ts: "2026-01-01T00:00:00Z" }, { id: `${id}v`, fahrzeugId: id, art: "versicherung", ts: "2026-01-01T00:00:00Z" }];
const DOKS = [...voll("f1"), ...voll("f2"), { id: "d3", fahrzeugId: "f3", art: "versicherung", ts: "2026-01-01T00:00:00Z" }, { id: "d4", fahrzeugId: "f4", art: "fahrzeugschein", ts: "2026-01-01T00:00:00Z" },
  { id: "r1", fahrzeugId: "f2", art: "rechnung", titel: "Werkstatt Bremsen vorne", ts: "2026-12-01T09:00:00Z" }, { id: "n1", fahrzeugId: "f1", art: "tuev", titel: "HU-Bericht 2026", ts: "2026-12-12T09:00:00Z" }];

export const SZENEN_GELD = {
  statzuord: [{ rechne: zuordnungBefund, daten: { liste: ZUORD, heute: HEUTE }, ueber: "Zwilling · Kosten-Zuordnung" }, { rechne: zuordnungBefund, daten: { liste: [] }, ueber: "Zwilling · Kosten-Zuordnung" }],
  statkosten: [{ rechne: kostenBefund, daten: { posten: POSTEN, einsaetze: EIN, heute: HEUTE, von: "2026-12-01", quelle: "direkt zugeordnete Kostenpositionen, ohne Lohn und Umlage" }, ueber: "Zwilling · Kosten je Baustelle" }],
  kosten: [{ rechne: kostenBefund, daten: { posten: POSTEN.slice(0, 3), einsaetze: EIN, heute: HEUTE, von: "2026-09-14", quelle: "Kostenpositionen der Personalakte mit Baustelle, letzte 90 Tage" }, ueber: "Zwilling · Kosten je Baustelle" }],
  rentab: [{ rechne: wirtschaftBefund, daten: { zeilen: RZ, einsaetze: EIN, heute: HEUTE, von: "2026-12-01", bis: "2026-12-31" }, ueber: "Zwilling · Wirtschaftlichkeit" }],
  defizit: [{ rechne: defizitBefund, daten: { zeilen: DZ }, ueber: "Zwilling · Defizite" }, { rechne: defizitBefund, daten: { zeilen: DZ.slice(0, 2) }, ueber: "Zwilling · Defizite" }],
  fzkosten: [{ rechne: fzKostenBefund, daten: { fahrzeuge: FZ, kfzKosten: KFZ, ereignisse: [], plan: PLAN, heute: HEUTE }, ueber: "Zwilling · Kosten je Fahrzeug" }],
  fzfahrten: [{ rechne: fzFahrtenBefund, daten: { fahrzeuge: FZ, plan: PLAN, anfragen: ANF, heute: HEUTE }, ueber: "Zwilling · Fahrten gegen den Plan" }, { rechne: fzFahrtenBefund, daten: { fahrzeuge: FZ, plan: PLAN, anfragen: ANF.slice(0, 1), heute: HEUTE }, ueber: "Zwilling · Fahrten gegen den Plan" }],
  fzpostfach: [{ rechne: fzPostfachBefund, daten: { fahrzeuge: FZ, dokumente: DOKS, kfzKosten: [], plan: PLAN, heute: HEUTE }, ueber: "Zwilling · Fahrzeugpostfach" }],
};
