// Z4 · 23.12.2026 — perf:ma_leicht_1223 (interrupteur de BUILD) : l'app du Mitarbeiter sans le bureau.
//  ① la réécriture : sur de petits textes, et sur les VRAIS importeurs de la liste ; ② la garde : un nom employé autrement qu'en balise arrête le build ;
//  ③ un vrai build AN : App ne tire ni le bureau, ni le moteur, ni l'assistant ; la réserve hors ligne les contient ; ④ AUS : rien.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { BUERO, APP_LADER, TEILE, NACH_APP, umschreiben, ladenUmschreiben, spaeterUmschreiben, schluessel, maLeichtPlugin, MA_LEICHT_AN } from "../../../scripts/lib/ma-leicht.mjs";
import { bootPlan, chunkPlan, SCHIRME } from "../../../scripts/lib/chunk-plan.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../.."), lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const klein = (code, module = ["./b.jsx"], gross) => umschreiben(code, "/src/x/a.jsx", [{ module, gross }], "./tor.jsx");

describe("① la réécriture", () => {
  it("l'import devient une porte, les lignes ne bougent pas", () => {
    const vor = 'import A, { C as D } from "./b.jsx"; import z from "./z.js";\nexport const X = () => <A n={z}><D /></A>;\n', r = klein(vor);
    expect(r.teile).toEqual([{ key: "x/b.jsx#default", quelle: "/src/x/b.jsx", name: "default" }, { key: "x/b.jsx#C", quelle: "/src/x/b.jsx", name: "C" }]);
    expect(r.code).toContain('const A = /* @__PURE__ */ __bueroTeil("x/b.jsx#default");'); expect(r.code).toContain('const D = /* @__PURE__ */ __bueroTeil("x/b.jsx#C");');
    expect(r.code).toContain('import z from "./z.js"'); expect(r.code).not.toContain('from "./b.jsx"'); expect(r.code.split("\n")).toHaveLength(vor.split("\n").length);
    expect(klein(vor, ["./b.jsx"], true).code).toContain('"x/b.jsx#default", true)');
  });
  it("un relais (`export … from`) garde ses noms", () => {
    expect(klein('export { default as P, Q } from "./b.jsx";').code).toContain('export const P = /* @__PURE__ */ __bueroTeil("x/b.jsx#default"); export const Q = /* @__PURE__ */ __bueroTeil("x/b.jsx#Q");');
  });
  it("les vrais importeurs : chaque module de la liste y est, chaque nom n'est qu'une balise", () => {
    for (const von of new Set(BUERO.map((b) => b.von))) {
      const e = BUERO.filter((b) => b.von === von), r = umschreiben(lies(von), von, e, "./tor.jsx");
      for (const q of e.flatMap((x) => x.module)) expect(r.teile.some((t) => t.key.startsWith(schluessel(von, q, ""))), q).toBe(true);
    }
    // la coque du Mitarbeiter charge App SEULE : elle n'est pas dans la liste des chargeurs, et elle charge bien App
    expect(APP_LADER.some((p) => p.includes("MaSchlank"))).toBe(false); expect(lies("src/ma/MaSchlank.jsx")).toContain('import("../legacy/App.jsx")');
    for (const p of APP_LADER) expect(ladenUmschreiben(lies(p), "./tor.jsx").code).toContain('__mitBuero(import("./legacy/App.jsx"))');
  });
});

