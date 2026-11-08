// B1-r2 · la bascule de l'onglet Team. 08.11.2026 23:40Z · HOTFIX A (Wilfrid : « rien ne fonctionne sur Team
// Mitarbeiter ») : MaChat (le Team de prod d'avant) est l'écran par défaut ; TeamMaB1 seulement avec ma.team=neu.
import { describe, it, expect, afterEach, vi } from "vitest";
import { teamAlt, TEAM_SCHALTER } from "../teamSchalter.js";

describe("Team MA · MaChat par défaut, TeamMaB1 sur ma.team=neu (hotfix 08.11)", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("rien ou autre valeur → MaChat ; neu → TeamMaB1", () => {
    const st = {}; vi.stubGlobal("localStorage", { getItem: (k) => st[k] ?? null });
    expect(teamAlt()).toBe(true);
    st[TEAM_SCHALTER] = "alt"; expect(teamAlt()).toBe(true);
    st[TEAM_SCHALTER] = "neu"; expect(teamAlt()).toBe(false);
  });
  it("stockage qui lève → MaChat, pas d'erreur", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("blockiert"); } });
    expect(teamAlt()).toBe(true);
  });
});
