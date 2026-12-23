// MA-TELEFON 23.12.2026 — un refus « déjà changé ailleurs » fait relire l'écran (clé fix:ueberholt_neu_lesen_1223, AUS).
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { istUeberholt, ueberholtAnschliessen, ueberholtMelden, ueberholtSatz } from "../ueberholtNeuLesen.js";
beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
const LN = "Inzwischen entschieden — bitte die Ansicht neu laden"; const welt = () => ({ tick: vi.fn() });

it("① clé AUS : la phrase et l'écran d'hier", async () => { const w = welt(), ab = ueberholtAnschliessen(w.tick); expect(ueberholtMelden(LN, { an: () => false })).toBe(LN); await vi.advanceTimersByTimeAsync(5000); expect(w.tick).not.toHaveBeenCalled(); ab(); });
it("② clé AN : une seule relecture pour deux messages, et la phrase le dit", async () => {
  const w = welt(), ab = ueberholtAnschliessen(w.tick), o = { an: () => true };
  expect(ueberholtMelden(LN, o)).toBe("Inzwischen entschieden. Die Ansicht wird aktualisiert."); ueberholtMelden("Die Ist-Zeit wurde inzwischen geändert — bitte neu ansehen.", o);
  await vi.advanceTimersByTimeAsync(5000); expect(w.tick).toHaveBeenCalledTimes(1); ab();
});
it("③ les autres messages ne touchent à rien ; une consigne plus longue reste dite", async () => {
  const w = welt(), ab = ueberholtAnschliessen(w.tick), o = { an: () => true };
  for (const t of ["Gespeichert", "Neue Version — bitte neu laden", "Inzwischen 3 Einträge", null, { a: 1 }]) { expect(istUeberholt(t)).toBe(false); expect(ueberholtMelden(t, o)).toBe(t); }
  await vi.advanceTimersByTimeAsync(5000); expect(w.tick).not.toHaveBeenCalled(); ab();
  expect(ueberholtSatz("Fahrzeug wurde inzwischen freigegeben — bitte neu laden und erneut wählen")).toBe("Fahrzeug wurde inzwischen freigegeben. Die Ansicht wird aktualisiert. Bitte danach erneut wählen."); expect(ueberholtSatz("Inzwischen geändert (gelesen a, jetzt b). Bitte neu laden und erneut korrigieren.")).toBe("Inzwischen geändert (gelesen a, jetzt b). Die Ansicht wird aktualisiert. Bitte danach erneut korrigieren."); expect(ueberholtSatz("Artikel wurde inzwischen geändert — bitte neu öffnen")).toMatch(/bitte neu öffnen$/);
});
it("④ débranché (écran fermé) : plus rien ; App.jsx branche les deux bouts", async () => {
  const w = welt(), ab = ueberholtAnschliessen(w.tick); ueberholtMelden(LN, { an: () => true }); ab(); await vi.advanceTimersByTimeAsync(5000); expect(w.tick).not.toHaveBeenCalled(); expect(ueberholtMelden(LN, { an: () => true })).toBe(LN);
  const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8"); expect(app).toContain("msg=ueberholtMelden(msg);"); expect(app).toContain("abUeberholt=ueberholtAnschliessen(()=>planifie({}))"); expect(app).toContain("abUeberholt();");
});
