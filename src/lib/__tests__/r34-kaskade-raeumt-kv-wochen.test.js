// ============================================================
//  R3.4 · 27.10.2026 — DIE KASKADE RÄUMT AUCH DIE KV-KOPIEN AUSSERHALB DES
//  FENSTERS (Prod: „( FSG ) Karlsruhe“ kam um 20:16 aus plan:week:12.10-18.10.26
//  zurück). Löschen → KV-Woche ohne die Baustelle; die Wochen, die die Geste
//  selbst neu schreibt (plan.maps), fasst die Kaskade nicht an.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, sGet, sSet, setDemo } from "../storage.js";
import { kvWochenOhneBaustelle, baustellenLoeschplan } from "../baustelleCascade.js";
import { packWeek, unpackWeek, emptyBlock } from "../woche.js";

const w = (tag, titel) => ({ tag, monday: new Date(2026, 9, 12).toISOString(),
  blocks: titel.map((t) => { const b = emptyBlock(); b.titles[0] = t; return b; }) });

beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("R3.4 · Kaskade ↔ KV-Wochen", () => {
  it("entfernt die Baustelle aus KV-Wochen außerhalb des Fensters, lässt die Geste-Wochen", async () => {
    const alt = w("12.10-18.10.26", ["( FSG ) Karlsruhe", "Mannheim Rbf"]);
    const jetzt = w("26.10-01.11.26", ["( FSG ) Karlsruhe"]);
    await sSet("plan:index", [alt.tag, jetzt.tag]);
    await sSet("plan:week:" + alt.tag, packWeek(alt));
    await sSet("plan:week:" + jetzt.tag, packWeek(jetzt));
    const plan = baustellenLoeschplan([jetzt], { baustelle: "( FSG ) Karlsruhe" });   // nur die geladene Woche
    const n = await kvWochenOhneBaustelle(plan.baustellen, plan);
    expect(n).toBe(1);
    expect(unpackWeek(await sGet("plan:week:" + alt.tag, null)).blocks.map((b) => b.titles[0])).toEqual(["Mannheim Rbf"]);
    // die Geste-Woche bleibt der Geste überlassen
    expect(unpackWeek(await sGet("plan:week:" + jetzt.tag, null)).blocks).toHaveLength(1);
    expect(await kvWochenOhneBaustelle([], plan)).toBe(0);
  });
});
