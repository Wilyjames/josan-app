// Garde statique K-WELT-OHNE-PAIE : le Kasten ne charge jamais le vrai module de paie (ni importOriginal, ni importActual,
// ni requireActual) — ni dans _kasten-ohne-paie, ni dans un banc qui l'utilise. Contre-épreuve : le détecteur voit un exemple fautif.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { istPaie } from "../../../scripts/paie-garde.mjs";

export const VERBOTEN = /\b(importOriginal|importActual|requireActual)\b/;
const IST_PAIE = (p) => istPaie(p) || /lohn/i.test(p);   // chemin ENTIER, testé AVANT toute lecture (woche.js, AbwesenheitenView.jsx, vertretungQuelle.js : istPaie)
const racine = path.resolve(__dirname, "../../..");
const dateien = () => execFileSync("git", ["ls-files", "--", "src"], { cwd: racine, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n")
  .filter((f) => /\.(jsx?|mjs)$/.test(f) && !IST_PAIE(f) && !f.endsWith("garde-statique.test.js"));
const nutzer = () => dateien().filter((f) => f.includes("_kasten-ohne-paie/") || /_kasten-ohne-paie\/(alle|kasten)\.js/.test(fs.readFileSync(path.join(racine, f), "utf8")));

describe("Kasten ohne Paie · garde statique", () => {
  it("contre-épreuve : le détecteur voit importActual / importOriginal / requireActual", () => {
    for (const s of ["await vi.importActual('x')", "(o) => importOriginal()", "vi.requireActual(m)"]) expect(VERBOTEN.test(s)).toBe(true);
    expect(VERBOTEN.test("vi.doMock('/x', () => ({}))")).toBe(false);
    for (const p of ["src/lib/woche.js", "src/a/bLohnC.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js"]) expect(IST_PAIE(p), p).toBe(true);
    expect(IST_PAIE("src/modules/ln/management.js")).toBe(false);
    expect(dateien().some((f) => IST_PAIE(f))).toBe(false);
  });
  it("aucun fichier du Kasten ni aucun banc qui l'utilise ne charge le vrai module", () => {
    const liste = nutzer();
    expect(liste.length).toBeGreaterThan(5);
    const faute = liste.filter((f) => VERBOTEN.test(fs.readFileSync(path.join(racine, f), "utf8")));
    expect(faute).toEqual([]);
  });
});
