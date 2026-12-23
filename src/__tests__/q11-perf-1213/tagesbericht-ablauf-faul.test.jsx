// ============================================================
//  Z1 Q11 suite (13.12) — LE TAGESBERICHT S'OUVRE PLUS LÉGER.
//  Mesure (docs/z1-rapports/q11-perf-1213.md) : le morceau `tagesbericht` pesait 1,2 Mo à la première
//  ouverture, dont plus de la moitié pour l'onglet « Abläufe » (AblaufVerwaltung : réseau, régleur,
//  simulations), clé tagesbericht:ablauf, jamais la première vue (Cockpit). L'onglet vit désormais dans
//  SON morceau, chargé au clic (faul), sans préchargement au démarrage.
//   ① la source : AblaufVerwaltung n'est plus importé en dur par TagesberichteTeam, mais par faul(import()) ;
//      aucun fichier atteint en dur depuis la porte index.js ne l'importe en dur (sinon le morceau le reprend) ;
//      ni faulVorladen ni la coque ne le préchargent.
//   ② même écran : une fois chargé, l'onglet « Abläufe » de TagesberichteTeam contient mot pour mot le
//      rendu d'AblaufVerwaltung (la Grenze de faul n'ajoute aucun nœud).
//   ③ tagesbericht:design n'est jamais coupé : allumée, l'écran Team reste sous data-design="ja", l'onglet
//      Abläufe s'y pose ; aucun fichier touché ne pose ni n'éteint la clé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
vi.setConfig({ testTimeout: 60000 });   // 23.12 : le premier import des écrans dure 15 à 19 s seul (mesuré) ; à côté de la suite, 20 s ne suffisaient plus. Le délai, pas la mesure

