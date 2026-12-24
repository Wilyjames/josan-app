// S1-FRAGEN · Unterkunft : données inventées, aux formes de modules/unterkunft/repository.js.
export const quellen = () => ({
  unterkunft: {
    liste: [
      { id: "u1", name: "Haus Muster", baustelle: "Bahnhof Muster", adresse: "Musterweg 1, 12345 Musterstadt", plaetze: 4, status: "Aktiv", belegungen: [{ id: "b1", maId: "m1", name: "Max Muster", von: "2026-12-07", bis: "2026-12-18", bett: "B1" }] },
      { id: "u2", name: "Haus Beispiel", baustelle: "Gleis Beispiel", adresse: "Beispielweg 2, 54321 Beispielstadt", plaetze: 1, status: "Aktiv", belegungen: [] },
      { id: "u3", name: "Haus Alt", plaetze: 6, status: "Beendet", belegungen: [] },
    ],
    zuordnungen: [{ id: "z1", unterkunftId: "u2", baustelle: "Gleis Beispiel", von: "2026-12-14", bis: "2026-12-20", geplant: 1, tatsaechlich: 0 }],
    regeln: { bedarfAbStufe: "fern" },
    vertraege: [{ id: "v1", unterkunftId: "u1", von: "2026-10-01", bis: "2026-12-22", status: "Aktiv", betrag: 900, nebenkosten: 100, zyklus: "monatlich" }],
    zahlungen: [{ id: "za1", unterkunftId: "u1", vertragId: "v1", monat: "2026-10", betragSoll: 1000, betragIst: 1000, faelligAm: "2026-10-05" }, { id: "za2", unterkunftId: "u1", vertragId: "v1", monat: "2026-11", betragSoll: 1000, betragIst: 400, faelligAm: "2026-11-05" }, { id: "za3", unterkunftId: "u1", vertragId: "v1", monat: "2026-12", betragSoll: 1000, betragIst: 0, faelligAm: "2026-12-05" }],
  },
  unterkunftProbleme: [],
  unterkunftPruefung: {
    entscheidungen: [
      { id: "e1", mitarbeiterId: "m2", mitarbeiterName: "Beispiel Ben", baustelle: "Gleis Beispiel", von: "2026-11-02", bis: "2026-11-06", wahl: "unterkunft", angebotName: "Pension Muster", kostenEuro: 200, naechte: 4, schritt: "beendet", rueckblick: { wieder: true, notiz: "Schlüssel bis 18 Uhr abholen" } },
      { id: "e2", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", baustelle: "Bahnhof Muster", von: "2026-10-05", bis: "2026-10-09", wahl: "unterkunft", angebotName: "Hotel Beispiel", kostenEuro: null, naechte: 4, schritt: "beendet", rueckblick: null },
    ],
    kandidaten: [
      { id: "k1", mitarbeiterId: "m2", mitarbeiterName: "Beispiel Ben", baustelle: "Gleis Beispiel", von: "2026-12-16", bis: "2026-12-18", grund: "180 km einfache Strecke", quelle: "automatisch", entfernt: false },
      { id: "k2", mitarbeiterId: "m3", mitarbeiterName: "Anna Musterfrau", baustelle: "Bahnhof Muster", von: "2026-12-21", bis: "2026-12-22", grund: "", quelle: "hand", entfernt: false },
      { id: "k3", mitarbeiterId: "m3", mitarbeiterName: "Anna Musterfrau", baustelle: "Gleis Beispiel", von: "2026-12-21", bis: "2026-12-22", grund: "", quelle: "automatisch", entfernt: true },
    ],
    regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3 }, kraftstoff: { verbrauchL100: 8, preisEurL: 1.8 }, distanz: { paare: {} },
    tankAnfragen: [{ id: "t1", mitarbeiterId: "m2", maId: "m2", maName: "Beispiel Ben", kmEinfach: 180, status: "genehmigt", schichtInfo: { baustelle: "Gleis Beispiel", datum: "2026-12-14" }, betrag: 50 }],
    fahrten: [], vorschlaege: [],
  },
});
