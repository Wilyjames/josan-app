// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-css N112, BLOQUANT sécurité ; ouvert depuis 48il) — Plan, feuille « Notfall » : le
//  bouton « 112 » était écrasé à 19 px (flex:1 de .mx-btn.gold dans la colonne .mx-sh-b, base 0). Dans les feuilles
//  de 2b (Blatt.jsx → .mx-q-blatt) un bouton du corps garde sa hauteur (flex:none) et au moins --mx-ziel ; la croix
//  « Schließen » (.mx-x, 34) reçoit la zone invisible centrée --mx-ziel (M20). Les feuilles de 1b ne sont pas touchées.
//  Sonde ma-plan-notfall-112.mjs, DOIGT RÉEL (touchscreen.tap au téléphone, mouse.click au bureau), 9 points :
//  avant 112 = 6/9 (19 px), croix 5/9 (1/9 au bureau) ; après 9/9 partout ; mutant rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const BLATT = readFileSync(new URL("../Blatt.jsx", import.meta.url), "utf8");
const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const KNOPF = ".maapp .mx-q-blatt .mx-sh-b > .mx-btn{flex:none;min-height:var(--mx-ziel)}";
const KREUZ = '.maapp .mx-q-blatt .mx-sh-h .mx-x::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)}';
const gruen = (css, blatt) => css.includes(KNOPF) && css.includes(KREUZ) && css.includes(".maapp .mx-q-blatt .mx-sh-h .mx-x{position:relative}")
  && blatt.includes('className={"mx-sheet mx-q-blatt" + (offen ? " on" : "")}');

describe("MA-DESIGN-2b · N112 : « 112 » et la croix des feuilles au doigt réel", () => {
  it("règles de 2b, limitées aux feuilles de 2b ; « 112 » est bien dans le corps de la feuille Notfall", () => {
    expect(gruen(MQ2_CSS, BLATT)).toBe(true);
    expect(PLAN).toMatch(/<div className="mx-sh-b" data-anker="mitarbeiter-notfall">\s*<a className="mx-btn gold full" href="tel:112">112<\/a>/);
    expect(MQ2_CSS).not.toMatch(/\.maapp \.mx-sh-b > \.mx-btn\{/);   // pas de règle générale : les feuilles de 1b restent à 1b
  });
  it("sonde au doigt réel : avant 112 écrasé (19 px), après 9/9 à 320/390/1440 ; mutant rouge", () => {
    const v = json("ma-plan-notfall-112-vorher.json"); const n = json("ma-plan-notfall-112.json"); const m = json("ma-plan-notfall-112-mutant.json");
    const vor112 = Object.values(v.tailles).flat().filter((f) => /tel:112/.test(f.sel));
    expect(vor112.length).toBe(3); for (const f of vor112) { expect(f.gr[1]).toBe(19); expect(f.ok).toBeLessThan(9); }
    expect(n.rot).toBe(0); expect(Object.keys(n.tailles)).toEqual(["320x568", "390x844", "1440x900"]);
    expect(m.mutant).toBe(true); expect(m.rot).toBeGreaterThan(0);
  });
  it("mutants de source → rouge", () => {
    expect(gruen(MQ2_CSS.replace(KNOPF, ""), BLATT)).toBe(false);
    expect(gruen(MQ2_CSS.replace("width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)}", "width:100%;height:100%;transform:translate(-50%,-50%)}"), BLATT)).toBe(false);
    expect(gruen(MQ2_CSS, BLATT.replace("mx-sheet mx-q-blatt", "mx-sheet"))).toBe(false);
  });
});
