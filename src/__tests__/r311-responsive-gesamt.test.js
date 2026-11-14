// ============================================================
//  R3.1.1 · 27.10.2026 — DIE CSS-/RESPONSIVE-KORREKTUR DER GANZEN APP
//  (src/styles/responsive-gesamt.js, am Ende des css-Templates von styles.js).
//
//  Gemessen mit Playwright gegen das Staging, 68 Ansichten × 8 Breiten
//  (360 … 2 560 px). Dieser Banc hält fest, was die Messung verlangt hat,
//  damit eine spätere Welle es nicht stillschweigend zurückdreht :
//    (a) die Schrift wächst ab 1 600 px mit dem Fenster, über zwei Ebenen
//        (die Stufen des Reglers stehen inline auf <html>) ;
//    (b) « Heute im Einsatz » im Cockpit : feste Spuren, keine gestreckte Zeile ;
//    (c) Kosten-Inventar stapelt nach der Breite der TABELLE, nicht des
//        Fensters ; Chips im Fliesstext haben ihre Höhe ;
//    (d) Dialoge wachsen mit der Schrift ; 44 px am Touch-Tablet ;
//    (e) « Deine Lage » der MA-Welt : die drei Horizonte in der Flucht.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../styles.js";
import { CSS_RESPONSIVE_GESAMT as R } from "../styles/responsive-gesamt.js";
import { TABLET_CSS } from "../styles/tablet.js";
import { QUALITAET_CSS } from "../styles/qualitaet.js";

const STYLES = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
const QUELLE = fs.readFileSync(path.resolve(process.cwd(), "src/styles/responsive-gesamt.js"), "utf8");

describe("R3.1.1 — responsive-gesamt hängt am Ende von styles.js", () => {
  //  14.11.2026, train 41 (A11Y-TUTO, decision M4 via CTRL 11:26Z) : le 39 a ajoute
  //  TABLET_CSS et QUALITAET_CSS APRES le gabarit, et le banc r35 (vert au gel,
  //  l.47) exige qu'ils aient le dernier mot. Deux blocs ne peuvent pas etre
  //  « le dernier » : la feuille de R3.1.1 vient donc JUSTE AVANT eux, a la fin du
  //  gabarit. L'exigence d'origine est tenue en entier — la feuille gagne a
  //  specificite egale sur tout ce que porte le gabarit — et aucune assertion de
  //  r35 n'est touchee. Ces deux lignes de styles.js (l.6 import, l.21440) sont
  //  Le banc r35 ⑥ epingle AUSSI la ligne 6 (regex ancree) et la derniere ligne
  //  (« `+TABLET_CSS+QUALITAET_CSS; ») : les deux lignes de P87 sont donc l.7 (ou
  //  les imports neufs se posent depuis B-04 v2) et l.21439, la ligne VIDE juste
  //  avant la fermeture du gabarit. Rien d'epingle n'est touche : la derniere ligne
  //  non vide reste « `+TABLET_CSS+QUALITAET_CSS; », donc r35 reste vert tel quel.
  //  Ces deux lignes sont deposees dans le bus (travail/M4/lignes/T41/P87.txt) :
  //  ce banc est rouge tant que l'assembleuse ne les a pas appliquees, et c'est voulu.
  it("der Block steht im css, ZULETZT im Template (direkt vor TABLET + QUALITAET)", () => {
    expect(css.includes(R)).toBe(true);
    expect(css.endsWith(R + "\n" + TABLET_CSS + QUALITAET_CSS)).toBe(true);
    expect(STYLES.trimEnd().endsWith("${CSS_RESPONSIVE_GESAMT}\n`+TABLET_CSS+QUALITAET_CSS;")).toBe(true);
  });

  it("styles.js bleibt zeilenneutral : 21 440 Zeilen", () => {
    expect(STYLES.split("\n").length - 1).toBe(21440);
  });

  it("die Hausregeln gelten auch hier : kein Backtick im CSS, keine Hex-Farbe, kein !important", () => {
    const innen = QUELLE.slice(QUELLE.indexOf("= `") + 3, QUELLE.lastIndexOf("`;"));
    expect(innen).not.toContain("`");
    expect(R).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(R).not.toContain("!important");
  });
});

