// AUDIT 10.11.2026 · URLAUB M1 — les Anträge semés par la démo ne pouvaient pas être décidés (« Antrag nicht mehr
// vorhanden ») et la première saisie les effaçait : la porte relit `state:antraege` au magasin, que la démo ne
// remplissait pas. ROUGE sur 9e51b34016.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, sSeriell } from "../../storage.js";
import * as HM from "../hostMagazine.demodata.js";
import { demoData } from "../../demoData.js";

const P = () => ({ demo: true, sGet, sSet, sSeriell });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
afterEach(() => { setDemo(false); });

describe("Urlaub M1 · les Anträge semés vivent aussi dans le magasin", () => {
  it("① magasin vide : chaque Antrag semé y est versé", async () => {
    const S = demoData().demoStates;
    expect(typeof HM.demoAntraegeVersen).toBe("function");
    await HM.demoAntraegeVersen(S, P());
    const l = await sGet("state:antraege", []);
    expect(l.map((a) => a.id).sort()).toEqual(S.antraege.map((a) => a.id).sort());
  });
  it("② une ligne déjà écrite (même id) l'emporte ; une nouvelle reste", async () => {
    const S = { antraege: [{ id: "a1", status: "eingereicht" }, { id: "a2", status: "eingereicht" }] };
    await sSet("state:antraege", [{ id: "a1", status: "genehmigt" }, { id: "neu", status: "eingereicht" }]);
    await HM.demoAntraegeVersen(S, P());
    const l = await sGet("state:antraege", []);
    expect(l.find((a) => a.id === "a1").status).toBe("genehmigt");
    expect(l.map((a) => a.id).sort()).toEqual(["a1", "a2", "neu"]);
  });
  it("③ hors démo, rien n'est écrit", async () => {
    expect(await HM.demoAntraegeVersen({ antraege: [{ id: "x" }] }, { ...P(), demo: false })).toBe(null);
    expect(await sGet("state:antraege", null)).toBe(null);
  });
  it("④ le chargement de la démo (App.jsx) le verse avec les autres magasins", () => {
    const A = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(A).toContain("m.demoDispoTeamVersen(S,p),m.demoAntraegeVersen(S,p)]);");
  });
});
