// ============================================================
//  08.11.2026 · MA-DESIGN — le monde de démo « palette » (seedPalette.js).
//  ① actif seulement en DEV avec ?dev=ma&welt=palette ; ② l'assembleur prend les fragments
//  dans l'ordre et donne MA-13 sur BS-014 le Mo. 09.11.2026 ; ③ la seule ligne de demoData.js ;
//  ④ ABSENT DU BUNDLE DE PROD : si dist/ est plus récent que les sources du seed, aucune de ses
//  marques n'y figure (le build complet : scripts/maquette/seed-prod-banc.mjs).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { paletteAktiv, paletteWelt } from "../seedPalette.js";
import * as heute from "../seedPalette.heute.js";
import { heuteSchichten } from "../../maHeute/logic.js";

describe("MA-DESIGN · monde de démo « palette »", () => {
  it("① actif seulement en DEV, avec dev=ma (ou demo=ma) et welt=palette", () => {
    expect(paletteAktiv("?dev=ma&welt=palette", true)).toBe(true);
    expect(paletteAktiv("?demo=ma&welt=palette", true)).toBe(true);
    expect(paletteAktiv("?dev=ma&welt=palette", false)).toBe(false);
    expect(paletteAktiv("?dev=ma", true)).toBe(false);
    expect(paletteAktiv("?dev=dispo&welt=palette", true)).toBe(false);
  });
  it("② l'assembleur : fragments dans l'ordre, MA-13 sur BS-014 le Mo. 09.11.2026", () => {
    const vu = [];
    const welt = paletteWelt({ stammdaten: { verbrauch: 8 }, weeks: [{ tag: "alt" }] }, {
      "./b/seedPalette.b.js": { default: () => vu.push("b"), reihenfolge: 20 },
      "./ma-design/seedPalette.heute.js": heute,
      "./kaputt/seedPalette.x.js": { default: null },
    });
    expect(vu).toEqual(["b"]);
    expect(welt.paletteWelt).toBe(true);
    expect(welt.stammdaten.verbrauch).toBe(8);
    expect(welt.weeks.some((w) => w.tag === "alt")).toBe(false);
    expect(welt.stammdaten.mitarbeiter.map((m) => m.id)).toContain("ma-13");
    const s = heuteSchichten(welt, "MA-13", "ma-13", new Date("2026-11-09T06:40:00"));
    expect(s.length).toBe(1);
    expect(s[0].baustelle).toBe("BS-014 · Nordring · Gleis 3");
    expect(s[0].von).toBe("07:00");
    expect(s[0].team.map((t) => t.name).sort()).toEqual(["MA-14", "MA-17"]);
    expect(heuteSchichten(welt, "MA-13", "ma-13", new Date("2026-11-08T09:00:00"))).toEqual([]);
  });
  it("③ demoData.js : une seule ligne, et la garde DEV en tête de seedPalette", () => {
    const d = readFileSync(new URL("../../../lib/demoData.js", import.meta.url), "utf8").split("\n");
    expect(d.filter((l) => l.includes("seedPalette")).length).toBe(1);
    const s = readFileSync(new URL("../seedPalette.js", import.meta.url), "utf8");
    expect(s).toMatch(/export function seedPalette\(basis\) \{\n {2}if \(!\(import\.meta\.env && import\.meta\.env\.DEV\)\) return basis;/);
    // 08.11 (A · C.rel-cets bobe) : un glob eager = imports statiques que le build garde (SEED_PALETTE_NAV en prod).
    expect(s).not.toMatch(/eager:\s*true/);
    expect(s).toMatch(/const FRAGMENTE = import\.meta\.env && import\.meta\.env\.DEV && paletteAktiv\(\)\n {2}\? await/);
  });
  it("④ absent du bundle de prod (dist/ plus récent que le seed)", () => {
    const dist = new URL("../../../../dist/assets/", import.meta.url);
    if (!existsSync(dist)) return;
    const quellen = ["../seedPalette.js", "../seedPalette.heute.js", "../../maDesign2/paletteVersen.js"].map((p) => statSync(new URL(p, import.meta.url)).mtimeMs);
    const js = readdirSync(dist).filter((f) => f.endsWith(".js")).map((f) => join(dist.pathname, f));
    if (!js.length || Math.min(...js.map((f) => statSync(f).mtimeMs)) < Math.max(...quellen)) return;   // dist/ plus ancien : le banc de build le dit
    for (const f of js) {
      const t = readFileSync(f, "utf8");
      expect(t.includes("BS-014 · Nordring"), f).toBe(false);
      expect(t.includes("seedPalette."), f).toBe(false);
      expect(t.includes("paletteVersen"), f).toBe(false);
      expect(t.replace(/[`']/g, '"').includes('rolle:"Sakra"'), f).toBe(false);   // SEED_PALETTE_NAV (maTabbar)   // 08.11 MA-DESIGN-2b (A) : le versement du monde au magasin, DEV seulement
    }
  });
});
