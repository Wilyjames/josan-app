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
  maFahrzeug: { fahrzeug: { kennzeichen: "MU-ST 1" }, fuehrerschein: { nummer: "X", gueltigBis: "2026-12-16" } },
});
/** La Mappe que l'hôte pose dans le monde du Mitarbeiter (sakra-mappe.js, zurUnterschrift). */
export const mappe = () => ({ gemessen: true, zurUnterschrift: { gemessen: true, liste: [
  { id: "dok1", wort: "Leistungsnachweis", baustelle: "Bahnhof Muster", von: "2026-12-14", bis: "2026-12-18", art: "unterschreiben", fehlt: [] },
  { id: "dok2", wort: "Unterweisung", baustelle: "Gleis Beispiel", von: "2026-12-17", bis: "2026-12-17", art: "wartet", fehlt: ["Name des Kunden"] },
  { id: "dok3", wort: "Hinweis", baustelle: "Gleis Beispiel", von: "2026-12-17", bis: "2026-12-17", art: "kenntnis", fehlt: [] },
] } });
