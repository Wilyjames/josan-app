// ============================================================
//  LAUF 4 · PHASE D · SOMBRE — LE QUARTIER DU LN-POSTFACH.
//
//  CE BANC EXISTE PARCE QU'UNE QUESTION A ÉTÉ POSÉE AU LIEU D'ÊTRE DEVINÉE.
//  Au lot des illisibles, `span.mono` sous `ln-postfach` rendait 1,54 selon
//  M3. J'avais relevé que 1,54 est exactement le contraste du doré des liens
//  sur du BLANC, et que sur un fond sombre il vaudrait 10,37 : deux
//  hypothèses, et des corrections OPPOSÉES (assombrir le texte, ou assombrir
//  le fond). J'ai refusé de trancher sans la mesure du fond résolu.
//
//  M3 L'A MESURÉE, et c'est la seconde hypothèse : le fond est resté CLAIR.
//    SOMBRE : texte rgb(216,223,233) · FOND PEINT rgb(255,255,255) · 1,34
//    CLAIR  : texte rgb(26,39,56)   · même fond blanc            · 15,09
//  Le texte suit donc bien le thème ; c'est le fond qui ne le suivait pas.
//  Avoir assombri le texte aurait rendu l'écran ILLISIBLE en clair, sur un
//  défaut que le texte ne portait pas.
//
//  LA CAUSE : trois déclarations du quartier peignaient avec des CONSTANTES
//  DE BUILD (C.card, C.line, C.ink), figées à la compilation, et aucune règle
//  `[data-theme=dark]` ne reprenait les `.lnp-*`. La correction est le JETON,
//  pas une reprise sombre : une reprise aurait laissé deux peintures à tenir
//  pour un seul fond. Une constante de build n'est pas un thème.
//
//  CE QUE CE BANC NE PROUVE PAS : la couleur du texte, qui est héritée et ne
//  se résout pas sur une pile reconstruite. Les valeurs de texte employées
//  ici sont celles que M3 a MESURÉES à l'écran ; ce banc prouve le FOND, qui
//  était le défaut, et croise les deux.
//
//  L'ANCRE EST FIGÉE : f641ff096, le socle sur lequel je corrige.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

const AVANT = "f641ff096";
const AA = 4.5;
// Mesurés à l'écran par M3 (postfach, einsatzleiter, replis ouverts).
const TEXTE = { hell: "#1A2738", dunkel: "#D8DFE9" };

const ERWARTUNG = [el("div", ["lnp"]), el("div", ["lnp-erwartungen"]), el("div", ["lnp-erwartung"])];
const VORSCHAU = [el("div", ["lnp"]), el("div", ["lnp-vorschau"])];

