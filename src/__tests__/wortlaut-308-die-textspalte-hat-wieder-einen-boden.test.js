// ============================================================
//  WORTLAUT 308 · 01.10.2026 — LA COLONNE DE TEXTE A DE NOUVEAU UN PLANCHER.
//
//  CE QUE LE PROPRIÉTAIRE A ENVOYÉ, mot pour mot, avec une capture de son téléphone :
//  « Ca par exemple c est une honte », puis « il y a tellement d endroit dans
//  l app avec le meme defaut... c est deprimant ».
//
//  LE FAIT MESURÉ SUR LA CAPTURE, puis dans le code. Dans le
//  Baustellen-Postfach, la phrase « PDF oder Foto des Leistungsnachweises
//  hochladen… » s'affichait sur une colonne d'UN caractère de large, coupée au
//  milieu des mots, pendant que les deux boutons gardaient toute leur largeur.
//  Cause : `src/styles.js` posait `.grow{flex:1}` (donc base 0) puis
//  `.drow .grow{min-width:0}`. Sans plancher, la colonne de texte se laisse
//  comprimer jusqu'à la largeur d'une lettre dès que ses voisins sont larges.
//
//  ET LA CAUSE DE LA CAUSE : cette règle avait été posée le 04.09 pour un
//  VRAI défaut (un nom de fichier sans espace qui débordait la ligne), et elle
//  avait été jugée sur un NOM DE FICHIER, jamais sur une PHRASE. Une
//  correction qui n'est éprouvée que sur son propre cas fabrique le défaut
//  d'à côté.
//
//  CE QUE CE BANC PROUVE, HORS LIGNE : la règle gagnante pour un
//  `.drow > .grow` à 375 px porte un plancher ET une coupure de chaîne
//  longue ; le `min-width:0` n'est plus nulle part dans la cascade de cet
//  élément ; et la promesse du 04.09 tient toujours.
//
//  CE QU'IL NE PROUVE PAS, et c'est la charge de la mesure à l'écran : que la
//  phrase tienne vraiment sur deux lignes à 375 px. Un banc n'est pas un
//  navigateur ; il prouve la RÈGLE, pas le pixel.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const R = resolveur(css);
/** La colonne de texte de la capture : un `.grow` dans un `.drow`. */
const PILE = [{ tag: "div", classes: ["drow"], attrs: {} }, { tag: "span", classes: ["fns", "grow"], attrs: {} }];
/** Un `.grow` LIBRE, hors `.drow` : il n'est pas visé par cette correction. */
const FREI = [{ tag: "div", classes: ["kfs-nav"], attrs: {} }, { tag: "span", classes: ["grow"], attrs: {} }];
/** LE VRAI CAS DE LA CAPTURE : la rangee vit DANS le territoire (`.stk`), ou
 *  une regle PLUS FORTE reposait `min-width:0`. Mesure du 01.10 : sans ce
 *  cas, la correction d au-dessus etait un faux vert, verte hors du
 *  territoire et sans effet la ou le propriétaire a pris sa photo. */
const STK = [{ tag: "div", classes: ["stk"], attrs: {} },
  { tag: "div", classes: ["drow"], attrs: {} }, { tag: "span", classes: ["fns", "grow"], attrs: {} }];

const gewinner = (pile, breite = 375) => R.rechnen(pile, { breite });
const wert = (m, prop) => (m.get(prop) ? m.get(prop).wert : null);

