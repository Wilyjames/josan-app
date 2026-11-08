import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { buendelAusHtml, laufendesBuendel, istVeraltet } from "../versionsWache.js";

describe("04.11 · Versionswache — eine Seite aus dem Cache bleibt nicht alt", () => {
  it("liest das Einstiegsbündel aus dem HTML des Servers", () => {
    expect(buendelAusHtml('<script type="module" crossorigin src="/assets/index-Czu2skMf.js"></script>')).toBe("/assets/index-Czu2skMf.js");
    expect(buendelAusHtml("<html></html>")).toBe(null);
  });
  it("liest das laufende Bündel aus dem Dokument", () => {
    const doc = { querySelectorAll: () => [{ getAttribute: () => "/assets/vendor-x.js" }, { getAttribute: () => "/assets/index-RMSZ7Uir.js" }] };
    expect(laufendesBuendel(doc)).toBe("/assets/index-RMSZ7Uir.js");
  });
  it("veraltet nur, wenn beide bekannt und verschieden", () => {
    expect(istVeraltet("/assets/index-A.js", "/assets/index-B.js")).toBe(true);
    expect(istVeraltet("/assets/index-A.js", "/assets/index-A.js")).toBe(false);
    expect(istVeraltet(null, "/assets/index-B.js")).toBe(false);
    expect(istVeraltet("/assets/index-A.js", null)).toBe(false);
  });
  it("der Worker lässt die Frage der Wache durch, main.jsx schaltet sie in Produktion ein", () => {
    expect(readFileSync("public/sw.js", "utf8")).toMatch(/searchParams\.has\("frisch"\)\) return;/);
    expect(readFileSync("src/main.jsx", "utf8")).toMatch(/installiereVersionswache\(\)/);
  });
});
