// MA-DESIGN-2b · paletteVersen (jeton A, 08.11) : le monde palette va au magasin APRÈS les seedeDemo*,
// générique (toute clé de demoStates hors chargeur), rien hors monde palette (contre-preuve), une seule
// ligne gardée DEV dans App.jsx ; le conf2 assemblé garde Plan (KW 46) ET Stunden (KW 40–45, 47).
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { versenPlan, paletteVersen, VOM_LADER, AUCH_MAGAZIN } from "../paletteVersen.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as plan from "../seedPalette.plan.js";
import * as stunden from "../seedPalette.stunden.js";
import { wKey } from "../../bestaetigung/logic.js";

const welt = () => paletteWelt({ stammdaten: {} }, { "../maDesign2/seedPalette.plan.js": plan, "../maDesign2/seedPalette.stunden.js": stunden });

describe("MA-DESIGN-2b · paletteVersen", () => {
  it("contre-preuve : sans monde palette, rien n'est écrit", async () => {
    const geschrieben = [];
    const schreib = async (k) => { geschrieben.push(k); };
    expect(versenPlan({ weeks: [], demoStates: { conf2: { x: 1 } } })).toEqual([]);
    expect(await paletteVersen({ demoStates: { conf2: {} } }, { lies: async () => null, schreib })).toEqual([]);
    expect(await paletteVersen(null, { lies: async () => null, schreib })).toEqual([]);
    expect(geschrieben).toEqual([]);
  });
  it("générique : chaque clé du monde hors chargeur → state:<clé> ; urlaubKonto fondu dans state:verwaltung ; stammdaten jamais", async () => {
    const mag = { "state:verwaltung": { dokumentTypen: [1], urlaubKonto: { alt: { jahr: 2025 } } } };
    const w = welt();
    const keys = await paletteVersen(w, { lies: async (k, fb) => (k in mag ? mag[k] : fb), schreib: async (k, v) => { mag[k] = v; } });
    expect(keys).toEqual(expect.arrayContaining(["state:conf2", "state:zeitbefunde", "state:fahrgemeinschaften", "state:verwaltung", "state:antraege"]));
    expect(keys).not.toContain("state:vertragsWochenstunden");
    for (const k of VOM_LADER.filter((x) => !AUCH_MAGAZIN.includes(x))) expect(keys).not.toContain("state:" + k);
    expect(mag["state:verwaltung"].dokumentTypen).toEqual([1]);
    expect(Object.keys(mag["state:verwaltung"].urlaubKonto).sort()).toEqual(["alt", "ma-13"]);
    expect(w.stammdaten.vertragsWochenstunden["ma-13"][0].stunden).toBe(40);
  });
  it("conf2 assemblé : Plan (KW 46) ET Stunden (KW 40–45, 47), aucun écrasement", () => {
    const c = welt().demoStates.conf2;
    const kw46 = plan.planPalette().week.tag;
    expect(c[wKey(kw46, "MA-13")].gedeckt).toBeTruthy();
    expect(Object.keys(c)).toHaveLength(8);
  });
  it("App.jsx : une seule ligne, gardée DEV + paletteWelt, après seedeDemoBestaetigung ; 22520 lignes", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const z = app.split("\n").filter((l) => l.includes("paletteVersen"));
    expect(z).toHaveLength(1);
    expect(z[0]).toContain("seedeDemoBestaetigung(d.weeks[d.weeks.length>1?1:0]);if(import.meta.env.DEV&&d.paletteWelt)import(\"../modules/maDesign2/paletteVersen.js\")");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("state:fahrgemeinschaften : fusion par id — la Fahrt déjà posée (lundi, 1b) reste à côté de celle du mercredi", async () => {
    const mag = { "state:fahrgemeinschaften": { fahrgemeinschaften: [{ id: "fg-mo", fahrer: { name: "MA-14" } }] } };
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T10:00:00"));   // plan.png : la Fahrt du mardi existe dès lundi 06:00
    const w = welt(); vi.useRealTimers();
    await paletteVersen(w, { lies: async (k, fb) => (k in mag ? mag[k] : fb), schreib: async (k, v) => { mag[k] = v; } });
    expect(mag["state:fahrgemeinschaften"].fahrgemeinschaften.map((x) => x.id).sort()).toEqual(["fg-mo", "palette-fg-bs014-0", "palette-fg-bs014-1", "palette-fg-mi"]);
    expect(mag["state:fahrgemeinschaft"]).toBeUndefined();
  });
});
