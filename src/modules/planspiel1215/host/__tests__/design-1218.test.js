// ============================================================
//  DESIGN PREMIUM 1218 — la feuille de la porte (host/design.js), la clé (host/schalter.js) et son appel au montage (host/puls.js).
//   ① la clé : seulement « an » allume ; illisible = AUS ;
//   ② designVorab : clé AUS = rien n'est posé ; AN = une feuille, une seule fois, et rien d'autre dans <head> ;
//   ③ la feuille : forme seulement — chaque règle vise la porte du Planspiel, la police de l'app (aucune autre), pas de px
//      sauf 1px, aucun texte (content:), aucune image, aucun hôte, un seul !important (la marge écrite EN LIGNE par la porte) ;
//   ④ pulsStarten pose la feuille AVANT tout le reste, et une feuille qui échoue n'arrête pas le pouls ;
//   ⑤ la ville générée : la feuille premium vit sous [data-pl-design], et la ville sait se passer du design (PL.design faux).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DESIGN_STIL_ID, DESIGN_CSS, designVorab } from "../design.js";
import { DESIGN_SCHALTER, designAn } from "../schalter.js";
import { pulsStarten } from "../puls.js";

const datei = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
// un <head> minimal : ce que designVorab touche, et rien d'autre
function dokument() {
  const kinder = [];
  return {
    kinder,
    head: { appendChild: (k) => { kinder.push(k); return k; } },
    getElementById: (id) => kinder.find((k) => k.id === id) || null,
    createElement: (tag) => { const a = {}; return { tag, id: "", textContent: "", setAttribute: (n, v) => { a[n] = String(v); }, getAttribute: (n) => (n in a ? a[n] : null) }; },
  };
}

describe("DESIGN PREMIUM 1218 · la clé", () => {
  it("① le nom de la clé et sa lecture : seulement true allume", () => {
    expect(DESIGN_SCHALTER).toBe("planspiel:design_premium_1218");
    const gefragt = [];
    expect(designAn((k) => { gefragt.push(k); return true; })).toBe(true);
    expect(gefragt).toEqual([DESIGN_SCHALTER]);
    for (const w of [false, "an", 1, null, undefined]) expect(designAn(() => w)).toBe(false);
    expect(designAn(() => { throw new Error("Karte nicht lesbar"); })).toBe(false);
  });
});

describe("DESIGN PREMIUM 1218 · designVorab", () => {
  it("② clé AUS (ou illisible) : rien n'est posé", () => {
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) {
      const d = dokument();
      expect(designVorab({ an, dok: d })).toBe(false);
      expect(d.kinder).toEqual([]);
    }
  });
  it("② sans document : false, sans erreur", () => {
    expect(designVorab({ an: () => true, dok: null })).toBe(false);
    expect(designVorab({ an: () => true, dok: {} })).toBe(false);
  });
  it("② clé AN : une feuille, marquée, une seule fois", () => {
    const d = dokument();
    expect(designVorab({ an: () => true, dok: d })).toBe(true);
    expect(designVorab({ an: () => true, dok: d })).toBe(true);
    expect(d.kinder.length).toBe(1);
    const s = d.kinder[0];
    expect(s.tag).toBe("style");
    expect(s.id).toBe(DESIGN_STIL_ID);
    expect(DESIGN_STIL_ID).toBe("ps1215-design");
    expect(s.getAttribute("data-design")).toBe("premium");
    expect(s.textContent).toBe(DESIGN_CSS);
  });
});

