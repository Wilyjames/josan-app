// ============================================================
//  audit2 perf P3 · 10.11.2026 — LE MÉNAGE DU CACHE RETIRAIT LES FICHIERS DE DÉMARRAGE DU BUILD COURANT.
//
//  Deux décisions justes, incompatibles entre elles :
//   · 08.08 (sw.cache-borne) : au-delà de MAX_ASSETS, le Service Worker retire les entrées
//     /assets/ les plus ANCIENNES — l'ordre du cache est l'ordre d'insertion ;
//   · 30.10 (K4-GPT-PERF-BUNDLE) : `vendor-start`, `stil`, `rolldown-runtime`, les CSS … gardent
//     leur NOM d'un train à l'autre (mesuré le 10.11 entre deux builds : 29 noms sur 140 inchangés),
//     et un fichier /assets/ est servi « cache d'abord » : il n'est JAMAIS réécrit, donc jamais rajeuni.
//  Conséquence : après quelques déploiements, les entrées les plus anciennes du cache sont
//  exactement les fichiers stables que le build COURANT demande encore. Le ménage (à l'activation,
//  puis tous les 25 fichiers) les retirait en premier : au démarrage suivant, ~470 kB gz à
//  retélécharger (vendor-start 138 + stil 301 + CSS) — et, sans réseau, plus de démarrage du tout.
//
//  Correction : le build écrit la liste de SES fichiers dans sw.js (BUILD_ASSETS, par le plugin
//  scripts/lib/ma-vorrat.mjs) ; `zuVielAssets(urls, max, behalten)` retire d'abord les plus anciens
//  qui n'en font PAS partie. La borne reste une borne ; sans liste, la règle d'avant, mot pour mot.
//  Ce banc lit le VRAI public/sw.js et rejoue des déploiements.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { maVorrat, MARKE, MARKE_BUILD } from "../../../scripts/lib/ma-vorrat.mjs";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const zuVielAssets = (() => {
  const m = SW.match(/function zuVielAssets\([\s\S]*?\n\}/);
  if (!m) throw new Error("zuVielAssets introuvable dans public/sw.js");
  return new Function(`${m[0]}; return zuVielAssets;`)();
})();
const MAX = Number(/const MAX_ASSETS = (\d+);/.exec(SW)[1]);
const URSPRUNG = "https://josan-cockpit.de";

// Un build : 5 fichiers de démarrage au nom STABLE, 3 fichiers de démarrage hachés, 50 écrans hachés.
const STABIL = ["vendor-start-AAAA", "stil-AAAA", "rolldown-runtime-AAAA", "App-AAAA.css", "geteilt-AAAA.css"].map((n) => "/assets/" + n + (n.endsWith(".css") ? "" : ".js"));
const build = (k) => [...STABIL, ...["index", "geteilt", "App"].map((n) => `/assets/${n}-b${k}.js`), ...Array.from({ length: 50 }, (_, i) => `/assets/Schirm${i}-b${k}.js`)];

/** Rejoue `n` déploiements : à chaque build, la page demande ses fichiers (cache d'abord : un fichier
 *  présent n'est pas réécrit), puis le ménage passe comme dans le SW (activation + tous les 25 fichiers). */
function spiele(n, mitListe) {
  let cache = []; const verloren = [];
  for (let k = 1; k <= n; k++) {
    const b = build(k); let seit = 0;
    const schnitt = () => { const weg = new Set(zuVielAssets(cache.map((p) => URSPRUNG + p), MAX, mitListe ? b : undefined)); cache = cache.filter((p) => !weg.has(URSPRUNG + p)); };
    schnitt();   // activate du nouveau worker
    for (const p of b) { if (cache.includes(p)) continue; cache.push(p); if (++seit >= 25) { seit = 0; schnitt(); } }
    schnitt();
    const fehlt = b.filter((p) => !cache.includes(p));
    if (fehlt.length) verloren.push({ build: k, fehlt });
  }
  return { cache, verloren };
}

