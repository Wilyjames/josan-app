// Sondes du relecteur T2 (jetables). Données inventées.
import { describe, it, expect } from "vitest";
import { emptyBlock, packWeek } from "../../../lib/woche.js";
import { istKarteMitMaId, istSetzerWert } from "../istMaId.js";
const TAG = "02.11-08.11.26";
function woche(cells) {
  const b = emptyBlock();
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
  b.pers = cells.map((x) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", ...x }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  return { tag: TAG, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
const k = (pi) => `${TAG}_0_0_${pi}`;
const h = { von: "07:00", bis: "15:00" };
const has = (o) => Object.prototype.hasOwnProperty.call(o, "maId");
describe("T2 sondes karte", () => {
  it("S1 A→B : case traînant id-a, cellule devenue Bert/id-b → id-b", () => {
    const alt = { [k(0)]: { ...h, maId: "id-a" } };
    const W = woche([{ gemeldet: "Bert", maId: "id-b" }]);
    const r = istKarteMitMaId({ [k(0)]: { ...alt[k(0)], bis: "16:00" } }, alt, [W]);
    expect(r[k(0)]).toEqual({ ...h, bis: "16:00", maId: "id-b" });
    // forme empaquetée, et forme fonctionnelle
    const f = istSetzerWert((x) => ({ ...x, [k(0)]: { ...x[k(0)], bis: "16:30" } }), alt, () => [packWeek(W)]);
    expect(f(alt)[k(0)].maId).toBe("id-b");
  });
  it("S2 substitution : abgerechnet Carl SANS abMaId, gemeldet Bert/id-b → aucun maId (pas de repli sur gemeldet)", () => {
    const alt = { [k(0)]: { ...h, maId: "id-b" } };
    const W = woche([{ gemeldet: "Bert", maId: "id-b", abgerechnet: "Carl", abMaId: "" }]);
    const r = istKarteMitMaId({ [k(0)]: { ...alt[k(0)], bis: "16:00" } }, alt, [W]);
    expect(has(r[k(0)])).toBe(false);
  });
  it("S3 cellule présente sans maId, case nouvelle sans maId → rien ; ancienne traînée → retirée", () => {
    const W = woche([{ gemeldet: "Dora" }]);
    expect(has(istKarteMitMaId({ [k(0)]: { ...h } }, {}, [W])[k(0)])).toBe(false);
    const alt = { [k(0)]: { ...h, maId: "id-x" } };
    expect(has(istKarteMitMaId({ [k(0)]: { ...alt[k(0)], bis: "16:00" } }, alt, [W])[k(0)])).toBe(false);
    // maId de cellule null / espaces seuls → rien
    const Wn = woche([{ gemeldet: "Dora", maId: null }, { gemeldet: "Eva", maId: "  \t" }]);
    const r = istKarteMitMaId({ [k(0)]: { ...h }, [k(1)]: { ...h, maId: "id-x" } }, { [k(1)]: { ...h, maId: "id-x" } }, [Wn]);
    expect(has(r[k(0)])).toBe(false); expect(has(r[k(1)])).toBe(false);
  });
  it("S4 semaine absente : nommé gardé, ancien gardé, rien sinon", () => {
    const alt = { [k(0)]: { ...h, maId: "id-a" } };
    const r = istKarteMitMaId({ [k(0)]: { ...alt[k(0)], bis: "16:00" }, [k(1)]: { ...h, maId: "id-n" }, [k(2)]: { ...h } }, alt, []);
    expect(r[k(0)].maId).toBe("id-a"); expect(r[k(1)].maId).toBe("id-n"); expect(has(r[k(2)])).toBe(false);
  });
  it("S5 homonymie : deux « Anna » d'ids différents → chacune le sien ; aucun croisement", () => {
    const W = woche([{ gemeldet: "Anna", maId: "id-a1" }, { gemeldet: "Anna", maId: "id-a2" }]);
    const alt = { [k(0)]: { ...h, maId: "id-a2" }, [k(1)]: { ...h, maId: "id-a1" } };
    const r = istKarteMitMaId({ [k(0)]: { ...alt[k(0)], bis: "16:00" }, [k(1)]: { ...alt[k(1)], bis: "16:00" } }, alt, [W]);
    expect(r[k(0)].maId).toBe("id-a1"); expect(r[k(1)].maId).toBe("id-a2");
  });
  it("S6 clé hors bornes (pi absent) → pas touchée ; null reste null ; inchangé ===", () => {
    const W = woche([{ gemeldet: "Anna", maId: "id-a" }]);
    const n = { [k(5)]: { ...h, maId: "id-q" }, [k(0)]: null };
    expect(istKarteMitMaId(n, {}, [W])).toBe(n);
  });
  it("S7 M2 : durchTor:false → v tel quel, zbWochen jamais lu (même avec une fonction)", () => {
    let lu = 0; const fn = () => { lu++; return [woche([{ gemeldet: "Alt", maId: "id-alt" }])]; };
    const demo = { [k(0)]: { ...h } };
    expect(istSetzerWert(demo, {}, fn, { durchTor: false })).toBe(demo);
    const g = (x) => ({ ...x }); expect(istSetzerWert(g, {}, fn, { durchTor: false })).toBe(g);
    expect(lu).toBe(0);
  });
  it("S8 M2 : sans opt, une carte inchangée ne lit pas zbWochen", () => {
    let lu = 0; const fn = () => { lu++; return []; };
    const alt = { [k(0)]: { ...h } };
    expect(istSetzerWert({ ...alt }, alt, fn)).toEqual(alt); expect(lu).toBe(0);
  });
});
