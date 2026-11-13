// T18 (C) · 02:17 Berlin été comme hiver (M1.a2-gestes, 13.11) : deux réveils UTC, un seul travaille par nuit de Berlin.
import { it, expect } from "vitest";
import fs from "node:fs";
import { nachtLaeuft, berlinStunde } from "../../../workers/sicherung/src/uhr.js";

const lauf = (iso) => nachtLaeuft(new Date(iso));
const nacht = (tag) => [lauf(tag + "T00:17:00Z"), lauf(tag + "T01:17:00Z")];

it("hiver : 01:17 UTC travaille (02:17 Berlin), 00:17 UTC non", () => {
  expect(berlinStunde(new Date("2026-01-15T01:17:00Z"))).toBe(2);
  expect(nacht("2026-01-15")).toEqual([false, true]);
});
it("été : 00:17 UTC travaille (02:17 Berlin), 01:17 UTC non (03:17)", () => {
  expect(nacht("2026-07-15")).toEqual([true, false]);
});
it("dimanche de mars (29.03.2026, 02:17 n'existe pas) : une nuit quand même, à 03:17", () => {
  expect(nacht("2026-03-29")).toEqual([false, true]);
  expect(berlinStunde(new Date("2026-03-29T01:17:00Z"))).toBe(3);
});
it("dimanche d'octobre (25.10.2026, 02:17 existe deux fois) : un seul passage travaille", () => {
  expect(nacht("2026-10-25")).toEqual([true, false]);
});
it("une année entière : exactement une nuit par jour de Berlin", () => {
  let n = 0;
  for (let t = Date.parse("2026-01-01T00:17:00Z"); t < Date.parse("2027-01-01T00:17:00Z"); t += 3600 * 1000) if (nachtLaeuft(new Date(t))) n++;
  expect(n).toBe(365);
});
it("le Worker a deux crons et appelle la garde avant toute connexion", () => {
  const toml = fs.readFileSync("workers/sicherung/wrangler.toml", "utf8");
  const index = fs.readFileSync("workers/sicherung/src/index.js", "utf8");
  expect(toml).toMatch(/crons = \["17 0 \* \* \*", "17 1 \* \* \*"\]/);
  expect(index.indexOf("nachtLaeuft(")).toBeGreaterThan(-1);
  expect(index.indexOf("nachtLaeuft(")).toBeLessThan(index.indexOf("postgres(env.DB"));
});
