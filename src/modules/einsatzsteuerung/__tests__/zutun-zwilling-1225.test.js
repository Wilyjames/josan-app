// ZWILLING-SMART-2 (25.12.2026) · « Zu tun » : die Schichten eines Tages als Sachen des Zwillings. Erfundene Welt.
import { expect, it } from "vitest";
import { zuTunSachen, zuTunTage } from "../zuTunZwilling1225.js";
const week = { monday: new Date("2026-12-21T12:00:00") }, p = (bi, d, x = {}) => ({ bi, d, baustelle: "Übungstal", funktion: "100 SI", ...x });
it("jede Schicht des Tages einmal ; ohne Funktion oder anderer Tag : nicht dabei", () => {
  expect(zuTunSachen(week, [p(1, 5), p(1, 5), p(2, 5, { baustelle: "" }), p(3, 5, { ohneFunktion: true }), p(4, 6), null, p(null, 5)], 5)).toEqual([{ id: "schicht:2026-12-21:1-5", name: "Übungstal", tag: "2026-12-26" }, { id: "schicht:2026-12-21:2-5", tag: "2026-12-26" }]);
  expect(zuTunSachen(null, [p(1, 5)], 5)).toEqual([]); expect(zuTunSachen(week, null, 5)).toEqual([]);
});
it("ein aufgeklappter Tag bleibt stehen, auch wenn sein letzter Punkt gelöst ist", () => {
  const a = { d: 5 }, b = { d: 4 }; expect(zuTunTage([a, b], { 6: false, 5: false, 3: true })).toEqual([{ d: 4, t: b }, { d: 5, t: a }, { d: 6, t: null }]); expect(zuTunTage(null, null)).toEqual([]);
});
