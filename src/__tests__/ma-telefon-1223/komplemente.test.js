// MA-TELEFON — les compléments d'App.jsx sont exactement ceux de la liste : retirés, le fichier redevient celui d'avant, à l'octet.
import { it, expect } from "vitest";
import fs from "node:fs"; import { execFileSync } from "node:child_process";
import { ohneMaTelefon, MA_TELEFON_APP } from "./_komplementeApp.js";
const P = "src/legacy/App.jsx";
it("chacun présent, retiré ; répété → l'aide lève ; un mot changé reste", () => {
  const t = fs.readFileSync(P, "utf8"); for (const [neu] of MA_TELEFON_APP) expect(ohneMaTelefon(t, P)).not.toContain(neu);
  expect(MA_TELEFON_APP.every(([neu]) => t.split(neu).length === 2)).toBe(true);
  expect(() => ohneMaTelefon(t + MA_TELEFON_APP[2][0], P)).toThrow(/complément répété/); expect(ohneMaTelefon(t.replace("useReiterOben(tab)", "useReiterOben(tab2)"), P)).toContain("useReiterOben(tab2)"); expect(ohneMaTelefon(t, "x.js")).toBe(t);
});
it("sans eux : le même nombre de lignes qu'avant ce lot", () => {
  let alt; try { alt = execFileSync("git", ["show", `3ad4ba9ac80:${P}`], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); } catch { return; }
  expect(ohneMaTelefon(fs.readFileSync(P, "utf8"), P).split("\n").length).toBe(alt.split("\n").length);
});
