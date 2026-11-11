// HOTFIX-ECRANS-MA (11.11.2026) — le banc STATIQUE de ce que l'instrument des écrans (HOTFIX-ECRANS-MA/outils/ecrans-ma.mjs)
// a mesuré rouge côté Mitarbeiter sur tablette / iPad. La preuve au vrai navigateur reste l'instrument (31 tailles) ; ce banc
// garde les règles en place dans la suite rapide.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const racine = path.resolve(__dirname, "../../../..");
const lies = (f) => fs.readFileSync(path.join(racine, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("HOTFIX-ECRANS-MA · tablettes et iPad", () => {
  it("MA-B1 · Team au doigt (≥ 1024 px, sans survol) : le menu de gauche reste posé, la colonne lui garde sa largeur", () => {
    const c = lies("src/modules/maTabbar/maquette-tabbar.css");
    const m = /@media \(min-width:1024px\) and \(hover:none\)\{([\s\S]*?)\n\}/.exec(c);
    expect(m, "bloc (hover:none) absent").toBeTruthy();
    expect(m[1]).toMatch(/\.maapp:has\(\.mx-team-dk\) > \.mx-side\{transform:none/);
    expect(m[1]).toMatch(/\.maapp:has\(> \.mx-side\):has\(\.mx-team-dk\)\{padding-left:calc\(232px/);
    // et il vient APRÈS le retrait du 09.11 (même spécificité : l'ordre décide)
    expect(c.indexOf("(hover:none)")).toBeGreaterThan(c.indexOf("translateX(calc(-100% + var(--sp-1)))"));
  });
  it("MA-G1 · aucune hauteur en vh sans sa reprise en dvh dans les feuilles du Mitarbeiter (barre de Safari sur iPad/iPhone)", () => {
    const fichiers = ["src/modules/maTeamB1/team-b1.css", "src/modules/maHeute/stil.js", "src/modules/ma-design/ma-shell.css"];
    for (const f of fichiers) {
      const c = lies(f);
      for (const r of c.matchAll(/(^|[;{])((?:min-|max-)?height):\s*([0-9.]+)vh/g)) {
        const reste = c.slice(r.index, c.indexOf("}", r.index));
        expect(reste, `${f} : ${r[2]}:${r[3]}vh sans ${r[3]}dvh`).toMatch(new RegExp(`${r[2]}:\\s*${r[3]}dvh`));
      }
    }
  });
  it("MA-G2 · au doigt, toute saisie de .maapp a au moins 16 px (Safari ne zoome plus) ; feuille importée par ma-stil.js", () => {
    const c = lies("src/modules/ma-design/ma-responsiv.css");
    expect(c).toMatch(/@media \(pointer:coarse\)\{\s*\.maapp :is\(input[^{]*textarea,select\)\{font-size:max\(16px,1em\)\}/);
    expect(lies("src/modules/ma-design/ma-stil.js")).toMatch(/import "\.\/ma-responsiv\.css";/);
  });
});
