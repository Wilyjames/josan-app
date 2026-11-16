// K1-UMZUG-D5 — Startwerte der sechs Schlüssel (ERFUNDEN), in Einfügereihenfolge :
// app:stammdaten zuerst (ma_von_source der anderen Spiegel braucht die Fiche).
export const WERTE = {
  "app:stammdaten": {
    mitarbeiter: [{ id: "ma-1", name: "Anna Muster", tel: "0170 1", aktiv: true, funktionen: ["HW"] },
                  { id: "ma-2", name: "Bert Beispiel", tel: "0170 2", aktiv: true, funktionen: ["HW"] }],
    austritte: {}, baustellenAdr: { "BS-1": "Weg 1" }, rollen: { master: ["alles"] }, schreibrechte: {},
    nachweisSaetze: {}, psa: {}, kunden: [], funktionen: ["HW"], pausenregel: [], imports: [], preis: 1.7,
    chefTel: "0", dispoPin: "", verbrauch: 8, fuelBudget: 0, urlaubTage: 30, istToleranz: 0, zielStunden: 40,
    dokumentRegel: "",
  },
  "state:verwaltung": {
    urlaubKonto: { "ma-1": { jahr: 2026, anspruch: 30, genommen: 2 }, "ma-2": { jahr: 2026, anspruch: 30, genommen: 0 } },
    maDokumente: [{ id: "d-1", mitarbeiterId: "ma-1", typId: "t-1", ablaufAm: "2029-01-01" },
                  { id: "d-2", mitarbeiterId: "ma-2", typId: "t-1", ablaufAm: "2029-01-01" }],
    dokumentTypen: [{ id: "t-1", name: "G25", kategorie: "sonstiges" }, { id: "t-2", name: "Ersthelfer", kategorie: "sonstiges" }],
    dokumentTypenPapierkorb: [{ id: "t-9", name: "Alt", kategorie: "sonstiges" }],
    maFunktionen: { "ma-1": ["HW"] }, schulungen: [], kostenPositionen: [],
    psaArtikel: [{ id: "a-1", name: "Helm", bestand: 10 }], psaBestellungen: [],
    medizinischZugriffe: [],
  },
  "state:personalakte": {
    dokumente: { "d-1": { fname: "a.pdf", notiz: "" }, "d-2": { fname: "b.pdf", notiz: "" } },
    medizinischZugriffe: [{ id: "z-1", dokumentId: "d-1", mitarbeiterId: "ma-1", ts: "2026-10-01T08:00:00.000Z", akteur: "X" }],
  },
  "state:qualis": [{ id: "q-1", maId: "ma-1", name: "Schweißschein", ablauf: "2027-01-01" },
                   { id: "q-2", maId: "ma-2", name: "Stapler", ablauf: "2027-01-01" }],
  "state:fuhrpark": {
    fahrzeuge: [{ id: "f-1", kennzeichen: "B-DF 1", notiz: "" }, { id: "f-2", kennzeichen: "B-DF 2", notiz: "" }],
    versicherungen: [{ id: "v-1", fahrzeugId: "f-1", nummer: "1" }, { id: "v-2", fahrzeugId: "f-2", nummer: "2" }],
    zuordnungen: [], einstellungen: { warnTage: 30 }, ereignisse: [], kfzKosten: [], fuehrerscheine: {},
    protokolle: [], dokumente: [], fahrzeugAnfragen: [],
  },
  "state:dispoprofiles": { "a@d5.test": { name: "A", drole: "master" }, "b@d5.test": { name: "B", drole: "master" } },
};
