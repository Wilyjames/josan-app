// S1-FRAGEN · erfundene Welt QUALITÄT, in den Formen von lib/audit/nichtkonformitaeten.js und lib/erfahrung/lehren.js.
const nk = (id, titel, ort, mehr = {}) => ({ id, titel, herkunft: "kontrolle", ziel: { art: "baustelle", id: ort, bezeichnung: ort }, erfasstAm: "2026-12-10T08:00:00Z", erfasstVon: "Muster QM", schwere: null, bewertung: null, massnahmen: [], wirksamkeit: null, abschluss: null, ...mehr });
const mn = (id, mehr) => ({ id, art: "korrektur", text: "Muster-Maßnahme", verantwortlich: "Beispiel Ben", frist: "2026-12-12", gemeldetAm: null, zurueckgezogenAm: null, ...mehr });
/** Das Register, wie der Host es in welt.abweichungen legt. */
export const abweichungen = () => [
  nk("nk1", "Absperrung fehlt", "Gleis Beispiel", { schwere: "hoch", bewertung: { schwere: "hoch" }, massnahmen: [mn("m1")] }),
  nk("nk2", "Absperrung fehlt", "Bahnhof Muster", { erfasstAm: "2026-11-20T08:00:00Z", schwere: "mittel", bewertung: { schwere: "mittel" }, massnahmen: [mn("m2", { gemeldetAm: "2026-12-01T08:00:00Z" })] }),
  nk("nk3", "Protokoll unvollständig", "Gleis Beispiel"),
  nk("nk4", "Alter Fall", "Gleis Beispiel", { erfasstAm: "2026-06-01T08:00:00Z", abschluss: { am: "2026-07-01T08:00:00Z" } }),
];
export const quellen = () => ({
  praesenz: { ist: {}, anwesen: {}, durchfuehrung: {}, elkontrolle: {}, klaerungen: [], checkins: [] },
  unfaelle: [{ tag: "2026-12-15", offen: true }, { tag: "2026-11-03", offen: false }, { tag: "", offen: true }],
  qualitaetLehren: [{ id: "l1", bereich: "ln", text: "Leistungsnachweis am selben Tag abgeben", geltung: { kunde: "Muster AG" }, quelle: { art: "ln", ref: "x" }, ereignisse: [{ art: "gelernt", rang: 1, am: "2026-11-01T08:00:00Z", von: "Muster QM" }] }],
});
