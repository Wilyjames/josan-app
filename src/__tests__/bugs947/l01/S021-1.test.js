// ============================================================
//  BUGS-947 · L01 · S021-1 — le profil Dispo arrive parfois APRES le montage
//
//  L'effet qui remplit les champs du profil ne dependait que de [em].
//  `dispoProfiles` est charge depuis le magasin : quand il arrive apres le
//  montage, les trois champs restaient VIDES — et `saveInfo` ecrivait alors
//  ces vides par-dessus le profil stocke. Le nom, le telephone et la date de
//  naissance de la personne disparaissaient parce qu'elle avait ouvert sa
//  fiche trop tot.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S021-1 · le profil Dispo arrive parfois APRES le montage", () => {
  it("l'effet ne depend plus du seul compte", () => {
    expect(APP).not.toContain("     },[em]);");
    expect(APP).toContain("     },[em,dispoProfiles&&dispoProfiles[em]]);");
  });

  it("il remplit bien les trois champs depuis le profil", () => {
    const i=APP.indexOf("useEffect(()=>{const mp=(dispoProfiles||{})[em]||{};");
    expect(i).toBeGreaterThan(-1);
    const l=APP.slice(i,APP.indexOf("\n",i));
    expect(l).toContain("setPName(mp.name||\"\")");
    expect(l).toContain("setPTel(mp.tel||\"\")");
    expect(l).toContain("setPGeb(mp.geburtstag||\"\")");
  });

  it("saveInfo est bien ce qui ecrivait les vides", () => {
    expect(APP).toContain("name:pName.trim(),tel:pTel.trim(),geburtstag:pGeb");
  });
});
