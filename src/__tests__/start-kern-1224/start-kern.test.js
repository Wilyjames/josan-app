// START-KERN 24.12.2026 — chaque fichier du démarrage en deux, au build (scripts/lib/start-kern.mjs).
//  ① le rangement sur de petits modules ; ② exécuté pour de vrai : même ordre, même état, mêmes valeurs ; ③ ce qui agit au chargement ;
//  ④ le vrai dépôt : chaque déclaration une fois, chaque lecture trouve son nom, aucune part n'en tire une plus tardive.
import { describe, expect, it } from "vitest";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { parseAst } from "vite";
import { rolldown } from "rolldown";
import { kernPlan, kernTexte, startKernPlugin, istRein, wirkt, teilVon, teilDatei, START_KERN_AN } from "../../../scripts/lib/start-kern.mjs";
import { appGraph } from "../../../scripts/lib/app-teile.mjs";

const welt = (dateien, mehr = {}) => { const finde = (von, q) => { if (!/^\./.test(q)) return null; const p = path.posix.resolve(path.posix.dirname(von), q); return p in dateien ? p : null; };
  const P = kernPlan({ lies: (p) => dateien[p] ?? null, finde, start: ["/src/main.js"], wurzeln: { h: [], m: ["/src/ma.js"], b: ["/src/buero.js"] }, ...mehr }); return { P, ...kernTexte(P) }; };
const LOG = "globalThis.__log.push";
const KLEIN = {
  "/src/main.js": `import("./app.js").then((m) => { globalThis.__app = m.default(); });`,
  "/src/app.js": `import { klein } from "./motor.js"; import { zaehle } from "./stand.js"; import * as Z from "./namen.js"; import { durch } from "./index.js"; import { nieGelesen } from "./tief.js";
const spaeterRechnen = () => nieGelesen; void spaeterRechnen;
export default function App() { zaehle(); return [klein(), Z.eins, durch]; }`,
  "/src/motor.js": `import { schwer } from "./schwer.js"; const teiler = 2; export const klein = () => teiler; export function gross() { return schwer() * teiler; } export default gross;`,
  "/src/schwer.js": `export const schwer = () => 21;`,
  "/src/stand.js": `let n = 0; export const zaehle = () => n; export function mehr() { n += 1; return n; } export const fern = "fern";`,
  "/src/namen.js": `export const eins = 1; export const zwei = 2;`,
  "/src/index.js": `export { durch, daneben as neben } from "./durch.js"; export * from "./sterne.js";`,
  "/src/durch.js": `export const durch = "durch"; export const daneben = "daneben";`,
  "/src/sterne.js": `export const stern = "stern";`,
  "/src/tief.js": `import "./effekt1.js"; ${LOG}("tief"); export const nieGelesen = 0; export const nochEins = () => ${LOG}("nie");`,
  "/src/effekt1.js": `${LOG}("effekt1");`,
  "/src/ma.js": `import { nurMa, beide } from "./teilen.js"; export const TEILE = { a: nurMa, b: beide };`,
  "/src/buero.js": `import { nurBuero, beide } from "./teilen.js"; export const TEILE = { a: nurBuero, b: beide };`,
  "/src/teilen.js": `export const nurMa = "ma"; export const nurBuero = "buero"; export const beide = "beide"; export const niemand = "niemand";`,
};

