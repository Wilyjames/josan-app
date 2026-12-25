// Monde inventé : aucune personne, aucun chantier, aucun montant réels.
const MO = "2026-12-21T00:00:00.000Z";
const leer = () => Array.from({ length: 7 }, () => ({}));
const tage = (o) => leer().map((_, i) => o[i] || {});
const pers = (funktion, o) => ({ perDay: tage(Object.fromEntries(Object.entries(o).map(([d, name]) => [d, { funktion, gemeldet: name }]))) });
export const weeks = [{ tag: "21.12-27.12.26", monday: MO, blocks: [
  { addr: "Musterweg 1", titles: ["", "", "Musterstadt Nord", "Musterstadt Nord", "", "", ""], mat: [],
    days: tage({ 2: { uhrzeit: "06:00-14:00", kunde: "Kunde A" }, 3: { uhrzeit: "06:00-14:00", kunde: "Kunde A" } }),
    pers: [pers("150 SA", { 2: "Ada Beispiel", 3: "Ada Beispiel" }), pers("200 SiPo", { 2: "Bo Muster", 3: "" })] },
  { addr: "Probegasse 2", titles: ["", "", "Probedorf", "Probedorf", "", "", ""], mat: [],
    days: tage({ 2: { uhrzeit: "20:00-23:00", kunde: "Kunde B" }, 3: { kunde: "Kunde B" } }),
    pers: [pers("200 SiPo", { 2: "Ada Beispiel", 3: "Cem Vorlage" })] },
] }];
export const sd = { mitarbeiter: [{ id: "m1", name: "Ada Beispiel", eintritt: "2020-01-01" }, { id: "m2", name: "Bo Muster", eintritt: "2026-12-28" }, { id: "m3", name: "Cem Vorlage" }, { id: "m4", name: "cem vorlage" }] };
export const roh = { weeks, sd,
  antraege: [{ id: "a1", typ: "urlaub", name: "Cem Vorlage", status: "eingereicht", von: "2026-12-29", bis: "2026-12-30" }],
  fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-A 1", status: "verfuegbar", tuevBis: "2027-12-01" }, { id: "f2", kennzeichen: "XX-B 2", status: "verfuegbar", tuevBis: "2027-12-01" }, { id: "f3", kennzeichen: "XX-C 3", status: "werkstatt" }],
    zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-12-20" }, { fahrzeugId: "f1", mitarbeiterId: "m2", von: "2026-12-22", bis: "2026-12-24" }], protokolle: [], fuehrerscheine: {} },
  material: { inventar: [], bewegungen: [] },
  unterkuenfte: [{ id: "u1", name: "Haus Probe", plaetze: 4, status: "Aktiv", belegungen: [{ id: "b1", name: "Ada Beispiel", von: "2026-12-20", bis: "2026-12-24" }] }],
  handfahrten: [], fahrgemeinschaften: [{ id: "g1", status: "Bestätigt", datum: "2026-12-24", baustelle: "Musterstadt Nord", abfahrtZeit: "04:45", fahrer: { name: "Ada Beispiel" }, mitfahrer: [] }],
  kraftstoff: { anfragen: [{ id: "k1", status: "eingereicht", name: "Bo Muster", maId: "m2", schichtId: "21.12-27.12.26_0_3_1" }], bewegungen: [], konten: {} },
  todos: [{ id: "t1", titel: "Schlüssel holen", status: "offen" }, { id: "t2", titel: "Bericht lesen", status: "erledigt", besitzerRolle: "teamleiter", erledigtAm: "2026-12-23T10:00:00.000Z" }],
  projekte: { projekte: [{ id: "p1", titel: "Auftrag Muster" }], nachtraege: [{ id: "n1", projektId: "p1", betreff: "Mehr Stunden", status: "erfasst" }] },
  lvStand: { lose: 2, alarmLose: 1, ueber: 0, knappster: { projekt: "Auftrag Muster", los: "7", restQuote: 0.12 } },
  statistik: { alleKosten: [{ id: "c1" }], zuordnungen: {} }, durchfuehrung: {}, ketten: [], varianten: [],
  lektionen: [{ id: "l1", bereich: "ln", baustelle: "Musterstadt Nord", text: "Kunde A will die Uhrzeit auf dem LN", stand: "treffen" }, { id: "l2", bereich: "material", baustelle: "Probedorf", text: "Zweites Funkgerät", stand: "treffen" }, { id: "l3", bereich: "ln", text: "unklar", stand: "unklar" }],
  ukLauf: { gelesen: true, bericht: [{ grund: "wohnort_unbekannt", text: "Wohnort unbekannt", anzahl: 2, namen: ["Bo Muster", "Cem Vorlage"] }, { grund: "wohnt_in_der_naehe", text: "wohnt in der Nähe", anzahl: 5, namen: [] }] },
  verlauf: [["fuhrpark", 23], ["fuhrpark", 22], ["ln", 22], ["ln", 21]].map(([domaene, t]) => ({ domaene, ts: `2026-12-${t}T10:00:00.000Z` })),
  befunde: [{ id: "s1", titel: "Fahrkosten zu hoch", baustelle: "Probedorf", status: "offen", frist: "2026-12-20" }, { id: "s2", titel: "Alt", status: "abgeschlossen" }],
  ukRoh: { entscheidungen: [{ id: "e1", baustelle: "Probedorf", mitarbeiterName: "Bo Muster", wahl: "unterkunft" }, { id: "e2", baustelle: "Musterstadt Nord", mitarbeiterName: "Ada Beispiel", zurueckgenommen: true }],
    kandidaten: [{ id: "q1", baustelle: "Probedorf", mitarbeiterName: "Bo Muster", von: "2026-12-23", bis: "2026-12-24" }, { id: "q2", baustelle: "Musterstadt Nord", mitarbeiterName: "Ada Beispiel", von: "2026-12-24", bis: "2026-12-26" }, { id: "q3", baustelle: "Alt", mitarbeiterName: "Cem Vorlage", von: "2026-11-01", bis: "2026-11-02" }] }, fehler: [], radar: { gelesen: true, gemessen: false } };
export const MORGEN = new Date("2026-12-23T07:00:00.000Z"), ABEND = new Date("2026-12-23T17:00:00.000Z");
