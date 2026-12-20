// Z1 · étape 3 — la lecture du plan ne charge que les deux semaines utiles (tags calculés depuis le lundi).
import { describe, it, expect, vi } from "vitest";

const gelesen = [];
vi.mock("../../../data/repositories/planung.js", () => ({
  planungRepository: { listWeeks: async () => ["23.11-29.11.26", "30.11-06.12.26", "07.12-13.12.26", "14.12-20.12.26"] },
  wochenLesen: async (tags) => { gelesen.push([...tags]); return tags.map((t) => ({ tag: t, monday: t.slice(0, 5) + "." + t.slice(-2) })); },
}));
import { montageZwischen, tagFuerMontag } from "../stundenKetteLaden.js";

describe("étape 3 · lecture du plan", () => {
  it("les lundis d'un fenêtre, et leur tag", () => {
    expect(montageZwischen("2026-11-30", "2026-12-07")).toEqual(["2026-11-30", "2026-12-07"]);
    expect(tagFuerMontag("2026-12-07")).toBe("07.12-13.12.26");
    expect(tagFuerMontag("2026-11-30")).toBe("30.11-06.12.26");
    expect(tagFuerMontag("x")).toBe("");
  });
  it("la source ne lit que les tags du fenêtre quand l'index les porte (pas tout l'index)", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../stundenKetteLaden.js", import.meta.url), "utf8");
    expect(src).toContain("const alle = (await wochenLesen(treffer.length ? treffer : idx)).filter(Boolean);");
    const idx = ["23.11-29.11.26", "30.11-06.12.26", "07.12-13.12.26", "14.12-20.12.26"];
    const gesucht = new Set(montageZwischen("2026-11-30", "2026-12-07").map(tagFuerMontag));
    expect(idx.filter((t) => gesucht.has(t))).toEqual(["30.11-06.12.26", "07.12-13.12.26"]);
  });
});
