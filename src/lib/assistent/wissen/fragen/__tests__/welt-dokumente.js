// S1-FRAGEN · le monde inventé des Dokumente : Datencenter, Dokumentregister (Zeiger), livres archivés des Abteilungen, sources de l'Audit-Mappe.
import { wochen } from "./welt.js";
const d = (id, name, kategorie, bezug, datum) => ({ id, name, kategorie, bezug, datum, wer: "" });
const z = (wurzel, rolle, ziel, bestaetigt = true, mehr = {}) => ({ id: `${wurzel}|${ziel.id}|${rolle}`, wurzel, ziel, rolle, bestaetigt, geschlossenAm: null, zeitraum: null, ...mehr });
export const quellen = () => ({
  dokArchiv: { fehlt: 1, docs: [
    d("ln:KW51|0|0", "LN Bahnhof Muster Montag.pdf", "ln", "Bahnhof Muster", "2026-12-14T15:00:00Z"),
    d("ln:KW51|0|1", "LN Bahnhof Muster Dienstag.pdf", "ln", "Bahnhof Muster", "2026-12-15T15:00:00Z"),
    d("fz:1", "Mietvertrag Transporter.pdf", "fahrzeug", "MU-ST 1", "2026-02-01T10:00:00Z"),
    d("md:d1", "Sipo-Schein.pdf", "ma_dokument", "Max Muster", "2026-01-01T10:00:00Z"),
  ] },
  dokRegister: {
    fichen: [{ wurzel: "dr:q:1", quelleIds: ["md:d1"] }, { wurzel: "dr:q:2", quelleIds: ["fz:1"] }],
    zeiger: [z("dr:q:1", "weistNach", { art: "person", id: "m1" }, true, { zeitraum: { von: "2026-01-01", bis: "2026-12-20" } }), z("dr:q:2", "betrifft", { art: "fahrzeug", id: "MU-ST 1" }, false)],
  },
  dokBuecher: [
    { abteilungId: "fuhrpark", nummer: "DOK-2026-FUH-0002", version: 2, titel: "Fuhrpark, November 2026", erstelltAm: "2026-12-01T08:00:00Z" },
    { abteilungId: "fuhrpark", nummer: "DOK-2026-FUH-0001", version: 1, titel: "Fuhrpark, Oktober 2026", erstelltAm: "2026-11-01T08:00:00Z" },
    { abteilungId: "verwaltung", nummer: "DOK-2026-VER-0001", version: 1, titel: "Verwaltung, November 2026", erstelltAm: "2026-12-02T08:00:00Z" },
  ],
  dokMappe: { weeks: wochen(), wochenFehlend: 0, lnState: { "KW51|0|0": { st: "akzeptiert", fname: "ln.pdf", fileId: "f1" } }, durchfuehrung: {}, elkontrolle: null, nks: [], qualis: null, dokumente: [] },
});
