// M22 (MA-C2, 08.11, refait après ld59) : ma-c2-host.css ne porte plus aucun px brut — l'échelle de la maison (--sp-*, --r-*) ou calc()
// de ces jetons ; AUCUN jeton privé --mx-px-* (le banc le REFUSE). Tolérés et documentés : conditions @media / @container, commentaires, 0px.
// Mutant : un px brut → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";

const CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ma-einreichen/ma-c2-host.css"), "utf8");
const pxBrut = (sheet) => sheet
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/@(?:media|container)\s*\([^)]*\)/g, "@cond")
  .match(/(?<![\w-])\d*\.?\d+px/g)?.filter((x) => x !== "0px") || [];   // toléré : 0px (fallback d'env())
const fassade = (sheet) => /--mx-px-/.test(sheet);

describe("Einreichen-Hôte · 0 px brut", () => {
  it("ma-c2-host.css : aucun px hors jetons, conditions et commentaires", () => {
    expect(pxBrut(CSS)).toEqual([]);
    expect(fassade(CSS)).toBe(false);
    expect(CSS).toMatch(/var\(--sp-2\)/);
  });
  it("mutant : un px brut glissé → ROUGE", () => {
    expect(pxBrut(CSS + ".maapp .ma-c2-hote .mx-info{gap:8px}")).toEqual(["8px"]);
    expect(pxBrut(CSS.replace("calc(var(--sp-4) + var(--sp-1)/2)", "18px"))).toEqual(["18px"]);
    expect(pxBrut(".maapp{--mx-px-8:8px}")).toEqual(["8px"]);
    expect(pxBrut(CSS.replace("0 0 0 calc(var(--sp-1)*.375) color-mix", "0 0 0 1px color-mix"))).toEqual(["1px"]);   // le trait 1px n'est plus toléré
    expect(fassade(".maapp{--mx-px-8:8px}" + CSS)).toBe(true);     // la façade est refusée
  });
  // Décision B (08.11) : plus aucun style en ligne dans les écrans Einreichen / Suche (ni --c / --c-s, ni position fixed) :
  // des classes (.mx-c2-<ton>, .ma-c2-fix) portent les jetons.
  const jsxDe = (dir) => fs.readdirSync(path.resolve(process.cwd(), dir)).filter((n) => n.endsWith(".jsx")).map((n) => [dir + "/" + n, fs.readFileSync(path.resolve(process.cwd(), dir, n), "utf8")]);
  const stileInline = (src) => src.match(/style=\{\{[^}]*\}\}/g) || [];
  const FILES = [...jsxDe("src/modules/ma-einreichen"), ...jsxDe("src/modules/ma-suche")];
  it("0 style en ligne dans ma-einreichen et ma-suche", () => {
    expect(FILES.length).toBeGreaterThanOrEqual(5);
    expect(FILES.flatMap(([f, src]) => stileInline(src).map((x) => f + " " + x))).toEqual([]);
  });
  it("les 6 tons et le cadre fixe existent dans la feuille", () => {
    for (const t of ["info", "warn", "gefahr", "ok", "lila", "body"]) expect(CSS).toMatch(new RegExp(`\\.mx-c2-${t}\\{--c:var\\(--[\\w-]+\\);--c-s:var\\(--[\\w-]+\\)\\}`));
    expect(CSS).toMatch(/\.ma-c2-fix\{position:fixed/);
  });
  it("mutant : un style en ligne --c glissé → ROUGE", () => {
    const [, src] = FILES[0];
    expect(stileInline(src + '<div style={{"--c": "var(--st-ok)"}} />')).toHaveLength(1);
    const antrag = FILES.find(([f]) => f.endsWith("MaC2EinreichenBlatt.jsx"))[1];
    expect(stileInline(antrag.replace('className="ma-c2-hote ma-c2-fix"', 'className="ma-c2-hote" style={{ position: "fixed", inset: 0 }}'))).toHaveLength(1);
  });
});
