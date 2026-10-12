// ============================================================
//  LAUF 4 · PHASE D · SOMBRE, VAGUE 1 — 76 occurrences, une doctrine.
//
//  Instruites par `scripts/lauf4-m6/instruire-groupes.mjs`, qui remonte le
//  fond PEINT avant de calculer (la mesure de M3 rend rgba(0, 0, 0, 0) pour
//  le fond, donc ses ratios ne se reprennent pas tels quels) :
//    · .psa-fn           48x   1,06 en sombre   #1A2738 sur #1B222D
//    · .gf-kachel-haupt  16x   1,15 en sombre   #1A2738 sur #151B24
//    · .lnp-hinweis      12x   2,72 en sombre   #5F656F sur #1B222D
//
//  UNE SEULE CAUSE : une couleur de la palette écrite dans la règle au lieu
//  du jeton n'a pas de reprise sombre, donc en sombre elle reste la teinte du
//  clair. Pour `.lnp-hinweis`, C.slate EST la valeur claire de `--tx-muted` :
//  la même faute qu'au groupe 1 (`.sec-sub`), à ceci près qu'ici la copie est
//  la seule déclaration, donc elle se remplace par le jeton au lieu de se
//  retirer.
//
//  L'ANCRE EST FIGÉE : 69d8caceb, le commit de l'outil, qui précède celui-ci.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN, feuilleJetzt } from "./_harmonie.js";

const AVANT = "69d8caceb";
const AA = 4.5;

const CAS = {
  ".psa-fn": {
    els: [el("div", ["psa"]), el("div", ["psa-fn"])],
    fond: { hell: "#FFFFFF", dunkel: "#1B222D" }, ratioM3: 1.06, jeton: "--tx-body",
  },
  ".gf-kachel-haupt": {
    els: [el("div", ["gf-kachel"]), el("div", ["gf-kachel-haupt"])],
    fond: { hell: "#FFFFFF", dunkel: "#151B24" }, ratioM3: 1.15, jeton: "--tx-body",
  },
  ".lnp-hinweis": {
    els: [el("div", ["lnp"]), el("p", ["lnp-hinweis"])],
    fond: { hell: "#FFFFFF", dunkel: "#1B222D" }, ratioM3: 2.72, jeton: "--tx-muted",
  },
};

describe("Sombre, vague 1 — trois règles qui écrivaient la palette au lieu du jeton", () => {
  it("chacune passe AA en SOMBRE, là où elle était sous le seuil", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const [l] = await avantApres({
        pile: pile("dunkel", ...c.els), props: ["color"],
        ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
      });
      const avant = kontrast(l.vorher.wert, c.fond.dunkel);
      const apres = kontrast(l.nachher.wert, c.fond.dunkel);
      // L'écart avec M3 est toléré et dit : son fond vaut rgba(0,0,0,0), le
      // mien est remonté. Les deux chiffres disent le même fait.
      expect(Math.abs(avant - c.ratioM3), `${nom} : mon ratio (${avant.toFixed(2)}) `
        + `et celui de M3 (${c.ratioM3}) ne parlent pas du même fait`).toBeLessThan(0.3);
      expect(avant, `${nom} : l'ancien passait AA`).toBeLessThan(AA);
      expect(apres, `${nom} : le neuf ne passe pas AA`).toBeGreaterThanOrEqual(AA);
    }
  });

  it("LE CLAIR NE RÉGRESSE PAS, aux quatre largeurs", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      for (const breite of BREITEN) {
        const [l] = await avantApres({
          pile: pile("hell", ...c.els), props: ["color"],
          ctx: { thema: "hell", breite }, ref: AVANT,
        });
        expect(kontrast(l.nachher.wert, c.fond.hell), `${nom} en clair à ${breite}px`)
          .toBeGreaterThanOrEqual(AA);
      }
    }
  });

  it("LE SÉLECTEUR GAGNANT NE CHANGE PAS : la règle est réécrite, pas recouverte", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const [l] = await avantApres({
        pile: pile("dunkel", ...c.els), props: ["color"],
        ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
      });
      expect(l.vorher.durch, `${nom}`).toBe(nom);
      expect(l.nachher.durch, `${nom}`).toBe(nom);
      expect(l.recouvrung, `${nom} : une règle plus spécifique est venue par-dessus`)
        .toBe(null);
    }
  });

  it("chacune cite le JETON, et aucune reprise sombre n'a été ajoutée", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const v = await vorkommen(nom);
      const porteuses = v.filter((x) => x.props.includes("color"));
      expect(porteuses.length, `${nom} porte ${porteuses.length} couleurs`).toBe(1);
      expect(porteuses[0].decls.find((d) => d.prop === "color").wert)
        .toBe(`var(${c.jeton})`);
      // Le jeton suffit : c'est tout son intérêt. ET LA VÉRIFICATION PASSE
      // PAR L'ANALYSEUR, PAS PAR UNE REGEX : un [^{]* sur une feuille de
      // 1,4 Mo traverse les accolades et matche un [data-theme=dark]
      // lointain, ce qui m'a rendu un faux rouge ici même
      // ([[fondre-des-couches-css-demande-un-vrai-analyseur]]).
      const sombre = await vorkommen(`[data-theme=dark] ${nom}`);
      const reprises = sombre.filter((x) => x.props.includes("color"));
      expect(reprises.length, `${nom} a reçu une reprise sombre inutile`).toBe(0);
    }
  });

  it("les deux jetons employés portent bien leur reprise sombre", async () => {
    // Sans elle, citer le jeton ne changerait rien : c'est la condition de
    // toute cette doctrine, et elle se vérifie ici une fois pour les trois.
    const css = await feuilleJetzt();
    for (const j of ["--tx-body", "--tx-muted"]) {
      expect(css).toMatch(new RegExp(`\\[data-theme=dark\\][^{]*\\{[^}]*${j}\\s*:`));
    }
  });
});
