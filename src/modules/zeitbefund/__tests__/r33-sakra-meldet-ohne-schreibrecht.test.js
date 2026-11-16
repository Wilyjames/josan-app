// R3.3 · F4 (Inhaber via Koordinator, 27.10.2026) — „Mein Plan“, Mitarbeiter als
// Sakra: die Zeiterfassung (sicht "sakra") sperrte JEDES Feld, weil der
// Mitarbeiter kein allgemeines zeitbefund-Schreibrecht hat. Der Melde-Weg
// (clause 226) war unerreichbar. Jetzt: die Präsenz seines Teams meldet er
// über `melden`; Ist, Durchführung und Massengesten bleiben zu.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { zeitbefundRepository } = await import("../repository.js");
const { rechteDienst } = await import("../../../lib/dienste.js");

const SRC = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("R3.3 F4 der Sakra meldet ohne allgemeines Schreibrecht", () => {
  it("der Mitarbeiter hat weiterhin kein zeitbefund-Schreibrecht", () => {
    expect(rechteDienst.darf("zeitbefund", "mitarbeiter", null)).toBe(false);
  });

  it("die Präsenz-Wahl der Sakra-Sicht ist offen, Ist/Durchführung/Massengesten nicht", () => {
    expect(SRC).toContain('const sperrPraesenz = sicht === "sakra" && !darf');
    expect(SRC).toContain('data-anker="ze-praesenz-wahl" disabled={!!sperrPraesenz || laeuft} title={sperrPraesenz}');
    // die Massengesten hängen weiter am Schreibrecht
    for (const anker of ["ze-alle-anwesend", "ze-nach-plan", "ze-kasten-durchgefuehrt"]) {
      const i = SRC.indexOf(`data-anker="${anker}"`);
      expect(SRC.slice(i, i + 200), anker).toContain("disabled={!darf ||");
    }
    // und die Präsenz der Sakra-Sicht geht über melden (Team + Tag geprüft)
    const p = SRC.slice(SRC.indexOf("const praesenzSetzen ="), SRC.indexOf("const istSetzen ="));
    expect(p).toMatch(/if \(sicht === "sakra"\) \{\s*await zeitbefundRepository\.melden\(/);
  });

  it("die Tür nimmt die Meldung des Mitarbeiters für sein Team am selben Tag an", async () => {
    await zeitbefundRepository.melden({ sid: "S1", tag: "2026-10-27", person: { name: "Tom Team" },
      ort: { weekTag: "KW44", bi: 0, d: 1, pi: 2 }, status: "anwesend",
      melderTeam: "B-Mannheim", schichtTeam: "B-Mannheim", heute: "2026-10-27",
      melder: "Sara Sakra", rolle: "mitarbeiter" });
    const A = await sGet("state:anwesen", {});
    expect(Object.values(A)[0]).toMatchObject({ st: "anwesend", name: "Tom Team" });
  });

  it("…und lehnt ein fremdes Team ab", async () => {
    await expect(zeitbefundRepository.melden({ sid: "S1", tag: "2026-10-27", person: { name: "Fritz Fremd" },
      ort: { weekTag: "KW44", bi: 1, d: 1, pi: 0 }, status: "anwesend",
      melderTeam: "B-Mannheim", schichtTeam: "B-Köln", heute: "2026-10-27",
      melder: "Sara Sakra", rolle: "mitarbeiter" })).rejects.toThrow(/anderen Baustelle/);
  });
});