describe("(a) die Schrift wächst mit dem grossen Bildschirm", () => {
  it("drei Stufen : 1,1 ab 1 600 px, 1,2 ab 1 920 px, 1,3 ab 2 400 px", () => {
    expect(R).toMatch(/min-width:1600px\)\{:root\{--gross-faktor:1\.1\}/);
    expect(R).toMatch(/min-width:1920px\)\{:root\{--gross-faktor:1\.2\}/);
    expect(R).toMatch(/min-width:2400px\)\{:root\{--gross-faktor:1\.3\}/);
  });

  it("alle elf Stufen und die drei Menübreiten werden auf body neu gesetzt, auf ganze Pixel gerundet", () => {
    for (const n of ["3xs", "xxs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"]) {
      expect(R).toContain(`--fsb-${n}:var(--fs-${n})`);
      expect(R).toContain(`--fs-${n}:round(calc(var(--fsb-${n}) * var(--gross-faktor)),1px)`);
    }
    for (const n of ["w", "w-eng", "w-max"]) expect(R).toContain(`--side-${n}:round(calc(var(--sideb-${n}) * var(--gross-faktor)),1px)`);
  });

  it("breite Datentabellen wachsen mit dem HALBEN Faktor (1,05 / 1,1 / 1,15)", () => {
    expect(R).toMatch(/min-width:1920px\)\{:root\{--tabellen-faktor:1\.1\}/);
    expect(R).toContain(":is(.table-scroll,.tbl-wrap,.matrix-scroll){");
    expect(R).toContain("--fs-md:round(calc(var(--fsb-md) * var(--tabellen-faktor)),1px)");
  });

  it("die sechs Rollen --t-* werden auf body neu gebunden (auf :root sind sie schon aufgelöst)", () => {
    for (const n of ["display", "titel", "kopf", "text", "klein", "mikro"]) expect(R).toMatch(new RegExp(`--t-${n}:var\\(--fs-`));
  });
});

describe("(b)-(e) die gemessenen Befunde", () => {
  it("(b) Heute im Einsatz : EINE Grid für die Liste, jede Zeile ein Subgrid (keine Spur je Zeile)", () => {
    const block = R.slice(R.indexOf("@container cockheute"), R.indexOf("/* ---- fin (b)"));
    expect(block).toContain(".sec-b>.drow{display:grid;grid-column:1/-1;grid-template-columns:subgrid");
    expect(block).toMatch(/grid-template-columns:max-content minmax\(0,14em\) max-content minmax\(0,11em\) repeat\(4,max-content\)/);
    expect(block).toContain("justify-content:start");
  });

  it("(b) die acht Kacheln des Cockpits : 4 + 4, ab 1 800 px eine Reihe", () => {
    expect(R).toContain('[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}');
    expect(R).toContain('[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(8,minmax(0,1fr))}');
  });

  it("(c) Kosten-Inventar stapelt nach der Breite der Tabelle (Container), die festen Spuren bleiben fest", () => {
    expect(R).toContain(".ki-tabelle{container-type:inline-size;container-name:kitab}");
    expect(R).toMatch(/@container kitab \(max-width:839px\)\{\s*\.ki-kopf\{display:none\}/);
    const gross = R.slice(R.indexOf(".ki-kopf,.ki-zeile{grid-template-columns:minmax(calc("), R.indexOf("@container kitab"));
    expect(gross).not.toMatch(/\bauto\b/);
  });

  it("(c) Chips im Fliesstext sind inline-block, ohne das hidden-Attribut zu brechen", () => {
    expect(R).toContain(".kf-chip:not(:where([hidden])),.wchip:not(:where([hidden])){display:inline-block}");
  });

  it("(c) Wochenplan am Telefon : die Schicht-Tür hat ihre eigene volle Zeile", () => {
    expect(R).toMatch(/max-width:620px\)\{\s*\.wm-band-tun>\.wm-schicht-tuer\{flex:1 1 100%\}/);
  });

  it("(d2) 44 px am Touch-Gerät auch über 620 px", () => {
    expect(R).toMatch(/@media \(pointer:coarse\) and \(min-width:621px\)\{[^}]*min-height:44px/);
  });

  it("(e) die drei Horizonte der MA-Lage ziehen sich über die volle Breite", () => {
    expect(R).toContain(".maapp .lma-horizonte{align-items:stretch}");
  });

  it("(e) keine Waise in der MA-Welt : drei Umschalter-Felder in einer Reihe, vier Zähler als 2 × 2", () => {
    expect(R).toContain(".maapp .seg2.wide:has(>button:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}");
    expect(R).toMatch(/max-width:519px\)\{\s*\.maapp \.ma-mat-stats:has\(>:nth-child\(4\):last-child\)\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
  });
});
