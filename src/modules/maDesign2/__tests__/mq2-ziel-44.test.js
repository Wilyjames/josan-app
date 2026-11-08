// ============================================================
//  08.11 · MA-DESIGN-2b (A, inventaire MA M20) — cible 44 px dans Plan et Stunden, par le jeton --mx-ziel de la coque
//  (1b, 5635f4d2a8) et la même zone invisible centrée (::after) :
//   ① les gestes de 2b relevés par la sonde de 1b sont dans la règle : pied du Plan (Wecker / Push / Notfall), liens du
//     panneau de la Schicht, « kopieren » (.mx-cpy), « Tag / Woche / Monat » ; les flèches de semaine sont chez la coque ;
//   ② les segments se touchent → largeur vraie --mx-ziel + --sp-1 ; aucune taille brute (jetons seuls) ;
//   ③ sonde navigateur (scripts/css-mobil/ma-ziel-44.mjs, elementFromPoint à ±21,5 px) : rouge avant (19), vert après
//     (0) à 320 / 360 / 390 / 1269, et le mutant (zone retirée) rouge ;
//   ④ mutants : un geste retiré de la liste ; la zone ramenée à 100 % ; le segment à --mx-ziel juste.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const ZONE = /\.maapp :is\(([^)]*)\)::after\{content:"";position:absolute;left:50%;top:50%;width:max\(100%,var\(--mx-ziel\)\);height:max\(100%,var\(--mx-ziel\)\);transform:translate\(-50%,-50%\)\}/;
const GESTEN = [".mx-pl-foot button", ".mx-sd-links button", ".mx-cpy", ".mx-seg.mx-q-rechts button"];
const SEG = ".maapp .mx-seg.mx-q-rechts button{min-width:calc(var(--mx-ziel) + var(--sp-1))}";
const gruen = (css) => {
  const m = ZONE.exec(css); if (!m) return false;
  const l = m[1].split(",");
  return GESTEN.every((g) => l.includes(g)) && css.includes(SEG)
    && css.includes(".maapp :is(.mx-pl-foot button,.mx-sd-links button,.mx-seg.mx-q-rechts button){position:relative}");
};

describe("MA-DESIGN-2b · cible 44 px dans Plan et Stunden (M20)", () => {
  it("① les gestes de 2b portent la zone --mx-ziel ; les flèches de semaine, la coque", () => {
    expect(MA_APP_TOKENS_CSS).toMatch(/--mx-ziel:44px;/);
    expect(gruen(MQ2_CSS)).toBe(true);
    expect(ZONE.exec(MA_APP_CSS)[1].split(",")).toContain(".mx-ib");
    // .mx-cpy est déjà en position absolue : la règle ne la repasse pas en relative
    const sel = MQ2_CSS.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{position:relative\}/g) || [];
    expect(sel.some((r) => r.includes(".mx-cpy"))).toBe(false);
  });
  it("② segments à --mx-ziel + --sp-1, jetons seuls", () => {
    const m20 = MQ2_CSS.slice(MQ2_CSS.indexOf("/* M20"), MQ2_CSS.indexOf("/* M16"));
    expect(m20).toContain("--mx-ziel");
    expect(m20).not.toMatch(/\d+px/);
    expect(m20).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
  it("③ sonde : rouge avant, verte après à 320 / 360 / 390 / 1269, mutant rouge", () => {
    const vorher = json("ma-ziel-44-vorher.json"); const nachher = json("ma-ziel-44.json"); const mut = json("ma-ziel-44-mutant.json");
    expect(vorher.rot).toBe(19);
    expect(nachher.rot).toBe(0);
    expect(Object.keys(nachher.tailles)).toEqual(["320x568", "360x740", "390x844", "1269x900"]);
    expect(mut.mutant).toBe(true); expect(mut.rot).toBeGreaterThan(0);
  });
  it("④ mutants : un geste retiré, la zone à 100 %, le segment à 44 juste → rouge", () => {
    expect(gruen(MQ2_CSS.replace(",.mx-cpy,", ","))).toBe(false);
    const zone = ZONE.exec(MQ2_CSS)[0];   // la règle M20 elle-même (d'autres règles portent la même zone)
    expect(gruen(MQ2_CSS.replace(zone, zone.replace("width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel))", "width:100%;height:100%")))).toBe(false);
    expect(gruen(MQ2_CSS.replace(SEG, ".maapp .mx-seg.mx-q-rechts button{min-width:var(--mx-ziel)}"))).toBe(false);
  });
});
