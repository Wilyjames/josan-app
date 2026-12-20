// ============================================================
//  LAUF 4 · PHASE D — L'ENCRE QUI SE LIT SUR L'ACCENT.
//
//  M3, sur son build frais : `[data-anker="josan-knopf-zahl"]` rend 3,24 en
//  CLAIR, blanc sur l'or. Le badge employait `--flaeche`, UN JETON DE
//  SURFACE, comme couleur de texte. En sombre il tombait juste par chance
//  (`--flaeche` y vaut #1B222D, qui EST une encre) et rendait 8,63 ; en clair
//  il vaut blanc, et le blanc sur l'or moyen rend 3,24.
//
//  AUCUN JETON EXISTANT NE TENAIT LES DEUX ORS : `--tinte` rate le sombre
//  (1,53), `--grund` rate le clair (3,05), `--akzent-tx` rate les deux. La
//  seule couleur qui tienne est le brun-noir #221A08 — et la mesure a montré
//  qu'il était écrit VINGT-HUIT fois en dur dans la feuille, sans jeton. Un
//  concept de la maison (l'encre posée sur le doré) qui n'avait pas de nom.
//
//  CE BANC GARDE TROIS CHOSES :
//   · le jeton existe et vaut la même chose dans les deux thèmes (il tient
//     sur les deux ors, donc il n'a pas besoin de reprise) ;
//   · le badge et le segment de date le citent, et passent AA des deux côtés ;
//   · il est déclaré dans le `:root` DE L'ÉCRAN. Ma première pose est tombée
//     dans `@media print`, où il n'existait qu'à l'impression : le résolveur
//     l'a dit aussitôt en rendant `null`, et ce cas-ci l'empêche de revenir.
//
//  L'ANCRE EST FIGÉE : 09568e50a, le socle sur lequel je corrige.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast, resolveur } from "../_kaskade.js";
import { avantApres, el, pile, BREITEN, feuilleJetzt } from "./_harmonie.js";

const AVANT = "09568e50a";
const AA = 4.5;
// Les deux ors de la maison, sur lesquels cette encre doit se lire.
const OR = { hell: "#B0893C", dunkel: "#D4BC85" };

const BADGE = [el("button", ["jd"]), el("span", ["jd-zahl"])];
const SEGMENT = [el("div", ["td-seg"]), el("button", ["on"])];

describe("M3 · le badge du bouton Josan rendait 3,24 en clair", () => {
  it("il passe AA en CLAIR, et le sombre ne régresse pas", async () => {
    const clair = await avantApres({
      pile: pile("hell", ...BADGE), props: ["color"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
    });
    expect(clair[0].vorher.wert).toBe("#FFFFFF");            // le blanc, sur l'or
    expect(kontrast(clair[0].vorher.wert, OR.hell)).toBeCloseTo(3.24, 1);
    expect(kontrast(clair[0].nachher.wert, OR.hell)).toBeGreaterThanOrEqual(AA);

    const sombre = await avantApres({
      pile: pile("dunkel", ...BADGE), props: ["color"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
    });
    // Avant, le sombre tombait juste PAR CHANCE : --flaeche y vaut une encre.
    expect(kontrast(sombre[0].vorher.wert, OR.dunkel)).toBeGreaterThanOrEqual(AA);
    expect(kontrast(sombre[0].nachher.wert, OR.dunkel)).toBeGreaterThanOrEqual(AA);
  });

  it("le fond du badge n'a pas bougé : seule l'encre était en cause", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const [l] = await avantApres({
        pile: pile(thema, ...BADGE), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT,
      });
      expect(l.geaendert, `le fond a bougé en ${thema}`).toBe(false);
    }
  });
});

describe("le jeton `--auf-akzent`, et où il est déclaré", () => {
  it("il vaut la MÊME chose dans les deux thèmes, et c'est voulu", async () => {
    const R = resolveur(await feuilleJetzt());
    const clair = R.jeton("--auf-akzent", "hell");
    const sombre = R.jeton("--auf-akzent", "dunkel");
    expect(clair).toBe("#221A08");
    expect(sombre).toBe(clair);
    // La raison : il tient sur les DEUX ors, donc une reprise serait du bruit.
    expect(kontrast(clair, OR.hell)).toBeGreaterThanOrEqual(AA);
    expect(kontrast(clair, OR.dunkel)).toBeGreaterThanOrEqual(AA);
  });

  it("IL EST DÉCLARÉ POUR L'ÉCRAN, pas seulement à l'impression", async () => {
    // Ma première pose est tombée dans `@media print`. Le résolveur rend
    // `null` pour un jeton qui n'existe pas hors @media, et c'est ce qui l'a
    // dit : ce cas-ci empêche l'erreur de revenir sans bruit.
    const R = resolveur(await feuilleJetzt());
    expect(R.jeton("--auf-akzent", "hell")).not.toBe(null);
    // Et il se résout vraiment sur un élément, pas seulement dans la table.
    const g = R.rechnen(pile("hell", ...BADGE), { thema: "hell", breite: 1366 });
    expect(R.wert(g, "color", "hell")).toBe("#221A08");
  });

  it("les deux usages que j'ai convertis le citent, aux quatre largeurs", async () => {
    for (const els of [BADGE, SEGMENT]) {
      for (const thema of ["hell", "dunkel"]) {
        for (const breite of BREITEN) {
          const [l] = await avantApres({
            pile: pile(thema, ...els), props: ["color"],
            ctx: { thema, breite }, ref: AVANT,
          });
          expect(l.nachher.wert, `${thema} à ${breite}px`).toBe("#221A08");
          expect(kontrast(l.nachher.wert, OR[thema])).toBeGreaterThanOrEqual(AA);
        }
      }
    }
  }, 60000);   // M9 (01.12) : seize cascades de la feuille entière (avant et après) : 13,6 s seul, plus de 20 s sous charge, la limite de vite.config.js:189 (hier : la limite par défaut, 20 s)

  it("LES VINGT-SIX AUTRES RESTENT EN DUR, et c'est assumé", async () => {
    // Je n'ai converti que ce que j'avais déjà touché aujourd'hui, pour que
    // le plafond DESCENDE sans que j'élargisse mon périmètre de mon propre
    // chef. Ce cas compte ce qui reste : le jour où quelqu'un finit le
    // chantier, il baissera, et le chiffre d'ici doit suivre.
    const css = await feuilleJetzt();
    const restants = (css.match(/#221A08/g) || []).length;
    // Un de plus que les occurrences de règle : la déclaration du jeton.
    expect(restants).toBeLessThanOrEqual(27);
    expect(restants).toBeGreaterThan(1);
  });
});
