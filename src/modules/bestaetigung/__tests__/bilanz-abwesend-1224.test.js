// 24.12.2026 · JUMEAU-1 — « n/m Leute bestätigt · x Std. » : eine genehmigte Abwesenheit zählt sofort nicht als bestätigt, nicht erst, wenn der Wochenplan
// « Zuweisung erneut prüfen » in die Antworten geschrieben hat (397:30, dann 375:00). Alles erfunden.
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { wochenBilanz } from "../logic.js";
import { personenLageMelden } from "../../abwesenheit/trittAn1224.js";

const woche = () => {
  const b = emptyBlock(), zelle = (n) => ({ funktion: "100 SI", gemeldet: n, abgerechnet: "", auto: "" });
  for (const d of [0, 1]) { b.titles[d] = "Beispielhausen Bf"; b.days[d] = { ...b.days[d], uhrzeit: "07:00 - 15:00", kunde: "Kunde Eins" }; }
  b.pers = [["Dario Beispiel", "pa-1"], ["Enno Sandmark", "pa-2"]].map(([n]) => ({ perDay: Array.from({ length: 7 }, (_, d) => zelle(d < 2 ? n : "")) }));
  return { id: "w", tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [b] };
};
const alleJa = (w) => new Map(weekEinsaetze(w).map((e) => [e.id, { st: "bestaetigt" }]));
const krank = { id: "a1", maName: "Dario Beispiel", name: "Dario Beispiel", typ: "krank", status: "genehmigt", von: "2026-12-22", bis: "2026-12-23" };
afterEach(() => personenLageMelden({}));

describe("wochenBilanz und die Abwesenheit", () => {
  it("ohne gelesene Anträge : wie bisher, alle bestätigt", () => {
    const w = woche(); expect(wochenBilanz(w, alleJa(w))).toEqual({ gruen: 2, gesamt: 2, minuten: 4 * 450 });
  });
  it("krank am Dienstag : seine Stunden dieses Tages fehlen, er bleibt im Ganzen, die anderen zählen voll", () => {
    const w = woche(); personenLageMelden({ antraege: [krank], mitarbeiter: [] });
    expect(wochenBilanz(w, alleJa(w))).toEqual({ gruen: 1, gesamt: 2, minuten: 3 * 450 });
  });
  it("ein offener Antrag ändert nichts", () => {
    const w = woche(); personenLageMelden({ antraege: [{ ...krank, status: "offen" }], mitarbeiter: [] });
    expect(wochenBilanz(w, alleJa(w)).minuten).toBe(4 * 450);
  });
});