vi.mock("../../modules/gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: () => {} }));
vi.mock("../../modules/dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null }) }));
vi.mock("../../modules/tagesbericht/hooks.js", () => ({
  useTeam: () => ({ team: null, laedt: false, fehler: null }),
  useBericht: () => ({ bericht: null, laedt: true, fehler: null }),
}));
vi.mock("../../modules/tagesbericht/components/TeamCockpit.jsx", () => ({ default: () => null }));

const ROOT = process.cwd();
const TB = path.join(ROOT, "src", "modules", "tagesbericht");
const lies = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");

/** Fichiers atteints par des imports STATIQUES depuis `start` (relatifs seulement). */
function statisch(start) {
  const vus = new Set(); const pile = [start];
  const loesen = (de, s) => { const b = path.resolve(path.dirname(de), s);
    for (const c of [b, b + ".js", b + ".jsx", path.join(b, "index.js")]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; return null; };
  while (pile.length) {
    const f = pile.pop(); if (vus.has(f)) continue; vus.add(f);
    const src = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
    for (const m of src.matchAll(/(?:^|[;\s])(?:import|export)\s+(?:[^"'`;]*?\sfrom\s+)?["'](\.[^"']+)["']/g)) { const z = loesen(f, m[1]); if (z) pile.push(z); }
  }
  return vus;
}

describe("① l'onglet Abläufe dans son morceau, chargé au clic", () => {
  const TEAM = lies("src", "modules", "tagesbericht", "components", "TagesberichteTeam.jsx");
  it("TagesberichteTeam : faul(() => import(\"./AblaufVerwaltung.jsx\")), plus d'import en dur", () => {
    expect(TEAM).not.toMatch(/^\s*import\s+AblaufVerwaltung\s+from/m);
    expect(TEAM).toMatch(/const AblaufVerwaltung = faul\(\(\) => import\("\.\/AblaufVerwaltung\.jsx"\)\);/);
    expect(TEAM).toMatch(/import \{ faul \} from "\.\.\/\.\.\/\.\.\/components\/FaulerBildschirm\.jsx";/);
  });
  it("depuis la porte index.js, aucun import en dur n'atteint AblaufVerwaltung (le morceau ne le reprend pas)", () => {
    const ziel = path.join(TB, "components", "AblaufVerwaltung.jsx");
    const erreicht = statisch(path.join(TB, "index.js"));
    expect(erreicht.has(path.join(TB, "components", "TagesberichteTeam.jsx"))).toBe(true);   // témoin : le graphe marche
    expect(erreicht.has(path.join(TB, "components", "MeinTagesbericht.jsx"))).toBe(true);
    expect(erreicht.has(ziel)).toBe(false);
  });
  it("aucun préchargement au démarrage : ni faulVorladen ni la coque ne nomment AblaufVerwaltung", () => {
    expect(lies("src", "lib", "faulVorladen.js")).not.toMatch(/AblaufVerwaltung/);
    expect(lies("src", "legacy", "App.jsx")).not.toMatch(/AblaufVerwaltung/);
    expect(lies("src", "AuthGate.jsx")).not.toMatch(/AblaufVerwaltung/);
  });
  it("mutant : un import en dur rajouté serait vu", () => {
    const f = path.join(ROOT, "src", "__tests__", "q11-perf-1213", "_mutant-tb", "a.js");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    try {
      fs.writeFileSync(f, 'import X from "./b.jsx";\n'); fs.writeFileSync(path.join(path.dirname(f), "b.jsx"), "export default 1;\n");
      expect(statisch(f).has(path.join(path.dirname(f), "b.jsx"))).toBe(true);
      fs.writeFileSync(f, 'const X = faul(() => import("./b.jsx"));\n');
      expect(statisch(f).has(path.join(path.dirname(f), "b.jsx"))).toBe(false);
    } finally { fs.rmSync(path.dirname(f), { recursive: true, force: true }); }
  });
});

describe("② même écran une fois chargé", () => {
  it("l'onglet Abläufe de TagesberichteTeam contient le rendu d'AblaufVerwaltung mot pour mot", async () => {
    const { default: AblaufVerwaltung } = await import("../../modules/tagesbericht/components/AblaufVerwaltung.jsx");
    const { default: TagesberichteTeam } = await import("../../modules/tagesbericht/components/TagesberichteTeam.jsx");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");   // APRÈS les imports : backendFlag.js pose son lecteur à son chargement
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" }));
    // avant le chargement : le panneau est là, le contenu pas encore (gabarit d'attente de la maison)
    const vorher = renderToStaticMarkup(createElement(TagesberichteTeam, { heute: "2026-11-20", start: "ablauf" }));
    expect(vorher).toContain('data-panel="ablauf"');
    // chargé : faul rend l'écran directement
    for (let i = 0; i < 50 && !renderToStaticMarkup(createElement(TagesberichteTeam, { heute: "2026-11-20", start: "ablauf" })).includes("tb-ablauf"); i++) await new Promise((r) => setTimeout(r, 20));
    const team = renderToStaticMarkup(createElement(TagesberichteTeam, { heute: "2026-11-20", start: "ablauf" }));
    const allein = renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-11-20", onLage: () => {} }));
    expect(allein).toContain("tb-ablauf");
    expect(team).toContain(allein);
  });
});

describe("③ tagesbericht:design jamais coupé", () => {
  it("clé design allumée : data-design=\"ja\" et l'onglet Abläufe posé dessous, chargé", async () => {
    const T = await import("../../modules/tagesbericht/components/TagesberichteTeam.jsx");
    const { DESIGN_SCHALTER, tagesberichtDesignAn } = await import("../../modules/tagesbericht/schalter.js");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", [DESIGN_SCHALTER]: "an" }));
    expect(DESIGN_SCHALTER).toBe("tagesbericht:design");
    expect(tagesberichtDesignAn()).toBe(true);
    await T.ablaufVorladen();
    const h = renderToStaticMarkup(createElement(T.default, { heute: "2026-11-20", start: "ablauf" }));
    expect(h).toContain('data-design="ja"');
    expect(h).toContain('data-panel="ablauf"');
    expect(h).toContain("tb-ablauf");
  });
  it("aucun fichier de cette suite ne nomme la clé pour l'éteindre", () => {
    for (const f of [["src", "modules", "tagesbericht", "components", "TagesberichteTeam.jsx"], ["src", "supabase.js"], ["src", "lib", "kvEigen.js"]]) {
      const q = lies(...f);
      expect(q).not.toMatch(/["']tagesbericht:design["']\s*[:,]\s*["'](aus|off)["']/);
    }
  });
});