describe("① le rangement", () => {
  const { P, texte, neu } = welt(KLEIN);
  it("ce que l'app lit d'un côté, le reste de l'autre, une façade du même nom", () => {
    const h = neu.get("/src/motor.teil-h.gebaut.jsx"), r = neu.get("/src/motor.teil-r.gebaut.jsx");
    expect(h).toContain("export const klein"); expect(h).not.toContain("schwer"); expect(h).toContain("teiler as __t_teiler");
    expect(r).toContain('import { __t_teiler as teiler } from "./motor.teil-h.gebaut.jsx"'); expect(r).toContain('from "./schwer.js"');
    expect(texte.get("/src/motor.js")).toMatch(/export \{ klein \} from "\.\/motor\.teil-h\.gebaut\.jsx";\nexport \{ gross, default \} from "\.\/motor\.teil-r\.gebaut\.jsx";/);
    expect(texte.get("/src/app.js")).toContain('import { klein } from "./motor.teil-h.gebaut.jsx"');
    expect(P.modul("/src/schwer.js").z).toBe(0); expect(texte.has("/src/schwer.js")).toBe(false);
  });
  it("celui qui écrit une variable reste avec elle, même si personne ne l'appelle au démarrage", () => { expect(neu.get("/src/stand.teil-h.gebaut.jsx")).toContain("function mehr"); expect(neu.get("/src/stand.teil-r.gebaut.jsx")).toContain("fern"); });
  it("un index se traverse : on va droit au fichier ; un module pris en bloc vient entier", () => {
    expect(texte.get("/src/app.js")).toContain('import { durch } from "./durch.teil-h.gebaut.jsx"'); expect(texte.get("/src/app.js")).toContain('import * as Z from "./namen.js"'); expect([...neu.keys()].some((p) => p.startsWith("/src/namen"))).toBe(false);
  });
  it("ce que le téléphone, le bureau ou les deux emploient", () => { for (const [t, w] of [["m", "nurMa"], ["b", "nurBuero"], ["g", "beide"], ["r", "niemand"]]) expect(neu.get(teilDatei("/src/teilen.js", t))).toContain(`const ${w} `); expect([1, 7, 6, 2, 4, 0].map(teilVon)).toEqual(["h", "h", "g", "m", "b", "r"]); });
  it("une miette ne se coupe pas : le module reste entier, sauf si son reste tire du neuf trop lourd", () => {
    const k = welt(KLEIN, { krumen: 60 }); expect(k.texte.get("/src/stand.js")).toContain("fern"); expect([...k.neu.keys()].some((p) => p.startsWith("/src/stand"))).toBe(false);
    expect(k.neu.has("/src/motor.teil-r.gebaut.jsx")).toBe(true); expect(welt(KLEIN, { krumen: 5000 }).neu.size).toBe(0);
  });
  it("l'entrée charge en tête, dans l'ordre d'avant, ce qui agit au chargement", () => { expect(texte.get("/src/app.js").trimStart()).toMatch(/^import "\.\/effekt1\.js";\nimport "\.\/tief\.teil-h\.gebaut\.jsx";/); });
});

describe("② exécuté : le même programme", () => {
  const laufe = async (dateien, eintritt) => {
    const b = await rolldown({ input: "E", treeshake: false, plugins: [{ name: "w", resolveId: (q, von) => (q === "E" ? "/src/E.js" : path.posix.resolve(path.posix.dirname(von), q)), load: (id) => (id === "/src/E.js" ? eintritt : dateien.get(id) ?? null) }] });
    const { output } = await b.generate({ format: "es", codeSplitting: false }), d = fs.mkdtempSync(path.join(os.tmpdir(), "kern-")), f = path.join(d, "a.mjs"); fs.writeFileSync(f, output[0].code); globalThis.__log = [];
    const m = await import(/* @vite-ignore */ "file://" + f); fs.rmSync(d, { recursive: true }); return { log: globalThis.__log, w: m.default() };
  };
  it("l'ordre des effets, l'état partagé et les valeurs, tardif compris", async () => {
    const { texte, neu } = welt(KLEIN), E = `import App from "./app.js"; import gross, { klein } from "./motor.js"; import { mehr, zaehle } from "./stand.js"; import { stern, neben } from "./index.js"; import { TEILE as M } from "./ma.js"; import { TEILE as B } from "./buero.js"; import { niemand } from "./teilen.js";
export default () => { mehr(); mehr(); return JSON.stringify([App(), gross(), klein(), zaehle(), stern, neben, M, B, niemand]); };`;
    const alt = await laufe(new Map(Object.entries(KLEIN)), E), jetzt = await laufe(new Map([...Object.entries(KLEIN), ...texte, ...neu]), E);
    expect(jetzt).toEqual(alt); expect(alt.log).toEqual(["effekt1", "tief"]);
  });
});

