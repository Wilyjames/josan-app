// Z0 · 25.12.2026 — « Vor Ort » steht im Handy ODER auf dem Plan (state:anwesen) ; ohne den Plan hieß es « 0 von 13 », obwohl 11 da waren. Und « zu spät » fand nie jemanden.
import { it, expect } from "vitest"; import { meldungen } from "../leser/einsatz.js"; import { checkinSeit } from "../index.js";
const week = { tag: "KW51" }, e = { id: "KW51_0_2_0", week, block: 0, tag: 2, name: "Max Muster", maId: "m1", iso: "2026-12-16" };
it("das Handy zählt zuerst, sonst der Plan, nie ein anderer Name auf dem Platz", () => {
  expect(meldungen([{ ref: "KW51:0:2:m1", vorOrt: "2026-12-16T05:12:00Z" }, { ref: "", platz: e.id, name: e.name, st: "abwesend" }])(e).vorOrt).toBe("2026-12-16T05:12:00Z");
  expect(meldungen([{ ref: "", platz: e.id, name: e.name, st: "vorort", am: "2026-12-16T06:00:00Z" }])(e)).toMatchObject({ da: true, vorOrt: "2026-12-16T06:00:00Z" });
  expect(meldungen([{ ref: "", platz: e.id, name: e.name, st: "anwesend", am: "x" }])(e)).toEqual({ da: true, hand: true }); expect(meldungen([{ ref: "", platz: e.id, name: e.name, st: "abwesend" }])(e)).toEqual({ weg: true });
  expect(meldungen([{ ref: "", platz: e.id, name: "Anna Musterfrau", st: "vorort", am: "x" }])(e)).toBeNull(); expect(meldungen([])(e)).toBeNull(); expect(meldungen(null)(e)).toBeNull();
});
it("gelesen wird ab dem Anfang der gesagten Zeit", () => { const w = { heute: "2026-12-24", woche: { montag: "2026-12-21" } };
  expect(checkinSeit({ ...w, genannt: "tag", tag: "2026-12-22" })).toBe("2026-12-22"); expect(checkinSeit(w)).toBe("2026-12-21"); expect(checkinSeit({ ...w, genannt: "woche", woche: { montag: "2026-12-14" } })).toBe("2026-12-14"); expect(checkinSeit({ ...w, genannt: "monat", monat: "2026-11" })).toBe("2026-11-01"); });
