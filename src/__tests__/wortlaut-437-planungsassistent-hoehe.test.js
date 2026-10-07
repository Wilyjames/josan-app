// ============================================================
//  WORTLAUT 437 (07.10.2026, Wilfrid) : « le plannungsassistant ne doit pas
//  etre long en fonction des données.il doit avoir une taille normal..pour
//  resoudre le probleme on peut scroller...faut pas que les infos le rende
//  extrement long ».
//
//  Le banc garde la forme, pas le pixel : le corps du panneau porte une
//  hauteur maximale et un defilement vertical propre, et l en-tete vit hors
//  du corps (il ne defile pas avec la liste).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { css } from "../styles.js";

const PANEL = fs.readFileSync(path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx"), "utf8");

describe("Wortlaut 437 · le Planungsassistent a une hauteur normale", () => {
  it("au bureau, le corps du panneau est borne et defile a l interieur", () => {
    const bloc = css.match(/@media \(min-width:621px\)\{\s*\.pa2-koerper\{[^}]*\}/g) || [];
    expect(bloc.length, "aucune regle .pa2-koerper sous min-width:621px").toBeGreaterThan(0);
    const derniere = bloc[bloc.length - 1];
    expect(derniere).toMatch(/max-height:min\(\d+vh,\d+px\)/);
    expect(derniere).toMatch(/overflow-y:auto/);
  });

  it("l en-tete vit hors du corps : il reste visible quand la liste defile", () => {
    const iKopf = PANEL.indexOf('className="pa2-kopf"');
    // 08.10 (444) : le corps porte desormais une classe composee
    // (className={"pa2-koerper"...}) ; le banc lit l ouverture des deux formes.
    const m = PANEL.match(/className=\{?"pa2-koerper/);
    const iKoerper = m ? m.index : -1;
    expect(iKopf).toBeGreaterThan(-1);
    expect(iKoerper).toBeGreaterThan(iKopf);
  });

  it("au telephone, le tiroir garde sa propre hauteur et son defilement", () => {
    expect(css).toMatch(/\.pa2-koerper\.pa2-auf\{[^}]*max-height:86vh;overflow-y:auto/);
    // et aucune regle de bureau ne vient apres lui hors media pour l ecraser
    const nackt = css.match(/\n\.pa2-koerper\{[^}]*max-height[^}]*\}/g) || [];
    expect(nackt).toEqual([]);
  });
});
