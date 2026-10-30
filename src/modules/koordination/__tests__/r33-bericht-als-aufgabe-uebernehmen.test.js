// R3.3 · Koordination — « Als Aufgabe übernehmen » im Berichtleser.
// Vorher: die Vorlage trug weder besitzerRolle noch besitzerId; todoSpeichern
// lehnte mit « Empfänger (Rolle) wählen » ab — der Knopf scheiterte bei GF und
// Teamleiter bei JEDEM Klick.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../repository.js";
import { berichtAufgabeVorlage } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "C. Erfunden", rolle: "Geschäftsführung", drole: "chefin" });
});
afterEach(() => { setVerlaufAkteur(null); });

describe("R3.3 — Bericht als Aufgabe übernehmen", () => {
  it("die Vorlage allein wird von der Aufgaben-Porte angenommen und geht an die meldende Abteilung", async () => {
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "kraftstoff", titel: "Tankkarte gesperrt", text: "Karte 4 gesperrt.",
      periode: "tag", datum: "2026-10-27", autor: "K. Erfunden" });
    // 30.10.2026 · QCM K23.9 — la tâche va à l'Abteilung qui a remonté le
    // rapport, donc à un AUTRE service : elle part avec le Termin que le
    // lecteur a saisi, et sans lui la porte refuse (second cas ci-dessous).
    const v = berichtAufgabeVorlage(b, { frist: "2026-11-05" });
    const t = await koordinationRepository.todoSpeichern({ ...v, zugewiesenVon: "chefin" });
    expect(t.deadline).toBe("2026-11-05");
    await expect(koordinationRepository.todoSpeichern({
      ...berichtAufgabeVorlage(b), zugewiesenVon: "chefin" }))
      .rejects.toThrow(/Termin/);
    expect(t.besitzerRolle).toBe("kraftstoff");
    expect(t.refTabelle).toBe("berichte");
    expect(t.refId).toBe(b.id);
    expect(t.zugewiesenVon).toBe("chefin");
  });

  it("der Leser setzt den Lesenden als Auftraggeber", () => {
    const src = readFileSync(new URL("../components/BerichtLeser.jsx", import.meta.url), "utf8");
    const neu = src.slice(src.indexOf("const aufgabeNeu = async"), src.indexOf("const aufgabeHaengen"));
    expect(neu).toMatch(/zugewiesenVon: clean\(drole\)/);
    expect(neu).toMatch(/onAufgabeNeu\(auftrag\)/);
  });
});
