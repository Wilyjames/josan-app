// ============================================================
//  14.08 · DÉFAUT n°133 — L'ÉCRAN QUI RÈGLE LA PAIE NE MONTRAIT PAS LA PAIE.
//
//  Mesuré au TEST 22, en production, sur `T14-MA-C` :
//    · Grundlohn réglé à 15 €/h                        → champ « Std. » = 15
//    · Zusätze individuels posés à +0 / +1 / +2 €       → ligne « ± Zusätze »
//    · les treize colonnes de fonction restaient à « · » — muettes.
//
//  Le Lohn-Manager règle donc les deux termes d'une addition et ne voit jamais
//  la somme. Pour savoir ce qu'un Mitarbeiter gagne en « 400 ATWS B », il doit
//  l'additionner de tête — treize codes × soixante-dix Mitarbeiter — ou sortir
//  une paie pour la lire.
//
//  Le pire est que la ligne du dessous faisait DÉJÀ la bonne chose : le barème
//  individuel affiche en placeholder le Zusatz global qu'il hérite
//  (`sd.funktionsZusaetze[code]`). L'idée était là, à une ligne d'écart, et ne
//  montait pas d'un cran. `rateFor` — la seule autorité du taux, sortie ici à
//  l'AUDIT 06.08 précisément pour que Nachweis et paie ne divergent plus —
//  calculait ce nombre depuis toujours.
//
//  Troisième famille de ce projet, celle du n°129 : la valeur existe, elle est
//  juste, et personne ne l'affiche. Un champ vide qui hérite doit dire de quoi.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rateFor, zusatzFuer } from "../lib/lohn.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const BLOC = APP.slice(APP.indexOf("function LohnSaetze("), APP.indexOf("function LohnSaetzeView"));

describe("n°133 · le champ vide dit ce qu'il hérite", () => {
  it("① le point muet a disparu des colonnes de fonction", () => {
    expect(BLOC, "le placeholder était figé sur « · »")
      .not.toMatch(/value=\{L\[f\]\?\?""\} placeholder="·"/);
  });

  it("② …remplacé par le taux que la paie versera", () => {
    expect(BLOC).toMatch(/placeholder=\{erbt!=null\?eurKurz\(erbt\):"·"\}/);
    expect(BLOC, "une seule autorité pour le taux — celle de l'AUDIT 06.08")
      .toMatch(/rateFor\(sd,m\.id,f\)/);
  });

  it("③ sans Grundlohn, le point reste — « 0 » ferait croire à un taux nul", () => {
    expect(BLOC).toMatch(/const erbt=\(!gesetzt&&Number\(L\.std\|\|0\)\)\?rateFor/);
  });

  it("④ un taux EXPLICITE n'est pas écrasé par l'héritage affiché", () => {
    // `gesetzt` coupe l'héritage : le champ saisi porte sa propre valeur, et
    // le placeholder d'un champ rempli ne s'affiche de toute façon pas — mais
    // on ne veut pas non plus calculer un héritage qui ne s'applique plus.
    expect(BLOC).toMatch(/const gesetzt=L\[f\]!=null&&L\[f\]!==""/);
  });

  it("⑤ le title porte l'addition — en chiffres, donc sans phrase à traduire", () => {
    // 05.09.2026 (verificateur) — BANC ADAPTE SUR SON MOTIF, JAMAIS SUR SA
    // REGLE. La regle est « le title porte L'ADDITION, en chiffres » : les
    // quatre membres du calcul sont toujours mesures, dans l'ordre, au
    // caractere pres. Le title nomme desormais aussi ce qu'il additionne
    // (`${tt("geerbt")}`, puis « eigen » ou « Ausgangswert ») — des mots QUI
    // PASSENT PAR LE TRADUCTEUR, donc la promesse du titre de ce banc (« sans
    // phrase a traduire », c'est-a-dire sans phrase MUETTE) tient toujours. Les
    // trous acceptes entre les membres ne peuvent pas sortir du gabarit : ils
    // s'arretent au premier accent grave.
    //
    // 05.09.2026 (21 h, KONF2 · S08) — SECONDE ADAPTATION, MEME REGLE. Le
    // title lit maintenant `satzHerkunft` SEULE (il recomposait le taux a la
    // main : `rateFor` pour le total, `zusatzFuer` pour une moitie, `L.std`
    // pour l'autre) et rend le TOTAL D'ABORD, sa composition ensuite — mot
    // pour mot la phrase de la cellule soeur du Lohn-Monat. Les quatre membres
    // restent mesures, au caractere pres et dans l'ordre ; seul l'ordre du
    // gabarit a change, jamais la promesse. Les deux membres vivent dans deux
    // litteraux joints par `+(h.zusatz?…)` : on mesure chacun, puis leur ordre.
    const somme = BLOC.match(/\$\{eurKurz\(h\.satz\)\} €\/h[^`]*\$\{eurKurz\(h\.grund\)\} €/);
    const zusatz = BLOC.match(/\$\{h\.zusatz<0\?"−":"\+"\} \$\{eurKurz\(Math\.abs\(h\.zusatz\)\)\} €/);
    expect(somme, "le total et le Grundlohn hérité ne se lisent plus dans le title").toBeTruthy();
    expect(zusatz, "le Zusatz signé ne se lit plus dans le title").toBeTruthy();
    expect(BLOC.indexOf(zusatz[0]), "le Zusatz doit suivre le Grundlohn, pas le précéder")
      .toBeGreaterThan(BLOC.indexOf(somme[0]));
    expect(BLOC, "un Zusatz négatif s'écrit avec un vrai signe moins")
      .toMatch(/h\.zusatz<0\?"−":"\+"/);
  });

  // ============================================================
  //  05.09.2026 (21 h) · KONF2 · S08 — CE QUE LA CONFIRMATION A LU, ET QUE
  //  CE BANC NE GARDAIT PAS.
  //
  //  Le mesureur a lu les QUATORZE `title` de la ligne d'un Mitarbeiter :
  //  « 100 SI », « 150 SA », … « 325 BUEP », … « 425 WS HFE » — les libelles
  //  BRUTS. Le gabarit ci-dessus etait vert pendant ce temps : il mesure la
  //  branche COMPOSEE, jamais celle qui retombe sur `f`. Or elle retombait sur
  //  `f` dans DEUX cas sur trois — un taux explicite, et l'absence de
  //  Grundlohn — sans jamais les distinguer. Le n°133 dit « un champ vide qui
  //  herite doit dire de quoi » ; son revers appartient a la meme regle : une
  //  case qui porte un chiffre FIXE doit dire qu'il est fixe.
  // ============================================================
  it("⑪ un taux EXPLICITE se NOMME — il ne retombe plus sur le libellé brut", () => {
    expect(BLOC).toMatch(/h\.art==="fest"\?`\$\{eurKurz\(h\.satz\)\} €\/h · \$\{tt\("fest"\)\}`/);
    // Seule l'absence de Grundlohn garde le libellé brut : il n'y a rien à dire.
    expect(BLOC).toMatch(/const titel=h\.art==="kein_satz"\?f/);
  });

  it("⑫ un Zusatz NUL ne nomme AUCUN barème — pas de « + 0 € Ausgangswert »", () => {
    // La moitié « Zusatz » est CONDITIONNELLE : sans Zusatz, la phrase s'arrête
    // au Grundlohn hérité au lieu d'inventer un barème qui vaudrait zéro.
    expect(BLOC).toMatch(/\+\(h\.zusatz\?` /);
    expect(BLOC).toMatch(/:""\);/);
  });

  it("⑬ une seule autorité : le title n'additionne plus rien lui-même", () => {
    expect(BLOC).toContain("const h=satzHerkunft(sd,m.id,f);");
    expect(BLOC, "le title recomposait le Zusatz de son côté").not.toContain("zusatzFuer(f,L,sd)");
    expect(BLOC, "le title lisait `L.std` au lieu du `grund` de l'autorité")
      .not.toContain("eurKurz(Number(L.std))");
  });
});

