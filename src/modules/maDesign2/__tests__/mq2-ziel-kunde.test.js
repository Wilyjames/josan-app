// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-css 1l5g) — Plan au téléphone.
//   P2  flèches de semaine : cible 44 × 44 en jetons (ZIEL = --sp-7 − --sp-1), rond visible et page inchangés
//       (bord transparent, fond au padding-box, marge négative) ;
//   P3  « Auftraggeber A · A-2291 » : la ligne se replie (flex-wrap), le numéro reste entier (nowrap sur .mx-q-anr) ;
//   sonde navigateur scripts/css-mobil/ma-plan-ziel-kunde.mjs (320/360/390) : 0 rouge ; son mutant (coque d'avant)
//   rouge partout (P2) et à 320 (P3) — relevés commités ; mutants de source ci-dessous.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const regel = (css, sel) => { const i = css.indexOf(sel + "{"); return i < 0 ? "" : css.slice(i + sel.length + 1, css.indexOf("}", i)); };
const ZIEL = "calc(var(--sp-7) - var(--sp-1))";
const p2ok = (css) => { const r = regel(css, ".maapp .mx-wk .mx-ib.mx-q-wkziel"); return r.includes(`width:${ZIEL}`) && r.includes(`height:${ZIEL}`) && r.includes("solid transparent") && r.includes("background-clip:padding-box"); };
const p3ok = (css) => regel(css, ".maapp .mx-sc-k.mx-q-kunde").includes("flex-wrap:wrap") && regel(css, ".maapp .mx-sc-k.mx-q-kunde .mx-q-anr,.maapp .mx-sc-k.mx-q-kunde .mx-fnc").includes("white-space:nowrap");

describe("MA-DESIGN-2b · Plan tél. : cibles de semaine (P2) et numéro d'Auftrag (P3)", () => {
  it("classes posées, règles en jetons", () => {
    expect(PLAN.match(/className="mx-ib mx-q-wkziel"/g)).toHaveLength(2);
    expect(PLAN).toContain('<span className="mx-sc-k mx-q-kunde">');
    expect(PLAN).toContain('<span className="mx-q-anr">{m.anr}</span>');
    expect(p2ok(MQ2_CSS)).toBe(true);
    expect(p3ok(MQ2_CSS)).toBe(true);
  });
  it("sonde 320/360/390 : 0 rouge ; mutant rouge (P2 partout, P3 à 320)", () => {
    const ok = json("ma-plan-ziel-kunde.json"); const mu = json("ma-plan-ziel-kunde-mutant.json");
    expect(Object.keys(ok.tailles)).toEqual(["320x568", "360x740", "390x844"]);
    expect(ok.rot).toBe(0);
    expect(mu.mutant).toBe(true);
    for (const v of Object.values(mu.tailles)) expect(v.some((x) => x.p === "P2")).toBe(true);
    expect(mu.tailles["320x568"].some((x) => x.p === "P3")).toBe(true);
  });
  it("mutants de source : 40 px ou nowrap → le banc tombe", () => {
    const m2 = MQ2_CSS.replace(`.mx-q-wkziel{width:${ZIEL};height:${ZIEL}`, ".mx-q-wkziel{width:40px;height:40px");
    expect(m2).not.toBe(MQ2_CSS); expect(p2ok(m2)).toBe(false);
    const m3 = MQ2_CSS.replace(".mx-q-kunde{flex-wrap:wrap", ".mx-q-kunde{flex-wrap:nowrap");
    expect(m3).not.toBe(MQ2_CSS); expect(p3ok(m3)).toBe(false);
  });
});
