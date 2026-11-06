// ============================================================
//  LAUF 4 · ANC · lohn : Monat prüfen (Büro), Klärung anlegen/geklärt (barre des exports non posée)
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
    "datei": "src/modules/lohn/components/BueroTab.jsx",
    "anker": "lohn-buero-pruefen",
    "composant": "BueroTab",
    "balise": "<button",
    "fenetre": 1,
    "marque": "bueroRepository.monatPruefen"
  },
  {
    "datei": "src/modules/lohn/components/KlaerungTab.jsx",
    "anker": "lohn-klaerung-anlegen",
    "composant": "KlaerungTab",
    "balise": "<button",
    "fenetre": 2,
    "marque": "Fall anlegen"
  },
  {
    "datei": "src/modules/lohn/components/KlaerungTab.jsx",
    "anker": "lohn-klaerung-geklaert",
    "composant": "KlaerungTab",
    "balise": "<button",
    "fenetre": 1,
    "marque": "lohnKlaerungRepository.geklaert"
  }
];

function composantAvant(Z, i) {
  for (let k = i; k >= 0; k--) {
    const m = /^(?:export )?(?:default )?function ([A-Za-z0-9_]+)/.exec(Z[k]);
    if (m) return m[1];
  }
  return null;
}

describe("ANC · lohn : Monat prüfen (Büro), Klärung anlegen/geklärt (barre des exports non posée)", () => {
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
