// ZWILLING-SMART-4, 24.12.2026 : une ligne par plan, SA différence — la même fonction pour le bureau et pour la ville. Monde inventé.
import { euro } from "../format.js";
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import vm from "node:vm";
import { planGleich, planUnterschiede } from "../planUnterschied1224.js";
import { seiteText } from "../../../scripts/plan-unterschied-seite.mjs";

const P = (id) => ({ id, name: `Person ${id}`, rolle: "Wache" }), F = (id, fahrer = 1) => ({ id, name: `Bus ${id}`, fahrer });
const S = (id, personen, fahrzeug = null, sonst = "") => ({ id, wo: `Mo 0${id}.01., Ort`, personen: personen.map(P), fahrzeug, sonst });
const plan = (schichten, mehr = {}) => ({ schichten, minuten: 600, eur: null, km: null, wegMin: null, geschaetzt: false, ...mehr });

describe("la différence de chaque plan", () => {
  it("nomme la personne et le véhicule, et la route en moins", () => {
    const l = planUnterschiede([plan([S(1, [1, 2], F(1))], { wegMin: 120 }), plan([S(1, [1, 3], F(2))], { wegMin: 200 }), plan([S(1, [1, 4], F(1))], { wegMin: 150 })]);
    expect(l).toEqual(["Nur hier: Person 2. Der kürzeste Weg.", "Anders als Plan A: Person 3 statt Person 2, Bus 2 statt Bus 1, 1 Std. 20 Min. mehr Fahrt.", "Anders als Plan A: Person 4 statt Person 2, 30 Min. mehr Fahrt."]);
  });
  it("mêmes personnes et mêmes véhicules : dit où la répartition change", () => {
    const l = planUnterschiede([plan([S(1, [1], F(1)), S(2, [2], F(2))]), plan([S(1, [2], F(1)), S(2, [1], F(2))])]);
    expect(l[1]).toBe("Anders als Plan A: Mo 01.01., Ort: Person 2 statt Person 1, dazu 1 weitere Schicht anders.");
    expect(l[0]).toMatch(/^Anders als Plan B: Mo 01\.01\., Ort: Person 1 statt Person 2/);
  });
  it("chauffeur, lit, trajet partagé, relève qui manque : jamais une ligne vide entre deux plans différents", () => {
    const a = plan([S(1, [1, 2], F(1, 1))]);
    expect(planUnterschiede([a, plan([S(1, [1, 2], F(1, 2))])])[1]).toMatch(/eine andere Person fährt/);
    expect(planUnterschiede([a, plan([S(1, [1, 2], F(1, 1), "Haus 2")])])[1]).toMatch(/Bett oder Mitfahrt ist anders/);
    expect(planUnterschiede([plan([S(1, [1]), S(2, [1])]), plan([S(1, [1])], { minuten: 540 })])[1]).toBe("Anders als Plan A: Mo 02.01., Ort bleibt offen, 1 Std. weniger besetzt.");
  });
  it("les euros seulement à qui a le droit ; un inconnu ne se compare pas", () => {
    const a = plan([S(1, [1])], { eur: 100, km: 80 }), b = plan([S(1, [2])], { eur: 88, km: 60 });
    expect(planUnterschiede([a, b], { betraege: euro })[1]).toBe("Anders als Plan A: Person 2 statt Person 1, 12,00 € weniger.");
    const ohne = planUnterschiede([a, b]); expect(ohne.join(" ")).not.toMatch(/€/); expect(ohne[1]).toMatch(/20 km weniger Fahrt/);
    expect(planUnterschiede([a, { ...b, eur: null, km: null }], { betraege: euro })[1]).toBe("Anders als Plan A: Person 2 statt Person 1.");
    expect(planUnterschiede([a, { ...b, geschaetzt: true }], { betraege: euro })[1]).toMatch(/etwa 12,00 € weniger/);
  });
  it("beaucoup de noms : le premier et le nombre ; deux lignes ne sont jamais identiques", () => {
    const a = plan([S(1, [1, 2, 3])]), b = plan([S(1, [4, 5, 6])]), c = plan([S(1, [4, 5, 7])]);
    const l = planUnterschiede([a, b, c]);
    expect(l[1]).toBe("Anders als Plan A: 3 andere Personen, darunter Person 4."); expect(l[2]).toBe("Anders als Plan B: Person 7 statt Person 6.");
    expect(new Set(l).size).toBe(3);
  });
  it("égaux seulement si tout est égal ; une personne non lue n'est jamais « égale »", () => {
    const a = plan([S(1, [1, 2], F(1))]);
    expect(planGleich(a, plan([S(1, [2, 1], F(1))]))).toBe(true);
    expect(planGleich(a, plan([S(1, [2, 1], F(1), "Haus 2")]))).toBe(false);
    const n = { schichten: [{ id: 1, wo: "x", personen: [{ id: null, name: "Name nicht gelesen" }] }] }; expect(planGleich(n, n)).toBe(false);
    expect(planUnterschiede([a])).toEqual([""]);
  });
});

