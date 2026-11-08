// M22 (MA-C2, 08.11) : ma-c2-host.css ne porte plus aucun px brut — jetons --mx-px-N, déclarés une fois en tête.
// Tolérés et documentés : conditions @media / @container, commentaires, « 0px » de env(). Mutant : un px brut → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ma-einreichen/ma-c2-host.css"), "utf8");
const pxBrut = (sheet) => sheet
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/@(?:media|container)\s*\([^)]*\)/g, "@cond")
  .replace(/--mx-px-[\w-]+:\s*[\d.]+px/g, "")
  .match(/(?<![\w-])\d*\.?\d+px/g)?.filter((x) => x !== "0px") || [];

describe("Einreichen-Hôte · 0 px brut", () => {
  it("ma-c2-host.css : aucun px hors jetons, conditions et commentaires", () => {
    expect(pxBrut(CSS)).toEqual([]);
    expect(CSS).toMatch(/--mx-px-8:8px/);
  });
  it("mutant : un px brut glissé → ROUGE", () => {
    expect(pxBrut(CSS + ".maapp .ma-c2-hote .mx-info{gap:8px}")).toEqual(["8px"]);
    expect(pxBrut(CSS.replace("var(--mx-px-18)", "18px"))).toEqual(["18px"]);
  });
});
