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
//  LE REMEDE A CHANGE, L INVARIANT NON (30.09 au soir). Ce banc gardait le
//  premier remede : vider le haut du voile et rendre l espace au panneau. La
//  fenetre voisine a livre l autre (000ee400, fusion 4b99ac8e) et c est LUI
//  qui est dans la feuille : l air reste sur le voile mais il porte un nom
//  (`--voile-luft`), et l en-tete se decale de `-(--voile-luft)` pour se
//  coller au bord malgre lui ; le pied de la Checkliste fait l inverse en
//  bas. Garder la mesure de l ancien remede, c etait mesurer une feuille qui
//  n existe plus et rougir sur un defaut deja ferme.
//
//  CE QUE CE BANC GARDE, ET QUI NE DEPEND D AUCUN DES DEUX REMEDES : LA
//  BANDE. L air du voile plus le decalage du collant doit valoir ZERO ; en
//  dessous, rien ne peut defiler au-dessus de l en-tete ni sous le pied. Le
//  banc p2.phasec-premium mesure la meme bande a 375 et 1280 px ; celui-ci
//  garde les TROIS largeurs de son origine et ajoute donc la tablette
//  (768 px), que l autre ne voit pas, et il verifie qu a cette largeur c est
//  encore la regle de bureau qui gagne.
//
//  UN BANC N EST PAS UN NAVIGATEUR. Le resolveur hors ligne dit quelle regle
//  GAGNE, pas ou le pixel tombe : la peinture se verifie par la recette du
//  registre. Le temoin positif rejoue la feuille d avant et prouve que le
//  calcul sait encore TROUVER une bande quand il y en a une.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const res = resolveur(css);
const el = (tag, ...classes) => ({ tag, classes, attrs: {}, etat: [] });
const HTML = el("html");
const INHALT = { tag: "main", classes: ["content"], attrs: {}, etat: [] };
const VOILE = [HTML, INHALT, el("div", "phc-voile")];

/** Les trois largeurs de l origine : bureau, tablette, telephone. */
const BREITEN = [1280, 768, 375];
/** Les quatre panneaux de la phase C, par leur prefixe de classe. */
const PANEELE = ["akt", "dka", "ckl", "kvb"];

const OBEN = /^calc\(var\(--voile-luft, 0px\) \* -1\)$/;
const UNTEN = /^calc\(\(var\(--voile-luft, 0px\) \+ var\(--sicher-unten\)\) \* -1\)$/;
const NULL_PX = /^0(px)?$/;

/** Deroule un `var(--x)` jusqu a sa valeur en px, sinon `NaN`. */
function pxVon(Rx, brut) {
  let v = String(brut || "").trim();
  for (let i = 0; i < 8 && /^var\(--[\w-]+\)$/.test(v); i++) {
    v = String(Rx.jeton(/^var\((--[\w-]+)\)$/.exec(v)[1], "hell") || "").trim();
  }
  const n = /^(-?\d+(?:\.\d+)?)px$/.exec(v);
  return n ? Number(n[1]) : NaN;
}

/** L air du voile a cette largeur, en px. */
function luftVon(Rx, breite) {
  const m = Rx.rechnen(VOILE, { thema: "hell", breite });
  const g = m.get("--voile-luft");
  return g ? pxVon(Rx, g.wert) : NaN;
}

/** La bande qui reste AU-DESSUS de l en-tete colle de `p`, en px. */
function bandeOben(Rx, breite, p) {
  const luft = luftVon(Rx, breite);
  const m = Rx.rechnen([HTML, INHALT, el("div", "phc-voile"), el("div", "phc-panel"),
    el("section", p), el("header", p + "-kopf")], { thema: "hell", breite });
  const top = String(Rx.wert(m, "top", "hell") || "").trim();
  return luft + (NULL_PX.test(top) ? 0 : OBEN.test(top) ? -luft : NaN);
}

/** La bande qui reste SOUS le pied colle de la Checkliste, en px. */
function bandeUnten(Rx, breite) {
  const luft = luftVon(Rx, breite);
  const m = Rx.rechnen([HTML, INHALT, el("div", "phc-voile"), el("div", "phc-panel"),
    el("section", "ckl"), el("div", "ckl-akt")], { thema: "hell", breite });
  const bottom = String(Rx.wert(m, "bottom", "hell") || "").trim();
  return luft + (NULL_PX.test(bottom) ? 0 : UNTEN.test(bottom) ? -luft : NaN);
}

