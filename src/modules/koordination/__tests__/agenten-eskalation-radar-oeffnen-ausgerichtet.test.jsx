// ============================================================
//  05.09.2026 (20 h 30) · URGENCE DE WILFRID — « dans Koordination, corrige
//  maintenant Eskalation et Radar : les « Öffnen » ne sont pas alignés ».
//
//  LA CAUSE, lue dans la feuille : la liste « ESKALATIONEN & RADAR » du
//  Koordination-Cockpit partage `.kf-item-h`, qui est `flex-wrap:wrap`. Un
//  titre long — et les alarmes du radar en ont (S74 : elles nomment leurs
//  objets) — renvoyait le bouton à la ligne : tantôt à droite du titre,
//  tantôt en dessous, tantôt à gauche. Une colonne de boutons qui zigzague.
//
//  LA RÉPARATION : la liste porte `esk-liste`, et sous ce nom l'en-tête ne se
//  plie plus — le titre se plie DANS sa colonne (`min-width:0`,
//  `overflow-wrap:anywhere`, déjà là), le bouton reste dans la sienne, à
//  droite, à la même largeur minimale sur chaque ligne. Rien n'est changé pour
//  les autres listes qui portent `.kf-item-h`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ici = dirname(fileURLToPath(import.meta.url));
const JSX = readFileSync(join(ici, "..", "components", "TeamleiterBereich.jsx"), "utf8");
const CSS = readFileSync(join(ici, "..", "..", "..", "styles.js"), "utf8");

describe("la liste Eskalationen & Radar porte son nom", () => {
  it("le bloc ESKALATIONEN & RADAR rend sa liste sous `kf-liste esk-liste`", () => {
    const i = JSX.indexOf('tt("ESKALATIONEN & RADAR")');
    expect(i, "le bloc ESKALATIONEN & RADAR a disparu").toBeGreaterThan(0);
    const bloc = JSX.slice(i, i + 1200);
    expect(bloc, "la liste des alarmes ne porte pas esk-liste").toMatch(/className="kf-liste esk-liste"/);
    // et c'est bien la liste qui porte les boutons « Öffnen »
    expect(bloc).toMatch(/tt\("Öffnen"\)/);
  });
});

describe("sous ce nom, l'en-tête ne se plie plus et le bouton garde sa colonne", () => {
  const regle = (sel) => {
    const m = CSS.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
    expect(m, `règle ${sel} absente de src/styles.js`).toBeTruthy();
    return m[1];
  };

  it("l'en-tête d'une alarme est `flex-wrap:nowrap` — le bouton ne descend plus", () => {
    expect(regle(".esk-liste .kf-item-h")).toContain("flex-wrap:nowrap");
  });

  it("le titre prend la place qui reste et se plie dans SA colonne", () => {
    const t = regle(".esk-liste .kf-item-t");
    expect(t).toContain("flex:1 1 auto");
    expect(t).toContain("min-width:0");
  });

  it("le bouton a une largeur minimale commune — la colonne est droite dans les six langues", () => {
    const b = regle(".esk-liste .kf-item-h .btn-ghost.sm");
    expect(b).toContain("flex:0 0 auto");
    expect(b).toMatch(/min-width:\d+(\.\d+)?em/);
    expect(b).toContain("white-space:nowrap");
  });

  it("la règle générale `.kf-item-h` n'a pas bougé pour les autres listes", () => {
    expect(regle(".kf-item-h")).toContain("flex-wrap:wrap");
  });
});
