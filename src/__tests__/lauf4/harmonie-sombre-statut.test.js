// ============================================================
//  LAUF 4 · PHASE D — LES PASTILLES DE STATUT, ET LE LIEN DORÉ.
//
//  DEUX GROUPES, DEUX DÉFAUTS DIFFÉRENTS.
//   · `.kf-chip.<couleur>` (M4, 8 occurrences au Diagnose) : les cinq
//     modifiers peignaient avec des constantes de build, et SEUL l'orange
//     avait sa reprise sombre. Une pastille bleue restait donc un îlot CLAIR
//     au milieu d'une carte sombre. Ce n'est pas un défaut de contraste entre
//     le texte et son fond (5,12 : il passait) mais un défaut de THÈME.
//   · `.linkbtn` (M3, 24 occurrences entre 3,75 et 3,78) : un lien doré sur
//     les fonds dorés pâles de la maison, en CLAIR. Celui-là est bien un
//     défaut de contraste.
//
//  LES JETONS EXISTAIENT DÉJÀ et valent EXACTEMENT les constantes employées,
//  avec leur valeur sombre. Les citer répare les cinq pastilles d'un coup et
//  rend la reprise sombre de l'orange redondante : elle part. Celle qui porte
//  `!important` RESTE, elle traite une autre cause documentée (K-1946, une
//  encre claire posée en ligne) — un `!important` qui corrige un style en
//  ligne n'est pas un recouvrement de feuille.
//
//  L'ANCRE EST FIGÉE : cb9541f81, le socle sur lequel je corrige.
// ============================================================
import { nachPalette } from "./_palette-v32.js";
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

const AVANT = "cb9541f81";
const AA = 4.5;
const MODS = ["orange", "gruen", "rot", "blau"];

async function peinture(mod, thema) {
  const lignes = await avantApres({
    pile: pile(thema, el("span", ["kf-chip", mod])), props: ["color", "background"],
    ctx: { thema, breite: 1366 }, ref: AVANT,
  });
  return Object.fromEntries(lignes.map((l) => [l.prop, l]));
}

describe("M4 · les pastilles de statut restaient claires en sombre", () => {
  it("LES QUATRE suivent enfin le thème, fond ET encre", async () => {
    for (const mod of MODS) {
      const sombre = await peinture(mod, "dunkel");
      // Avant : le fond clair du mode clair, dans le mode sombre. Sauf
      // l'orange, seul à avoir eu sa reprise.
      if (mod !== "orange") {
        expect(sombre.background.vorher.wert, `${mod} : son fond suivait déjà ?`)
          .toBe(sombre.background.vorher.wert.toUpperCase());
        expect(sombre.background.geaendert, `${mod} : son fond n'a pas bougé`).toBe(true);
      }
      // Après : une teinte sombre pour le fond, une encre claire pour le texte.
      const f = sombre.background.nachher.wert;
      const c = sombre.color.nachher.wert;
      expect(kontrast(c, f), `${mod} en sombre`).toBeGreaterThanOrEqual(AA);
      expect(kontrast(f, "#1B222D"), `${mod} : son fond sombre est un îlot clair`)
        .toBeLessThan(2);
    }
  });

  it("LE CLAIR NE BOUGE PAS D'UN POINTILLÉ : les jetons valent les constantes", async () => {
    for (const mod of MODS) {
      const clair = await peinture(mod, "hell");
      // palette canvas v32 validée par le propriétaire le 05.11.2026 : la constante
      // d'avant, portée dans la palette validée (_palette-v32.js).
      expect(clair.color.nachher.wert.toUpperCase(), `${mod} : encre claire`)
        .toBe(nachPalette(clair.color.vorher.wert.toUpperCase()));
      expect(clair.background.nachher.wert.toUpperCase(), `${mod} : fond clair`)
        .toBe(nachPalette(clair.background.vorher.wert.toUpperCase()));
      expect(kontrast(clair.color.nachher.wert, clair.background.nachher.wert))
        .toBeGreaterThanOrEqual(AA);
    }
  });

  it("la reprise sombre de l'orange est partie, celle du `!important` reste", async () => {
    const v = await vorkommen("[data-theme=dark] .kf-chip.orange");
    expect(v.length, "il devrait rester la seule reprise de K-1946").toBe(1);
    const d = v[0].decls;
    expect(d.length).toBe(1);
    expect(d[0].prop).toBe("color");
    expect(d[0].wichtig, "c'est le !important de K-1946 qui doit rester").toBe(true);
    // Elle ne traite pas la feuille mais un style posé EN LIGNE : ce n'est
    // donc pas un recouvrement, et la retirer rouvrirait K-1946.
  });
});

