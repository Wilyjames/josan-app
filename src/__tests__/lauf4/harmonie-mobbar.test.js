// ============================================================
//  LAUF 4 · PHASE D — LA BARRE DU POUCE, ET UN JETON MAL CHOISI.
//
//  K14, en exécutant le code : `.mobbar button.on{color:var(--akzent)}`
//  référence correctement le jeton, mais `--akzent` rend 3,24 sur le fond de
//  la barre. Son diagnostic : « le défaut est la valeur, pas la référence »,
//  et l'avertissement qui va avec — changer la valeur d'un jeton porte
//  PARTOUT où il sert.
//
//  LA MESURE DIT UN TROISIÈME TERME : le défaut n'est ni la référence ni la
//  valeur, c'est LE CHOIX DU JETON. `--akzent` est le jeton d'ACCENT, celui
//  des fonds, des bordures et du focus (`--fokus` le reprend). Lui demander
//  de porter du TEXTE est ce qui rate. Changer sa valeur aurait abîmé tous
//  ses usages de fond pour un contraste de texte : un doré plus foncé n'est
//  plus le doré de la maison.
//
//  ET LE DÉFAUT EST CELUI DU MODE CLAIR SEUL. En sombre, `--akzent` vaut
//  #D4BC85 et rendait déjà 8,63 sur cette barre. `--akzent-tx` y vaut la même
//  chose : le sombre ne bouge pas d'un pointillé.
//
//  L'ANCRE EST FIGÉE : c41c78e60, mon commit précédent.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

const AVANT = "c41c78e60";
const AA = 4.5;
// Le fond de la barre, lu à la feuille : `background:var(--flaeche)`.
const FOND = { hell: "#FFFFFF", dunkel: "#1B222D" };
// La barre ne s'affiche qu'au pouce : sa règle de position vit dans une
// @media, et c'est à ces largeurs-là qu'elle se mesure.
const ETROIT = BREITEN.filter((b) => b <= 768);

const BOUTON = [el("nav", ["mobbar"]), el("button", ["on"])];

describe("K14 · le bouton actif de la barre du pouce rendait 3,24", () => {
  it("en CLAIR, il passe de sous le seuil à AA", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...BOUTON), props: ["color"],
      ctx: { thema: "hell", breite: 375 }, ref: AVANT,
    });
    expect(kontrast(l.vorher.wert, FOND.hell)).toBeCloseTo(3.24, 1);  // le chiffre de K14
    expect(kontrast(l.vorher.wert, FOND.hell)).toBeLessThan(AA);
    expect(kontrast(l.nachher.wert, FOND.hell)).toBeGreaterThanOrEqual(AA);
    // Le bouton reste DORÉ : c'est l'encre dorée, pas un gris de repli.
    expect(l.nachher.wert).toBe("#6F5926");
  });

  it("LE SOMBRE NE BOUGE PAS : il rendait déjà 8,63", async () => {
    const [l] = await avantApres({
      pile: pile("dunkel", ...BOUTON), props: ["color"],
      ctx: { thema: "dunkel", breite: 375 }, ref: AVANT,
    });
    expect(l.geaendert, "le sombre a bougé alors qu'il n'avait rien à corriger")
      .toBe(false);
    expect(kontrast(l.nachher.wert, FOND.dunkel)).toBeGreaterThan(8);
  });

  it("LA VALEUR DU JETON N'A PAS ÉTÉ TOUCHÉE : rien n'a bougé ailleurs", async () => {
    // C'est l'avertissement de K14, et le cas qui le respecte. `--akzent`
    // sert aussi de FOND (le bouton actif du segment de date le prend
    // depuis ce matin) : si quelqu'un changeait sa valeur pour satisfaire un
    // contraste de texte, ce cas-ci rougirait.
    const [fond] = await avantApres({
      pile: pile("hell", el("div", ["td-seg"]), el("button", ["on"])),
      props: ["background"], ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
    });
    expect(fond.geaendert, "la valeur de --akzent a changé : elle porte ailleurs")
      .toBe(false);
    expect(fond.nachher.wert).toBe("#C9A44C"); // palette canvas v32 validée par le propriétaire le 05.11.2026
  });

  it("le bouton INACTIF n'a pas bougé : seul l'actif était en cause", async () => {
    const [l] = await avantApres({
      pile: pile("hell", el("nav", ["mobbar"]), el("button", [])), props: ["color"],
      ctx: { thema: "hell", breite: 375 }, ref: AVANT,
    });
    expect(l.geaendert).toBe(false);
  });

  it("aux largeurs où la barre existe, le contraste tient", async () => {
    for (const breite of ETROIT) {
      const [l] = await avantApres({
        pile: pile("hell", ...BOUTON), props: ["color"],
        ctx: { thema: "hell", breite }, ref: AVANT,
      });
      expect(kontrast(l.nachher.wert, FOND.hell), `à ${breite}px`)
        .toBeGreaterThanOrEqual(AA);
    }
    expect(ETROIT.length, "aucune largeur étroite dans la liste").toBeGreaterThan(0);
  });

  it("une seule règle porte la couleur du bouton actif", async () => {
    const v = await vorkommen(".mobbar button.on");
    const porteuses = v.filter((x) => x.props.includes("color"));
    expect(porteuses.length).toBe(1);
    expect(porteuses[0].decls.find((d) => d.prop === "color").wert)
      .toBe("var(--akzent-tx)");
  });
});
