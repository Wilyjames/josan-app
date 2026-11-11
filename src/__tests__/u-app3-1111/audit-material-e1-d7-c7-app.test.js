// u-app3 · audit M2.audit-material (docs/AUDIT-1111/material.md, m2/audit-material-1111), part App.jsx :
//   E1 — les deux rappels onPlanMengeAendern (≈ l.15409 Material, ≈ l.15761 Material-Verfolgung) écrivaient la quantité
//        SORTIE comme total du plan (plan 10, 8 dehors, vorgabe = reste 2, on sort 3 → le plan passait à 3) ;
//   D7 — MaterialLage recevait une ligne de materialVerlauf par JOUR planifié : le stock dehors multiplié par les jours ;
//   C7 — seedeDemoMaterial (async) appelé sans attendre ni attraper (≈ l.1472, ≈ l.3008).
// Le banc joue les expressions telles qu'App.jsx les porte. Rouge sur la prod c15b37dde7, vert sur a/u-app3-c-1111.
// La part composants d'E1 (MaterialAktionSheet, MaterialMaBereich : la Baustelle) est à M1 : son banc reste sur m2/audit-material-1111.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const clean = (s) => String(s ?? "").trim();

/** Les rappels onPlanMengeAendern d'App.jsx, exécutables. */
function rappels() {
  const out = []; let i = APP.indexOf("onPlanMengeAendern={async(v,menge)=>{");
  while (i >= 0) {
    const a = i + "onPlanMengeAendern={".length; let t = 0, j = a;
    for (; j < APP.length; j++) { const c = APP[j]; if (c === "{") t++; else if (c === "}") { if (t === 0) break; t--; } }
    out.push(APP.slice(a, j)); i = APP.indexOf("onPlanMengeAendern={async(v,menge)=>{", j);
  }
  return out;
}

describe("E1 · App.jsx : le rappel du plan garde le TOTAL", () => {
  const rs = rappels();
  it("les deux rappels sont trouvés", () => { expect(rs.length).toBe(2); });
  it("plan 10, reste 2 (8 dehors), on sort 3 → le plan passe à 11 (10 + écart 1), pas à 3", async () => {
    for (const r of rs) {
      const week = { blocks: [{ mat: [{ artikelId: "a1", name: "Bake (erfunden)", menge: 10 }] }] };
      const updateWeek = (wi, f) => f(week);
      const f = new Function("updateWeek", "zentralerMonatsStopp", "matMonatVonRef", "data", "toast", `return (${r});`)(
        updateWeek, async () => null, () => null, { weeks: [week] }, () => {});
      await f({ wi: 0, bi: 0, mi: 0, menge: 2 }, 3);
      expect(week.blocks[0].mat[0].menge).toBe(11);
    }
  });
  it("on sort moins que le reste (1 sur 2) → le plan baisse d'autant (9)", async () => {
    for (const r of rs) {
      const week = { blocks: [{ mat: [{ menge: 10 }] }] };
      const f = new Function("updateWeek", "zentralerMonatsStopp", "matMonatVonRef", "data", "toast", `return (${r});`)(
        (wi, fn) => fn(week), async () => null, () => null, { weeks: [week] }, () => {});
      await f({ wi: 0, bi: 0, mi: 0, menge: 2 }, 1);
      expect(week.blocks[0].mat[0].menge).toBe(9);
    }
  });
});

describe("D7 · App.jsx : MaterialLage reçoit une ligne par Material et Baustelle, pas une par jour", () => {
  it("la même Bake 5 jours sur la même Baustelle compte une fois", () => {
    const a = APP.indexOf("positionen={planVerlauf.filter(");
    expect(a).toBeGreaterThan(0);
    const ausdruck = APP.slice(a + "positionen={".length, APP.indexOf("\n", a)).replace(/\s*\/\*[\s\S]*?\*\/\s*$/, "");
    const DRAUSSEN_STATUS = ["ausgegeben", "im Einsatz"];
    const tage = [0, 1, 2, 3, 4].map((t) => ({ artikelId: "a1", artikel: "Bake (erfunden)", menge: 10, status: "im Einsatz", baustelle: "AUD-A", dtag: 4 - t }));
    const andere = { artikelId: "a1", artikel: "Bake (erfunden)", menge: 4, status: "im Einsatz", baustelle: "AUD-B", dtag: 0 };
    const planVerlauf = [...tage, andere];
    const r = new Function("planVerlauf", "DRAUSSEN_STATUS", "clean", `return ${ausdruck};`)(planVerlauf, DRAUSSEN_STATUS, clean);
    expect(r.length).toBe(2);
    expect(r.reduce((s, v) => s + v.menge, 0)).toBe(14);
    expect(r[0].dtag).toBe(4);   // la plus récente reste
  });
});

describe("C7 · App.jsx : seedeDemoMaterial n'est plus lancé dans le vide", () => {
  it("chaque appel est attendu ou attrapé", () => {
    const zeilen = APP.split("\n").filter((l) => /seedeDemoMaterial\(\)/.test(l) && !/import /.test(l));
    expect(zeilen.length).toBe(2);
    for (const z of zeilen) expect(z).toMatch(/await seedeDemoMaterial\(\)|seedeDemoMaterial\(\)\.catch\(/);
  });
});