describe("③ ce qui agit au chargement", () => {
  const u = (c) => appGraph(c).einheiten[0];
  it.each(["f();", "const a = f();", "const a = window.innerWidth;", "const a = new Date();", "const a = document.x ? 1 : 2;", "if (x) f();", "export default wrap(X);", "const a = { b: f() };", "const a = Date.now();", "class A { static x = f(); }", "const a = `${f()}`;"])("agit : %s", (c) => expect(wirkt(u(c))).toBe(true));
  it.each(["const a = () => f();", "function a() { f(); }", "const a = new Map([[1, 2]]);", "const a = Object.freeze({ b: [1, ...c] });", "const a = LISTE.map((x) => x.b).filter(Boolean);", "export default function A() { f(); }", "let a = null;", "const a = memo(function B() {});", "class A { x = f(); }", 'export * from "./x.js";'])("n'agit pas : %s", (c) => expect(wirkt(u(c))).toBe(false));
  it("éteint seul par sa variable, et avec ma-leicht", () => { expect(START_KERN_AN({ VITE_PERF_MA_LEICHT_1223: "an" })).toBe(true); expect(START_KERN_AN({ VITE_PERF_MA_LEICHT_1223: "an", VITE_PERF_START_KERN_1224: "aus" })).toBe(false); expect(START_KERN_AN({})).toBe(false); expect(startKernPlugin({ an: false })).toEqual([]); expect(istRein(null)).toBe(true); });
});

describe("④ le vrai dépôt", () => {
  const { P, texte, neu } = startKernPlugin({ an: true })[0].rechne();
  const alle = new Map([...texte, ...neu]), TEIL = /\.teil-[hgmbr]\.gebaut\.jsx$/, RANG = { h: 0, g: 1, m: 2, b: 2, r: 3 };
  it("chaque déclaration d'un module découpé existe exactement une fois ; seules celles que personne ne lit tombent", () => {
    expect(neu.size).toBeGreaterThan(300);
    for (const m of P.plan.values()) {
      const da = m.G.einheiten.filter((u) => !u.weiter).flatMap((u) => u.namen).sort(), tot = new Set((m.tot || []).flatMap((u) => u.namen));
      const jetzt = (m.ein ? [texte.get(m.p)] : [...m.teile.keys()].map((t) => neu.get(teilDatei(m.p, t)))).flatMap((c) => [...appGraph(c).oben.keys()]).sort();
      expect(jetzt, m.p).toEqual(da.filter((x) => !tot.has(x))); for (const l of m.G.gibt.values()) expect(tot.has(l), `${m.p} ${l}`).toBe(false);
    }
  }, 120000);
  it("chaque import dirigé trouve son nom, et aucune part n'en tire une plus tardive", () => {
    const gibt = new Map(), namen = (p) => { if (!gibt.has(p)) { const c = alle.get(p) ?? (P.modul(p) || {}).c; if (c == null) return null; const s = new Set(); gibt.set(p, s); for (const n of parseAst(c, { lang: "jsx" }).body) { if (n.type === "ExportDefaultDeclaration") s.add("default"); else if (n.type === "ExportAllDeclaration") { if (n.exported) s.add(n.exported.name); else { const z = ziel(p, n.source.value), k = z && namen(z); if (!k) s.add("*"); else for (const x of k) s.add(x); } } else if (n.type === "ExportNamedDeclaration") { for (const x of n.specifiers) s.add(x.exported.name || x.exported.value); } } const G = appGraph(c); for (const [x] of G.gibt) s.add(x); } return gibt.get(p); };
    const ziel = (von, q) => { const p = path.posix.resolve(path.posix.dirname(von), q); return neu.has(p) ? p : P.los([von, von.replace(TEIL, ".js"), von.replace(TEIL, ".jsx"), von.replace(TEIL, ".mjs")].map((x) => P.plan.get(x)).find(Boolean) || P.modul(von), q); };
    const fehlt = [], spaet = [];
    for (const [p, c] of alle) for (const n of parseAst(c, { lang: "jsx" }).body) {
      const q = n.source && n.source.value; if (!q || !/^\./.test(q)) continue; const z = ziel(p, q); if (!z) continue;
      const mein = (/\.teil-([hgmbr])\./.exec(p) || [])[1], sein = (/\.teil-([hgmbr])\./.exec(z) || [])[1]; if (mein && sein && RANG[sein] > RANG[mein]) spaet.push(`${p} → ${z}`);
      const k = n.type === "ImportDeclaration" && namen(z); if (k && !k.has("*")) for (const s of n.specifiers) { const x = s.type === "ImportDefaultSpecifier" ? "default" : s.imported && (s.imported.name || s.imported.value); if (x && !k.has(x)) fehlt.push(`${p} : ${x} de ${z}`); }
    }
    expect(spaet).toEqual([]); expect(fehlt).toEqual([]);
  }, 120000);
  it("ce que la page charge d'office reste entier", () => { for (const p of P.start) expect(alle.has(p), p).toBe(false); });
});
