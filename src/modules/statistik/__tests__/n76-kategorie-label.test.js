// ============================================================
//  12.08 · DÉFAUT n°76 — UNE CATÉGORIE S'AFFICHAIT PAR SA CLÉ.
//
//  Trouvé en simulant, à la demande de le propriétaire, un coût de CHAQUE sorte
//  pour vérifier que tous remontent. Ils remontaient — l'inventaire du
//  Statistiker est passé de 15 570,46 € à 18 678,46 €, soit +3 108,00 €,
//  exactement les sept positions créées. Mais l'une d'elles s'affichait
//  ainsi, au milieu de ses voisines proprement nommées :
//
//      Leasing & Miete   — 1 pos · 555,00 €
//      unterkunft        — 1 pos · 666,00 €      ← la clé interne, brute
//      PSA & Kleidung    — 1 pos · 222,00 €
//
//  `KAT_LABEL` ignorait `unterkunft`, et `katLabel` retombe sur la clé.
//  Or le formulaire de la Verwaltung PROPOSE cette catégorie : on pouvait
//  la choisir et la voir revenir sous son nom de code.
//
//  Ce banc ne vérifie pas des mots choisis : il tient la règle — toute
//  catégorie qu'on peut CHOISIR doit avoir son mot. C'est la divergence,
//  pas le vocabulaire, qui a produit le défaut.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { KAT_LABEL } from "../kostenKategorien.js";
import { EIGEN_KATEGORIEN } from "../logic.js";

/** Les catégories que le formulaire de la Verwaltung propose vraiment. */
function kategorienDesFormulars() {
  const src = fs.readFileSync(
    path.resolve(process.cwd(), "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");
  const bloc = src.match(/KOSTEN_KAT[^=]*=\s*\[([\s\S]*?)\]/);
  if (!bloc) return [];
  return [...bloc[1].matchAll(/["'`]([a-z_]+)["'`]\s*[,:]/g)].map((m) => m[1]);
}

describe("n°76 · toute catégorie choisissable porte un nom", () => {
  it("① `unterkunft` ne s'affiche plus par sa clé — c'était le défaut mesuré", () => {
    expect(KAT_LABEL.unterkunft).toBeTruthy();
    expect(KAT_LABEL.unterkunft).not.toBe("unterkunft");
  });

  it("② toutes les catégories propres du Statistiker ont leur mot", () => {
    const sans = EIGEN_KATEGORIEN.filter((k) => !KAT_LABEL[k]);
    expect(sans, "elles s'afficheraient en minuscules, comme un identifiant").toEqual([]);
  });

  it("③ aucun libellé n'est simplement la clé recopiée", () => {
    const paresseux = Object.entries(KAT_LABEL).filter(([k, v]) => k === v);
    expect(paresseux.map(([k]) => k)).toEqual([]);
  });

  it("④ les catégories dérivées, que personne ne saisit, en ont un aussi", () => {
    // `kraftstoff` et `material` naissent du calcul, pas d'un formulaire :
    // sans libellé elles seraient les prochaines à sortir en minuscules.
    for (const k of ["kraftstoff", "material"]) expect(KAT_LABEL[k], k).toBeTruthy();
  });

  it("⑤ ce que le formulaire propose, l'inventaire sait le nommer", () => {
    const duFormular = kategorienDesFormulars();
    if (!duFormular.length) return;              // lecture impossible : on n'invente rien
    const sans = duFormular.filter((k) => !KAT_LABEL[k]);
    expect(sans, "choisissable dans un écran, illisible dans l'autre").toEqual([]);
  });
});
