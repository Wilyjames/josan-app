// S1-FRAGEN · le monde inventé du Mitarbeiter (Max Muster, m1) : ce que les sources rendent, déjà réduit à lui. La feuille « Stunden » vraie est jouée dans mitarbeiter.test.js.
export const quellen = () => ({
  maZeiten: { karte: null, rechner: () => ({ netto: 2730, wartet: 450, geplant: 960, schichten: 8, ohneIst: 1 }) },
  maUrlaub: {
    ma: { id: "m1", name: "Max Muster", vertrag: "Vollzeit" }, konto: { jahr: 2026, anspruch: 24, uebertrag: 0, genommen: 20 }, buero: [], schulungen: [], feiertage: [],
    antraege: [{ id: "u1", typ: "urlaub", name: "Max Muster", maId: "m1", von: "2026-12-28", bis: "2026-12-29", status: "eingereicht" }],
  },
  maUnterkunft: [
    { id: "h1", name: "Haus Beispiel", adresse: "Musterweg 1, Musterstadt", baustelle: "Bahnhof Muster", kontakt: "Empfang", belegungen: [{ id: "b1", maId: "m1", name: "Max Muster", von: "2026-12-14", bis: "2026-12-18" }] },
    { id: "h2", name: "Pension Muster", adresse: "Beispielweg 2", baustelle: "Gleis Beispiel", kontakt: "", belegungen: [{ id: "b2", maId: "m1", name: "Max Muster", von: "2027-01-04", bis: "2027-01-08" }] },
  ],
  maFahrten: { hand: [], fahrten: [
    { id: "f1", status: "Bestätigt", datum: "2026-12-16", baustelle: "Bahnhof Muster", fahrer: { maId: "m2", name: "Beispiel Ben" }, mitfahrer: [{ maId: "m1", name: "Max Muster" }], abfahrtZeit: "05:00", treffpunkt: "Parkplatz Süd", kennzeichen: "MU-ST 1", absagen: {}, empfangZurueckgezogen: {} },
    { id: "f2", status: "Problem", datum: "2026-12-17", baustelle: "Bahnhof Muster", fahrer: { maId: "m1", name: "Max Muster" }, mitfahrer: [{ maId: "m2", name: "Beispiel Ben" }, { maId: "m3", name: "Anna Musterfrau" }], abfahrtZeit: "05:15", treffpunkt: "", kennzeichen: "MU-ST 1", absagen: { m3: { maId: "m3", name: "Anna Musterfrau" } }, empfangZurueckgezogen: {} },
  ] },
  maOffen: [{ id: "psa-1", g: 0, verb: "PSA & Kleidung bestätigen", sub: "8 Punkte · SAKRA", due: "vor 22:00", zahl: null }, { id: "fg", g: 1, verb: "Fahrgemeinschaft: Ich komme?", sub: "Do., 17.12. · Du fährst", due: "heute", zahl: 2 }],
  maAntraege: [{ id: "u1", typ: "urlaub", status: "genehmigt", von: "2026-12-28", bis: "2026-12-30", erstellt: "2026-12-01T08:00:00Z" }, { id: "k1", typ: "krank", status: "eingereicht", von: "2026-12-14", bis: "2026-12-15", erstellt: "2026-12-14T05:00:00Z" }],
  maSchulungen: [{ id: "s1", thema: "Unterweisung Gleis", ort: "Büro", von: "2027-01-11", bis: "2027-01-12" }, { id: "s2", thema: "Erste Hilfe", ort: "", von: "2026-05-04", bis: "" }],
  maLn: { "KW50|0|0": { st: "geprueft" }, "KW50|0|1": { st: "abgelehnt" }, "KW51|0|0": { st: "hochgeladen" } },
  maPsaSoll: { psa: null },
  maBelege: [
    { id: "t1", datum: "2026-12-14", ort: "Bahnhof Muster", besonderheit: false, fehlt: true, moeglich: true },
    { id: "t2", datum: "2026-12-17", ort: "Gleis Beispiel", besonderheit: false, fehlt: false, moeglich: true },
    { id: "t3", datum: "2026-12-01", ort: "Bahnhof Muster", besonderheit: false, fehlt: false, moeglich: false },
  ],
  maVorschuss: [{ typ: "vorschuss", status: "genehmigt", betrag: 300, createdAt: "2026-11-20T08:00:00Z", entschiedenAm: "2026-11-21T08:00:00Z", abzugFaellig: "2026-12-15", abzuege: [{ monat: "2026-11", betrag: 100 }] }, { typ: "vorschuss", status: "beantragt", betrag: 50, createdAt: "2026-12-15T08:00:00Z", abzuege: [] }],
  maAbrechnungen: [{ id: "l1", monat: "2026-10", ts: "2026-11-12T08:00:00Z", datei: false }, { id: "l2", monat: "2026-11", ts: "2026-12-11T08:00:00Z", datei: true }],
  maNachweise: { liste: [{ id: "n1", name: "Ersthelfer", ablauf: "2026-12-10", pruefung: "geprueft" }, { id: "n2", name: "Tauglichkeit G25", ablauf: "2026-12-30", pruefung: null }, { id: "n3", name: "Sakra-Schein", ablauf: "2027-08-01", pruefung: "ungueltig" }], fuehrerschein: { nummer: "x", gueltigBis: "2030-01-31" } },
  maFahrzeug: { fahrzeug: { kennzeichen: "MU-ST 1" }, fuehrerschein: { nummer: "X", gueltigBis: "2026-12-16" } },
});
/** La Mappe que l'hôte pose dans le monde du Mitarbeiter (sakra-mappe.js, zurUnterschrift). */
export const mappe = () => ({ gemessen: true, zurUnterschrift: { gemessen: true, liste: [
  { id: "dok1", wort: "Leistungsnachweis", baustelle: "Bahnhof Muster", von: "2026-12-14", bis: "2026-12-18", art: "unterschreiben", fehlt: [] },
  { id: "dok2", wort: "Unterweisung", baustelle: "Gleis Beispiel", von: "2026-12-17", bis: "2026-12-17", art: "wartet", fehlt: ["Name des Kunden"] },
  { id: "dok3", wort: "Hinweis", baustelle: "Gleis Beispiel", von: "2026-12-17", bis: "2026-12-17", art: "kenntnis", fehlt: [] },
] } });
