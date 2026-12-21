// ============================================================
//  13.11.2026 · train 39 · D10 (audit trains 1–37, travail/M4/AUDIT-TRAIN1-37.md) —
//  « d-1 Stunden v5 » (MaStundenV5, coord/ma-v22-dispo d098d87574 → 97f0c2e6f9,
//  preuves 2c6aef66f4 et 97f0c2e6f9) n'est jamais entré en prod. Il re-rendait
//  MaStunden (legacy/App.jsx). Depuis 8606ce0923 (08.11, en prod), l'écran
//  Stunden du Mitarbeiter est MA-DESIGN-2 (maDesign2/stunden/Stunden.jsx,
//  MQ2.stunden = true) : MaStunden n'est plus monté. Verdict : D10 est COUVERT
//  par MA-DESIGN-2. Ce banc garde, point par point, ce que d-1 apportait :
//   ① l'écran monté est Stunden (MQ2), pas MaStunden ;
//   ② MJ-D1 : navigation de mois (Vormonat / Folgemonat) et vue Tag/Woche/Monat ;
//   ③ m-D2 : un mois clos ne compte plus d'« Ist-Zeit fehlt » ;
//   ④ « Urlaub beantragen » sur l'écran Stunden ;
//   ⑤ MJ-D3 : chaque rouge (var(--st-gefahr)) des feuilles MA se lit en sombre,
//     ≥ 4,5:1 sur les quatre surfaces ou sur son propre fond --st-gefahr-fl ;
//   ⑥ MJ-D3 : aucun rouge en dur, aucun repli dans var(--st-gefahr…).
//  Lecture des sources seulement : aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MQ2 } from "../mq.js";
import { MQ2_CSS } from "../stil.js";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const STUNDEN = lies("src/modules/maDesign2/stunden/Stunden.jsx");
const MAAPP = lies("src/styles/ma-app.js");
const FEUILLE = lies("src/styles.js");

describe("D10 · Stunden v5 couvert par MA-DESIGN-2", () => {
  it("① l'onglet Stunden monte MA-DESIGN-2 (MQ2.stunden), MaStunden n'est que le repli", () => {
    expect(MQ2.stunden).toBe(true);
    expect(APP).toMatch(/tab==="stunden"&&\(MQ2\.stunden\?<Stunden /);
  });
  it("② MJ-D1 : navigation de mois et segments Tag / Woche / Monat", () => {
    expect(STUNDEN).toMatch(/monatsBereich\(/);
    expect(STUNDEN).toMatch(/aria-label=\{tt\("Vormonat"\)\}/);
    expect(STUNDEN).toMatch(/setMon\(monate\[mi \+ 1\]\)/);
    expect(STUNDEN).toMatch(/\["tag", "Tag"\], \["woche", "Woche"\], \["monat", "Monat"\]/);
  });
  it("③ m-D2 : un mois clos est hors « Ist-Zeit fehlt »", () => {
    expect(STUNDEN).toMatch(/const miss = rows\.filter\(\(r\) => r\.istFehlt && [^\n]*!zu\[monthKey\(r\.e\.date\)\]\)/);
  });
  it("④ « Urlaub beantragen » est sur l'écran Stunden", () => {
    expect(STUNDEN).toMatch(/data-anker="ma-stunden-urlaub"[^\n]*tt\("Urlaub beantragen"\)/);
  });
});

describe("D10 · MJ-D3 : les rouges MA se lisent en sombre (≥ 4,5:1)", () => {
  const i = FEUILLE.indexOf("[data-theme=dark]{\n /* Les six surfaces sombres");
  const SOMBRE = FEUILLE.slice(i, FEUILLE.indexOf("\n}", i));
  const sombre = Object.fromEntries([...SOMBRE.matchAll(/(--[a-z0-9-]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
  const rgb = (c) => [0, 2, 4].map((k) => parseInt(/^#([0-9a-f]{6})$/i.exec(c)[1].slice(k, k + 2), 16));
  const lum = (c) => { const [r, g, b] = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const SURFACES = ["--grund", "--flaeche", "--flaeche-hoch", "--flaeche-tief"];
  const dunkelMaapp = (MQ2_CSS.match(/html\[data-theme="dark"\] \.maapp\{([^}]*)\}/) || [])[1] || "";
  const regeln = [...(MAAPP + "\n" + MQ2_CSS).matchAll(/([^{}`]+)\{([^{}]+)\}/g)]
    .map((m) => ({ sel: m[1].trim().split("\n").pop(), d: m[2] }))
    .filter((r) => /color:var\(--st-gefahr\)/.test(r.d));

  it("le bloc sombre donne --st-gefahr, --st-gefahr-fl et les quatre surfaces ; .maapp ne les surcharge pas", () => {
    for (const v of ["--st-gefahr", "--st-gefahr-fl", ...SURFACES]) expect(sombre[v], v).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(dunkelMaapp).not.toMatch(/--st-gefahr/);
  });
  it("⑤ chaque règle rouge, sur chaque surface sombre (ou sur son fond --st-gefahr-fl), ≥ 4,5:1", () => {
    expect(regeln.length).toBeGreaterThanOrEqual(10);
    expect(regeln.map((r) => r.sel)).toEqual(expect.arrayContaining([expect.stringMatching(/\.mx-kpi\.r b$/), expect.stringMatching(/\.mx-mst\.r$/)]));
    const faible = [];
    for (const r of regeln) for (const s of SURFACES) {
      const fond = /background:var\(--st-gefahr-fl\)/.test(r.d) ? rgb(sombre["--st-gefahr-fl"]) : rgb(sombre[s]);
      const k = kontrast(rgb(sombre["--st-gefahr"]), fond);
      if (k < 4.5) faible.push(`${r.sel} sur ${s} : ${k.toFixed(2)}`);
    }
    expect(faible).toEqual([]);
  });
  it("⑥ aucun rouge en dur ni repli : le jeton du thème seul", () => {
    for (const src of [MAAPP, MQ2_CSS, STUNDEN]) {
      expect(src).not.toMatch(/var\(--red\b/);
      expect(src).not.toMatch(/#B42318|rgba\(180,\s*35,\s*24/i);
      expect(src).not.toMatch(/var\(--st-gefahr(-fl)?,/);
    }
  });
});
