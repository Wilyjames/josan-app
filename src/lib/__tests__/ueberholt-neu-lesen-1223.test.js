// MA-TELEFON 23.12.2026 — un refus « déjà changé ailleurs » fait relire l'écran (clé fix:ueberholt_neu_lesen_1223, AUS).
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { istUeberholt, ueberholtAnschliessen, ueberholtMelden, ueberholtSatz } from "../ueberholtNeuLesen.js";
beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
const LN = "Inzwischen entschieden — bitte die Ansicht neu laden"; const welt = () => ({ tick: vi.fn(async () => ({})), client: { invalidateQueries: vi.fn(async () => {}) } });

it("① clé AUS : la phrase et l'écran d'hier", async () => { const w = welt(), ab = ueberholtAnschliessen(w.tick); expect(ueberholtMelden(LN, { an: () => false, client: w.client })).toBe(LN); await vi.advanceTimersByTimeAsync(5000); expect(w.tick).not.toHaveBeenCalled(); ab(); });
it("② clé AN : une relecture même pour deux messages, les requêtes ouvertes seulement, et la phrase le dit", async () => {
  const w = welt(), ab = ueberholtAnschliessen(w.tick), o = { an: () => true, client: w.client };
  expect(ueberholtMelden(LN, o)).toBe("Inzwischen entschieden. Die Ansicht wird aktualisiert."); ueberholtMelden("Die Ist-Zeit wurde inzwischen geändert — bitte neu ansehen.", o);
  await vi.advanceTimersByTimeAsync(5000); expect(w.tick).toHaveBeenCalledTimes(1); expect(w.client.invalidateQueries.mock.calls).toEqual([[{ refetchType: "active" }]]); ab();
});
it("③ les autres messages ne touchent à rien ; une consigne plus longue garde ses mots", async () => {
  const w = welt(), ab = ueberholtAnschliessen(w.tick), o = { an: () => true, client: w.client };
  for (const t of ["Gespeichert", "Neue Version — bitte neu laden", "Inzwischen 3 Einträge", null, { a: 1 }]) { expect(istUeberholt(t)).toBe(false); expect(ueberholtMelden(t, o)).toBe(t); }
  await vi.advanceTimersByTimeAsync(5000); expect(w.tick).not.toHaveBeenCalled(); ab();
  expect(ueberholtSatz("Fahrzeug wurde inzwischen freigegeben — bitte neu laden und erneut wählen")).toMatch(/und erneut wählen$/); expect(ueberholtSatz("Artikel wurde inzwischen geändert — bitte neu öffnen")).toMatch(/bitte neu öffnen$/);
});
it("④ débranché (écran fermé) : plus rien ; App.jsx branche les deux bouts", async () => {
  const w = welt(), ab = ueberholtAnschliessen(w.tick); ueberholtMelden(LN, { an: () => true, client: w.client }); ab(); await vi.advanceTimersByTimeAsync(5000); expect(w.tick).not.toHaveBeenCalled(); expect(ueberholtMelden(LN, { an: () => true })).toBe(LN);
  const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8"); expect(app).toContain("msg=ueberholtMelden(msg);"); expect(app).toContain("abUeberholt=ueberholtAnschliessen(toutTick)"); expect(app).toContain("abUeberholt();");
});
