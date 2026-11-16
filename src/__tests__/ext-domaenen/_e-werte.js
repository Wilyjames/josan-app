// ============================================================
//  K3-DOMAENEN (29.10.2026) — die Werte des Pakets E für die Bänke :
//  je Domäne eine Folge anlegen → ändern/entfernen → leeren, in der Form,
//  die die Anwendung schreibt (smart/dossierRepository.js,
//  repositories/planung.js praesenzKey, lib/lohnsaetze.js LOHN_FELDER),
//  mit dem, was die Zusammensetzung prüft : Reihenfolge gegen die IDs,
//  Umlaute, null, Zahlen mit Nachkommastellen, Felder außerhalb der Spezifikation.
// ============================================================
export const E_DOMAENEN = ["dossiers", "praesenz", "lohnsaetze"];

const dossier = (id, nr, extra = {}) => ({
  id, nr, faktId: "f-" + id, woche: "KW44", version: 1, stand: "offen",
  fakt: { regel: "R7", sid: "s-" + id, baustelle: "Baustelle Süd", besitzer: "chefin", text: "Prüfung offen – Gerüst", ziel: { view: "lage", dossierId: id } },
  verlauf: [{ am: "2026-10-28T09:00:00.000Z", wer: "Dispo", was: "angelegt" }],
  ...extra,
});

export const E_WERTE = {
  dossiers: [
    { key: "state:dossiers", wert: [dossier("do-3", "D-3"), dossier("do-1", "D-1", { stand: "aufgeschoben", aufschub: { bis: "2026-11-02", grund: null } }), dossier("do-2", "D-2", { loesung: null })] },
    { key: "state:dossiers", wert: [dossier("do-4", "D-4"), dossier("do-1", "D-1", { stand: "erledigt", version: 3, loesung: { festgestelltAm: "2026-10-29T07:00:00.000Z" } })] },
    { key: "state:dossiers", wert: [] },
  ],
  praesenz: [
    { key: "plan:praesenz:26.10-01.11.2026", wert: { "sz-b": { name: "Bärbel", kasten: "", seit: null, bis: 1893456000000 }, "sz-a": { name: "A", kasten: "0|1", seit: "2026-10-26T10:00:00.000Z", bis: 1893456000000 } } },
    { key: "plan:praesenz:26.10-01.11.2026", wert: { "sz-a": { name: "A", kasten: "0|2", seit: "2026-10-26T11:00:00.000Z", bis: 1893456000500 } } },
    { key: "plan:praesenz:02.11-08.11.2026", wert: { "sz-c": { name: "C", kasten: "1|0", seit: "2026-11-02T06:00:00.000Z", bis: 1893456000000 } } },
    { key: "plan:praesenz:26.10-01.11.2026", wert: {} },
  ],
  lohnsaetze: [
    { key: "state:lohnsaetze", wert: {
      loehne: { m2: { std: 15.1234 }, m1: { std: 14.5, VA: 2.25, zusaetze: { N: 1.5, X: "frei" } }, m3: {} },
      funktionsZusaetze: { VA: 1, SAKRA: 0.75, alt: "text" },
      zuschlaege: { regeln: [{ id: "nacht", pct: 25, lohnart: 1100 }], feiertage: ["2026-12-25", "2026-12-26"] },
      vma: { lohnart: 900, satz: 14 }, _feld: { ausserhalb: true } } },
    { key: "state:lohnsaetze", wert: {
      loehne: { m4: { std: 13.9 }, m1: { std: 14.75, VA: 2.25, zusaetze: { N: 1.5 } } },
      funktionsZusaetze: { VA: 1.25 },
      zuschlaege: { regeln: [{ id: "nacht", pct: 30, lohnart: 1100 }], feiertage: [] },
      vma: { lohnart: 900, satz: 14 }, _feld: { ausserhalb: true } } },
    { key: "state:lohnsaetze", wert: { loehne: {}, funktionsZusaetze: {} } },
  ],
};
