// C6 (zeitbefund H2) — après minuit, le Sakra d'une Nachtschicht perdait sa carte en plein poste
// (`sakraHeute` ne prenait que les Einsätze du jour calendaire). Attendu : la Schicht commencée la
// veille et pas encore finie reste la sienne ; le jour rendu est celui de la Schicht.
import { describe, it, expect, vi } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { dayDate, isoDay } from "../../lib/dates.js"; import { sakraBinIch } from "../../lib/sakraMaId.js";   // n°148 (v8f4, CTRL bz6o) : le bloc juge par sakraBinIch — la vraie fonction, clé AUS = gleicherName

const code = block("const sakraHeute=useMemo(()=>{", "},[week,eins,all,name,data]);");
function sakraHeute(jetztLokal, eins) {
  vi.useFakeTimers(); vi.setSystemTime(jetztLokal);
  const r = ausfuehren(`${code}\nreturn sakraHeute;`, { useMemo: (f) => f(), week: { monday: "2026-10-19" }, eins, all: [], name: "Test Sakra", data: { stammdaten: {} },
    dayDate, isoDay, sakraOf: () => ({ name: "Test Sakra" }), gleicherName: (a, b) => a === b, clean: (s) => String(s || "").trim(), sakraBinIch, me: null });
  vi.useRealTimers();
  return r;
}
const NACHT = { tag: 5, block: 0, baustelle: "Teststelle", von: "22:00", bis: "06:00" };   // samedi 24.10.2026
const TAG = { tag: 5, block: 1, baustelle: "Tagstelle", von: "07:00", bis: "15:00" };

describe("LOT C · C6 — la carte du Sakra tient pendant la nuit", () => {
  it("dimanche 01:00, nuit du samedi 22:00–06:00 : la carte reste, au jour de la Schicht", () => {
    expect(sakraHeute(new Date(2026, 9, 25, 1, 0), [NACHT])).toEqual({ tag: "2026-10-24", baustelle: "Teststelle" });
  });
  it("dimanche 06:30 (poste fini) ou une Schicht de jour de la veille : plus de carte", () => {
    expect(sakraHeute(new Date(2026, 9, 25, 6, 30), [NACHT])).toBe(null);
    expect(sakraHeute(new Date(2026, 9, 25, 1, 0), [TAG])).toBe(null);
  });
  it("le jour même : inchangé", () => {
    expect(sakraHeute(new Date(2026, 9, 24, 23, 0), [NACHT])).toEqual({ tag: "2026-10-24", baustelle: "Teststelle" });
    expect(sakraHeute(new Date(2026, 9, 24, 9, 0), [TAG])).toEqual({ tag: "2026-10-24", baustelle: "Tagstelle" });
  });
});
