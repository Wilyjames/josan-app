// 24.12.2026 (Z5, essai MA-RECETTE) — krank aujourd'hui : ni « Ich komme? » pour ce jour, ni la Schicht dans « Weitere Schichten », ni son Einweisung.
import { expect, it } from "vitest";
import { buildAbsences } from "../../../lib/woche.js";
import { fahrtenOhneAbwesenheit as F, mappeOhneAbwesenheit as M } from "../ohneAbwesenheit.js";

const N = "Probe Eins", krank = (x = {}) => buildAbsences([{ typ: "krank", name: N, von: "2026-12-24", bis: "2026-12-24", status: "genehmigt", ...x }]);
const s = (id, tag) => ({ einsatz: { id, monday: new Date(2026, 11, 21), tag } }), mappe = { gelesen: true, schichten: [s("do", 3), s("fr", 4)] };
const fg = [{ id: "a", datum: "2026-12-24" }, { id: "b", datum: "2026-12-25T00:00:00" }];

it("le jour d'absence sort, les autres restent", () => {
  expect(M(mappe, krank(), N)).toEqual({ gelesen: true, schichten: [mappe.schichten[1]] });
  expect(F(fg, krank(), N).map((f) => f.id)).toEqual(["b"]);
});
it("une autre personne, un refus, ou les Anträge pas lus : rien ne change", () => {
  for (const abs of [krank({ name: "Probe Zwei" }), krank({ status: "abgelehnt" }), null]) { expect(M(mappe, abs, N)).toBe(mappe); expect(F(fg, abs, N)).toEqual(fg); }
  expect(M(null, krank(), N)).toBeNull(); expect(F(null, krank(), N)).toEqual([]); expect(F([{ id: "x" }], krank(), N)).toHaveLength(1);
});