describe("la page de la ville porte la même fonction", () => {
  const datei = new URL("../../../docs/plan-1217/planspiel-direkt-1223/seite/plan-unterschied.js", import.meta.url);
  it("mot pour mot (sinon : node scripts/plan-unterschied-seite.mjs)", () => expect(fs.readFileSync(datei, "utf8")).toBe(seiteText()));
  const seite = (darf, kosten) => vm.runInNewContext(fs.readFileSync(datei, "utf8") + ";PLANUNTERSCHIED", { uhrM: () => "Mi 30.12., 06:00", NM: (i) => (i >= 0 ? `Person ${i}` : "Name nicht gelesen"), FZN: (i) => `Bus ${i}`, KOSTEN: { darf: () => darf, von: kosten } });
  const opt = (t, p, f, mehr = {}) => ({ t, std: 80, x: { p, f, wahl: p.map((q, i) => ({ id: `w|0|${i}`, bn: "Ort", von: 0, bis: 480, bes: [{ p: q, fn: "Wache", uk: null, fahrt: null }], fz: { f: f[i % f.length], fahrer: q, art: "neu" }, ...mehr })) } });
  const k = (eur) => ({ eur, unvoll: false, km: 10, ohneKm: 0, gesch: 0, z: [{ zeit: 30, fahrten: 2 }] });
  it("quatre personnes, trois véhicules partout : les trois plans ne disent plus la même phrase", () => {
    const l = [opt("Plan A", [1, 2, 3, 4], [1, 2, 3]), opt("Plan B", [1, 2, 3, 5], [1, 2, 3]), opt("Plan C", [1, 2, 3, 4], [1, 2, 6])], eur = new Map([[l[0].x, 90], [l[1].x, 100], [l[2].x, 130]]);
    const z = [...seite(true, (x) => k(eur.get(x))).zeilen(l)];
    expect(new Set(z).size).toBe(3);
    expect(z[1]).toBe("Anders als Plan A: Person 5 statt Person 4, 10 € mehr."); expect(z[2]).toBe("Anders als Plan A: Bus 6 statt Bus 3, 40 € mehr.");
    expect([...seite(false, (x) => k(eur.get(x))).zeilen(l)].join(" ")).not.toMatch(/€/);
  });
  it("deux plans vraiment égaux se reconnaissent, un autre lit non", () => {
    const U = seite(true, () => k(1)), a = opt("Plan A", [1, 2], [1]), b = opt("Plan B", [1, 2], [1]);
    expect(U.gleich(a.x, b.x)).toBe(true);
    b.x.wahl[0].bes[0].uk = { art: "frei", text: "Haus 2" }; expect(U.gleich(a.x, b.x)).toBe(false);
  });
});
