// ------------------------------------------------------------
//  DÉFAUT n°422 (K-0259 puis K-0263, confirmé à l'écran le 29.08) — LA POSE
//  D'UN NOM AU PLAN N'ÉTAIT JAMAIS JOURNALISÉE.
//
//  MESURÉ EN PRODUCTION : pose atomique de P-R01-VOLLZEIT sur la ligne
//  FUNKTION « 100 SI » de P-R08-BAUSTELLE (KW 35), persistée (capture +
//  mini-carte) ; le Verlauf, page entièrement rechargée : 49 entrées AVANT,
//  49 entrées APRÈS, les mêmes dix premières lignes. Le retrait immédiat non
//  plus. La rubrique A13 (la trace) exige « qui a mis qui, où, quel jour ».
//
//  Ce banc lit la source : le geste qui écrit la cellule (setP, App.jsx) écrit
//  aussi au Verlauf, à la pose comme au retrait, sans bloquer l'écran.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("n°422 — poser ou retirer un nom au plan s'écrit au Verlauf", () => {
  it("① la pose écrit schicht_zugewiesen avec la semaine, le Kasten, le jour, la Baustelle et la fonction", () => {
    const i = APP.indexOf('aktion:"schicht_zugewiesen"');
    expect(i, "K-0263 : 49 entrées avant, 49 après").toBeGreaterThan(0);
    const bloc = APP.slice(i - 200, i + 300);
    expect(bloc).toContain('domaene:"plan"');
    expect(bloc).toContain("ref:week.tag");
    // 02.09.2026, agents — « Les deux moitiés du Verlauf du plan ne parlent
    // pas la même langue » : `e.zugewiesen` est un IDENTIFIANT, alors que la
    // ligne « retire » (② ci-dessous) porte un NOM. Les deux lignes d'une
    // même cellule ne se rejoignaient pas à l'œil (A13). `nachher` porte
    // désormais le NOM ; l'identifiant reste, dans `details.maId`, où il
    // lève l'homonymie sans changer la monnaie de la ligne.
    expect(bloc).toContain("nachher:e.name||e.zugewiesen");
    expect(bloc).toContain("maId:e.zugewiesen");
    expect(bloc).toContain("baustelle:spurBaustelle()");
    expect(bloc).toContain("funktion:zelle.funktion||null");
  });

  it("② le retrait écrit schicht_entfernt, avec le nom retiré en `vorher`", () => {
    const i = APP.indexOf('aktion:"schicht_entfernt"');
    expect(i).toBeGreaterThan(0);
    const bloc = APP.slice(i - 200, i + 300);
    expect(bloc).toContain("vorher:e.entfernt,nachher:null");
  });

  it("③ le journal ne bloque jamais le geste : promesse détachée, erreur avalée", () => {
    for (const aktion of ["schicht_zugewiesen", "schicht_entfernt"]) {
      const i = APP.indexOf(`aktion:"${aktion}"`);
      expect(APP.slice(i, APP.indexOf("})", i) + 22)).toContain(".catch(()=>{})");
    }
  });
});
