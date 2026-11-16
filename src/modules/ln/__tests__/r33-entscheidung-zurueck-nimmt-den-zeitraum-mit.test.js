// R3.3 · LN-Management — akzeptieren setzt den LN-Haken auf jeden Tag des
// Zeitraums (Mo–Fr) ; Zurücknehmen, Entkoppeln und Ablehnen nahmen nur den Tag
// der Clé zurück. Di–Fr blieben « X » und lasen sich danach als « akzeptiert ».
// Und Ablehnen reichte den Tag nicht an die Monatssperre weiter.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { hakenTageZurueck } from "../management.js";

const TAG = "19.10-25.10.26";
function woche() {
  const b = emptyBlock(); b.titles[0] = "Mainz";
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-1", status: "Erfolgreich", ln: "X" };
  return { tag: TAG, monday: "2026-10-19", blocks: [b] };
}
const ZR = { von: "2026-10-19", bis: "2026-10-23" };

it("nimmt alle Tage des Zeitraums zurück, nicht nur den Tag der Clé", () => {
  const key = `${TAG}|0|0`;
  expect(hakenTageZurueck(woche(), 0, key, ZR, { [key]: { st: "abgelehnt", zeitraum: ZR } })).toEqual([0, 1, 2, 3, 4]);
});

it("lässt Tage stehen, die ein anderer akzeptierter Nachweis deckt", () => {
  const key = `${TAG}|0|0`;
  const ls = { [key]: { st: "hochgeladen", zeitraum: ZR }, [`${TAG}|0|3`]: { st: "geprueft", zeitraum: { von: "2026-10-22", bis: "2026-10-23" } } };
  expect(hakenTageZurueck(woche(), 0, key, ZR, ls)).toEqual([0, 1, 2]);
});

it("ohne Zeitraum bleibt es beim Tag der Clé", () => {
  expect(hakenTageZurueck(woche(), 0, `${TAG}|0|2`, null, {})).toEqual([2]);
});

it("der Hook nutzt die Regel bei allen drei Rücknahmen, und Ablehnen reicht den Tag an die Monatssperre", () => {
  const src = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  expect(src.match(/hakenZurueck\(e, e\.rec\)/g) || []).toHaveLength(3);
  const ab = src.slice(src.indexOf("const ablehnen = async"), src.indexOf("const monatVon"));
  expect(ab).toMatch(/lnManagementRepository\.ablehnen\(\{[\s\S]*datum: e\.dd instanceof Date \? isoDay\(e\.dd\) : null/);
  expect(ab).not.toMatch(/setHaken\(e, "ln", false\)/);
});