describe("après l'app", () => {
  it("les vrais fichiers : le pont et les écrans préchargés attendent, chacun une fois", () => {
    for (const x of NACH_APP) { const c = spaeterUmschreiben(lies(x.in), x.quellen, "./n.js"); for (const q of x.quellen) expect(c).toContain(`__nachApp(() => import("${q}"))`); }
    expect(() => spaeterUmschreiben("1", ["./x.js"], "./n.js")).toThrow(/trouvé 0 fois/);
  });
  it("rien ne part avant l'app ; tout part dès qu'elle est là ; après, tout de suite ; sans elle, au bout du délai", async () => {
    const { nachApp, appDa, _nachAppVergessen } = await import("../../legacy/nachApp.js"); _nachAppVergessen(); const lauf = []; const p = nachApp(() => { lauf.push(1); return "da"; });
    await new Promise((r) => setTimeout(r, 20)); expect(lauf).toEqual([]); appDa(); expect(await p).toBe("da"); expect(await nachApp(() => "gleich")).toBe("gleich");
    _nachAppVergessen(); expect(await nachApp(() => "ohne", 10)).toBe("ohne"); _nachAppVergessen();
    const f = nachApp(() => Promise.reject(new Error("weg")), 5); await expect(f).rejects.toThrow("weg");
  });
  it("26.12 : l'assistant passe derrière le reste : d'avance après les autres groupes ; ouvert, après la première page du Mitarbeiter, tout de suite au bureau", async () => {
    const N = await import("../../legacy/nachApp.js"), ruhe = (ms = 15) => new Promise((r) => setTimeout(r, ms)); N._nachAppVergessen(); const lauf = [];
    expect(await N.nachMa(() => "bureau")).toBe("bureau"); N.maIst(() => true); const a = N.nachMa(() => { lauf.push("offen"); }), b = N.nachLetzt(() => { lauf.push("vorab"); });
    await ruhe(); expect(lauf).toEqual([]); N.appDa(); await a; await ruhe(); expect(lauf).toEqual(["offen"]); N.letztDa(); await b; expect(lauf).toEqual(["offen", "vorab"]);
    N._nachAppVergessen(); expect(await N.nachLetzt(() => "ohne", 10)).toBe("ohne"); N._nachAppVergessen();
    const x = NACH_APP.find((e) => e.zuletzt), c = spaeterUmschreiben(lies(x.in), x.zuletzt, "./n.js", "nachLetzt"); expect(c).toContain(`__nachLetzt(() => import("${x.zuletzt[0]}"))`); expect(c).toContain("import { nachLetzt as __nachLetzt }");
    expect(spaeterUmschreiben(lies("/src/legacy/App.jsx"), x.zuletzt, "./n.js", "nachMa")).toContain(`faul(()=>__nachMa(() => import("${x.zuletzt[0]}")))`);
  });
  it("26.12 : le délai suit la ligne : deux fois le temps déjà passé, jamais moins que SCHIRM_MS, jamais plus que SPAETESTENS_MS", async () => {
    const { schirmFrist, SCHIRM_MS, SPAETESTENS_MS } = await import("../../legacy/nachApp.js"); expect([0, 2000, 20000, 900000].map(schirmFrist)).toEqual([SCHIRM_MS, SCHIRM_MS, 40000, SPAETESTENS_MS]);
  });
  it("K7 25.12 : au bureau aussi l'écran d'abord : son texte écrit, plus de ligne grise, plus d'image de démarrage ; jamais plus que le délai", async () => {
    const { schirmDa, stehtBuero } = await import("../../legacy/nachApp.js"), W = { text: "x".repeat(200), skel: false, boot: false, main: true };
    const d = { querySelector: (q) => (q === "main.main" ? (W.main ? { textContent: W.text, querySelector: (s) => (s === ".skel" && W.skel ? {} : null) } : null) : /boot/.test(q) && W.boot ? {} : null) };
    expect(stehtBuero(d)).toBe(true); for (const x of [{ main: false }, { text: "kurz" }, { skel: true }, { boot: true }]) { const vor = { ...W }; Object.assign(W, x); expect(stehtBuero(d)).toBe(false); Object.assign(W, vor); }
    W.skel = true; let da = false; const p = schirmDa(d, 5000, 5, stehtBuero).then(() => { da = true; }); await new Promise((r) => setTimeout(r, 40)); expect(da).toBe(false); W.skel = false; await p; expect(da).toBe(true);
    W.skel = true; await schirmDa(d, 20, 5, stehtBuero); expect(lies("/src/legacy/bueroTor.jsx")).toContain("schirmDa(undefined, undefined, undefined, ma ? undefined : stehtBuero).then(proche).then(alles)");
  });
});

