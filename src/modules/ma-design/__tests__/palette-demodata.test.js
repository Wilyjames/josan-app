// 08.11.2026 · MA-DESIGN — l'étape « palette » du semis démo : contre-preuve (monde normal intact) et place (avant « dokumente »).
import { describe, it, expect } from "vitest";
import { seede } from "../../../lib/demo/palette.demodata.js";
import { DEMO_OKTOBER_SCHRITTE } from "../../../lib/demoWeltOktober.js";

describe("MA-DESIGN · semis palette (documents)", () => {
  it("hors monde palette : rien lu, rien écrit, il le dit", async () => {
    expect(await seede({ data: { weeks: [] }, w0: null, w1: null })).toBe("kein Palette-Monde");
    expect(await seede(null)).toBe("kein Palette-Monde");
  });
  it("joué AVANT le semis général des documents (qui ne sème que dans une ablage vide)", () => {
    const i = DEMO_OKTOBER_SCHRITTE.indexOf("palette");
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeLessThan(DEMO_OKTOBER_SCHRITTE.indexOf("dokumente"));
  });
});
