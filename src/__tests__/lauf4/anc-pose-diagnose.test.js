// ============================================================
//  LAUF 4 · ANC · diagnose : restauration d'avant reset, lese-umschalter (racine non posée, décision A)
//
//  Banc de pose : chaque ancre que le Drehbuch lit et que l'app ne portait
//  pas est posée sur l'élément que le geste désigne (la racine de l'écran
//  pour une lecture d'écran, le bouton du geste pour une action). Le banc
//  lit la SOURCE du composant : l'ancre y est écrite UNE fois, dans le bon
//  composant, et la balise qui la porte est bien celle du geste (marque).
//  Rouge à 8da506a72 (ancre absente), vert après la pose.
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const CAS = [
  {
    "datei": "src/modules/diagnose/components/DiagnoseView.jsx",
    "anker": "master-backup-rueckgaengig",
    "composant": "DiagnoseView",
    "balise": "<button",
    "marque": "onClick={resetBackupLaden}"
  },
  {
    "datei": "src/modules/diagnose/components/DiagnoseView.jsx",
    "anker": "master-lese-umschalter",
    "composant": "DiagnoseView",
    "balise": "<button",
    "fenetre": 1,
    "marque": "Lese-Umschalter (Team) anzeigen"
  }
];

function composantAvant(Z, i) {
  for (let k = i; k >= 0; k--) {
    const m = /^(?:export )?(?:default )?function ([A-Za-z0-9_]+)/.exec(Z[k]);
    if (m) return m[1];
  }
  return null;
}

describe("ANC · diagnose : restauration d'avant reset, lese-umschalter (racine non posée, décision A)", () => {
  for (const c of CAS) {
    it(`${c.anker} : posée une fois, dans ${c.composant}, sur l'élément du geste`, () => {
      const Z = readFileSync(resolve(process.cwd(), c.datei), "utf8").split("\n");
      const lignes = Z.map((l, i) => (l.includes(`data-anker="${c.anker}"`) ? i : -1)).filter((i) => i >= 0);
      expect(lignes.length).toBe(c.fois || 1);
      for (const i of lignes) {
        expect(composantAvant(Z, i)).toBe(c.composant);
        expect(Z[i]).toContain(c.balise);
        expect(Z.slice(i, i + (c.fenetre || 1) + 1).join("\n")).toContain(c.marque);
      }
    });
  }
});