describe("Wortlaut 308 · le plancher existe dans la cascade", () => {
  it("à 375 px, la colonne de texte d'un .drow porte un plancher — et ce n'est plus zéro", () => {
    const m = gewinner(PILE);
    const min = wert(m, "min-width");
    expect(min, "la colonne de texte n'a aucun plancher : elle s'écrasera encore").toBeTruthy();
    expect(min).not.toBe("0");
    expect(min).toMatch(/18ch/);
    // Borné à 100 % : sur un écran étroit, la colonne passe à SA ligne au lieu
    // de pousser la rangée hors de l'écran.
    expect(min).toMatch(/min\(\s*100%/);
  });

  it("la promesse du 04.09 tient toujours : une chaîne sans espace ne déborde pas", () => {
    expect(["break-word", "anywhere"]).toContain(wert(gewinner(PILE), "overflow-wrap"));
  });

  it("le plancher vaut aussi sur un très petit écran, où le défaut était le pire", () => {
    for (const breite of [320, 360, 375, 414]) {
      const min = wert(gewinner(PILE, breite), "min-width");
      expect(min, `à ${breite} px`).toMatch(/18ch/);
    }
  });

  it("`min-width:0` n'est plus nulle part dans la cascade de cet élément", () => {
    const m = gewinner(PILE);
    expect(wert(m, "min-width")).not.toBe("0");
    // Et la règle qui gagne est bien celle qui vise `.drow .grow`, pas une
    // règle d'un autre écran qui gagnerait par hasard.
    expect(R.durch(m, "min-width")).toMatch(/\.drow \.grow/);
  });

  it("DANS LE TERRITOIRE AUSSI, là où la photo a été prise : le plancher tient", () => {
    const m = gewinner(STK);
    expect(wert(m, "min-width"), "la règle du territoire repose le défaut").toMatch(/18ch/);
    expect(R.durch(m, "min-width")).toMatch(/\.stk \.drow \.grow/);
    for (const breite of [320, 375, 620]) {
      expect(wert(gewinner(STK, breite), "min-width"), `à ${breite} px`).toMatch(/18ch/);
    }
  });

  it("un .grow HORS d'un .drow n'est pas touché : la correction reste bornée", () => {
    const m = gewinner(FREI);
    const min = wert(m, "min-width");
    expect(min === null || !/18ch/.test(min), "la correction a débordé sur un autre écran").toBe(true);
  });

  it("la feuille ne porte plus l'ancienne règle, et le dit dans son commentaire", () => {
    expect(css).toMatch(/\.drow \.grow\{min-width:min\(100%,18ch\);overflow-wrap:break-word\}/);
    expect(css).not.toMatch(/\.drow \.grow\{min-width:0\}/);
    // ET NULLE PART AILLEURS : une regle plus forte reposait le defaut.
    expect(css).not.toMatch(/\.stk \.drow \.grow\{[^}]*min-width:0/);
  });
});

describe("Wortlaut 308 · le témoin positif : la rangée de la capture", () => {
  // La vraie rangée, telle que `BaustellenPostfach.jsx` l'écrit : une phrase
  // puis deux boutons larges, dans un `.drow` qui enveloppe.
  const PHRASE = "PDF oder Foto des Leistungsnachweises hochladen";

  it("la phrase de la capture fait plus de quarante caractères : c'est elle que le plancher protège", () => {
    expect(PHRASE.length).toBeGreaterThan(40);
  });

  it("à 375 px, le plancher de la colonne vaut dix-huit caractères, pas un", () => {
    const min = wert(gewinner(PILE), "min-width");
    const ch = /(\d+)ch/.exec(min);
    expect(ch).toBeTruthy();
    expect(Number(ch[1]), "une phrase coupée au milieu des mots recommencerait").toBeGreaterThanOrEqual(18);
  });

  it("et la rangée enveloppe, donc la colonne passe à sa ligne au lieu d'écraser", () => {
    const rangee = gewinner([{ tag: "div", classes: ["drow"], attrs: {} }]);
    expect(wert(rangee, "flex-wrap")).toBe("wrap");
    expect(wert(rangee, "display")).toBe("flex");
  });
});

// ============================================================
//  LA SUITE DU 01.10 : LES DEUX RANGÉES QUE LE BALAYAGE A DÉSIGNÉES.
//
//  Le balayage (`flex-zeilen-sweep.mjs`) a compté 83 colonnes au zéro ÉCRIT,
//  et en a imputé 61 à deux rangées : `.kf-item-h` et `.kf-lt-akt`. Même
//  défaut que la capture, au même endroit, dans d'autres écrans. Deux
//  particularités les rendaient invisibles à l'œil :
//   · le zéro y est posé par un sélecteur UNIVERSEL (`.kf-item-h>*`), donc on
//     ne le voit pas en cherchant le nom d'une colonne ;
//   · et une règle plus TARDIVE le reposait sur `.kf-item-g` à spécificité
//     égale : le plancher écrit plus haut n'arrivait jamais jusqu'à elle.
//
//  LE PLANCHER NE VA PAS AUX BOUTONS, et c'est volontaire : rendre un
//  plancher de 18 caractères à `.kf-item-h>*` rendrait un bouton d'icône large
//  de dix-huit caractères. Seules les colonnes qui portent du TEXTE le
//  reçoivent. Le banc le mesure dans les deux sens.
// ============================================================
describe("Wortlaut 308 · les deux rangées que le balayage a désignées", () => {
  const texte = (reihe, spalte) => R.rechnen(
    [{ tag: "div", classes: [reihe], attrs: {} }, { tag: "span", classes: [spalte], attrs: {} }], { breite: 375 });

  it("les colonnes de TEXTE des deux rangées ont le plancher", () => {
    const cas = [["kf-item-h", "lbl"], ["kf-item-h", "sec-t"], ["kf-item-h", "kf-item-t"],
      ["kf-item-h", "kf-item-g"], ["kf-item-h", "hint"], ["kf-item-h", "grow"], ["kf-item-h", "fns"],
      ["kf-lt-akt", "lbl"], ["kf-lt-akt", "sec-t"], ["kf-lt-akt", "hint"], ["kf-lt-akt", "grow"], ["kf-lt-akt", "fns"]];
    for (const [reihe, spalte] of cas) {
      const m = texte(reihe, spalte);
      const min = m.get("min-width");
      expect(min, `.${reihe} > .${spalte} n a aucun plancher`).toBeTruthy();
      expect(String(min.wert), `.${reihe} > .${spalte}`).toMatch(/18ch/);
    }
  });

  it("et les BOUTONS ne l ont pas : un bouton d icône ne devient pas large de dix-huit caractères", () => {
    for (const spalte of ["btn-ghost", "btn-dark", "linkbtn", "iconbtn"]) {
      const min = texte("kf-item-h", spalte).get("min-width");
      const v = min ? String(min.wert) : "";
      expect(v, `.kf-item-h > .${spalte} a reçu le plancher des textes`).not.toMatch(/18ch/);
    }
  });

  it("la règle TARDIVE sur .kf-item-g ne repose plus le zéro : l ordre comptait autant que la spécificité", () => {
    const m = texte("kf-item-h", "kf-item-g");
    expect(R.durch(m, "min-width")).toMatch(/\.kf-item-h>\.kf-item-g/);
    expect(String(m.get("min-width").wert)).toMatch(/18ch/);
    expect(css).not.toMatch(/\.kf-item-h>\.kf-item-g\{margin:0;min-width:0/);
  });

  it("le plancher tient aussi sur les petits écrans des deux rangées", () => {
    for (const breite of [320, 375, 620]) {
      for (const [reihe, spalte] of [["kf-item-h", "lbl"], ["kf-lt-akt", "lbl"]]) {
        const m = R.rechnen([{ tag: "div", classes: [reihe], attrs: {} },
          { tag: "span", classes: [spalte], attrs: {} }], { breite });
        expect(String(m.get("min-width").wert), `.${reihe} .${spalte} à ${breite}`).toMatch(/18ch/);
      }
    }
  });
});
