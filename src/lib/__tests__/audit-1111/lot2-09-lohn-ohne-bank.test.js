// AUDIT-1111 Lohn · lot 2 ⑨ (lohn.md:115) — `lib/lohn.js` : gelebteMinuten, zuschlagBasisAm, pauseMinFor et l'état global
// des pauses (setPausenregelAb / setSchichtmodellPausen), jusqu'ici sans banc. Bancs de COMPORTEMENT. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
// La nuit du changement d'heure (540 / 420 minutes vécues) n'existe qu'en heure de Berlin, que le banc annonce (⑨ gelebteMinuten
// « sous Europe/Berlin »). Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M9, 04.12 : rouge en UTC, vert à
// Berlin ; aucun calcul de paie touché).
process.env.TZ = "Europe/Berlin";
import { normSd, pauseMinFor, zuschlagBasisAm, gelebteMinuten, mitPausenregelAb, pausenregelAb, schichtmodellZustand,
  setSchichtmodellPausen, pauseSchichtmodellAb } from "../../lohn.js";
import { LN_OPT_AB } from "../../lnAbgleich.js";
afterEach(() => normSd({}));   // l'état global revient au standard après chaque cas

describe("⑨ pauseMinFor (barème de la maison, Stichtag du Abgleich 01.09.2026)", () => {
  const p = (h, d) => pauseMinFor(h * 60, d);
  it("avant le 01.09 et sans date : ≥ 5 h 30, ≥ 9 h 45, ≥ 10 h 60", () => {
    normSd({});
    expect([5, 6, 6.5, 9, 9.5, 10].map((h) => p(h, "2026-08-15"))).toEqual([30, 30, 30, 45, 45, 60]);
    expect([4.9, 5, 9, 10].map((h) => p(h))).toEqual([0, 30, 45, 60]);
  });
  it("dès le 01.09 : jusqu'à 6 h 0, au-delà 30, au-delà de 9 h 45, dès 10 h 60", () => {
    normSd({});
    expect([5, 6, 6.5, 9, 9.5, 10].map((h) => p(h, "2026-10-15"))).toEqual([0, 0, 30, 30, 45, 60]);
  });
  it("Abgleich « aus » : l'ancien barème aussi après le 01.09", () => {
    normSd({ lnAbgleichAb: "aus" });
    expect([6, 9].map((h) => p(h, "2026-10-15"))).toEqual([30, 45]);
  });
  it("une règle propre du Lohn-Manager reste la sienne (pas de 6 h / 9 h du Abgleich)", () => {
    normSd({ pausenregel: [{ h: 4, min: 20 }, { h: 8, min: 40 }] });
    expect([3.5, 4, 6, 8].map((h) => p(h, "2026-10-15"))).toEqual([0, 20, 20, 40]);
  });
});

describe("⑨ l'état global des pauses ne fuit pas d'un calcul à l'autre", () => {
  it("normSd(B) efface ce que normSd(A) avait posé", () => {
    normSd({ lnAbgleichAb: "aus", schichtPausen: { "06:00-18:00": 15 }, pauseSchichtmodellAb: "2026-12-15" });
    expect(pauseMinFor(9 * 60, "2026-10-15")).toBe(45);
    expect(schichtmodellZustand()[0]).not.toBe(null);
    normSd({});
    expect(pauseMinFor(9 * 60, "2026-10-15")).toBe(30);
    expect(schichtmodellZustand()[0]).toBe(null);
    expect(pauseSchichtmodellAb()).toBe(LN_OPT_AB);
  });
  it("mitPausenregelAb rend l'état d'avant, même si le calcul lève", () => {
    normSd({});
    const vorher = [pausenregelAb(), ...schichtmodellZustand()];
    expect(mitPausenregelAb({ lnAbgleichAb: "aus" }, () => pauseMinFor(9 * 60, "2026-10-15"))).toBe(45);
    expect(() => mitPausenregelAb({ lnAbgleichAb: "aus", schichtPausen: { "06:00-18:00": 5 } }, () => { throw new Error("x"); })).toThrow("x");
    expect([pausenregelAb(), ...schichtmodellZustand()]).toEqual(vorher);
    expect(pauseMinFor(9 * 60, "2026-10-15")).toBe(30);
  });
  it("setSchichtmodellPausen(null) : rien, et la date standard", () => {
    setSchichtmodellPausen(null);
    expect(schichtmodellZustand()).toEqual([null, null, null]);   // D13 (décision C) : 3e élément UHRZEIT_AB_SD, null lui aussi
    expect(pauseSchichtmodellAb()).toBe(LN_OPT_AB);
  });
});

