// ============================================================
//  LAUF 4 · PHASE D — LA COQUE : LES NOMS DU MENU LATÉRAL.
//
//  LE DÉFAUT (M3, 224 occurrences, le plus gros du rapport) : dans le groupe
//  « Mitarbeiter-Ansicht » du menu latéral, le nom de chaque salarié est
//  tronqué à l'ellipse — mesuré à 375 et 768 px, profil master seulement
//  (ce groupe est le privilège de voir comme un salarié, il ne paraît pas
//  chez les autres profils).
//
//  CE QUE LE DÉFAUT COÛTE, et pourquoi 224 fois le même n'est pas cosmétique :
//  ce ne sont pas des libellés, ce sont des PERSONNES. « Fibegu Kodosos Vunul
//  Tchokouassi » et « Pusiv Zisofe Daleni Suragob » coupés au même endroit
//  deviennent la même ligne, et on ouvre la vue d'un salarié en croyant
//  ouvrir celle d'un autre.
//
//  POURQUOI UNE RÈGLE DÉDIÉE, ET NON LA RÉÉCRITURE DE CELLE QUI TRONQUE.
//  `.side-nav button:not(.side-grp-h)>span` coupe TOUT libellé du menu, et
//  c'est juste pour la navigation : « Wochenplan », « Lohn » sont courts et
//  connus. La réécrire enlèverait l'ellipse à toute la coque pour le besoin
//  d'un seul groupe. Le banc le dit donc en toutes lettres : ici le
//  recouvrement est le geste JUSTE, et il est nommé — ce n'est pas un
//  pansement posé en silence sur une règle fautive.
//
//  CE QUE JE N'AI PAS SUIVI. M3 proposait `title={m.name}` sur le bouton.
//  Deux raisons : un title ne se survole pas au doigt, or le défaut est
//  mesuré à 375 et 768 px ; et App.jsx:3584 écrit que le banc de S37 épingle
//  cette balise <button> AU CARACTÈRE PRÈS — « tout attribut posé avant
//  </span> le fait rougir ». Le nom devient lisible EN ENTIER plutôt que
//  joignable par un recours invisible.
//
//  L'ANCRE EST FIGÉE : `acc16004b` est le commit qui précède celui-ci.
//  « HEAD » ne peut pas servir — il bouge au commit, et la preuve se
//  comparerait à elle-même (payé sur la correction du champ de date).
// ============================================================
import { describe, it, expect } from "vitest";
import { avantApres, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

const AVANT = "acc16004b";

const COQUE = [
  el("nav", ["side-nav"], [], { id: "side-nav" }),
];
// Le groupe des PERSONNES (« Mitarbeiter-Ansicht »), déployé.
const NOM = [...COQUE, el("div", ["side-grp", "gopen", "mvs-grp"]),
  el("div", ["side-grp-items"]), el("button", []), el("span", [])];
// Un libellé ORDINAIRE de la navigation, dans un autre groupe.
const LIBELLE = [...COQUE, el("div", ["side-grp", "gopen"]),
  el("div", ["side-grp-items"]), el("button", []), el("span", [])];

// `overflow` n'est jamais une propriété GAGNANTE : le résolveur de la maison
// l'éclate en `overflow-x` / `overflow-y` (_kaskade.js, table LONGUES). La
// demander telle quelle rendrait `null` et ferait croire à une règle absente.
const PROPS = ["white-space", "overflow-x", "text-overflow"];

describe("M3 · 224× — le nom d'un salarié était coupé dans le menu latéral", () => {
  it("le nom se lit maintenant EN ENTIER, sur deux lignes s'il le faut", async () => {
    const lignes = await avantApres({
      pile: pile("hell", ...NOM), props: [...PROPS, "overflow-wrap"],
      ctx: { breite: 375 }, ref: AVANT,
    });
    const par = Object.fromEntries(lignes.map((l) => [l.prop, l]));
    expect(par["white-space"].vorher.wert).toBe("nowrap");
    expect(par["white-space"].nachher.wert).toBe("normal");
    expect(par["text-overflow"].vorher.wert).toBe("ellipsis");
    expect(par["text-overflow"].nachher.wert).toBe("clip");
    expect(par["overflow-x"].vorher.wert).toBe("hidden");
    expect(par["overflow-x"].nachher.wert).toBe("visible");
    // Un nom long se coupe au mot, pas au milieu d'un mot.
    expect(par["overflow-wrap"].nachher.wert).toBe("break-word");
  });

  it("LE RECOUVREMENT EST ASSUMÉ, ET C'EST LE GESTE JUSTE ICI", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...NOM), props: ["white-space"],
      ctx: { breite: 375 }, ref: AVANT,
    });
    // L'instrument DOIT le voir : une règle plus spécifique a pris la main.
    expect(l.recouvrung).toBeTruthy();
    expect(l.recouvrung.plusSpezifisch).toBe(true);
    expect(l.recouvrung.vorher).toBe(".side-nav button:not(.side-grp-h)>span");
    expect(l.recouvrung.nachher)
      .toBe(".side-nav .mvs-grp .side-grp-items button:not(.side-grp-h)>span");
  });

  it("LA NAVIGATION ORDINAIRE GARDE SON ELLIPSE — rien n'a fui hors du groupe", async () => {
    for (const breite of BREITEN) {
      const lignes = await avantApres({
        pile: pile("hell", ...LIBELLE), props: PROPS, ctx: { breite }, ref: AVANT,
      });
      for (const l of lignes) {
        expect(l.geaendert, `${l.prop} a bougé pour un libellé ordinaire à ${breite}px`)
          .toBe(false);
      }
      const par = Object.fromEntries(lignes.map((l) => [l.prop, l.nachher.wert]));
      expect(par["text-overflow"]).toBe("ellipsis");
      expect(par["white-space"]).toBe("nowrap");
    }
  });

  it("la correction tient aux quatre largeurs et dans les deux thèmes", async () => {
    for (const thema of ["hell", "dunkel"]) {
      for (const breite of BREITEN) {
        const [l] = await avantApres({
          pile: pile(thema, ...NOM), props: ["white-space"], ctx: { thema, breite }, ref: AVANT,
        });
        expect(l.nachher.wert, `${thema} à ${breite}px`).toBe("normal");
      }
    }
  });

  it("la hauteur neuve ne déborde pas : le groupe défilait déjà", async () => {
    const v = await vorkommen(".side-grp.gopen.mvs-grp .side-grp-items");
    expect(v.length).toBe(1);
    const d = Object.fromEntries(v[0].decls.map((x) => [x.prop, x.wert]));
    expect(d["max-height"]).toBe("min(52vh,720px)");
    expect(d["overflow-y"]).toBe("auto");
  });

  it("la règle qui tronque n'a pas été touchée : elle sert encore la coque", async () => {
    const v = await vorkommen(".side-nav button:not(.side-grp-h)>span");
    expect(v.length).toBe(1);
    const d = Object.fromEntries(v[0].decls.map((x) => [x.prop, x.wert]));
    expect(d["white-space"]).toBe("nowrap");
    expect(d["text-overflow"]).toBe("ellipsis");
  });
});

