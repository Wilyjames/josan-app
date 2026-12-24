// 24.12.2026 (Z5, essai MA-RECETTE) — krank aujourd'hui : ni « Ich komme? » pour ce jour, ni la Schicht dans « Weitere Schichten », ni son Einweisung.
// La Mappe vient de sakraMappe elle-même (une Schicht y porte `weekTag`, jamais `monday` : un `monday` inventé avait caché le défaut K2). DONNÉES INVENTÉES.
import { expect, it } from "vitest";
import { buildAbsences } from "../../../lib/woche.js";
import { sakraMappe } from "../../../lib/sakra-mappe.js";
import { weitereSchichten } from "../../ma-design/WeitereSchichten.jsx";
import { fahrtenOhneAbwesenheit as F, mappeOhneAbwesenheit as M } from "../ohneAbwesenheit.js";

const N = "Probe Eins", krank = (x = {}) => buildAbsences([{ typ: "krank", name: N, von: "2026-12-24", bis: "2026-12-24", status: "genehmigt", ...x }]);
const fg = [{ id: "a", datum: "2026-12-24" }, { id: "b", datum: "2026-12-25T00:00:00" }];
/** Mercredi une nuit encore en cours, jeudi 24.12. la Schicht du jour ; il est 03:00. */
const mappe = (() => {
  const block = (tag, titel, uhrzeit) => ({ titles: Array.from({ length: 7 }, (_, d) => (d === tag ? titel : "")), days: Array.from({ length: 7 }, (_, d) => (d === tag ? { uhrzeit, kunde: "Kunde Erfunden" } : {})),
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? { gemeldet: N, funktion: "150 SA" } : {})) }] });
  return sakraMappe({ weeks: [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21).toISOString(), blocks: [block(2, "BS Nacht", "22:00-06:00"), block(3, "BS Tag", "07:00-16:00")] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: N }] } }, N, { jetzt: new Date(2026, 11, 24, 3, 0) });
})();
const orte = (m) => weitereSchichten(m, null).map((s) => s.einsatz.baustelle).sort();

it("la vraie Mappe : deux Schichten, sans `monday`", () => {
  expect(orte(mappe)).toEqual(["BS Nacht", "BS Tag"]); expect(mappe.schichten.every((s) => !("monday" in s.einsatz) && s.einsatz.weekTag === "21.12-27.12.26")).toBe(true);
});
it("le jour d'absence sort, les autres restent ; la semaine se lit aussi dans l'id", () => {
  expect(orte(M(mappe, krank(), N))).toEqual(["BS Nacht"]); expect(F(fg, krank(), N).map((f) => f.id)).toEqual(["b"]);
  const nurId = { schichten: [{ einsatz: { id: "21.12-27.12.26_0_3_2", tag: 3, block: 0 } }] }; expect(M(nurId, krank(), N).schichten).toEqual([]);
});
it("une autre personne, un refus, ou les Anträge pas lus : rien ne change", () => {
  for (const abs of [krank({ name: "Probe Zwei" }), krank({ status: "abgelehnt" }), null]) { expect(M(mappe, abs, N)).toBe(mappe); expect(F(fg, abs, N)).toEqual(fg); }
  expect(M(null, krank(), N)).toBeNull(); expect(F(null, krank(), N)).toEqual([]); expect(F([{ id: "x" }], krank(), N)).toHaveLength(1);
});