describe("M3 · `.linkbtn` rendait 3,75 sur les fonds dorés pâles, en clair", () => {
  const FONDS = ["#F8EFD8", "#EEEAE1"]; // palette canvas v32 validée par le propriétaire le 05.11.2026

  it("le lien passe AA sur les deux fonds pâles où il était sous le seuil", async () => {
    const [l] = await avantApres({
      pile: pile("hell", el("button", ["linkbtn"])), props: ["color"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
    });
    for (const fond of FONDS) {
      expect(kontrast(l.vorher.wert, fond), `l'ancien sur ${fond}`).toBeLessThan(AA);
      expect(kontrast(l.nachher.wert, fond), `le neuf sur ${fond}`).toBeGreaterThanOrEqual(AA);
    }
    // Même famille, en encre : le lien reste doré, il n'est pas devenu gris.
    expect(l.nachher.wert).toBe("#6F5926");
  });

  it("LE SOMBRE N'A PAS BOUGÉ : sa reprise existait et gagne toujours", async () => {
    const [l] = await avantApres({
      pile: pile("dunkel", el("button", ["linkbtn"])), props: ["color"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
    });
    expect(l.geaendert).toBe(false);
    expect(l.nachher.durch).toBe("[data-theme=dark] .linkbtn");
  });

  it("la couleur MORTE de la base est partie, le reste de la règle vit", async () => {
    const v = await vorkommen(".linkbtn");
    const porteuses = v.filter((x) => x.props.includes("color"));
    expect(porteuses.length, "une seule déclaration doit porter la couleur").toBe(1);
    // La base garde ses autres propriétés : elle n'était pas morte en
    // entier, seule sa couleur l'était. C'est la différence avec
    // `.wm-slot-t`, dont TOUTES les propriétés étaient redéclarées.
    const base = v.find((x) => x.props.includes("background"));
    expect(base, "la base de .linkbtn a disparu").toBeTruthy();
    expect(base.props).toContain("font-size");
  });

  it("aux quatre largeurs, rien ne dépend de la largeur", async () => {
    for (const breite of BREITEN) {
      const [l] = await avantApres({
        pile: pile("hell", el("button", ["linkbtn"])), props: ["color"],
        ctx: { thema: "hell", breite }, ref: AVANT,
      });
      expect(kontrast(l.nachher.wert, FONDS[0]), `à ${breite}px`).toBeGreaterThanOrEqual(AA);
    }
  });
});

// ------------------------------------------------------------
//  ET UN DIAGNOSTIC QUE LA MESURE NE CONFIRME PAS.
// ------------------------------------------------------------
describe("`.dg-card` : le fond suit déjà le thème", () => {
  it("la reprise sombre EXISTE, contrairement au diagnostic reçu", async () => {
    // M4 : « .dg-card pose background:#fff EN DUR, jamais repris en
    // [data-theme=dark] ». La mesure dit l'inverse : la reprise est là, et
    // c'est elle qui gagne en sombre. Le numéro de ligne cité (3131) ne
    // correspond pas non plus à la règle sur ce socle (3149) : un numéro
    // cité appartient à une branche. Je ne corrige donc rien ici, et ce cas
    // garde la mesure pour que le diagnostic ne revienne pas tel quel.
    const sombre = await vorkommen("[data-theme=dark] .dg-card");
    expect(sombre.length).toBe(1);
    const d = Object.fromEntries(sombre[0].decls.map((x) => [x.prop, x.wert]));
    // Le littéral peut passer par un jeton déclaré au :root (HEX-DIGUE :
    // --hd-nacht-1). Le banc lit la COULEUR, pas l'écriture : un jeton est
    // résolu à sa déclaration unique, et rien d'autre n'est admis.
    const jeton = /^var\((--[\w-]+)\)$/.exec(d.background);
    let fond = d.background;
    if (jeton) {
      const decl = (await vorkommen(":root")).flatMap((r) => r.decls)
        .filter((x) => x.prop === jeton[1]);
      expect(decl.length, `${jeton[1]} doit être déclaré une seule fois au :root`).toBe(1);
      fond = decl[0].wert;
    }
    expect(String(fond).toUpperCase()).toBe("#1B222D");
    const [l] = await avantApres({
      pile: pile("dunkel", el("div", ["dg-card"])), props: ["background"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
    });
    expect(String(l.nachher.wert).toUpperCase()).toBe("#1B222D");
    expect(l.nachher.durch).toBe("[data-theme=dark] .dg-card");
    // Le contraste raté de dg-card-t vient donc d'ailleurs : son texte n'a
    // aucune couleur propre et l'hérite. Reste à instruire, pas à corriger
    // au jugement.
    const texte = await avantApres({
      pile: pile("dunkel", el("div", ["dg-card"]), el("div", ["dg-card-t"])),
      props: ["color"], ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
    });
    expect(texte[0].nachher.wert, "si .dg-card-t a une couleur, ce cas doit le dire")
      .toBe(null);
  });
});