// ------------------------------------------------------------
//  ET UN DÉFAUT QU'IL NE FAUT PAS « CORRIGER ».
// ------------------------------------------------------------
describe("M3 · 4× — « Kunden » tronqué sur h3.kst-titel.kst-sr n'est pas un défaut", () => {
  it("`.kst-sr` est le patron du LECTEUR D'ÉCRAN : 1×1 px, et c'est voulu", async () => {
    const v = await vorkommen(".kst-sr");
    expect(v.length).toBe(1);
    const d = Object.fromEntries(v[0].decls.map((x) => [x.prop, x.wert]));
    // Le patron « visually hidden » au complet. Un texte masqué ainsi
    // déborde TOUJOURS de sa boîte de 1 px : c'est la condition même de son
    // existence, pas une troncature.
    expect(d.position).toBe("absolute");
    expect(d.width).toBe("1px");
    expect(d.height).toBe("1px");
    expect(d.clip).toBe("rect(0 0 0 0)");
    expect(d.overflow).toBe("hidden");
    expect(d["white-space"]).toBe("nowrap");
  });

  it("il reste INTACT : le « corriger » rendrait un titre doublé et casserait l'accès", async () => {
    const [l] = await avantApres({
      pile: pile("hell", el("h3", ["kst-titel", "kst-sr"])),
      props: ["width", "height", "overflow", "white-space", "position"],
      ctx: { breite: 375 }, ref: AVANT,
    });
    expect(l.geaendert).toBe(false);
    // styles.js:16415 le dit à l'endroit même : « un seul titre (le second
    // reste au lecteur d'écran) ». Le détecteur de M3 compte tout
    // `scrollWidth > clientWidth` ; il doit apprendre à passer les éléments
    // masqués, sinon il rendra ce faux rouge à chaque tour.
  });
});
