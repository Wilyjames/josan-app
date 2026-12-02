// ============================================================
//  HOTFIX 17.11.2026 · WOCHENPLAN — LE NOM À CÔTÉ DE « NICHT GESENDET »
//
//  Signalé par le propriétaire sur son téléphone (captures du 17.11, 08:20) :
//  dans une carte du Wochenplan, dès qu'une personne porte la marque
//  « Änderung nicht gesendet », son nom se casse lettre par lettre sur quatre
//  à huit lignes, et la voiture tombe seule sur une ligne.
//
//  LA CAUSE, MESURÉE DANS LE NAVIGATEUR. La ligne d'une personne
//  (`.wm-linien .wm-crow`) est une grille à trois colonnes :
//  fonction | nom (minmax(0,1fr)) | auto. Le JSX y pose QUATRE enfants :
//  la fonction, le nom, la marque (NichtGesendetMarke), puis `.wm-zusatz`
//  (voiture, hébergement, blocage). La marque prenait donc la troisième
//  colonne à sa pleine largeur (185 px, sans retour à la ligne) et ne laissait
//  au nom que 43 à 75 px sur un téléphone, 0 px sur un écran large (le nom
//  disparaissait) ; `.wm-zusatz`, quatrième enfant, tombait sur une ligne à lui.
//
//  LA CORRECTION. La marque passe sur sa propre ligne, sous le nom, sur toute
//  la largeur restante, et peut revenir à la ligne ; `.wm-zusatz` est épinglé
//  à la troisième colonne de la première ligne. Le nom retrouve sa colonne.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const lesen = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const STYLE = lesen("src/styles.js");
const APP = lesen("src/legacy/App.jsx");
const regel = (selektor) => {
  const i = STYLE.indexOf(selektor + "{");
  return i < 0 ? null : STYLE.slice(i + selektor.length + 1, STYLE.indexOf("}", i));
};

describe("HOTFIX 17.11 · la ligne d'une personne dans une carte du Wochenplan", () => {
  it("la ligne est toujours la grille à trois colonnes : fonction, nom, compléments", () => {
    expect(regel(".wm-linien .wm-crow")).toContain("grid-template-columns:minmax(18px,max-content) minmax(0,1fr) auto");
  });
  it("le JSX pose toujours la marque juste après le nom, puis les compléments", () => {
    expect(APP).toMatch(/<b className=\{t\.nm&&t\.farbe\?"bst-nm-"\+t\.farbe:""\}>\{t\.nm\|\|tt\("offen"\)\}<\/b><NichtGesendetMarke grund=\{t\.ng\}\/>\{\(t\.auto\|\|t\.uk\|\|t\.sperre\)&&<span className="wm-zusatz">/);
  });
  it("la marque « nicht gesendet » a sa propre ligne, sous le nom, et ne prend plus la colonne du nom", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r, "la règle de la marque").toBeTruthy();
    expect(r).toContain("grid-column:3");   // HF8 : sur la ligne du nom, plus dessous
    expect(r).toContain("grid-row:1");
  });
  it("la marque peut revenir à la ligne : elle ne dépasse pas d'une carte étroite", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r).toContain("white-space:nowrap");   // HF8 : une icône seule ne revient pas à la ligne
  });
  it("les compléments (voiture, hébergement, blocage) restent sur la ligne du nom, à droite", () => {
    const r = regel(".wm-linien .wm-crow>.wm-zusatz");
    expect(r, "la règle des compléments").toBeTruthy();
    expect(r).toContain("grid-column:3");
    expect(r).toContain("grid-row:1");
  });
});

// ============================================================
//  SUITE DU 17.11 (capture de 09:07, production) — « À LA RACINE ».
//  Mesuré dans Chromium à 390, 820 et 1440 px, la marque injectée telle que
//  NichtGesendetMarke la rend :
//   · 390 px, vue du jour : le nom tombait de 209–260 px à 43–75 px. Là, et là
//     seulement, le nom peut revenir à la ligne (`white-space:normal`,
//     `overflow-wrap:break-word`, styles/wochenplan.js) dans une colonne
//     `minmax(0,1fr)` SANS PLANCHER : c'est ce couple qui le cassait lettre par
//     lettre. La colonne du nom reçoit un plancher : plus aucun enfant, présent
//     ou à venir, ne peut l'écraser.
//   · 820 et 1440 px, vue de la semaine : le nom tombait à 0 px ; avec la règle
//     il garde sa largeur (23–60 px et 68–105 px, celle d'une ligne sans marque).
//     Dans ces cartes de 88 à 133 px la marque faisait une grosse pastille
//     centrée et coupait « ÄNDERU/NG » : elle prend toute la largeur de la ligne
//     (sous la fonction aussi) et devient une étiquette compacte, alignée à gauche.
//   · LE FRÈRE : la table du Kasten (« Abgerechnet als »). Le champ du nom n'y
//     est pas comprimé (160 → 160 px), mais au téléphone la marque, en ligne et
//     sans retour, était coupée au bord de la cellule (168 px) : elle revient
//     à la ligne dans sa cellule.
// ============================================================
const WP = lesen("src/styles/wochenplan.js");
//  Le sélecteur porte `${T}` (la vue du jour, gabarit du fichier) : la fin de la règle se cherche APRÈS le sélecteur.
const regelWp = (selektor) => {
  const i = WP.indexOf(selektor + "{");
  return i < 0 ? null : WP.slice(i + selektor.length + 1, WP.indexOf("}", i + selektor.length));
};

