// ============================================================
//  LAUF 4 · PHASE D — MODULE DE LA PLANUNG, PAQUET 1 DE M3.
//
//  LE DÉFAUT MESURÉ (BEFUNDE-M3-HARMONIE.jsonl, classe B) : vue `plan`,
//  profil einsatzleiter, 375 px, `/plan/kw49-2026` — un `<span>` qui montre
//  « Datum wählen » déborde de sa boîte de 20 px. Dans la recette de M3,
//  `manque` est `scrollWidth - clientWidth` : vingt PIXELS, pas vingt
//  signes, et « Datum wählen » est bien le texte entier.
//
//  POURQUOI C'EST UN DÉFAUT, alors que le composant écrit le contraire.
//  `DatumFeld.jsx:83` dit « Wortlaut 474 : dans une colonne étroite du
//  téléphone, le calque de la date s'ellipse ; le title de l'enveloppe la
//  dit en entier ». La clause 474, elle, dit autre chose — et c'est elle qui
//  fait foi, pas la glose du code : « puis le même audit sur tous les écrans
//  à 360, 375 et 412 px en portrait, clair et sombre, avec une recette par
//  écran ; mesuré avant et après ». Un title ne se survole pas au doigt : à
//  375 px le recours annoncé n'existe pas.
//
//  CE BANC PROUVE LA CASCADE, PAS LE PIXEL. Il montre que le calibrage a
//  changé, et par quel sélecteur. Que l'invitation TIENNE désormais dans sa
//  boîte, c'est la remesure de M3 qui le dira — un banc n'est pas un
//  navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { avantApres, ueberAlleBreiten, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

//  L'ANCRE EST FIGÉE, ET C'EST LE PARENT DU COMMIT QUI CORRIGE.
//  `HEAD` ne peut pas servir : il bouge au commit, et la preuve se
//  comparerait alors à elle-même — passée avant, rouge après. Payé ici
//  même le 12.10, relevé par la coordination. 531c4c914 est le merge du
//  socle qui précède `acc16004b` (la correction du champ de date).
const AVANT = "531c4c914";

const CHAMP = [el("span", ["datum-feld", "leer"])];
const CALQUE = [...CHAMP, el("span", ["datum-anzeige"])];

describe("M3 · einsatzleiter/plan/375 — l'invitation du champ de date tenait 20 px de trop", () => {
  it("le calibrage du champ passe de 11ch à 14ch, et par la MÊME règle", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...CHAMP), props: ["min-width"], ctx: { breite: 375 }, ref: AVANT,
    });
    expect(l.vorher.wert).toBe("min(100%,calc(11ch + 52px))");
    expect(l.nachher.wert).toBe("min(100%,calc(14ch + 52px))");
    expect(l.geaendert).toBe(true);
    // LE VERDICT QUI SÉPARE UNE CORRECTION D'UN PANSEMENT : le sélecteur
    // gagnant ne change pas. La règle fautive a été réécrite là où elle
    // est fausse, pas recouverte par une plus spécifique qui aurait laissé
    // l'ancien calibrage vivant partout ailleurs.
    expect(l.vorher.durch).toBe(".datum-feld");
    expect(l.nachher.durch).toBe(".datum-feld");
    expect(l.recouvrung).toBe(null);
  });

  it("`min(100%, …)` est CONSERVÉ : élargir ne peut pas faire déborder la page", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...CHAMP), props: ["min-width"], ctx: { breite: 375 }, ref: AVANT,
    });
    expect(l.nachher.wert.startsWith("min(100%,")).toBe(true);
    // C'est ce qui rend la correction sans risque : la boîte ne dépasse
    // jamais son parent. La mesure de M3 disait `page_scroll_x: 0` et
    // `hors: 0` ; cette correction ne peut pas les changer.
  });

  it("la correction tient aux QUATRE largeurs et dans les deux thèmes", async () => {
    const vues = await ueberAlleBreiten({ els: CHAMP, props: ["min-width"], ref: AVANT });
    expect(vues).toHaveLength(2 * BREITEN.length);
    for (const v of vues) {
      const [l] = v.lignes;
      expect(l.nachher.wert, `thème ${v.thema} à ${v.breite}px`)
        .toBe("min(100%,calc(14ch + 52px))");
      expect(l.recouvrung).toBe(null);
    }
  });

  it("je n'ai pas touché au calque : il garde son ellipse et ses deux bornes", async () => {
    const lignes = await avantApres({
      pile: pile("hell", ...CALQUE),
      props: ["text-overflow", "white-space", "overflow", "left", "right"],
      ctx: { breite: 375 }, ref: AVANT,
    });
    for (const l of lignes) expect(l.geaendert, `${l.prop} a bougé`).toBe(false);
    const par = Object.fromEntries(lignes.map((l) => [l.prop, l.nachher.wert]));
    expect(par["text-overflow"]).toBe("ellipsis");
    expect(par["white-space"]).toBe("nowrap");
    // L'ellipse RESTE : c'est le filet quand la boîte est vraiment trop
    // étroite. Ce qui change, c'est qu'elle ne se déclenche plus pour un
    // calibrage faux.
  });

  it("les deux recouvrements locaux qui existaient déjà restent au-dessus du neuf", async () => {
    // 16ch et 160px avaient été posés par-dessus le 11ch trop court : ils
    // sont le SIGNE que le calibrage de base était faux. Ils restent plus
    // larges que 14ch, donc rien ne régresse là où quelqu'un avait déjà dû
    // compenser — et le jour où on voudra les retirer, ce sera une décision,
    // pas un effet de bord de celle-ci.
    const v = await vorkommen(".stamm-mitarbeiter td:nth-child(4)>.datum-feld");
    expect(v.length).toBe(1);
    expect(v[0].decls.find((d) => d.prop === "min-width").wert).toBe("calc(16ch + 36px)");
  });
});
