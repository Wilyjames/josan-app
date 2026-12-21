// ZF-01 · bords de la correction (B.zf01, 06.11.2026). Données inventées.
// L'Ist est daté du JOUR VÉCU : début de l'Ist à plus de 12 h du début du plan → ±1 jour.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, istEinsatz, istTagVersatz, gelebteMinuten, ZUSCHLAG_DEF } from "../../lib/lohn.js";
// Le jour de l'Ist se lit au jour LOCAL de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const sd = { zuschlaege: ZUSCHLAG_DEF };
const h = (z, name) => { const p = z.list.find((x) => x.name === name); return p ? (p.h ?? p.stunden) : 0; };
const plan = { von: "23:00", bis: "07:00", net: 450 };

describe("ZF-01 · istTagVersatz", () => {
  it("rattache au jour le plus proche du début du plan", () => {
    expect(istTagVersatz("23:00", "07:00", "00:15", "07:00")).toBe(1);
    expect(istTagVersatz("00:00", "08:00", "23:30", "08:00")).toBe(-1);
    expect(istTagVersatz("22:00", "06:00", "21:50", "06:00")).toBe(0);
    expect(istTagVersatz("23:00", "07:00", "23:20", "07:00")).toBe(0);
    expect(istTagVersatz("23:00", "07:00", "01:00", "03:00")).toBe(1);   // Ist court, entièrement après minuit
    expect(istTagVersatz("07:00", "15:00", "19:30", "23:30")).toBe(0);   // contre-épreuve C : déplacée au soir, même jour
    expect(istTagVersatz("06:00", "14:00", "18:30", "23:00")).toBe(0);
    expect(istTagVersatz("07:00", "15:00", "03:00", "06:00")).toBe(0);   // avancée avant l'aube, même jour
    expect(istTagVersatz("20:00", "10:00", "09:00", "21:00")).toBe(0);   // égalité (1 h de chaque côté) : le jour du plan tient
    expect(istTagVersatz("", "07:00", "00:15", "07:00")).toBe(0);
  });
});

describe("ZF-01 · chiffres exacts (TZ Europe/Berlin)", () => {
  it("Sa 07.11 plan 23–07, Ist 00:15–07:00 : SZ = 6,25 h, net = 375 min, versatz +1", () => {
    const { e } = istEinsatz(plan, { st: "ok", von: "00:15", bis: "07:00" }, "2026-11-07");
    expect(e.istTagVersatz).toBe(1);
    expect(e.net).toBe(375);
    expect(h(zuschlaegeFuer(sd, e, "2026-11-07", 20), "Sonntagszuschlag")).toBeCloseTo(6.25, 6);
  });
  it("Ist 22:50–07:00 (en avance de 10 min) reste au samedi : SZ = 7 h − pause", () => {
    const { e } = istEinsatz(plan, { st: "ok", von: "22:50", bis: "07:00" }, "2026-11-07");
    expect(e.istTagVersatz).toBeUndefined();
    const sz = h(zuschlaegeFuer(sd, e, "2026-11-07", 20), "Sonntagszuschlag");
    const szPlan = h(zuschlaegeFuer(sd, istEinsatz(plan, { st: "ok", von: "23:00", bis: "07:00" }, "2026-11-07").e, "2026-11-07", 20), "Sonntagszuschlag");
    expect(sz).toBeCloseTo(szPlan, 6);
    expect(sz).toBeGreaterThan(6);
  });
  it("Schicht de jour sans décalage : l'Einsatz rendu est celui d'avant (aucun champ ajouté)", () => {
    const p = { von: "07:00", bis: "15:00", net: 450 };
    const { e } = istEinsatz(p, { st: "ok", von: "07:10", bis: "15:00" }, "2026-11-07");
    expect("istTagVersatz" in e).toBe(false);
  });
  it("Abrechnung du Lohn-Manager : la plage de l'Ist porte aussi son jour vécu", () => {
    const { e, abrechnung } = istEinsatz(plan, { von: "00:15", bis: "07:00", abrechnung: { minuten: 375 } }, "2026-11-07");
    expect(abrechnung).toBe(true);
    expect(e.istTagVersatz).toBe(1);
    expect(h(zuschlaegeFuer(sd, e, "2026-11-07", 20), "Sonntagszuschlag")).toBeCloseTo(6.25, 6);
  });
  it("nuit du changement d'heure (Sa 24.10 plan 23–07, Ist dim. 25.10 00:15–07:00) : l'heure doublée se compte au jour vécu", () => {
    const { e } = istEinsatz(plan, { st: "ok", von: "00:15", bis: "07:00" }, "2026-10-24");
    expect(e.istTagVersatz).toBe(1);
    expect(e.net).toBe(465 - 30);   // 00:15–07:00 dimanche = 6 h 45 + 1 h doublée = 465 min vécues, 30 min de pause
  });
  it("gelebteMinuten : versatz −1 commence la veille, sans versatz rien ne bouge", () => {
    const base = new Date(2026, 10, 8);
    const g = gelebteMinuten(base, 1410, 480, 510, -1);
    expect(g.length).toBe(510);
    expect(g[0].d.getDate()).toBe(7);
    expect(g[g.length - 1].d.getDate()).toBe(8);
    const g0 = gelebteMinuten(base, 1410, 480, 510);
    expect(g0[0].d.getDate()).toBe(8);
  });
});
