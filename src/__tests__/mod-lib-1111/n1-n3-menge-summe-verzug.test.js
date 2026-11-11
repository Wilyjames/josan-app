// ============================================================
//  Audit 11.11.2026 (mod-lib) — quantités et retards.
//   N1  « 0.125 » (un huitième, tapé avec un point) était lu 125 par trois
//       lecteurs de quantité (LN-Material, Nachweis, Checkliste).
//   N2  deux relevés du même article s'additionnaient en flottant :
//       1,1 + 2,2 = 3,3000000000000003, 0,7 + 0,1 = 0,7999999999999999.
//   N3  le retard d'une Entscheidung se comptait en tranches de 24 h : une
//       heure par jour, après un changement d'heure, il valait un jour de
//       trop (automne) ou de moins (printemps).
// ============================================================
import { describe, it, expect } from "vitest";
import { zahlVon as zahlMaterial, gemeldetTabelle } from "../../lib/lnwMaterial.js";
import { zahlVon as zahlNachweis } from "../../lib/nachweis.js";
import { sollText } from "../../lib/checkliste.js";
import { entscheidungRang } from "../../lib/entscheidungen.js";

describe("N1 · « 0.125 » reste un huitième", () => {
  for (const [name, lies] of [["lnwMaterial.zahlVon", zahlMaterial], ["nachweis.zahlVon", zahlNachweis]]) {
    it(name, () => {
      expect(lies("0.125")).toBe(0.125);
      expect(lies("0.500")).toBe(0.5);
      // ce que la maison a décidé ne bouge pas
      expect(lies("5.625")).toBe(5625);
      expect(lies("1.500")).toBe(1500);
      expect(lies("0.1")).toBe(0.1);
      expect(lies("8.5")).toBe(8.5);
      expect(lies("0,125")).toBe(0.125);
      expect(lies("1.234,5")).toBe(1234.5);
    });
  }
  it("checkliste.sollText", () => {
    expect(sollText([{ menge: "0.125", einheit: "m" }])).toBe(sollText([{ menge: "0,125", einheit: "m" }]));
    expect(sollText([{ menge: "0.125", einheit: "m" }])).toBe("0,125 m");
    expect(sollText([{ menge: "1.500", einheit: "m" }])).toBe(sollText([{ menge: 1500, einheit: "m" }]));
  });
});

describe("N2 · deux relevés du même article font une somme exacte", () => {
  it("1,1 m + 2,2 m = 3,3 m", () => {
    const t = gemeldetTabelle([{ artikel: "FA", meter: "1,1" }, { artikel: "FA", meter: "2,2" }]);
    expect(t.meter.get("fa")).toBe(3.3);
  });
  it("0,7 + 0,1 = 0,8 (quantité)", () => {
    const t = gemeldetTabelle([{ artikel: "FA", menge: "0,7" }, { artikel: "FA", menge: "0,1" }]);
    expect(t.mengen.get("fa")).toBe(0.8);
  });
  it("les entiers s'additionnent comme avant (4 + 2 = 6)", () => {
    const t = gemeldetTabelle([{ artikel: "FA", menge: 4 }, { artikel: "FA", menge: 2 }, { artikel: "MFW", menge: "0,125" }]);
    expect(t.mengen.get("fa")).toBe(6);
    expect(t.mengen.get("mfw")).toBe(0.125);
  });
});

describe("N3 · le retard se compte en JOURS de Berlin", () => {
  const rang = (frist, jetzt) => entscheidungRang({ frist }, jetzt);
  it("un jour ordinaire : même rang à 12:00 et à 23:30", () => {
    expect(rang("2026-11-03", "2026-11-03T22:30:00.000Z")).toBe(rang("2026-11-03", "2026-11-03T11:00:00.000Z"));
  });
  it("25.10.2026 (25 h) : à 23:30 on est encore le MÊME jour", () => {
    expect(rang("2026-10-25", "2026-10-25T22:30:00.000Z")).toBe(rang("2026-10-25", "2026-10-25T11:00:00.000Z"));
    expect(rang("2026-10-25", "2026-10-25T22:30:00.000Z")).toBe(rang("2026-11-03", "2026-11-03T22:30:00.000Z"));
  });
  it("échéance avant la bascule d'automne : 23:30 vaut comme 22:30", () => {
    expect(rang("2026-10-20", "2026-11-04T22:30:00.000Z")).toBe(rang("2026-10-20", "2026-11-04T21:30:00.000Z"));
  });
  it("29.03.2026 (23 h) : le 30.03 à 00:30 est déjà le lendemain", () => {
    expect(rang("2026-03-29", "2026-03-29T22:30:00.000Z")).toBe(rang("2026-11-03", "2026-11-03T23:30:00.000Z"));
    expect(rang("2026-03-20", "2026-04-03T22:30:00.000Z")).toBe(rang("2026-03-20", "2026-04-03T23:30:00.000Z"));
  });
  it("le lendemain compte un jour de plus", () => {
    expect(rang("2026-11-03", "2026-11-04T08:00:00.000Z")).toBeGreaterThan(rang("2026-11-03", "2026-11-03T08:00:00.000Z"));
  });
});
