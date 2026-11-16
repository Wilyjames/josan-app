// B1-r2 · le repli MaChat de l'onglet Team : localStorage ma.team=alt ; sans stockage → la nouvelle vue.
import { describe, it, expect, afterEach, vi } from "vitest";
import { teamAlt, TEAM_SCHALTER } from "../teamSchalter.js";

describe("Team MA · repli ma.team=alt", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("alt → repli ; autre valeur ou rien → TeamMaB1", () => {
    const st = {}; vi.stubGlobal("localStorage", { getItem: (k) => st[k] ?? null });
    expect(teamAlt()).toBe(false);
    st[TEAM_SCHALTER] = "alt"; expect(teamAlt()).toBe(true);
    st[TEAM_SCHALTER] = "neu"; expect(teamAlt()).toBe(false);
  });
  it("stockage qui lève → pas de repli, pas d'erreur", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("blockiert"); } });
    expect(teamAlt()).toBe(false);
  });
});
