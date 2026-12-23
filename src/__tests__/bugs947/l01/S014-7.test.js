// ============================================================
//  BUGS-947 · L01 · S014-7 — LE DERNIER CHANGEMENT DU PLAN RESTAIT
//  NON DERIVE JUSQU'AU SUIVANT.
//
//  Le dérivateur du plan (planFolger) part 2 s après un changement. S'il
//  tourne déjà, l'ancien code faisait `if(planFolgerLauf.current)return;`
//  — et `finally()` ne replanifiait rien. Le changement qui avait réveillé
//  le minuteur pendant un tour en cours était donc PERDU : rien ne le
//  dérivait, jusqu'à ce qu'un changement suivant relance un tour. Sur le
//  dernier changement d'une séance, « suivant » n'arrive jamais.
//
//  Le tour qui ne peut pas démarrer pose un drapeau d'attente ; celui qui
//  finit le lit et relance, par un compteur qui est dans les dépendances
//  de l'effet — donc un vrai tour neuf, sur les données du moment, pas un
//  rappel de la fermeture périmée.
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S014-7 · un tour saute se rattrape", () => {
  it("le refus pose un drapeau au lieu de jeter le changement", () => {
    expect(APP).not.toContain("      if(planFolgerLauf.current)return;");
    expect(APP).toContain("      if(planFolgerLauf.current){planFolgerWartet.current=true;return;}");
  });

  it("le tour qui finit relance quand le drapeau est pose", () => {
    expect(APP).toContain('.finally(()=>{planFolgerLauf.current=false;if(planFolgerWartet.current){planFolgerWartet.current=false;setPlanFolgerAnstoss(x=>x+1);}});');
  });

  it("le drapeau se BAISSE avant la relance : pas de tour en boucle", () => {
    const i = APP.indexOf("if(planFolgerWartet.current){");
    const bout = koerperAb(APP, i);
    expect(bout.indexOf("planFolgerWartet.current=false")).toBeLessThan(bout.indexOf("setPlanFolgerAnstoss"));
  });

  it("le compteur est bien dans les dependances de l'effet", () => {
    expect(APP).toContain("},[account,session&&session.role,session&&session.drole,data&&data.weeks,data&&data.stammdaten,planFolgerAnstoss,automatik]);");
    expect(APP).toContain("const[planFolgerAnstoss,setPlanFolgerAnstoss]=useState(0);");
  });

  it("le compteur passe par setState, donc l'effet rejoue sur les donnees du MOMENT", () => {
    // `setPlanFolgerAnstoss(x=>x+1)` : setState de React, pas un enveloppeur
    // a miroir — la forme fonctionnelle y est legitime.
    expect(APP).toContain("setPlanFolgerAnstoss(x=>x+1)");
  });
});