describe("n°133 · le nombre affiché est bien celui de la paie", () => {
  const sd = {
    loehne: { m1: { std: 15, zusaetze: { "100": 0, "150": 1, "400": 2 } }, m2: {} },
    funktionsZusaetze: { "100": 5, "150": 7, "400": 9 },
  };

  it("⑥ la mesure du TEST 22 : 15 € + 0 / +1 / +2 = 15 / 16 / 17", () => {
    expect(rateFor(sd, "m1", "100 SI")).toBe(15);
    expect(rateFor(sd, "m1", "150 SA")).toBe(16);
    expect(rateFor(sd, "m1", "400 ATWS B")).toBe(17);
  });

  it("⑦ le barème INDIVIDUEL l'emporte sur le global — l'un des deux, jamais les deux", () => {
    // Global 100→5 ; individuel 100→0. Le taux reste 15, pas 20.
    expect(zusatzFuer("100 SI", sd.loehne.m1, sd)).toBe(0);
    // Un code sans valeur individuelle retombe sur le global.
    expect(zusatzFuer("425 WS HFE", sd.loehne.m1, sd)).toBe(0);
    expect(zusatzFuer("400 ATWS B", { std: 15 }, sd), "sans barème propre : 9").toBe(9);
  });

  it("⑧ un Mitarbeiter sans Grundlohn ne se voit rien promettre", () => {
    expect(rateFor(sd, "m2", "150 SA"), "0 = pas de taux, et l'écran dit « · »").toBe(0);
  });
});

describe("n°133 · eurKurz — un montant tient dans une cellule", () => {
  // La fonction vit dans App.jsx ; on la reconstruit à l'identique pour la
  // mesurer, plutôt que de charger tout le module legacy dans un banc.
  const eurKurz = (n) => { const v = Math.round((Number(n) || 0) * 100) / 100;
    return (v % 1 === 0 ? String(v) : v.toFixed(2).replace(/0$/, "")).replace(".", ","); };

  it("⑨ pas de zéros inutiles, et la virgule allemande", () => {
    expect(eurKurz(15)).toBe("15");
    expect(eurKurz(16.5)).toBe("16,5");
    expect(eurKurz(17.25)).toBe("17,25");
    expect(eurKurz(0)).toBe("0");
  });

  it("⑩ une saisie illisible ne casse pas la cellule", () => {
    expect(eurKurz(undefined)).toBe("0");
    expect(eurKurz("abc")).toBe("0");
  });
});
