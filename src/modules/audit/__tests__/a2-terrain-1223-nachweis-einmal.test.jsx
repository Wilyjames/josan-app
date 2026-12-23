// A2-TERRAIN (23.12), n° 58 — « Nachweis läuft ab » et « Pflicht vor dem Einsatz » : une personne, un Nachweis, un jour = un cas. Personnes inventées.
import { describe, it, expect } from "vitest";
import { nachweisZusammen } from "../qmLage.js";
import { qmPunkte } from "../qmInfo.js";

const f = (regel, person, nachweis, tag, x = {}) => ({ id: `${regel}:${person}:${nachweis}:${tag}`, regel, person, objekte: [nachweis], tag, baustelle: "Probeheim Strecke", text: regel, schwere: regel === "pflicht_vor_einsatz" ? "rot" : "orange", ...x });
const P = "pflicht_vor_einsatz", N = "nachweis_laeuft_ab";
describe("nachweisZusammen", () => {
  it("la même personne, le même Nachweis, le même jour : un cas, rot, qui garde la phrase et la Frist de l'autre", () => {
    const r = nachweisZusammen([f(N, "Falk Demowski", "SiPo-Schein", "2026-12-23", { frist: "2026-12-18" }), f(P, "Falk Demowski", "SiPo-Schein", "2026-12-23", { frist: "2026-12-23" })]);
    expect(r).toHaveLength(1); expect(r[0]).toMatchObject({ regel: P, schwere: "rot", frist: "2026-12-18" }); expect(r[0].zusammen.map((x) => x.regel)).toEqual([N]);
  });
  it("autre personne, autre Nachweis, autre jour, champ manquant, pas mesuré : rien n'est réuni ni perdu", () => {
    const p = f(P, "Falk Demowski", "SiPo-Schein", "2026-12-23");
    for (const n of [f(N, "Bruno Probst", "SiPo-Schein", "2026-12-23"), f(N, "Falk Demowski", "Erste Hilfe", "2026-12-23"), f(N, "Falk Demowski", "SiPo-Schein", "2026-12-24"), f(N, "", "SiPo-Schein", "2026-12-23"), f(N, "Falk Demowski", "SiPo-Schein", "2026-12-23", { nichtGemessen: true })]) { const l = [n, p]; expect(nachweisZusammen(l)).toBe(l); }
  });
  it("deux Pflichten pour un seul Nachweis : une seule est réunie, l'autre reste", () => {
    const r = nachweisZusammen([f(P, "A", "S", "2026-12-23", { sid: "s1" }), f(P, "A", "S", "2026-12-23", { sid: "s2" }), f(N, "A", "S", "2026-12-23")]);
    expect(r.map((e) => [e.sid, !!e.zusammen])).toEqual([["s1", true], ["s2", false]]);
  });
  it("première vue : une ligne, le nombre est sa liste, la cause vraie", () => {
    const fakten = nachweisZusammen([f(N, "A", "S", "2026-12-23", { frist: "2026-12-18" }), f(P, "A", "S", "2026-12-23"), f(N, "B", "S", "2026-12-24"), f(P, "B", "S", "2026-12-24")]);
    const p = qmPunkte({ raeume: [{ fakten }] }, { jetzt: new Date(2026, 11, 23, 12) });
    expect(p).toHaveLength(1); expect(p[0].anzahl).toBe(2); expect(p[0].eintraege).toHaveLength(2); expect(p[0].warum).toMatch(/Gültigkeit des Nachweises endet/);
  });
});