describe("Le voile ne pousse plus l en-tete collant vers le bas", () => {
  for (const breite of BREITEN) {
    it(`a ${breite} px, l air du voile porte un nom et son rembourrage le CITE`, () => {
      // Sans le nom, le decalage du collant serait une constante recopiee, et
      // la premiere fois qu on change l air du voile la bande reviendrait.
      const luft = luftVon(res, breite);
      expect(luft, "l air du voile est mesurable").not.toBeNaN();
      expect(luft, "et il n est pas nul, sinon la carte collerait au bord").toBeGreaterThan(0);
      const m = res.rechnen(VOILE, { thema: "hell", breite });
      expect(res.wert(m, "padding-top", "hell"), "haut")
        .toBe("calc(var(--voile-luft) + var(--sicher-oben))");
      expect(res.wert(m, "padding-bottom", "hell"), "bas")
        .toBe("calc(var(--voile-luft) + var(--sicher-unten))");
    });

    it(`a ${breite} px, AUCUNE bande au-dessus des quatre en-tetes colles`, () => {
      for (const p of PANEELE) {
        expect(bandeOben(res, breite, p), `.${p}-kopf a ${breite} px`).toBe(0);
      }
    });

    it(`a ${breite} px, AUCUNE bande sous le pied colle de la Checkliste`, () => {
      expect(bandeUnten(res, breite), `.ckl-akt a ${breite} px`).toBe(0);
    });

    it(`a ${breite} px, les quatre cotes du voile gardent leur zone sure`, () => {
      const m = res.rechnen(VOILE, { thema: "hell", breite });
      for (const p of ["padding-top", "padding-bottom", "padding-left", "padding-right"]) {
        const v = String(res.wert(m, p, "hell") || "");
        expect(v, `${p} a ${breite} px`).toMatch(/calc\(/);
        expect(v, `${p} doit encore porter sa zone sure`).toMatch(/--sicher-/);
      }
    });
  }

  it("la tablette suit encore la regle de BUREAU : le telephone commence a 430 px", () => {
    // La largeur du milieu est celle que p2.phasec-premium ne voit pas. Si un
    // jour la coupure remontait au-dessus de 768 px, la tablette prendrait
    // l air du telephone sans que personne ne l ait decide : ce banc le dit.
    expect(luftVon(res, 768), "768 px").toBe(luftVon(res, 1280));
    expect(luftVon(res, 375), "375 px a son propre air").not.toBe(luftVon(res, 1280));
  });

  it("TEMOIN POSITIF — la feuille d avant (top 0, bottom 0) rend la bande mesuree", () => {
    // Sans lui, les cas ci-dessus passeraient si le calcul ne trouvait
    // simplement rien : `0` par absence n est pas une preuve (n°450).
    const avant = css
      .split("top:calc(var(--voile-luft, 0px) * -1)").join("top:0")
      .split("bottom:calc((var(--voile-luft, 0px) + var(--sicher-unten)) * -1)").join("bottom:0");
    expect(avant, "la feuille d avant se reconstruit").not.toBe(css);
    const R0 = resolveur(avant);
    for (const breite of BREITEN) {
      const attendu = luftVon(R0, breite);
      expect(attendu, `l air a ${breite} px`).toBeGreaterThan(0);
      for (const p of PANEELE) {
        expect(bandeOben(R0, breite, p), `.${p}-kopf a ${breite} px`).toBe(attendu);
      }
      expect(bandeUnten(R0, breite), `.ckl-akt a ${breite} px`).toBe(attendu);
    }
  });

  it("TEMOIN POSITIF — le resolveur voit bien CETTE feuille et CES selecteurs", () => {
    const m = res.rechnen(VOILE, { thema: "hell", breite: 375 });
    expect(res.wert(m, "position", "hell"), "le voile est bien fixed").toBe("fixed");
    expect(res.wert(m, "overflow-y", "hell"), "et c est bien LUI qui defile").toBe("auto");
    expect(res.durch(m, "padding-top"), "la regle gagnante se nomme").toContain(".phc-voile");
  });

  it("TEMOIN NEGATIF — une classe inventee ne gagne rien", () => {
    const m = res.rechnen([HTML, INHALT, el("div", "phc-voile-qui-nexiste-pas-30-09")], { thema: "hell", breite: 375 });
    expect(res.wert(m, "overflow-y", "hell")).toBeNull();
  });
});
