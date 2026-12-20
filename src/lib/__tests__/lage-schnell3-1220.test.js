// ============================================================
//  fix:v2_lage_schnell3_1220 — n°130, 3e lot : weekEinsaetzeLage = weekEinsaetze, valeur pour valeur. Clé absente / « aus » /
//  « AN » / « true » / vide / « an ». lib/woche.js est de la PAIE : il n'est ni ouvert ni chargé ici, il est remplacé par une
//  attrape NOMMÉE (weekEinsaetze, fonction pure inventée sur la forme { blocks: [{ pers: [{ perDay }] }] } : une liste NEUVE
//  d'objets neufs à chaque appel, comme l'original). L'égalité sur les vraies données est prouvée hors banc, en mode tout
//  (voir la fiche docs/schalter/fix-v2-lage-schnell3-1220.md).
//   ① AUS : weekEinsaetzeLage appelle weekEinsaetze à CHAQUE fois (même compte d'appels qu'hier).
//   ② AN : mêmes valeurs (toEqual) sur une semaine dense inventée ; une seule rechnung par semaine ; une liste neuve de
//      copies à chaque appel (trier, annoter ou vider la sienne ne touche pas celle du suivant).
//   ③ AN : la semaine neuve, des blocks remplacés ou un brouillon de geste → recalcul (valeurs à jour).
//   ④ les 15 lecteurs de la Lage importent weekEinsaetzeLage SOUS le nom weekEinsaetze, et seulement par leur ligne d'import.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";

let APPELS = 0;
vi.mock("../woche.js", () => ({
  weekEinsaetze: (week) => {
    APPELS += 1;
    const aus = [];
    if (!week || !Array.isArray(week.blocks)) return aus;
    week.blocks.forEach((b, bi) => (b.pers || []).forEach((p, pi) => (p.perDay || []).forEach((pd, tag) => {
      if (pd && pd.gemeldet) aus.push({ bi, pi, tag, name: pd.gemeldet, maId: pd.maId || null, funktion: pd.funktion || "", wirk: { netto: 8, tag } });
    })));
    return aus;
  },
}));
import { schalterLeserSetzen } from "../schalterKarte.js";
import { weekEinsaetzeLage, LAGE_SCHNELL3_SCHALTER, lageSchnell3An } from "../weekEinsaetzeLage.js";
import { weekEinsaetzeCacheZaehler } from "../weekEinsaetzeCache.js";
import { weekEinsaetze } from "../woche.js";

afterEach(() => { schalterLeserSetzen(null); });
const setze = (w) => schalterLeserSetzen(() => (w === undefined ? {} : { [LAGE_SCHNELL3_SCHALTER]: w }));
const woche = (n = 60, versatz = 0) => ({ tag: `KW51-2026-${versatz}`, monday: "2026-12-14", blocks: Array.from({ length: n }, (_, b) => ({
  pers: [0, 1, 2, 3].map((j) => ({ perDay: Array.from({ length: 7 }, (_, t) => (((b + j + t + versatz) % 5) ? { gemeldet: `Person ${(b * 4 + j + t) % 150} (erfunden)`, maId: `e${(b * 4 + j + t) % 150}`, funktion: "SIPO" } : {})) })),
})) });

describe("① AUS : l'appel d'hier à chaque fois", () => {
  for (const w of [undefined, "aus", "AN", true, ""]) it(`clé ${JSON.stringify(w)}`, () => {
    setze(w); expect(lageSchnell3An()).toBe(false);
    const W = woche(); const vor = APPELS;
    for (let i = 0; i < 5; i++) expect(weekEinsaetzeLage(W)).toEqual(weekEinsaetze(W));
    expect(APPELS - vor).toBe(10);
  });
});

describe("② AN : mêmes valeurs, une rechnung, des copies", () => {
  it("mêmes valeurs que l'appel d'hier ; 1 rechnung pour 20 lectures de la même semaine", () => {
    const W = woche(); setze(undefined); const ref = weekEinsaetze(W);
    expect(ref.length).toBeGreaterThan(1000);
    setze("an"); expect(lageSchnell3An()).toBe(true);
    const z0 = weekEinsaetzeCacheZaehler();
    for (let i = 0; i < 20; i++) expect(weekEinsaetzeLage(W)).toEqual(ref);
    const z1 = weekEinsaetzeCacheZaehler();
    expect(z1.rechnungen - z0.rechnungen).toBe(1);
    expect(z1.treffer - z0.treffer).toBe(19);
  });
  it("chaque appel rend une liste neuve de copies : la muter ne touche pas le suivant", () => {
    setze("an"); const W = woche(10);
    const a = weekEinsaetzeLage(W), b = weekEinsaetzeLage(W);
    expect(a).not.toBe(b); expect(a[0]).not.toBe(b[0]); expect(a[0].wirk).not.toBe(b[0].wirk);
    a.sort((x, y) => y.tag - x.tag); a[0].name = "verändert"; a[0].wirk.netto = -1; a.length = 1;
    setze(undefined); const ref = weekEinsaetze(W); setze("an");
    expect(weekEinsaetzeLage(W)).toEqual(ref);
  });
});

describe("③ AN : ce qui change est relu", () => {
  it("semaine neuve, blocks remplacés, blocks allongés en place, brouillon de geste", () => {
    setze("an"); const W = woche(12);
    const frisch = (x) => { setze(undefined); const r = weekEinsaetze(x); setze("an"); return r; };
    expect(weekEinsaetzeLage(W)).toEqual(frisch(W));
    const W2 = { ...W, blocks: woche(12, 3).blocks };
    expect(weekEinsaetzeLage(W2)).toEqual(frisch(W2));
    W.blocks = woche(8, 1).blocks;   // blocks remplacés sur le même objet semaine
    expect(weekEinsaetzeLage(W)).toEqual(frisch(W));
    W.blocks.push(woche(1, 2).blocks[0]);   // longueur changée en place
    expect(weekEinsaetzeLage(W)).toEqual(frisch(W));
  });
});

describe("④ les 15 lecteurs de la Lage", () => {
  const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
  const LESER = ["modules/zwillingRegler/leitstand/kette.js", "modules/zwillingRegler/stundenKette.js", "modules/zwillingRegler/kettePremium/wahrheit.js",
    "modules/zwillingRegler/kettePremium/vertrag.js", "modules/zwillingRegler/kettePremium/lnFakten.js", "modules/zwillingRegler/kettePremium/lvBeobachter.js",
    "modules/zwillingRegler/q3/abdeckung.js", "modules/zwillingRegler/q3/schichtLv.js", "modules/zwillingRegler/q2/abwesenheitPrognose.js",
    "modules/zwillingRegler/q2/aushangRisiko.js", "modules/zwillingRegler/raccord7/stimme.js", "modules/zwillingRegler/r36/bilanzGemessen.js",
    "lib/smart/beifahrerPlan.js", "lib/smart/startTag.js", "lib/smart/verbunden.js"];
  for (const f of LESER) it(f, () => {
    const s = fs.readFileSync(path.join(WURZEL, f), "utf8");
    expect(s).toMatch(/import \{ weekEinsaetzeLage as weekEinsaetze \} from "[./]*(lib\/)?weekEinsaetzeLage\.js";/);
    for (const m of s.matchAll(/import \{([^}]*)\} from "[^"]*woche\.js"/g)) expect(m[1].split(",").map((x) => x.trim())).not.toContain("weekEinsaetze");
  });
});
