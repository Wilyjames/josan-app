// RETEST 3.5.4 · Trockenlauf — die erfundene Welt für RETEST354_ZIEL=lokal (PGlite-Double).
// DONNÉES INVENTÉES : nur damit die Selektoren der Sweep-Skripte vor Staging stimmen.
const ma = [];
for (let i = 1; i <= 30; i++) ma.push({ id: "vt-" + i, name: `VT2609 Muster ${String(i).padStart(2, "0")}`, tel: "0151-" + i, funktionen: ["300"] });

export function lokaleWerte() {
  return {
    "app:stammdaten": { mitarbeiter: ma, baustellen: [{ id: "bs1", name: "VT2609 Baustelle Nord" }], loehne: {} },
    "state:antraege": [{ id: "vt-a1", typ: "urlaub", status: "genehmigt", maId: "vt-1", name: "VT2609 Muster 01", von: "2026-11-09", bis: "2026-11-10" }],
    "state:monatsabschluss": { "2026-09": { monat: "2026-09", status: "geschlossen", geschlossen_am: "2026-10-05T08:00:00.000Z", akteur: "Lohn",
      schnappschuss: { personen: [{ maId: "vt-1", brutto: "2000.00", stunden: 160 }] } } },
  };
}

export function lokaleSql() {
  const out = [];
  for (let i = 1; i <= 12; i++) out.push(`insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, quelle, grund)
    values ('dokumente', 'state:dokumente', 'vt-d-${i}', '{"id":"vt-d-${i}","name":"VT2609 Dokument ${i}"}', '{"id":"vt-d-${i}","name":"VT2609 Dokument ${i}"}', 'loeschgeste', 'VT2609 Grund ${i}');`);
  return out;
}
