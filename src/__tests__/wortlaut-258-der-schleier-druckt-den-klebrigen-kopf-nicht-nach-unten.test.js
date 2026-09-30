// ============================================================
//  LE VOILE POUSSAIT L EN-TETE COLLANT VERS LE BAS (Nachtrag du 30.09, 08h12).
//
//  MESURE AU NAVIGATEUR par la fenetre voisine : « `.phc-voile` a un
//  rembourrage haut de 24 px ; l en-tete collant `.ckl-kopf` (sticky, top 0)
//  se fixe a 24 px et le contenu defile dans la bande au-dessus ».
//
//  LA CAUSE. `.phc-voile` EST le conteneur de defilement (overflow-y:auto).
//  Un rembourrage pose SUR LUI ne defile pas : il reste au-dessus de la zone
//  ou l en-tete peut se coller, et les premieres lignes de la carte passent
//  A NU dans cette bande, par-dessus leur propre en-tete.
//
//  LE REMEDE, et ce que ce banc garde : le haut du voile ne vaut plus que la
//  zone sure de l appareil ; l espace passe au PANNEAU, donc il defile avec
//  le contenu. Les trois autres cotes ne bougent pas — un voile sans marge
//  laterale collerait la carte au bord de l ecran.
//
//  UN BANC N EST PAS UN NAVIGATEUR. Le resolveur hors ligne dit quelle regle
//  GAGNE, pas ou le pixel tombe : la peinture se verifie par la recette du
//  registre. Ce qu il mesure ici est exactement ce qui etait faux — la
//  valeur gagnante de `padding-top` sur `.phc-voile`, au bureau ET au
//  telephone, et l espace rendu au panneau.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const res = resolveur(css);
const el = (tag, classes) => ({ tag, classes, attrs: {}, etat: [] });
const VOILE = [el("body", []), el("div", ["phc-voile"])];
const PANEL = [el("body", []), el("div", ["phc-voile"]), el("div", ["phc-panel"])];
const KOPF = [...PANEL, el("div", ["ckl"]), el("div", ["ckl-kopf"])];

// La zone sure vaut zero sur un ecran qui n en a pas : c est la valeur du
// jeton, pas une supposition du banc.
const SICHER_OBEN = res.jeton("--sicher-oben");

describe("Le voile ne pousse plus l en-tete collant vers le bas", () => {
  for (const breite of [1280, 768, 375]) {
    it(`a ${breite} px, le rembourrage haut du voile vaut la seule zone sure`, () => {
      const m = res.rechnen(VOILE, { breite });
      expect(res.wert(m, "padding-top"),
        "le haut du voile ne porte plus d espace : il pousserait l en-tete collant")
        .toBe(SICHER_OBEN === null ? "var(--sicher-oben)" : SICHER_OBEN);
    });

    it(`a ${breite} px, l espace du haut est RENDU au panneau, donc il defile`, () => {
      const m = res.rechnen(PANEL, { breite });
      const mt = res.wert(m, "margin-top");
      expect(mt, "sans lui, la carte colle au bord haut de l ecran").toBeTruthy();
      expect(mt, "un zero ne rendrait rien").not.toBe("0");
    });

    it(`a ${breite} px, les trois autres cotes du voile gardent leur espace`, () => {
      const m = res.rechnen(VOILE, { breite });
      for (const p of ["padding-bottom", "padding-left", "padding-right"]) {
        const v = String(res.wert(m, p) || "");
        expect(v, `${p} a ${breite} px`).toMatch(/calc\(/);
        expect(v, `${p} doit encore porter sa zone sure`).toMatch(/--sicher-/);
      }
    });
  }

  it("l en-tete colle bien a top:0 — c est ce qui rendait le defaut visible", () => {
    const m = res.rechnen(KOPF, { breite: 375 });
    expect(res.wert(m, "position")).toBe("sticky");
    expect(res.px(m, "top")).toBe(0);
  });

  it("TEMOIN POSITIF — le resolveur voit bien CETTE feuille et CES selecteurs", () => {
    // Sans lui, les cas ci-dessus passeraient si le resolveur ne trouvait
    // simplement aucune regle : `null` n est pas une preuve (n°450).
    const m = res.rechnen(VOILE, { breite: 375 });
    expect(res.wert(m, "position"), "le voile est bien fixed").toBe("fixed");
    expect(res.wert(m, "overflow-y"), "et c est bien LUI qui defile").toBe("auto");
    expect(res.durch(m, "padding-top"), "la regle gagnante se nomme")
      .toContain(".phc-voile");
  });

  it("TEMOIN NEGATIF — une classe inventee ne gagne rien", () => {
    const m = res.rechnen([el("div", ["phc-voile-qui-nexiste-pas-30-09"])], { breite: 375 });
    expect(res.wert(m, "overflow-y")).toBeNull();
  });
});
