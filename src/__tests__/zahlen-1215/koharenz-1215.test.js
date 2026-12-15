// ============================================================
//  Z · ZAHLEN 1215 — LA MÊME GRANDEUR SUR LA MÊME PÉRIODE DONNE LA MÊME VALEUR SUR TOUS LES ÉCRANS (K-01 … K-08).
//  E2, E3, E6 : des valeurs différentes, mais l'écran dit pourquoi (fenêtre, définition) ou la clé hotfix:zahlen_1215 les
//  aligne. E1 et E4 ne disent pas pourquoi : ils attendent leurs corrections (8 et 7) dans wartet-auf-korrektur.test.js. Registre : docs/zahlen/REGISTER-1215.json
//  (« kohaerenz »). Clés du train, horloge figée (15.12.2026, 10:00 Berlin), UTC et Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { JETZT } from "./welt.js";

let M;
const w = async (id) => (await M.MESSEN[id]()).wert;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(JETZT));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  M = await import("./_messen.js");
  await M.karteSetzen("train");
});
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Z · cohérence entre écrans (même grandeur, même période)", () => {
  it("K-01 Beauftragt KW 49–50 : Kette = Ziele (base)", async () => {
    expect((await w("Z-ZIE-01"))[2]).toBe(await w("Z-KET-01"));
  }, 120000);
  it("K-02 Lücke KW 49–50 : Kette = Ziele", async () => {
    expect(await w("Z-ZIE-03")).toBe(await w("Z-KET-06"));
  }, 120000);
  it("K-03 Engpass KW 49–50 : Kette = Ziele (maillon et perte)", async () => {
    expect(await w("Z-KET-07")).toBe("bestaetigt");
    expect((await w("Z-ZIE-02"))).toEqual(["Bestätigt", (await w("Z-KET-03"))[1]]);
  }, 120000);
  it("K-04 Durchgeführt KW 49–50 : Kette = Ziele (fait et ouvert)", async () => {
    const k = await w("Z-KET-04"), z = await w("Z-ZIE-05");
    expect([z[0], z[2]]).toEqual([k[0], k[1]]);
  }, 120000);
  it("K-05 Lücke KW 50 sous Soll : Engpass = Regelkreis = poids Einsatzleitung", async () => {
    const l = 107.2;
    expect((await w("Z-LEI-08"))[1]).toContain("107,2");
    expect((await w("Z-REG-04"))[2]).toBe(l);
    expect((await w("Z-LEI-10"))[1]).toBe(l);
  }, 120000);
  it("K-06 Beauftragt par semaine : Lage KW 50 + Lage KW 49 = Kette KW 49–50", async () => {
    expect((await w("Z-LEI-02")) + (await w("Z-LEI-09"))[1]).toBeCloseTo(await w("Z-KET-01"), 6);
  }, 120000);
  it("K-07 ce qui manque en KW 52 : Machbarkeit (postes) = Abdeckung (personnes, un seul jour), quatre mondes", async () => {
    for (const [mab, abd] of [["Z-MAB-01", "Z-ABD-01"], ["Z-MAB-02", "Z-ABD-02"], ["Z-MAB-03", "Z-ABD-03"], ["Z-MAB-04", "Z-ABD-04"]]) {
      expect((await w(mab))[2], `${mab} = ${abd}`).toBe((await w(abd))[3]);
    }
  }, 120000);
  it("K-08 Bedingungen : la tuile = chaque condition (8 Std.), jamais leur somme", async () => {
    const t = (await w("Z-BED-01"))[0], [u, m] = await w("Z-BED-02");
    expect([t, u, m]).toEqual([8, 8, 8]);
  }, 120000);
  it("E2 Engpass : Kette/Ziele « Bestätigt − 67,2 » (KW 49–50) — la Lage dit « unter seinem Soll : − 107,2 » et sa semaine", async () => {
    const t = await M.lageText();
    expect(t).toContain("Engpass: 4. Durchgeführt · 107,2 Std. unter dem Soll von „Durchgeführt“");
    expect(t).not.toContain("verliert die meisten Stunden");
    expect(t).toContain("KW 50 · 07.12.–13.12.");
    expect((await M.MESSEN["Z-KET-08"]()).wert).toMatch(/^KW 49–50/);
  }, 120000);
  it("E3 Lücke : Kette 87,2 (KW 49–50) contre Lage 107,2 (KW 50) — chaque écran dit sa fenêtre", async () => {
    const t = await M.lageText();
    expect(t).toMatch(/KW 50 · 07\.12\.–13\.12\./);
    expect(t).toMatch(/in der Bilanz · KW 50/);
    expect((await M.MESSEN["Z-KET-08"]()).anzeige).toBe("Zeitraum: KW 49–50 · 30.11.–13.12.2026");
  }, 120000);
  it("E6 sur la même page : jamais l’heure arrondie à côté de la décimale (563 / 563,2 ; avant 107 / 107,2)", async () => {
    const t = await M.lageText();
    expect(t).toContain("563,2 Stunden");
    expect(t).not.toMatch(/(^|[^\d,.])(107|563) Stunden/);
  }, 120000);
  it("E7 « zu prüfen » sur la même Lage : un seul nombre (563,2, base dite) ; le goulot dit « unter dem Soll von „Durchgeführt“ » (correction 13)", async () => {
    const t = await M.lageText();
    expect(t).toContain("563,2 Std. zu prüfen.");
    expect(t).toContain("0 von 563,2 Std. in der Bilanz · KW 50");
    expect(t).toContain("Hier hängt es gerade Durchführung 107,2 Std. unter dem Soll von „Durchgeführt“");
    expect([...t.matchAll(/([\d.,]+) Std(?:\.|unden)? zu prüfen/g)].map((m) => m[1]).every((n) => n === "563,2")).toBe(true);
  }, 120000);
  it("E8 Kette et « Jeder Schritt im Vergleich zum Ziel » comptent pareil (KW 50, base 563,2) : 280 / 72 / 0, le non saisi dit à part (correction 8, K8c)", async () => {
    const t = await M.lageText();
    // or : 280 / 563,2 = 49,7 % ; 72 / 563,2 = 12,8 % ; 0 % ; non saisi : 456 − 280 = 176, 456 − 72 = 384, 456 − 0 = 456
    expect(t).toContain("4 Durchgeführt 280 Std. 5 Nachgewiesen 72 Std. 6 Freigegeben nicht gemessen 7 Bilanz 0 Std.");
    expect(t).toContain("4. Durchgeführt 49,7 % (Ziel 100 %) · 280 von 563,2 Std · KW 50 · 176 Std. noch nicht erfasst");
    expect(t).toContain("5. Nachgewiesen 12,8 % (Ziel 0 % · aus bekannten Fristen) · 72 von 563,2 Std · KW 50 · 384 Std. noch nicht erfasst");
    expect(t).toContain("7. Bilanz 0 % (Ziel 0 % · Startwert des Konzepts) · 0 von 563,2 Std · KW 50 · 456 Std. noch nicht erfasst");
    expect(t).not.toMatch(/456 von 563,2 Std/);
  }, 120000);
});
