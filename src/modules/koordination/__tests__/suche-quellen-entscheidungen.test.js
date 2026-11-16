// 09.11.2026 · SUCHE-MODULE L5 — banc de la source de recherche des Entscheidungen.
import { describe, it, expect } from "vitest";
import { entscheidungSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const faelle = [
  { id: "f-1", text: "LN fehlt", objekte: ["Bahnhof Bruchsal"], besitzer: "lnb", schwere: "rot" },
  { id: "f-2", text: "Tankbeleg fehlt", objekte: ["KA-JS 101", "Jonas Becker"], besitzer: "kraftstoff", nichtGemessen: true },
  { text: "ohne id" },
];
const geoeffnet = [];
const q = entscheidungSuchQuellen({ faelle, label: { besitzer: (r) => ({ lnb: "LN-Büro", kraftstoff: "Kraftstoff" }[r] || r), schwere: (e) => (e.nichtGemessen ? "nicht gemessen" : e.schwere === "rot" ? "kritisch" : "") }, oeffnen: (k, e) => geoeffnet.push([k, !!e.nichtGemessen]) });

describe("SUCHE-MODULE L5 · source Entscheidungen", () => {
  it("lire : la file, faits muets compris, sans fait sans id", () => {
    expect(q[0].lesen().map((e) => e.id)).toEqual(["f-1", "f-2"]);
  });
  it("champs : phrase, objets, Abteilung, gravité", () => {
    expect(modulSuchen(q, "bruchsal")[0].treffer[0].schluessel).toBe("ent:f-1");
    expect(modulSuchen(q, "kajs101")[0].treffer[0].schluessel).toBe("ent:f-2");
    expect(modulSuchen(q, "ln-buro")[0].gesamt).toBe(1);
    expect(modulSuchen(q, "kritisch")[0].treffer[0].schluessel).toBe("ent:f-1");
  });
  it("ouvrir : la clé, et si le fait est muet", () => {
    for (const w of ["bruchsal", "becker"]) { const t = modulSuchen(q, w)[0].treffer[0]; t.quelle.oeffnen(t.objekt); }
    expect(geoeffnet).toEqual([["ent:f-1", false], ["ent:f-2", true]]);
  });
});
