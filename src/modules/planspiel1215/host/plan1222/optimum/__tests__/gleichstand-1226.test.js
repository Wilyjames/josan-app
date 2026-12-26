// À critères égaux : points à confirmer, prix connu des deux côtés, personnes, trajets. Puis seulement « gleichwertig ».
import { describe, it, expect } from "vitest";
import { gleichstandOrdnen, besteKombination } from "../kombination.js";
import { preisLeser, fahrtBetrag } from "../preise.js";
import { MO, person, schicht, welt } from "./_welt.js";

const o = (id, m, v = [0, 0]) => ({ id, v, i: 0, m: { punkte: 0, ct: null, personen: 1, fahrten: 1, ...m } });
const folge = (...l) => gleichstandOrdnen(l.map((x, i) => ({ ...x, i }))).map((x) => x.id).join("");

describe("l'ordre à égalité", () => {
  it("les critères d'abord : ni le prix ni les points ne passent avant eux", () => {
    expect(folge(o("A", { punkte: 0, ct: 1 }, [0, 5]), o("B", { punkte: 9, ct: 99999 }, [0, 4]))).toBe("BA");
  });
  it("moins de points passe avant moins cher", () => {
    expect(folge(o("A", { punkte: 2, ct: 9500 }), o("B", { punkte: 1, ct: 19000 }))).toBe("BA");
  });
  it("190 € et 95 € : 95 € d'abord, même avec plus de personnes", () => {
    expect(folge(o("A", { ct: 19000, personen: 1 }), o("B", { ct: 9500, personen: 2 }))).toBe("BA");
  });
  it("un prix inconnu ne compare rien et ne vaut jamais 0 : ce sont les personnes, puis les trajets", () => {
    expect(folge(o("A", { ct: 9500, personen: 2 }), o("B", { ct: null, personen: 1 }))).toBe("BA");
    expect(folge(o("A", { ct: null, personen: 2 }), o("B", { ct: 9500, personen: 1 }))).toBe("BA");
    expect(folge(o("A", { fahrten: 3 }), o("B", { fahrten: 1 }))).toBe("BA");
  });
  it("trois options dont une sans prix : les deux prix connus restent toujours rangés", () => {
    for (const p of [1, 2, 3]) { const f = folge(o("A", { ct: 19000, personen: 1 }), o("N", { ct: null, personen: p }), o("B", { ct: 9500, personen: 3 })); expect(f.indexOf("B")).toBeLessThan(f.indexOf("A")); }
  });
  it("tout égal : l'ordre d'avant reste", () => { expect(folge(o("A", {}), o("B", {}), o("C", {}))).toBe("ABC"); });
});

// ---- le même cas, joué par le moteur entier avec les prix de l'app
const W = () => welt([schicht("S1", MO, "06:00", "14:00", { SI: 1 }, { baustelle: "Bau 1" })], [person("alt", ["SI"]), person("a", ["SI"]), person("b", ["SI"])], { S1: [["alt", "SI"]] });
const PREISE = (km, mehr = {}) => ({ km, kmMatrix: [], tarif: { regel: "km_satz", kmSatz: 0.5 }, nacht: [], standard: null, bett: { km: 400, min: 9999 }, kmh: 50, ...mehr });
const erste = (preise, o = {}) => { const r = besteKombination(W(), { ohnePersonen: ["alt"] }, { preise, ...o }); return [r.optionen[0].wahl[0].besetzung.find((x) => x.neu).personId, r]; };
describe("le prix dans le moteur", () => {
  it("190 € contre 95 € : b passe devant a ; sans prix, l'ordre d'avant ; aucun montant ne sort", () => {
    const [ohne, r0] = erste(null), [mit, r] = erste(PREISE([["a", "Bau 1", 190], ["b", "bau 1", 95]]));
    expect([ohne, mit, r0.preisZaehlt, r.preisZaehlt]).toEqual(["a", "b", undefined, true]);
    expect(r.optionen[0].warum.at(-1).text).toBe("Gleich viele Stunden wie Option 2, aber günstiger");
    expect(JSON.stringify(r.optionen)).not.toMatch(/€|"ct"|19000|9500/);
  });
  it("la nuit ne rend qu'une option, l'écran trois : la même en tête", () => { expect(erste(PREISE([["a", "Bau 1", 190], ["b", "Bau 1", 95]]), { anzahl: 1, suchen: 3 })[0]).toBe("b"); });
  it("une distance manque : le prix ne décide pas", () => { const [p, r] = erste(PREISE([["b", "Bau 1", 95]])); expect([p, r.preisZaehlt]).toEqual(["a", undefined]); });
  it("nuit, véhicule, règle incomplète : un montant qui manque rend null, jamais 0", () => {
    const o = { wahl: [{ zustand: "bereit", baustelle: "Bau 1", besetzung: [{ neu: true, personId: "a" }], fahrzeug: { art: "neu", fahrzeugId: "F" } }] }, km = [["a", "Bau 1", 500]], voll = { nacht: [["Bau 1", 40]], standard: { nacht: 35, fahrzeug: 85 } };
    expect(preisLeser(PREISE(km, voll))(o)).toBe(62500); expect(preisLeser(PREISE(km, { ...voll, nacht: [] }))(o)).toBe(62000);   // 500 € de route, la nuit (40 ou 35), 85 le véhicule
    expect(preisLeser(PREISE(km))(o)).toBe(null); expect(preisLeser(PREISE(km, { nacht: voll.nacht }))(o)).toBe(null);
    expect(fahrtBetrag({ regel: "tankgeld", verbrauch: 7, preis: null, toleranz: 5 }, 10)).toBe(null); expect(preisLeser(null)).toBe(null);
  });
});
