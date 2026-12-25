// JUMEAU-3 (25.12.2026) : der Satz der Zeile sagt den Stand des Leistungsnachweises.
import { expect, it } from "vitest";
import { lnNur, lnStand } from "../lnStand.js";

const an = (g) => Object.entries(lnStand({ grund: g })).filter(([, v]) => v).map(([k]) => k);
it("jeder Satz der Stadt, sein Stand ; eine Woche kann mehreres sein", () => {
  expect(an("Leistungsnachweis fehlt.")).toEqual(["fehlt"]); expect(an("")).toEqual(["fehlt"]); expect(an("Leistungsnachweis eingereicht, noch nicht geprüft.")).toEqual(["liegt"]);
  expect(an("Abgelehnt: Unterschrift fehlt")).toEqual(["abgelehnt"]); expect(an("Leistungsnachweis wartet auf die Unterschrift.")).toEqual(["unterschrift"]);
  expect(an("2 Tage fehlen, 1 Tag abgelehnt, 3 Tage warten auf die Unterschrift, 1 Tag eingereicht, noch nicht geprüft.")).toEqual(["liegt", "abgelehnt", "unterschrift", "fehlt"]);
  expect(an("2 Tage eingereicht, noch nicht geprüft.")).toEqual(["liegt"]); expect(lnStand({ id: "ln:kl:KW51|0#f1" }).liegt).toBe(true);
  expect(lnNur([{ grund: "Abgelehnt: x" }, { grund: "Abgelehnt: y" }])).toBe("abgelehnt"); expect(lnNur([{ grund: "Abgelehnt: x" }, { grund: "fehlt" }])).toBe("");
});
