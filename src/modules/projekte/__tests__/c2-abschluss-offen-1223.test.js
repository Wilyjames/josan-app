// 23.12.2026 — Was beim Archivieren eines Projekts noch offen ist. Erfundene Daten.
import { describe, expect, it } from "vitest";
import { abschlussOffen, offeneRechnungen } from "../projektAbschlussOffen.js";
import { emptyBlock } from "../../../lib/woche.js";

const projekt = { id: "p1", titel: "Probe", anrs: ["A-1"], pnr: "P-1", baustellen: [] };
function woche() {
  const b = emptyBlock(); b.titles[0] = "Probe Nord";
  b.pers = [0, 1].map((i) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "100" : "", gemeldet: d < 5 ? `M0${i + 1} Test Person${i}` : "", abgerechnet: "", auto: "" })) }));
  for (let d = 0; d < 5; d++) Object.assign(b.days[d], { uhrzeit: "07:00-15:00", kunde: "K", anr: "A-1", pnr: "P-1", ln: d === 0 || d === 1 ? "X" : "", re: d === 0 ? "X" : "", conf: "X" });
  return { tag: "21.12-27.12.26", monday: new Date(2026, 11, 21), blocks: [b] };
}
const reg = [{ nr: "R-1", anr: "A-1", offen: 100, status: "offen" }, { nr: "R-2", anr: "A-1", offen: 50, status: "storniert" }, { nr: "R-3", anr: "A-1", offen: 20, status: "offen" }, { nr: "R-4", anr: "A-2", offen: 9, status: "offen" }, { nr: "R-5", anr: "A-1", offen: 0, status: "bezahlt" }];
const zuordnung = { "x|0": { nr: "R-3", bestaetigt: true, bezahltAm: "2026-12-20" } };

describe("abschlussOffen", () => {
  it("nennt Tage, LN, Rechnung und Nachtrag, jeden Tag einmal", () => {
    const L = abschlussOffen({ projekt, weeks: [woche()], nachtraege: [{ projektId: "p1", status: "pruefung" }, { projektId: "p1", status: "genehmigt" }, { projektId: "p2", status: "erfasst" }], lvDaten: { reg, zuordnung }, heute: "2026-12-24" });
    expect(L.slice(0, 3)).toEqual(["1 Tag noch geplant", "1 Tag ohne Leistungsnachweis", "1 Tag ohne Rechnung"]);
    expect(L[3]).toMatch(/^1 Rechnung nicht bezahlt \(R-1\) · 100,00\s€ brutto$/);
    expect(L[4]).toBe("1 Nachtrag ohne Entscheidung");
  });
  it("storniert, bezahlt, notierter Zahlungseingang, fremde A-Nr. zählen nicht", () => {
    expect(offeneRechnungen(projekt, { reg, zuordnung }).map((r) => r.nr)).toEqual(["R-1"]);
  });
  it("nichts offen : leer ; Rechnungen nicht gelesen : gesagt", () => {
    expect(abschlussOffen({ projekt, lvDaten: { reg: [], zuordnung: {} } })).toEqual([]);
    expect(abschlussOffen({ projekt })).toEqual(["Rechnungen: nicht gelesen"]);
  });
});
