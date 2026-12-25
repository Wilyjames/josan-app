// JUMEAU-3 (25.12.2026) : « Aus dem Plan ausfüllen » nahm die Schicht aus der Stadt, als wäre der Nachweis angenommen. Die Unterschrift fehlt noch, und das bleibt zu sehen.
import { expect, it } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { leereZeile } from "../../einsatzsteuerung/logic.js";
import { wochenMitLnSchirm } from "../ketteLnSchirm1223.js";

const b = emptyBlock(), z = leereZeile(); b.pers = [z];
for (const d of [0, 1, 2]) { b.titles[d] = "Probeheim"; Object.assign(b.days[d], { uhrzeit: "07:00-15:00", kunde: "Kunde", sid: `s1-x-${d}` }); z.perDay[d] = { ...z.perDay[d], funktion: "150 SA", gemeldet: "Person Eins" }; }
const W = { tag: "05.01-11.01.26", monday: "2026-01-05T11:00:00.000Z", blocks: [b] }, dok = (id, sid, unterschriften = []) => ({ id, version: 1, vorlage: "LNW-FWD", zustand: "vorbereitet", sids: [sid], unterschriften });
it("ausgefüllt, unterschrieben, angenommen : dieselbe Stunde der Kette, drei verschiedene Worte", () => {
  const t = wochenMitLnSchirm([W], { "05.01-11.01.26|0|2": { st: "geprueft" } }, null, [dok("a", "s1-x-0"), dok("b", "s1-x-1", [{ zone: "x" }])])[0].blocks[0].days;
  expect(t.slice(0, 3).map((x) => [x.ln, x.lnSchirm])).toEqual([["X", "abgeleitet"], ["X", "unterschrieben"], ["X", undefined]]); expect(b.days[0].lnSchirm).toBeUndefined();
});
