// ZWILLING-SMART-2 (25.12.2026) · abgelehnte Schichten und fehlende Zusagen als Sachen des Zwillings. Erfundene Welt.
import { expect, it } from "vitest";
import { planDing, zusageDing } from "../../../lib/zwilling/loesen/u-plan.js";
import { absageSachen, zusageSachen } from "../zwillingBest1225.js";
const week = { monday: new Date("2026-12-21T12:00:00") }, e = (block, tag, baustelle = "Übungstal") => ({ e: { block, tag, baustelle }, st: { st: "abgelehnt" } });
it("eine abgelehnte Schicht, die noch kommt ; dieselbe Stelle einmal ; vorbei : nicht dabei", () => {
  const l = absageSachen(week, [e(2, 5), e(2, 5), e(1, 0), e(3, 6, "")], (x) => x.tag === 0);
  expect(l).toEqual([{ id: "schicht:2026-12-21:2-5", name: "Übungstal", tag: "2026-12-26" }, { id: "schicht:2026-12-21:3-6", tag: "2026-12-27" }]); expect(planDing(l[0].id)).toEqual({ montag: "2026-12-21", bi: 2, d: 5 });
  expect(absageSachen(null, [e(1, 1)])).toEqual([]); expect(absageSachen(week, null)).toEqual([]); expect(absageSachen(week, [null, { e: { tag: 1 } }])).toEqual([]);
});
it("eine Person ohne Zusage ; ohne Nummer im Stammblatt nichts", () => {
  const l = zusageSachen({ maId: "ma-7", name: "Ida Fantasius" }); expect(l[0].id).toBe("bestaetigung:ma-7"); expect(zusageDing(l[0].id)).toEqual({ maId: "ma-7" }); expect(zusageSachen({ name: "Ida Fantasius" })).toEqual([]); expect(zusageSachen(null)).toEqual([]);
});
