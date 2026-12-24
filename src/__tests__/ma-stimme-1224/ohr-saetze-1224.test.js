import { it, expect } from "vitest"; import { ohrSaetze } from "../../lib/assistent/ohrSaetze1224.js";
it("das Ohr bekommt ganze Sätze mit echten Umlauten, keinen zweimal", () => {
  const l = ohrSaetze("de"); expect(l.length).toBeGreaterThan(200); expect(l.length).toBeLessThan(1000); expect(new Set(l).size).toBe(l.length);
  expect(l.filter((s) => /[*|⇢_]/u.test(s))).toEqual([]); expect(l.filter((s) => /ü/iu.test(s)).length).toBeGreaterThan(50); expect(l.some((s) => /ß/u.test(s))).toBe(true); expect(ohrSaetze("tr")).toEqual([]);
});
