// rev-fahrgemeinschaft 11.11.2026 · R1 — des fins de Schicht à 23:45 et 00:30
// sont à 45 minutes l'une de l'autre, pas à 23 h 15. Le retour ne se sépare
// pas pour autant ; des fins vraiment éloignées se séparent toujours.
import { describe, it, expect } from "vitest";
import { szenarienHinRueck } from "../../modules/fahrgemeinschaft/szenarien.js";

const E = (enden) => ({ datum: "2026-09-07", baustelle: "Worms Hbf", baustellenAdr: "Bahnhofstr. 1, 67547 Worms",
  mitarbeiter: [], eintraege: enden.map((bis, i) => ({ name: "P" + i, baustelle: "Worms Hbf", von: "15:00", bis, status: "" })) });

describe("R1 · fins de Schicht autour de minuit", () => {
  it("23:45 et 00:30 : 45 min d'écart, le retour suit l'aller", () => {
    const r = szenarienHinRueck(E(["23:45", "00:30"]), null);
    expect(r.spanneMin).toBe(45);
    expect(r.grund).toBe("enden_gleich");
    expect(r.getrennt).toBe(false);
  });
  it("23:30, 23:50 et 01:00 : 90 min, séparé", () => {
    const r = szenarienHinRueck(E(["23:30", "23:50", "01:00"]), null);
    expect(r.spanneMin).toBe(90);
    expect(r.getrennt).toBe(true);
  });
  it("de jour, rien ne change : 16:00 et 18:30 → 150 min", () => {
    const r = szenarienHinRueck(E(["16:00", "18:30"]), null);
    expect(r.spanneMin).toBe(150);
    expect(r.getrennt).toBe(true);
  });
  it("06:00 et 18:00 : 720 min, séparé", () => {
    expect(szenarienHinRueck(E(["06:00", "18:00"]), null).spanneMin).toBe(720);
  });
});

import { rueckEintraege } from "../../modules/fahrgemeinschaft/szenarien.js";
describe("R1 · le retour regroupe ceux qui finissent de part et d'autre de minuit", () => {
  it("23:50 et 00:10 : 00:10 se lit 24:10, l'ordre et l'écart de 20 min tiennent", () => {
    const r = rueckEintraege([{ name: "A", bis: "23:50" }, { name: "B", bis: "00:10" }, { name: "C", bis: "" }]);
    expect(r.eintraege.map((e) => e.von)).toEqual(["23:50", "24:10"]);
    expect(r.ohneEnde).toEqual(["C"]);
  });
  it("de jour, rien ne bouge", () => {
    const r = rueckEintraege([{ name: "A", bis: "16:00" }, { name: "B", bis: "18:30" }]);
    expect(r.eintraege.map((e) => e.von)).toEqual(["16:00", "18:30"]);
  });
  it("06:00, 18:00 et 22:00 : la plus grande pause est la nuit, rien ne bouge", () => {
    const r = rueckEintraege([{ name: "A", bis: "06:00" }, { name: "B", bis: "18:00" }, { name: "C", bis: "22:00" }]);
    expect(r.eintraege.map((e) => e.von)).toEqual(["06:00", "18:00", "22:00"]);
  });
});

describe("R1 · le retour à travers minuit, de bout en bout", () => {
  it("23:00 · 23:30 · 00:20 avec une tolérance de 60 : un seul cadran, 23:00 → 24:20", () => {
    const r = rueckEintraege([{ name: "A", bis: "23:00" }, { name: "B", bis: "23:30" }, { name: "C", bis: "00:20" }], 60);
    expect(r.eintraege.map((e) => e.von)).toEqual(["23:00", "23:30", "24:20"]);
  });
});
