// FIX-TANK · point 3 — les semis Tank, Material et Fuhrpark du monde palette (modules/demo/maB3Palette.js : seedTank,
// seedMaterial, le véhicule XX-JB 107 et la matrice, tous dans seedAlles) ne partent QUE de l'intérieur de la promesse
// inscrite par paletteSaatWarten (maB3/seedPalette.maB3.js). Un appel ailleurs, ou hors de la promesse, écrit ses avis
// après l'ouverture du monde : 4 bannières à ~4,3 s sur Tank, Material, Heute (mesuré, scripts/fix-tank/saat-banner.cjs).
// Mutants : un appel direct dans un autre fichier → ROUGE ; l'appel sorti de paletteSaatWarten → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const quellen = import.meta.glob(["../../**/*.js", "../../**/*.jsx", "!../../**/__tests__/**", "!../../modules/demo/maB3Palette.js"], { query: "?raw", import: "default", eager: true });
const FRAG = readFileSync(fileURLToPath(new URL("../../modules/maB3/seedPalette.maB3.js", import.meta.url)), "utf8");
const AUFRUF = /\b(seedAlles|seedTank|seedMaterial)\s*\(/;

const aufrufer = (q) => Object.entries(q).filter(([, t]) => AUFRUF.test(t)).map(([p]) => p.replace(/^\.\.\/\.\.\//, ""));
const eingewickelt = (t) => /paletteSaatWarten\(new Promise\(\(fertig\) => \{\s*setTimeout\(\(\) => import\("\.\.\/demo\/maB3Palette\.js"\)\.then\(\(m\) => m\.seedAlles\(paare\)\)[^\n]*\.finally\(fertig\), 2000\);\s*\}\)\);/.test(t);

describe("Semis Material / Fuhrpark · paletteSaatWarten", () => {
  it("un seul appelant des semis de maB3Palette : le fragment B3", () => {
    expect(aufrufer(quellen)).toEqual(["modules/maB3/seedPalette.maB3.js"]);
  });
  it("et cet appel vit dans la promesse inscrite (paletteSaatWarten … finally(fertig))", () => { expect(eingewickelt(FRAG)).toBe(true); });
  it("Mutant : seedMaterial appelé directement par un autre fragment → ROUGE", () => {
    const mut = { ...quellen, "../../modules/maDesign2/seedPalette.tank.js": quellen["../../modules/maDesign2/seedPalette.tank.js"] + "\nimport(\"../demo/maB3Palette.js\").then((m) => m.seedMaterial());\n" };
    expect(aufrufer(mut)).not.toEqual(["modules/maB3/seedPalette.maB3.js"]);
  });
  it("Mutant : l'appel sorti de paletteSaatWarten → ROUGE", () => {
    const mut = FRAG.replace("  paletteSaatWarten(new Promise((fertig) => {", "  (new Promise((fertig) => {");
    expect(mut).not.toBe(FRAG); expect(eingewickelt(mut)).toBe(false);
  });
});
