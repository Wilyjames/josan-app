// Train 37 (13.11.2026, M2.t34-a) : MAX_ASSETS 140 (public/sw.js) tenu SANS monter la borne.
// Deux feuilles, seules dans leur morceau, créaient chacune un .css de plus dans dist/assets
// (ProjekteBereich.css, geteilt-spaet.css : build d7dc5a45d4 = 142). Elles sont posées dans <head>
// par stilEinsetzen() (src/lib/stilEinsetzen.js), lues en chaîne par `?inline` ; les .css restent la source.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { stilEinsetzen } from "../../lib/stilEinsetzen.js";

const lesen = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const P = "src/modules/projekte/components/";

function fauxDoc() {
  const kinder = [];
  return { kinder, head: { appendChild: (e) => kinder.push(e) }, createElement: (t) => ({ tag: t }), getElementById: (id) => kinder.find((e) => e.id === id) || null };
}

describe("feuilles posées dans <head>, pas un .css de plus dans dist/assets", () => {
  it("stilEinsetzen pose la feuille une seule fois, et rien sans document ni chaîne", () => {
    const d = fauxDoc();
    expect(stilEinsetzen("x", ".a{color:red}", d)).toBe(true);
    expect(stilEinsetzen("x", ".a{color:red}", d)).toBe(false);
    expect(d.kinder).toHaveLength(1);
    expect(d.kinder[0]).toMatchObject({ tag: "style", id: "x", textContent: ".a{color:red}" });
    expect(stilEinsetzen("y", "", d)).toBe(false);
    expect(stilEinsetzen("z", ".b{}", null)).toBe(false);
  });

  it("aucun composant du Tracker n'importe plus tracker.css ni trackerLoseVergleich.css en fichier", () => {
    for (const f of ["TrackerCockpit.jsx", "TrackerKurve.jsx", "TrackerLos.jsx", "TrackerLoseVergleich.jsx"]) {
      const t = lesen(P + f);
      expect(t).not.toMatch(/import\s+["']\.\/tracker(LoseVergleich)?\.css["']/);
      expect(t).toContain('import "./trackerStil.js";');
    }
    const stil = lesen(P + "trackerStil.js");
    expect(stil).toContain('from "./tracker.css?inline"');
    expect(stil).toContain('from "./trackerLoseVergleich.css?inline"');
  });

  it("DatevEinstellungen ne crée plus geteilt-spaet.css : statistikZiele.css lue en chaîne", () => {
    const t = lesen("src/modules/statistik/components/DatevEinstellungen.jsx");
    expect(t).not.toMatch(/import\s+["']\.\/statistikZiele\.css["']/);
    expect(t).toContain('import "./statistikZieleStil.js";');
    expect(lesen("src/modules/statistik/components/statistikZieleStil.js")).toContain('from "./statistikZiele.css?inline"');
  });

  it("la borne ne bouge pas sans sa raison : la valeur, « même règle » et le compte des fichiers, écrits dans sw.js", () => {
    const zeile = lesen("public/sw.js").split("\n").find((z) => z.startsWith("const MAX_ASSETS = ")), n = Number(/= (\d+);/.exec(zeile)[1]);
    expect(zeile).toMatch(new RegExp(`relevée à ${n}, même règle \\((\\d+) fichiers`)); expect(Number(/même règle \((\d+) fichiers/.exec(zeile)[1])).toBeLessThan(n);   // 25.12.2026 : elle a changé trois fois dans la nuit ; le nombre copié ici ne prouvait plus rien
  });
});
