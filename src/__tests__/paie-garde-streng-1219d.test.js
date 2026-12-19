// C 1219d (ordre COORD2) — gardeFsStreng : la garde des parcours de banc (PAIE_NAME /i || /(^|\/)lohn/i par NOM, avant toute lecture).
// Arbre factice (mkdtemp) : aucun fichier de paie du dépôt n'est ouvert.
import { describe, it, expect } from "vitest";
import fsRoh from "node:fs"; import os from "node:os"; import path from "node:path";
import { gardeFsStreng, istPaieStreng, istPaie, PAIE_NAME } from "../../scripts/paie-garde.mjs";
const QUELLE = "docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";

describe("gardeFsStreng", () => {
  it("① PAIE_NAME est la copie exacte de celle de d2-alt-spuren (lue comme texte, jamais de paie)", () => {
    const s = fsRoh.readFileSync(QUELLE, "utf8"); const m = s.match(/export const PAIE_NAME = (\/.*\/i);/);
    expect(m).toBeTruthy(); expect(String(PAIE_NAME)).toBe(m[1]);
  });
  it("② plus stricte que istPaie : tout ce que istPaie voit, plus les segments lohn* (toute casse)", () => {
    for (const p of ["src/lib/woche.js", "src/lib/lohnsaetze.js", "src/modules/lohn/x.js", "src/components/LohnAusgleichHinweis.jsx",
      "src/modules/zeitbefund/maLohnSicht.js", "src/__tests__/vt-lns/lohn/a.test.js", "docs/schalter/lohn-a.md", "src/x/AbwesenheitenView.jsx"]) {
      expect(istPaieStreng(p), p).toBe(true);
    }
    for (const p of ["src/lib/zeit.js", "src/modules/v2/zeit/a.js", "docs/schalter/zeit.md"]) { expect(istPaieStreng(p), p).toBe(false); expect(istPaie(p)).toBe(false); }
  });
  it("③ un parcours ne voit aucune entrée de paie ; une lecture de paie lève ; le reste passe", () => {
    const d = fsRoh.mkdtempSync(path.join(os.tmpdir(), "c1219d-"));
    fsRoh.mkdirSync(path.join(d, "Lohn-Ordner")); fsRoh.mkdirSync(path.join(d, "sub"));
    for (const f of ["ok.js", "woche.js", "lohn-x.js", "sub/LohnA.jsx", "sub/gut.js", "Lohn-Ordner/b.js"]) fsRoh.writeFileSync(path.join(d, f), "x");
    const fs = gardeFsStreng(fsRoh);
    expect(fs.readdirSync(d).sort()).toEqual(["ok.js", "sub"]);
    expect(fs.readdirSync(d, { recursive: true }).sort()).toEqual(["ok.js", "sub", "sub/gut.js"]);
    expect(fs.readdirSync(d, { recursive: true, withFileTypes: true }).map((e) => e.name).sort()).toEqual(["gut.js", "ok.js", "sub"]);
    expect(() => fs.readFileSync(path.join(d, "woche.js"), "utf8")).toThrow(/garde de paie/);
    expect(() => fs.readFileSync(path.join(d, "sub/LohnA.jsx"))).toThrow(/garde de paie/);
    expect(fs.existsSync(path.join(d, "lohn-x.js"))).toBe(false);
    expect(fs.readFileSync(path.join(d, "ok.js"), "utf8")).toBe("x");
    fsRoh.rmSync(d, { recursive: true, force: true });
  });
  it("④ contre-épreuve : sans la garde, le même parcours VOIT la paie (le test ③ prouve donc quelque chose)", () => {
    const d = fsRoh.mkdtempSync(path.join(os.tmpdir(), "c1219d-")); fsRoh.writeFileSync(path.join(d, "woche.js"), "x");
    expect(fsRoh.readdirSync(d)).toEqual(["woche.js"]); expect(gardeFsStreng(fsRoh).readdirSync(d)).toEqual([]);
    fsRoh.rmSync(d, { recursive: true, force: true });
  });
});
