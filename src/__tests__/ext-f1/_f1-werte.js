// ============================================================
//  F1 (29.10.2026, K3-KOLLISION-SPUR) — die Werte von state:monatsabschluss
//  für die Bänke, in der Form, die modules/abschluss/repository.js schreibt :
//  je Monat (YYYY-MM) status, erzwungen, geschlossenAm/-Von, notiz,
//  Wiedereröffnung, schnappschuss.lohn (Summen, jeMitarbeiter mit Beträgen),
//  rentabilitaet. Dazu, was die Zusammensetzung prüft : Umlaute, null,
//  Nachkommastellen, ein Schlüssel, der kein Monat ist.
//  BETRAG_MARKEN : die Beträge JE PERSON — nur wer lohn.betraege_lesen hat,
//  darf sie sehen (app_state_eigen_spec, 20261027040400).
// ============================================================
export const F1_KEY = "state:monatsabschluss";
export const BETRAG_MARKEN = ["3141.59", "2718.28", "1618.03", "987.65", "577.21"];

const person = (maId, name, stunden, brutto, abzuege, auszahlung) => ({ maId, name, stunden, brutto, abzuege, auszahlung });
const schnapp = (jeMitarbeiter) => ({
  lohn: { grund: 4500.5, zuschlaege: 312.25, brutto: 4812.75, abzuege: 900.1, auszahlung: 3912.65, jeMitarbeiter },
  rentabilitaet: { umsatz: 12000, kosten: 7800.4, marge: 0.35 },
});
const geschlossen = (am, von, jeMa, extra = {}) => ({
  status: "geschlossen", erzwungen: false, geschlossenAm: am, geschlossenVon: von, notiz: "Prüfung durch Lohnbüro – ok",
  schnappschuss: schnapp(jeMa), ...extra,
});

export const F1_WERTE = [
  // anlegen : ein geschlossener Monat, ein offener, ein Nicht-Monat-Schlüssel
  {
    "2026-09": geschlossen("2026-10-02T08:00:00.000Z", "Jürgen Öztürk",
      [person("ma-2", "Bärbel", 151.5, 3141.59, 600.1, 2541.49), person("ma-1", "Ali", 160, 2718.28, 300, 2418.28)]),
    "2026-10": { status: "offen", erzwungen: false, notiz: null },
    _stand: { geprueftAm: "2026-10-28T07:00:00.000Z" },
  },
  // ändern : 10 erzwungen geschlossen, 09 wiedereröffnet, 08 neu
  {
    "2026-08": geschlossen("2026-09-03T06:30:00.000Z", "Lohn", [person("ma-3", "Çelik", 98.25, 1618.03, 200, 1418.03)]),
    "2026-09": { status: "offen", erzwungen: false, wiedergeoeffnetGrund: "Korrektur Zuschläge", wiedergeoeffnetAm: "2026-10-20T10:00:00.000Z",
      wiedergeoeffnetVon: "Chefin", schnappschuss: schnapp([person("ma-2", "Bärbel", 151.5, 987.65, 0, 987.65)]) },
    "2026-10": geschlossen("2026-10-29T09:00:00.000Z", "Chefin", [person("ma-1", "Ali", 12.5, 577.21, 0, 577.21)], { erzwungen: true }),
    _stand: { geprueftAm: "2026-10-29T07:00:00.000Z" },
  },
  // entfernen : 08 weg, 09 bleibt offen
  {
    "2026-09": { status: "offen", erzwungen: false, notiz: "" },
    "2026-10": geschlossen("2026-10-29T09:00:00.000Z", "Chefin", [person("ma-1", "Ali", 12.5, 577.21, 0, 577.21)], { erzwungen: true }),
  },
  // leeren
  {},
];