describe("HOTFIX 17.11 · à la racine : le nom ne peut plus se casser lettre par lettre", () => {
  it("vue du jour : le nom y revient toujours à la ligne — c'est là qu'il lui faut un plancher", () => {
    const r = regelWp(".wm ${T} .wm-crow b");
    expect(r).toContain("white-space:normal");
    expect(r).toContain("overflow-wrap:break-word");
  });
  it("vue du jour : la colonne du nom a un plancher, plus jamais minmax(0,…)", () => {
    const kopf = ".wm ${T} .wm-crow{grid-template-columns:";
    const i = WP.indexOf(kopf);
    expect(i, "la grille de la vue du jour").toBeGreaterThan(-1);
    const r = WP.slice(i + kopf.length - "grid-template-columns:".length, WP.indexOf("}", i + kopf.length));
    expect(r).toContain("grid-template-columns:minmax(18px,max-content) minmax(min(12ch,60%),1fr) auto");
    expect(r).not.toContain("minmax(0,");
  });
  it("vue du jour : la marque reste sous le NOM (pas sous la fonction)", () => {
    const r = regelWp(".wm ${T} .wm-crow>[data-nicht-gesendet]");
    expect(r, "HF8 : dans la vue du jour la marque n'est plus sous le nom — elle est sur sa ligne, à taille de lecture").toBeTruthy();
    expect(r).not.toContain("grid-column");
    expect(r).toContain("font-size:var(--fs-sm)");
  });
  it("vue de la semaine : la marque est une étiquette compacte, alignée à gauche", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r).toContain("border-radius:6px");   // HF8 : icône seule
  });
  it("aucune ligne sans marque ne change : la grille de base est intacte et le nom garde nowrap + ellipse hors vue du jour", () => {
    expect(regel(".wm-linien .wm-crow")).toContain("white-space:nowrap");
    expect(regel(".wm-linien .wm-crow b")).toContain("text-overflow:ellipsis");
  });
});

describe("HOTFIX 17.11 · le frère : la marque dans la table du Kasten", () => {
  it("le Kasten peint toujours la marque dans les jetons de « Abgerechnet als »", () => {
    expect(APP).toContain("chips={<><NichtGesendetMarke grund={ngS}/>");
  });
  it("la marque revient à la ligne dans sa cellule au lieu d'être coupée au bord", () => {
    //  Mesuré : `.dispo-plan .k2-team .wchip{white-space:nowrap}` (0,3,0) battait une règle `.k2-team td […]` (0,2,1) —
    //  la marque restait coupée. Le sélecteur porte donc `.dispo-plan` : (0,3,1).
    const r = regel(".dispo-plan .k2-team td [data-nicht-gesendet]");
    expect(r, "la règle de la marque dans le Kasten, assez forte pour battre le nowrap des jetons").toBeTruthy();
    expect(lesen("src/styles/refonte/dispo.js")).toContain(".dispo-plan .k2-team .wchip{white-space:nowrap}");
    expect(r).toContain("position:absolute");   // HF8 : icône seule, dans le coin du champ
  });
  it("la marque est toujours rendue avec l'attribut que ces règles visent", () => {
    const M = lesen("src/modules/einsatzsteuerung/components/NichtGesendetMarke.jsx");
    expect(M).toContain('className="wchip amber" data-nicht-gesendet={grund}');
    expect(M).toContain('className="wchip red" data-nicht-gesendet="ohneAkte"');
  });
});

describe("HOTFIX 17.11 · garde-fous de la maison", () => {
  it("styles.js reste neutre en lignes (21 440)", () => {
    expect(STYLE.split("\n").length - 1).toBe(21441);   // rouges-1202 : 21 440 + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
  });
  it("styles/wochenplan.js reste neutre en lignes (288)", () => {
    expect(WP.split("\n").length - 1).toBe(288);
  });
});