describe("⑨ zuschlagBasisAm (base des Zuschläge en % : le Grundlohn dès le 01.09.2026)", () => {
  const sd = { loehne: { a: { std: 15 } } };
  it("avant le Stichtag : le taux de la ligne", () => expect(zuschlagBasisAm(sd, "a", "2026-08-15", 20)).toBe(20));
  it("dès le Stichtag : le Grundlohn", () => expect(zuschlagBasisAm(sd, "a", "2026-10-15", 20)).toBe(15));
  it("sans Grundlohn, sans personne : le taux de la ligne ; taux illisible → 0", () => {
    expect(zuschlagBasisAm(sd, "b", "2026-10-15", 20)).toBe(20);
    expect(zuschlagBasisAm(sd, null, "2026-10-15", 20)).toBe(20);
    expect(zuschlagBasisAm({}, null, "2026-10-15", "x")).toBe(0);
  });
  it("Stichtag propre ou « aus »", () => {
    expect(zuschlagBasisAm({ ...sd, zuschlagBasisAb: "2027-01-01" }, "a", "2026-10-15", 20)).toBe(20);
    expect(zuschlagBasisAm({ ...sd, lnAbgleichAb: "aus" }, "a", "2026-10-15", 20)).toBe(20);
  });
});

describe("⑨ gelebteMinuten (sous Europe/Berlin, interrupteur ⑦ AUS)", () => {
  const b = (j, m, t) => new Date(j, m - 1, t);
  it("une nuit ordinaire : 480 minutes, 22:00 → 05:59, le jour change à minuit", () => {
    const g = gelebteMinuten(b(2026, 10, 14), 1320, 360, 480);
    expect([g.length, g[0].t, g[119].t, g[120].t, g[479].t]).toEqual([480, 1320, 1439, 0, 359]);
    expect([g[0].d.getDate(), g[120].d.getDate()]).toEqual([14, 15]);
  });
  it("le changement d'heure : 540 (octobre), 420 (mars)", () => {
    expect(gelebteMinuten(b(2026, 10, 24), 1320, 360, 480).length).toBe(540);
    expect(gelebteMinuten(b(2027, 3, 27), 1320, 360, 480).length).toBe(420);
  });
  it("le décalage d'un jour (istTagVersatz) commence au jour VÉCU", () => {
    expect(gelebteMinuten(b(2026, 10, 14), 480, 960, 480, 1)[0].d.getDate()).toBe(15);
    expect(gelebteMinuten(b(2026, 10, 14), 480, 960, 480, -1)[0].d.getDate()).toBe(13);
  });
  it("sans date : l'horloge sur `brut` minutes, sans jour", () => {
    const g = gelebteMinuten(null, 1320, 360, 480);
    expect([g.length, g[0].t, g[479].t, g[0].d]).toEqual([480, 1320, 359, null]);
  });
  it("la mémoire rend la même lecture, jamais une lecture d'un autre jour", () => {
    const x = gelebteMinuten(b(2026, 10, 14), 1320, 360, 480), y = gelebteMinuten(b(2026, 10, 14), 1320, 360, 480);
    expect(y).toBe(x);
    expect(gelebteMinuten(b(2026, 10, 15), 1320, 360, 480)[0].d.getDate()).toBe(15);
  });
});