describe("audit2 perf P3 — le ménage du cache ne retire plus les fichiers du build courant", () => {
  it("TÉMOIN : sans la liste (règle d'avant), les fichiers stables du démarrage sont retirés en premier", () => {
    const r = spiele(12, false); // 17.12.2026 : MAX_ASSETS 400 (6 builds = 323 fichiers ne dépassent plus)
    expect(r.verloren.length).toBeGreaterThan(0);
    expect(r.verloren[0].fehlt).toContain("/assets/vendor-start-AAAA.js");
  });
  it("avec la liste du build : aucun fichier du build courant n'est retiré, sur 12 déploiements", () => {
    const r = spiele(12, true);
    expect(r.verloren).toEqual([]);
    expect(r.cache.length).toBeLessThanOrEqual(MAX);
  });
  it("la borne reste une borne : s'il n'y a plus d'ancien à retirer, les plus anciens du build partent", () => {
    const urls = ["a", "b", "c", "d"].map((n) => `${URSPRUNG}/assets/${n}.js`);
    expect(zuVielAssets(urls, 2, ["/assets/a.js", "/assets/b.js", "/assets/c.js", "/assets/d.js"])).toEqual([urls[0], urls[1]]);
    expect(zuVielAssets(urls, 2, ["/assets/a.js", "/assets/b.js", "/assets/c.js"])).toEqual([urls[3], urls[0]]);
    expect(zuVielAssets(urls, 2, ["/assets/a.js"])).toEqual([urls[1], urls[2]]);
  });
  it("sans liste, ou liste vide : la règle du 08.08, mot pour mot", () => {
    const urls = ["a", "b", "c", "d", "e"].map((n) => `${URSPRUNG}/assets/${n}.js`);
    expect(zuVielAssets(urls, 3)).toEqual([urls[0], urls[1]]);
    expect(zuVielAssets(urls, 3, [])).toEqual([urls[0], urls[1]]);
    expect(zuVielAssets([`${URSPRUNG}/index.html`, ...urls], 0, ["/assets/a.js"])).toEqual([urls[1], urls[2], urls[3], urls[4], urls[0]]);
  });
  it("le câblage : sw.js porte le marqueur, le ménage passe la liste, et un fichier /assets/ en cache n'est jamais réécrit", () => {
    expect(SW).toContain("const BUILD_ASSETS = " + MARKE_BUILD + ";");
    expect(SW).toMatch(/zuVielAssets\(eintraege\.map\(\(r\) => r\.url\), MAX_ASSETS, BUILD_ASSETS, deltaVorlagen/);
    const zweig = SW.match(/if \(istGehasht && !teilAnfrage\) \{[\s\S]*?\n {2}\}/);
    expect(zweig && zweig[0]).toMatch(/if \(r && !\(istSkript && \/text\\\/html\/i\.test\(typ\)\)\) return r;/);
  });
  it("le plugin du build écrit la liste de tous les fichiers sous assets/ à la place du marqueur", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "p3-sw-"));
    try {
      const ctx = { error: (m) => { throw new Error(m); } };
      const p = maVorrat(["src/a.jsx"]);
      p.generateBundle.call(ctx, {}, {
        "assets/a.js": { type: "chunk", fileName: "assets/a.js", moduleIds: ["/r/src/a.jsx"], imports: [] },
        "assets/z.css": { type: "asset", fileName: "assets/z.css" },
        "sw.js": { type: "asset", fileName: "sw.js" },
      });
      fs.writeFileSync(path.join(dir, "sw.js"), "const MA_VORRAT = " + MARKE + ";\nconst BUILD_ASSETS = " + MARKE_BUILD + ";");
      p.writeBundle.call(ctx, { dir });
      expect(fs.readFileSync(path.join(dir, "sw.js"), "utf8")).toBe('const MA_VORRAT = ["/assets/a.js"];\nconst BUILD_ASSETS = ["/assets/a.js","/assets/z.css"];');
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
});