// ============================================================
//  HF8 (17.11.2026, ordre du propriétaire, capture de 10:02) — « Sur le téléphone comme sur
//  l'ordinateur, les Kasten doivent avoir la même taille uniforme ». La marque sous le nom
//  ajoutait une ligne par personne : un Kasten de 6 personnes marquées faisait plus du double
//  de hauteur. TRANCHÉ : la marque est une ICÔNE SEULE, sur la ligne du nom, toujours à la même
//  place (fin de ligne, avant la voiture) ; ses mots restent dans `title` et `aria-label`.
//  Aucune ligne en plus, nulle part ; le nom garde sa colonne et son plancher.
//  Mesuré dans Chromium à 390, 820 et 1440 px : hauteur de la ligne avec marque = sans marque.
// ============================================================
const MARKE = lesen("src/modules/einsatzsteuerung/components/NichtGesendetMarke.jsx");

describe("HF8 · la marque « nicht gesendet » n'ajoute plus de ligne", () => {
  it("la marque est une icône seule : ses mots sont dans aria-label et title, plus dans le texte", () => {
    expect(MARKE).toMatch(/role="img" aria-label=\{wort\}/);
    expect(MARKE).toMatch(/title=\{wort \+ " — " \+/);
    expect(MARKE).toMatch(/>📨<\/span>/);
    expect(MARKE).toMatch(/>📵<\/span>/);
    expect(MARKE).not.toMatch(/📨 \{/);
    expect(MARKE).not.toMatch(/📵 \{/);
  });
  it("les mots restent ceux de la maison, traduits", () => {
    expect(MARKE).toContain('tt("Änderung nicht gesendet")');
    expect(MARKE).toContain('tt("nicht gesendet")');
    expect(MARKE).toContain('tt("nicht zustellbar (ohne Akte)")');
  });
  it("carte du Wochenplan : la marque est sur la ligne du nom — plus jamais de deuxième rangée", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r).toContain("grid-column:3");
    expect(r).toContain("grid-row:1");
    expect(r).not.toContain("grid-row:2");
    expect(STYLE).not.toMatch(/\.wm-crow>\[data-nicht-gesendet\]\{[^}]*grid-row:2/);
    expect(WP).not.toMatch(/\[data-nicht-gesendet\]\{[^}]*grid-column:2\/-1/);
  });
  it("la ligne marquée a une quatrième colonne pour la voiture ; la ligne sans marque garde ses trois colonnes", () => {
    expect(regel(".wm-linien .wm-crow:has(>[data-nicht-gesendet])")).toContain("grid-template-columns:minmax(18px,max-content) minmax(0,1fr) auto auto");
    expect(regel(".wm-linien .wm-crow:has(>[data-nicht-gesendet])>.wm-zusatz")).toContain("grid-column:4");
    expect(regel(".wm-linien .wm-crow")).toContain("grid-template-columns:minmax(18px,max-content) minmax(0,1fr) auto;");
  });
  it("la marque ne dépasse pas la hauteur de la ligne : pas de marge, pas de retour à la ligne", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r).toContain("padding:0 1px");
    expect(r).toContain("margin:0 -2px");
    expect(r).toContain("line-height:1.2");
    expect(r).toContain("white-space:nowrap");
    expect(r).not.toContain("margin:0 0 3px");
  });
  it("vue du jour : le plancher du nom vaut aussi pour la ligne marquée", () => {
    const kopf = ".wm ${T} .wm-crow:has(>[data-nicht-gesendet]){";
    const i = WP.indexOf(kopf);
    expect(i, "la grille de la ligne marquée, vue du jour").toBeGreaterThan(-1);
    expect(WP.slice(i + kopf.length, WP.indexOf("}", i + kopf.length))).toContain("grid-template-columns:minmax(18px,max-content) minmax(min(12ch,60%),1fr) auto auto");
  });
  it("table du Kasten : l'icône est posée dans le coin du champ du nom — elle ne prend aucune place dans la rangée des jetons", () => {
    //  Mesuré : dans la rangée des jetons (Σ h/W, ★), l'icône repassait à la ligne au téléphone (cellule de 168 px) : +20 px.
    const r = regel(".dispo-plan .k2-team td [data-nicht-gesendet]");
    expect(r).toContain("position:absolute");
    expect(r).toContain("top:5px");
    expect(r).toContain("right:6px");
    expect(STYLE).toContain(".nwahl{position:relative;display:block}");   // l'ancre de la position : NamensWahl rend les jetons DANS .nwahl
    expect(lesen("src/modules/einsatzsteuerung/components/NamensWahl.jsx")).toMatch(/<\/span>\s*\{chips\}/);
  });
  it("table du Kasten : le nom ne passe pas sous l'icône", () => {
    expect(regel(".dispo-plan .k2-team .nwahl:has(>[data-nicht-gesendet]) .nwahl-in")).toContain("padding-right:26px");
  });
});
