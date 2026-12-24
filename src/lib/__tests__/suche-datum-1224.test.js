// S1 (24.12.2026) — la loupe : une décision dit sa date en TT.MM.JJJJ, et se trouve avec cette date.
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../globalSuche.js";

const quellen = { sd: {}, weeks: [], allow: ["lage", "entscheidungen"], entscheidungen: [{ id: "ln:1", titel: "LN fehlt", sub: "Testdorf BÜ · 2026-12-22" }] };

describe("Suche : la date d'une Entscheidung", () => {
  it("se lit 22.12.2026, plus 2026-12-22", () => {
    const [t] = sucheAlles("Testdorf", quellen);
    expect(t.sub).toBe("Testdorf BÜ · 22.12.2026");
  });
  it("se trouve dans les deux formes", () => {
    expect(sucheAlles("22.12.2026", quellen)).toHaveLength(1);
    expect(sucheAlles("2026-12-22", quellen)).toHaveLength(1);
  });
});
