// S1-FRAGEN · monde inventé du LOHN (forme de la source lohnPruefung) : clés des Schichten « semaine_bloc_jour_poste ». Aucun montant.
export const quellen = () => ({
  lohnPruefung: {
    conf: {}, conf2: {}, durchfuehrung: {}, zeitbefunde: {}, konfig: { nurBestaetigt: true }, lnState: { "KW50|0|0": { st: "geprueft", ts: "2026-12-08T08:00:00Z", fileId: "x1" } },
    ist: {
      KW50_0_0_0: { von: "06:00", bis: "14:00", st: "ok", ts: "2026-12-07T15:00:00Z" }, KW50_0_1_0: { von: "06:00", bis: "13:00", st: "ok", ts: "2026-12-08T15:00:00Z" },
      KW50_0_2_0: { von: "06:00", bis: "12:00", st: "offen", ts: "2026-12-09T15:00:00Z" },
    },
    anwesen: {},
    klaerungen: [{ id: "k1", nummer: "K-2026-12-001", name: "Max Muster", monat: "2026-12", status: "Klärung erforderlich", verworfen: false }, { id: "k2", nummer: "K-2026-11-001", name: "Beispiel Ben", monat: "2026-11", status: "offen", verworfen: false }],
    abschluss: { "2026-11": { status: "geschlossen", geschlossenAm: "2026-12-05T10:00:00Z", erzwungen: false } }, konstatPflicht: false, lnNachBox: false,
  },
  lohnExporte: [
    { typ: "DATEV", monat: "2026-12", mitarbeiter: "", personen: 2, ohneFreigabe: 1, kanal: "baustelle", ts: "2026-12-08T12:00:00Z" },
    { typ: "Nachweis", monat: "2026-12", mitarbeiter: "Max Muster", personen: null, ohneFreigabe: null, kanal: "baustelle", ts: "2026-12-09T12:00:00Z" },
  ],
  // erfundene Beträge
  lohnBezahlt: { da: true, liste: [{ monat: "2026-11", person: "m1", bezahltAm: "2026-12-10", zurueck: false }] },
  lohnAzk: { mk: "2026-11", zukunft: [], stand: { eingetragen: 2, ohneGeschichte: 0, je: [{ maId: "m1", name: "Max Muster", eingetragen: 33, gerechnet: 12 }, { maId: "m2", name: "Beispiel Ben", eingetragen: 8, gerechnet: 8 }] }, zeilen: [{ maId: "m1", name: "Max Muster", soll: 160, ist: 150, defizit: 10, vor: 12, nach: 2, aufbau: 0, abbau: 10, ausgezahlt: 0, einbehalten: 0 }, { maId: "m2", name: "Beispiel Ben", soll: 160, ist: 168, defizit: 0, vor: 0, nach: 8, aufbau: 8, abbau: 0, ausgezahlt: 0, einbehalten: 8 }] },
  lohnGeld: { mk: "2026-11", vor: "2026-10", saetze: [{ name: "Max Muster", maId: "m1", std: { f: "std", satz: 16.5, geerbt: false, ab: "2026-10-01", vor: 15.8, davor: 15.8 }, fn: [{ f: "100 SI", satz: 16.5, geerbt: true, ab: "" }, { f: "325 BÜP", satz: 19, geerbt: false, ab: "" }] }, { name: "Beispiel Ben", maId: "m2", std: null, fn: [] }],
    jetzt: { nichtGelesen: [], jeOrt: [{ ort: "Bahnhof Muster", eur: 2000, n: 20, ohneSatz: 0 }, { ort: "Gleis Beispiel", eur: 1100, n: 10, ohneSatz: 0 }], summe: { count: 30, netMin: 13500, grund: 3000, zuschlagSum: 100, katBetrag: 0, mindest: 0, azkAuszahlung: 0, ausgleich: 0, vma: 0, brutto: 3100, abzuege: 150, auszahlung: 2950, rundung: 0, ohneSatz: 0 }, zeilen: [
      { name: "Max Muster", maId: "m1", count: 18, netMin: 8100, grund: 1800, zuschlagSum: 100, katBetrag: 0, mindest: 0, azkAuszahlung: 0, ausgleich: 0, vma: 0, brutto: 1900, abzuege: 150, auszahlung: 1750, rundung: 0, ohneSatz: 0, frei: true, zuschlaege: [{ name: "Nachtzuschlag 25 %", h: 16, eur: 60 }, { name: "Feiertag", h: 8, eur: 40 }] },
      { name: "Beispiel Ben", maId: "m2", count: 12, netMin: 5400, grund: 1200, zuschlagSum: 0, katBetrag: 0, mindest: 0, azkAuszahlung: 0, ausgleich: 0, vma: 0, brutto: 1200, abzuege: 0, auszahlung: 1200, rundung: 0, ohneSatz: 2, frei: false, zuschlaege: [] } ] },
    davor: { nichtGelesen: [], summe: { count: 20, netMin: 9000, grund: 2000, zuschlagSum: 0, katBetrag: 0, mindest: 0, azkAuszahlung: 0, ausgleich: 0, vma: 0, brutto: 2000, abzuege: 0, auszahlung: 2000, rundung: 0, ohneSatz: 0 }, zeilen: [
      { name: "Max Muster", maId: "m1", count: 20, netMin: 9000, grund: 2000, zuschlagSum: 0, katBetrag: 0, mindest: 0, azkAuszahlung: 0, ausgleich: 0, vma: 0, brutto: 2000, abzuege: 0, auszahlung: 2000, rundung: 0, ohneSatz: 0, frei: true } ] } },
});