describe("② la garde", () => {
  for (const [was, code] of [["appelé", "A(1)"], ["passé", "<B c={A} />"], ["membre en balise", "<A.Kopf />"], ["membre", "A.lade()"], ["dans un objet", "({ A })"]])
    it(was + " : le build s'arrête et nomme la ligne", () => expect(() => klein(`import A from "./b.jsx";\nexport const X = () => ${code};`)).toThrow(/employé autrement qu'en balise .*A \(ligne 2\)/));
  it("réexporté sous un autre nom, importé en bloc, plus importé : refusé", () => {
    expect(() => klein('import { A } from "./b.jsx";\nexport { A as B };')).toThrow(/autrement/); expect(klein('import { A } from "./b.jsx";\nexport { A };').teile).toHaveLength(1);
    expect(() => klein('import * as A from "./b.jsx";')).toThrow(/import \*/); expect(() => klein("export const x = 1;")).toThrow(/n'importe plus/);
  });
  it("un nom pareil qui n'est pas l'import (clé d'objet, propriété) ne gêne pas", () => { expect(klein('import A from "./b.jsx";\nexport const X = (o) => <A x={{ A: o.A }} />;').teile).toHaveLength(1); });
});

describe("④ AUS : rien", () => {
  it("aucun plugin, aucun groupe rempli", () => {
    expect(MA_LEICHT_AN()).toBe(false); expect(maLeichtPlugin()).toEqual([]);
    const g = { "/w/src/main.jsx": { isEntry: true, importedIds: [], dynamicallyImportedIds: ["/w/src/lib/vernetzung/lauf.js"] }, "/w/src/lib/vernetzung/lauf.js": { importedIds: [], dynamicallyImportedIds: [] } };
    const p = bootPlan(Object.keys(g), (i) => g[i]); expect(p.huelle.has("/w/src/lib/vernetzung/lauf.js")).toBe(true); for (const k of ["frage", "buero", "lauf"]) expect(p[k].size).toBe(0);
    const mit = { ...g, ["/w" + TEILE]: { importedIds: [], dynamicallyImportedIds: [] } }, q = bootPlan(Object.keys(mit), (i) => mit[i]); expect(q.huelle.has("/w/src/lib/vernetzung/lauf.js")).toBe(false); expect(q.lauf.size).toBe(1);
    expect(chunkPlan().gruppen.map((x) => x.name).filter((n) => /buero|frage|lauf/.test(n))).toEqual([]);
  });
});

describe("③ un vrai build, AN", () => {
  let dist, eigen, M; const huelle = (k, s = new Set()) => { if (!M[k] || s.has(k)) return s; s.add(k); for (const i of M[k].imports || []) huelle(i, s); return s; }, dateien = (k) => [...huelle(k)].map((x) => "/" + M[x].file);
  beforeAll(async () => {
    if (process.env.BANC_DIST_LEICHT) dist = process.env.BANC_DIST_LEICHT;
    else {
      eigen = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "ma-leicht-")); dist = path.join(eigen, "dist"); const alt = { ...process.env };
      Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: "http://127.0.0.1:9", VITE_SUPABASE_KEY_STAGING: "sb_publishable_banc_ohne_prod", NODE_ENV: "production", VITE_PERF_MA_LEICHT_1223: "an", VITE_PERF_MZ_SCHNELL_1218: "an" });   // les deux sont AN en production (build-schalter.json) : le découpage dépend des deux
      const { build } = await import("vite");
      try { await build({ root: RACINE, configFile: path.join(RACINE, "vite.config.js"), mode: "production", logLevel: "silent", build: { outDir: dist, emptyOutDir: true, manifest: true } }); }
      finally { for (const k of ["VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "NODE_ENV", "VITE_PERF_MA_LEICHT_1223", "VITE_PERF_MZ_SCHNELL_1218"]) if (alt[k] === undefined) delete process.env[k]; else process.env[k] = alt[k]; }
    }
    M = JSON.parse(fs.readFileSync(path.join(dist, ".vite", "manifest.json"), "utf8"));
  }, 300000);
  afterAll(() => { if (eigen) fs.rmSync(eigen, { recursive: true, force: true }); });
  const SPAET = /\/geteilt-(buero|app-spaet|blaetter|frage|lauf|spaet|mz)-/;
  it("App et la coque du Mitarbeiter ne tirent aucun de ces morceaux ; ils existent bien", () => {
    const alle = Object.values(M).map((e) => "/" + e.file); for (const n of ["buero", "app-spaet", "frage", "lauf"]) expect(alle.some((f) => f.includes(`/geteilt-${n}-`)), n).toBe(true);
    expect([...dateien("index.html"), ...dateien("src/legacy/App.jsx"), ...dateien("src/ma/MaSchlank.jsx")].filter((f) => SPAET.test(f))).toEqual([]);
  });
  it("les onglets du Mitarbeiter non plus ; la réserve hors ligne tient le bureau", () => {
    for (const q of ["src/modules/maTeamB1/TeamMaB1.jsx", "src/modules/maB3/KraftstoffEinstieg.jsx", "src/modules/maB3/MaterialMaEinstieg.jsx", "src/modules/smart/components/LageMitarbeiter.jsx"]) if (M[q]) expect(dateien(q).filter((f) => SPAET.test(f)), q).toEqual([]);
    const reserve = (n) => JSON.parse(fs.readFileSync(path.join(dist, "sw.js"), "utf8").match(new RegExp(n + " ?= ?(\\[[^;]*?\\])"))[1]), liste = reserve("MA_VORRAT"), bureau = reserve("BUERO_VORRAT"), hat = (l, n) => l.some((f) => f.includes(`/geteilt-${n}-`));
    for (const n of ["frage", "lauf"]) expect(hat(liste, n), n).toBe(true);
    // 25.12.2026 : les écrans tardifs du bureau (4,5 Mo) ne sont gardés que sur un appareil de bureau (sw.js, vorratListe)
    for (const n of ["buero", "app-spaet", "beginn"]) expect([hat(liste, n), hat(bureau, n)], n).toEqual([false, true]);
    expect(bureau.filter((f) => liste.includes(f))).toEqual([]);
    // sw.js reconnaît l'appareil de bureau à ce fichier : il existe seul, et aucun téléphone ne le reçoit
    expect(fs.readdirSync(path.join(dist, "assets")).some((f) => /^DispoTeamLeiste-[\w-]+\.js$/.test(f))).toBe(true); expect(liste.some((f) => f.includes("DispoTeamLeiste"))).toBe(false);
    expect(fs.readFileSync(path.join(RACINE, "public/sw.js"), "utf8")).toContain("DispoTeamLeiste-[^/]+"); expect(fs.readFileSync(path.join(RACINE, "src/modules/smart/lageErste.js"), "utf8")).toMatch(/letzteRolleLesen\(\) !== "mitarbeiter"\) import\("\.\.\/zwillingRegler\/leitstand\/vorab1224\.js"\)/);
  });
  it("26.12.2026 : « Frag Wily » d'un salarié (l'assistant, son catalogue, ses lectures) ne tire pas le bureau ; il est dans la réserve hors ligne", () => {
    const A = path.join(dist, "assets"), alle = fs.readdirSync(A), liste = JSON.parse(fs.readFileSync(path.join(dist, "sw.js"), "utf8").match(/MA_VORRAT ?= ?(\[[^;]*?\])/)[1]);
    // mesuré avant : ouvrir le chat chargeait geteilt-spaet, -mz, -app-spaet, -beginn, -buero et faul-ville (≈ 4 Mo gz)
    for (const n of ["geteilt-frage", "geteilt-fragen", "geteilt-ma-spaet"]) {
      const f = alle.find((x) => new RegExp(`^${n}-[\\w-]{8}\\.js$`).test(x)); expect(f, n).toBeTruthy(); expect(liste, n).toContain("/assets/" + f);
      expect([...fs.readFileSync(path.join(A, f), "utf8").matchAll(/from\s*["'`]\.\/(geteilt-(?:app-spaet|beginn|buero|spaet|spaet-frage|mz)|faul-ville)-/g)].map((m) => m[1]), n).toEqual([]);
    }
  });
  const ECRANS = [...new Set(SCHIRME.map((s) => "schirm-" + s.split("/")[3]))];   // un morceau par écran du menu (chunk-plan.mjs)
  it("26.12.2026 (A5) : l'assistant ne tire aucun morceau d'écran du bureau, même par un autre", () => {
    const A = path.join(dist, "assets"), alle = fs.readdirSync(A), zieht = (f, s = new Set()) => { if (s.has(f)) return s; s.add(f); for (const m of fs.readFileSync(path.join(A, f), "utf8").matchAll(/(?:from|import)\s*["'`]\.\/([\w-]+\.js)["'`]/g)) if (alle.includes(m[1])) zieht(m[1], s); return s; };
    const h = [...zieht(alle.find((x) => /^geteilt-frage-[\w-]{8}\.js$/.test(x)))]; expect(h.length).toBeGreaterThan(5); expect(h.filter((f) => /^(schirm-|geteilt-(schirme|buero|spaet|mz|app-spaet|beginn)-)/.test(f))).toEqual([]);
  });
  it("26.12.2026 (A5) : les écrans du bureau qui partagent les lectures du catalogue ne tirent pas l'assistant (2,1 Mo gz, bureau 181 → 222 s à 400 kbit/s)", () => {
    const A = path.join(dist, "assets"), alle = fs.readdirSync(A), liste = JSON.parse(fs.readFileSync(path.join(dist, "sw.js"), "utf8").match(/MA_VORRAT ?= ?(\[[^;]*?\])/)[1]);
    for (const n of ["geteilt-lesen", "geteilt-spaet", "KraftstoffLeitstand", "ScheineEnde", "geteilt-schirm-ma", "geteilt-schirm-ma-zwei", "geteilt-schirme", "geteilt-schirm-lauf", "geteilt-schirm-frage", ...ECRANS, "faul-klein"]) {
      const f = alle.find((x) => new RegExp(`^${n}-[\\w-]{8}\\.js$`).test(x)); expect(f, n).toBeTruthy();
      expect([...fs.readFileSync(path.join(A, f), "utf8").matchAll(/from\s*["'`]\.\/(geteilt-(?:frage|fragen|spaet-frage))-/g)].map((m) => m[1]), n).toEqual([]);
      if (n === "geteilt-lesen") expect(liste).toContain("/assets/" + f);   // « Frag Wily » sans réseau
    }
  });
  it("25.12.2026 : ce que l'accueil du Mitarbeiter demande après coup ne tire aucun écran tardif du bureau", () => {
    const A = path.join(dist, "assets"), alle = fs.readdirSync(A);
    for (const n of ["geteilt-blaetter", "geteilt-lauf", "faul-klein"]) {
      const f = alle.find((x) => new RegExp(`^${n}-[\\w-]{8}\\.js$`).test(x)); expect(f, n).toBeTruthy();
      expect([...fs.readFileSync(path.join(A, f), "utf8").matchAll(/from\s*["'`]\.\/(geteilt-(?:app-spaet|beginn|buero|spaet|mz))-/g)].map((m) => m[1]), n).toEqual([]);
    }
  });
  it("25.12.2026 : ni le moteur, ni la porte du « Ja », ni ce que la Lage lit après son ouverture ne tirent l'assistant (3,2 Mo) ; il existe", () => {
    const A = path.join(dist, "assets"), alle = fs.readdirSync(A), datei = (n) => alle.find((x) => new RegExp(`^${n}-[\\w-]{8}\\.js$`).test(x)), importe = (f) => [...fs.readFileSync(path.join(A, f), "utf8").matchAll(/from\s*["'`]\.\/([\w-]+\.js)["'`]/g)].map((m) => m[1]);
    const zu = (f, z = new Set()) => { if (!z.has(f)) { z.add(f); importe(f).forEach((x) => zu(x, z)); } return z; };
    expect(datei("geteilt-frage")).toBeTruthy();
    for (const n of ["geteilt-lauf", "JaWarten1224", "geteilt-daten", "geteilt-beginn", "geteilt-app-spaet", "geteilt-spaet"]) { expect(datei(n), n).toBeTruthy(); expect([...zu(datei(n))].filter((x) => x.startsWith("geteilt-frage-") || x.startsWith("geteilt-spaet-frage-")), n).toEqual([]); }
  });
});
