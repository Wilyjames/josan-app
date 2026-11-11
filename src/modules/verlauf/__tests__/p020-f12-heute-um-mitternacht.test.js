// P020-F12 (parcours 020, 11.11.2026) — l'écran Verlauf ouvert pendant que minuit passe :
// la tuile « heute » gardait le compte de la veille. Ce banc joue la règle (sicht.js) et
// le geste : minuterie jusqu'au prochain minuit de Berlin, puis nouveau compte.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { msBisBerlinMitternacht, heuteZahl } from "../sicht.js";

afterEach(() => { vi.useRealTimers(); });

describe("P020-F12 · « heute » change de jour à minuit (Berlin)", () => {
  it("23:58 à Berlin → la minuterie tombe juste après minuit de Berlin", () => {
    const t = Date.parse("2026-11-11T22:58:00Z");   // 23:58 Berlin (hiver)
    const ms = msBisBerlinMitternacht(t);
    expect(new Date(t + ms).toISOString()).toBe("2026-11-11T23:00:00.050Z");
  });
  it("nuits de 23 h et 25 h : on vise le minuit du calendrier, pas t + 24 h", () => {
    const fruehling = Date.parse("2026-03-28T23:30:00Z");   // 29.03 00:30 Berlin, nuit de 23 h
    expect(new Date(fruehling + msBisBerlinMitternacht(fruehling)).toISOString()).toBe("2026-03-29T22:00:00.050Z");
    const herbst = Date.parse("2026-10-24T23:30:00Z");      // 25.10 01:30 Berlin, nuit de 25 h
    expect(new Date(herbst + msBisBerlinMitternacht(herbst)).toISOString()).toBe("2026-10-25T23:00:00.050Z");
  });
  it("instant illisible ou pas encore lu (0) : rien n'est armé", () => {
    expect(msBisBerlinMitternacht(0)).toBe(null);
    expect(msBisBerlinMitternacht(NaN)).toBe(null);
    expect(msBisBerlinMitternacht("x")).toBe(null);
  });
  it("le geste : 6 entrées de la veille, minuit passe → la tuile dit 0", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-11T22:58:00Z"));
    const alle = Array.from({ length: 6 }, (_, i) => ({ id: "v" + i, ts: `2026-11-11T2${i % 2}:00:00.000Z` }));
    let jetzt = Date.now();
    expect(heuteZahl(alle, jetzt)).toBe(6);
    setTimeout(() => { jetzt = Date.now(); }, msBisBerlinMitternacht(jetzt));   // = l'effet de VerlaufView
    vi.advanceTimersByTime(2 * 60 * 1000 + 100);
    expect(heuteZahl(alle, jetzt)).toBe(0);
  });
  it("l'écran arme bien cette minuterie sur `jetzt` et la défait au démontage", () => {
    const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(VUE).toContain("useEffect(() => { const ms = msBisBerlinMitternacht(jetzt); if (ms == null) return undefined; const t = setTimeout(() => setJetzt(Date.now()), ms); return () => clearTimeout(t); }, [jetzt]);");
  });
});