describe("DESIGN PREMIUM 1218 · la feuille de la porte : forme seulement", () => {
  const T = '.ps1215-tor.ps1215-tor[data-ps-tor="planspiel"]';
  // les règles, médias dépliés
  const regeln = [];
  for (const zeile of DESIGN_CSS.split("\n")) {
    const m = /^@media[^{]+\{([\s\S]*)\}$/.exec(zeile);
    const koerper = m ? m[1] : zeile;
    for (const r of koerper.split("}").map((x) => x.trim()).filter(Boolean)) regeln.push(r + "}");
  }
  it("③ chaque règle vise la porte du Planspiel, et seulement elle", () => {
    expect(regeln.length).toBeGreaterThan(5);
    for (const r of regeln) {
      const sel = r.slice(0, r.indexOf("{"));
      for (const s of sel.split(",")) expect(s.trim().startsWith(T)).toBe(true);
    }
  });
  it("③ aucun texte, aucune image, aucun hôte, aucune autre police", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    expect(DESIGN_CSS).not.toMatch(/content\s*:|url\(|https?:|@import|font-family|font:/);
  });
  it("③ un seul !important : la marge que la porte écrit en ligne sous ses onglets", () => {
    expect(DESIGN_CSS.match(/!important/g)).toEqual(["!important"]);
    expect(DESIGN_CSS).toContain(`${T}>.seg2{position:absolute;`);
    expect(DESIGN_CSS).toMatch(/>\.seg2\{[^}]*margin:0!important/);
  });
});

describe("DESIGN PREMIUM 1218 · au montage de la scène (puls.js)", () => {
  it("④ la feuille d'abord, puis le pouls (clé du pouls AUS : rien d'autre)", () => {
    const ordre = [];
    const stop = pulsStarten({ an: () => { ordre.push("pouls?"); return false; }, porten: {}, vorab: () => { ordre.push("design"); return true; } });
    expect(ordre[0]).toBe("design");
    expect(ordre).toContain("pouls?");
    if (typeof stop === "function") stop();
  });
  it("④ une feuille qui échoue n'arrête pas le pouls", () => {
    let gefragt = false;
    expect(() => pulsStarten({ an: () => { gefragt = true; return false; }, porten: {}, vorab: () => { throw new Error("kein document"); } })).not.toThrow();
    expect(gefragt).toBe(true);
  });
  it("④ puls.js reste sans accès au serveur (le design ne lui en ajoute aucun)", () => {
    const q = datei("../puls.js");
    for (const v of ["supabase", ".rpc(", ".from(", "fetch(", "import("]) expect(q.includes(v)).toBe(false);
    const d = datei("../design.js");
    for (const v of ["supabase", ".rpc(", ".from(", "fetch(", "import(", "localStorage", "addEventListener"]) expect(d.includes(v)).toBe(false);
  });
});

describe("DESIGN PREMIUM 1218 · la ville générée", () => {
  const gen = datei("../planspiel.gen.js");
  it("⑤ la ville lit la feuille de la porte et rien d'autre pour savoir si elle est premium", () => {
    expect(gen).toContain('document.getElementById("ps1215-design")');
    expect(gen).toContain('s.getAttribute("data-design") === "premium"');
  });
  it("⑤ les règles premium de la ville vivent toutes sous [data-pl-design] (sans l'attribut : la ville d'avant)", () => {
    const css = datei("../../../../../docs/planspiel-1215/plan/plan-app.css");
    const block = css.slice(css.lastIndexOf("/*", css.indexOf("DESIGN PREMIUM 1218"))).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(block.length).toBeGreaterThan(1000);
    const sels = [];
    for (const m of block.matchAll(/(^|[{}])\s*([^{}@]+)\{/g)) sels.push(...m[2].split(",").map((x) => x.trim()).filter(Boolean));
    expect(sels.length).toBeGreaterThan(30);
    for (const s of sels) expect(s).toMatch(/^\.pl\.pl-in-app(\.pl-voll)?\[data-pl-design\]/);
  });
  it("⑤ la mesure du design (p9-design.js) ne fait rien sans PL.design", () => {
    const p9 = datei("../../../../../docs/planspiel-1215/plan/p9-design.js");
    expect(p9).toMatch(/if \(!PL \|\| !PL\.design\) return;/);
    for (const v of ["fetch(", ".rpc(", ".from(", "localStorage", "innerHTML", "textContent ="]) expect(p9.includes(v)).toBe(false);
  });
});
