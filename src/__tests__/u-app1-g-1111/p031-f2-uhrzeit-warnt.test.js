// u-app1-g (11.11) — 031-F2 / P061-2 / P091-4, part ÉCRAN (correctif Lot C b58cf86fc7) : le champ Uhrzeit du Kasten
// n'avertissait que sur la FORME (\d{1,2}:\d{2}) : « 07:00-15:75 », « 25:99-30:00 » passaient sans un mot.
// Attendu : une heure impossible ou une durée nulle avertit ; 24:00 reste une fin ; le tiret long vaut un tiret.
// L'écran avertit seulement : la paie (src/lib/lohn.js, echteUhrzeit) est la FAUTE de A.chef-lib. Rouge sur la prod 32c.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const z = APP.filter((l) => l.includes("{(()=>{const ok=!clean(D.uhrzeit)||"));
const ausdruck = z[0].slice(z[0].indexOf("const ok=") + "const ok=".length, z[0].indexOf(";", z[0].indexOf(".test(D.uhrzeit") > 0 ? z[0].indexOf(".test(D.uhrzeit") : z[0].indexOf("exec(D.uhrzeit")));
const ok = (u) => new Function("clean", "D", `return (${ausdruck});`)((x) => String(x || "").trim(), { uhrzeit: u });

describe("u-app1-g · 031-F2 — le champ Uhrzeit avertit pour une heure impossible", () => {
  it("une seule ligne porte le contrôle", () => { expect(z).toHaveLength(1); });
  it("impossible : 07:00-15:75, 07:61-15:00, 25:00-30:00, 07:00-07:00 → avertit", () => {
    for (const u of ["07:00-15:75", "07:61-15:00", "25:00-30:00", "07:00-07:00", "07:00-24:30"]) expect(ok(u), u).toBe(false);
  });
  it("juste : vide, 07:00-15:00, 22:00-24:00, 07.00-15.30, tiret long → pas d'avertissement", () => {
    for (const u of ["", "07:00-15:00", "22:00-24:00", "07.00-15.30", "07:00 – 15:00", "20:00-04:30"]) expect(ok(u), u).toBe(true);
  });
});