describe("M3 · le fond du LN-Postfach restait blanc en sombre", () => {
  it("LE FOND SUIT ENFIN LE THÈME, sur les deux règles qui le peignaient", async () => {
    for (const els of [ERWARTUNG, VORSCHAU]) {
      const clair = await avantApres({ pile: pile("hell", ...els), props: ["background"],
        ctx: { thema: "hell", breite: 1366 }, ref: AVANT });
      const sombre = await avantApres({ pile: pile("dunkel", ...els), props: ["background"],
        ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT });
      // Avant : le même blanc des deux côtés, c'est tout le défaut.
      expect(clair[0].vorher.wert).toBe("#FFFFFF");
      expect(sombre[0].vorher.wert).toBe("#FFFFFF");
      // Après : le clair ne bouge pas, le sombre devient sombre.
      expect(clair[0].nachher.wert).toBe("#FFFFFF");
      expect(sombre[0].nachher.wert).toBe("#1B222D");
    }
  });

  it("le contraste passe de 1,34 à AA, en croisant le texte mesuré par M3", async () => {
    const [l] = await avantApres({ pile: pile("dunkel", ...ERWARTUNG), props: ["background"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT });
    const avant = kontrast(TEXTE.dunkel, l.vorher.wert);
    const apres = kontrast(TEXTE.dunkel, l.nachher.wert);
    expect(avant).toBeCloseTo(1.34, 1);          // le chiffre de M3, retrouvé
    expect(apres).toBeGreaterThanOrEqual(AA);
    // ET LE CLAIR NE S'EST PAS ABÎMÉ : c'est ce qu'une correction du TEXTE
    // aurait détruit, sur un défaut que le texte ne portait pas.
    const [c] = await avantApres({ pile: pile("hell", ...ERWARTUNG), props: ["background"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT });
    expect(kontrast(TEXTE.hell, c.nachher.wert)).toBeCloseTo(15.09, 0);
  });

  it("la bordure suit aussi : un trait clair sur un fond sombre reste un défaut", async () => {
    for (const els of [ERWARTUNG, VORSCHAU]) {
      // `border-color` n'est pas une propriété gagnante : la feuille écrit le
      // raccourci `border`, que le résolveur n'éclate pas (il n'éclate que
      // padding, margin et overflow). On lit donc le raccourci entier.
      const [l] = await avantApres({ pile: pile("dunkel", ...els), props: ["border"],
        ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT });
      expect(l.vorher.wert).toBe("1px solid #EAE5DB");   // la ligne claire, figée
      expect(l.nachher.wert).toBe("1px solid var(--linie)");
    }
  });

  it("le texte du titre du volet suit, lui aussi (il n'était pas dans la mesure)", async () => {
    const [l] = await avantApres({
      pile: pile("dunkel", ...VORSCHAU, el("div", ["lnp-v-kopf"])), props: ["color"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT });
    expect(l.vorher.wert).toBe("#1A2738");
    expect(l.nachher.wert).toBe("#A4AFBE");
    // Le laisser aurait fait un texte presque noir sur le fond sombre tout
    // neuf : la correction du fond aurait créé le défaut suivant.
    expect(kontrast(l.nachher.wert, "#1B222D")).toBeGreaterThanOrEqual(AA);
  });

  it("AUCUNE reprise `[data-theme=dark]` n'a été ajoutée aux `.lnp-*`", async () => {
    for (const sel of [".lnp-erwartung", ".lnp-vorschau", ".lnp-v-kopf"]) {
      const sombre = await vorkommen(`[data-theme=dark] ${sel}`);
      expect(sombre.length, `${sel} a reçu une reprise sombre`).toBe(0);
      // Une règle peut être déclarée plusieurs fois légitimement : une
      // @media donne à `.lnp-vorschau` sa position en colonne. Ce qui ne
      // doit pas se dédoubler, c'est la PEINTURE.
      const v = await vorkommen(sel);
      const peintres = v.filter((x) => x.props.some((pr) => /^(background|border|color)$/.test(pr)));
      expect(peintres.length, `${sel} peint depuis ${peintres.length} endroits`).toBe(1);
    }
  });

  it("aux quatre largeurs, le fond sombre ne dépend pas de la largeur", async () => {
    for (const breite of BREITEN) {
      const [l] = await avantApres({ pile: pile("dunkel", ...ERWARTUNG), props: ["background"],
        ctx: { thema: "dunkel", breite }, ref: AVANT });
      expect(l.nachher.wert, `à ${breite}px`).toBe("#1B222D");
    }
  });
});

// ------------------------------------------------------------
//  ET CE QUI N'EST TOUJOURS PAS MESURÉ.
// ------------------------------------------------------------
describe("ln-postfach.referenz-waehlen reste non tranché", () => {
  it("M3 ne l'a pas vue à l'écran, et je ne la déduis pas", async () => {
    // Replis ouverts, quatre onglets, deux thèmes, deux largeurs : l'ancre
    // est restée absente. Son nom suggère qu'elle paraît après un geste de
    // sélection. Même quartier et même peintre PROBABLE, mais « probable »
    // n'est pas une mesure, et toute cette correction-ci vient justement
    // d'avoir refusé de deviner. Ce cas reste au fichier des verdicts.
    const v = await vorkommen('[data-anker="ln-postfach.referenz-waehlen"]');
    expect(Array.isArray(v)).toBe(true);
    // Si une règle la peint un jour, ce cas le dira au lieu de l'oublier.
    expect(v.length).toBe(0);
  });
});
