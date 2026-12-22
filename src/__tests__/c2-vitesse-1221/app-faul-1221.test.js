// C2-VITESSE P5 (22.12.2026) — perf:app_faul_1221 (interrupteur de BUILD VITE_PERF_APP_FAUL_1221, AUS par défaut).
//  ① AUS = aucun plugin (seul « an » allume) ; vite.config.js le branche sur PLAN.plugin, la ligne `plugins` ne bouge pas.
//  ② la réécriture d'App.jsx : trois lignes d'import → trois `faul(() => import(…))`, même nombre de lignes, rien d'autre.
//  ③ les gardes : import absent ou double → refus ; nom employé hors JSX (appel, propriété) → refus ; commentaires,
//     chaînes et `export { Nom }` ne comptent pas.
//  ④ les trois écrans ne sont rendus que sous leur condition (recherche ouverte, vue « stamm », vue « unbest »).
//  ⑤ le préchargement au repos : leurs fichiers rejoignent la liste écrite par faul-karte (hors ligne).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { zieleAus } from "../../../scripts/lib/faul-karte.mjs";
import { appFaulPlugin, appFaulAn, appUmschreiben, emplois, ZIELE, APP, APP_FAUL_SCHALTER } from "../../../scripts/lib/app-faul-1221.mjs";

const AN = { [APP_FAUL_SCHALTER]: "an" };
const QUELLE = fs.readFileSync(APP, "utf8");

describe("① AUS = aucun plugin", () => {
  it("seule la valeur exacte « an » allume", () => {
    for (const v of [undefined, "", "aus", "AN", "1", "true", "an "]) {
      expect(appFaulAn({ [APP_FAUL_SCHALTER]: v })).toBe(false);
      expect(appFaulPlugin({ [APP_FAUL_SCHALTER]: v })).toEqual([]);
    }
    expect(appFaulPlugin({})).toEqual([]);
    expect(appFaulPlugin(null)).toEqual([]);
    const p = appFaulPlugin(AN);
    expect(p).toHaveLength(1); expect(p[0].apply).toBe("build");
  });
  it("vite.config.js : branché sur PLAN.plugin ; build-schalter.json ne l'allume pas", () => {
    const cfg = fs.readFileSync(new URL("../../../vite.config.js", import.meta.url), "utf8");
    expect(cfg).toContain("import { appFaulPlugin } from './scripts/lib/app-faul-1221.mjs'; ");
    expect(cfg).toContain("PLAN.plugin = [].concat(PLAN.plugin, bootWacheInline(), cssKritischPlugin(), appFaulPlugin())");
    expect(fs.readFileSync(new URL("../../../build-schalter.json", import.meta.url), "utf8")).not.toContain(APP_FAUL_SCHALTER);
  });
});

describe("② la réécriture d'App.jsx", () => {
  it("trois lignes changent, une pour une ; tout le reste est identique", () => {
    const neu = appUmschreiben(QUELLE);
    const a = QUELLE.split("\n"), b = neu.split("\n");
    expect(b.length).toBe(a.length);
    const anders = a.map((z, i) => (z === b[i] ? null : i)).filter((i) => i !== null);
    expect(anders.length).toBeLessThanOrEqual(3);
    let rest = neu; for (const z of ZIELE) { expect(rest.split(z.neu).length - 1).toBe(1); rest = rest.replace(z.neu, z.alt); }
    expect(rest).toBe(QUELLE);
    for (const z of ZIELE) expect(neu).not.toContain(z.alt);
  });
  it("le plugin ne transforme qu'App.jsx", () => {
    const [p] = appFaulPlugin(AN);
    const ctx = { error: (m) => { throw new Error(m); } };
    expect(p.transform.call(ctx, QUELLE, APP).code).toBe(appUmschreiben(QUELLE));
    expect(p.transform.call(ctx, QUELLE, APP.replace("App.jsx", "Autre.jsx"))).toBe(null);
  });
});

describe("③ les gardes", () => {
  const z = ZIELE[0];
  it("import absent ou en double → refus", () => {
    expect(() => appUmschreiben(QUELLE.replace(z.alt, ""))).toThrow(/trouvé 0 fois/);
    expect(() => appUmschreiben(QUELLE.replace(z.alt, z.alt + z.alt))).toThrow(/trouvé 2 fois/);
  });
  it("sans `import { faul }` → refus", () => {
    expect(() => appUmschreiben(QUELLE.replace('import { faul } from "../components/FaulerBildschirm.jsx";', ""))).toThrow(/faul/);
  });
  it("un emploi hors JSX (appel, propriété) → refus ; commentaire, chaîne, export → admis", () => {
    const basis = 'import { faul } from "../components/FaulerBildschirm.jsx";\n' + z.alt + "\n";
    const ok = basis + `// ${z.name} dans un commentaire\nconst s = "${z.name}";\nexport { ${z.name} };\nconst A = () => <${z.name} a={1}/>;\n`;
    expect(emplois(ok, z.name)).toEqual({ js: 0, jsx: 1, export: 2 });   // export { X } : `local` et `exported`
    expect(() => appUmschreiben(ok, [z])).not.toThrow();
    expect(() => appUmschreiben(basis + `${z.name}.vorladen();\nconst A = () => <${z.name}/>;\n`, [z])).toThrow(/hors d'un élément JSX/);
    expect(() => appUmschreiben(basis + `const x = ${z.name}({});\nconst A = () => <${z.name}/>;\n`, [z])).toThrow(/hors d'un élément JSX/);
    expect(() => appUmschreiben(basis + "const A = 1;\n", [z])).toThrow(/n'est pas rendu/);
  });
});

describe("④ les trois écrans ne sont rendus que sous leur condition", () => {
  it("GlobalSearch : recherche ouverte ; Stammdaten : vue « stamm » ; UnbestaetigtBoard : vue « unbest »", () => {
    expect(QUELLE).toMatch(/\{sucheOpen&&<GlobalSearch /);
    expect(QUELLE).toMatch(/\{view==="stamm"&&<Stammdaten /);
    expect(QUELLE).toMatch(/\{view==="unbest"&&\(week\?<><BestaetigungsStand [^>]*\/><UnbestaetigtBoard /);
    for (const z of ZIELE) expect(emplois(QUELLE, z.name).jsx).toBe(1);
  });
});

describe("⑤ le préchargement au repos (hors ligne)", () => {
  it("les fichiers des trois écrans rejoignent la liste de faul-karte, une seule fois", () => {
    const [p] = appFaulPlugin(AN);
    const ctx = { error: (m) => { throw new Error(m); } };
    const ziele = zieleAus(fs.readFileSync(new URL("../../../src/lib/faulVorladen.js", import.meta.url), "utf8"));
    expect(ziele.length).toBeGreaterThan(5);
    const chunk = (name, ids, code = "") => ({ type: "chunk", fileName: `assets/${name}.js`, moduleIds: ids.map((x) => "/r/src/" + x), facadeModuleId: "/r/src/" + ids[0], imports: [], dynamicImports: [], viteMetadata: { importedCss: new Set() }, code });
    const bundle = {};
    for (const [i, zz] of ziele.entries()) bundle["z" + i] = chunk("z" + i, [zz]);
    for (const [i, zz] of ZIELE.entries()) bundle["p" + i] = chunk("p" + i, [zz.pfad]);
    const altUrls = ziele.map((_, i) => `/assets/z${i}.js`);
    bundle.traeger = chunk("faulVorladen", ["lib/faulVorladen.js"], `const URLS_ROH = ${JSON.stringify(JSON.stringify(altUrls))};`);
    p.generateBundle.handler.call(ctx, {}, bundle);
    const neu = JSON.parse(JSON.parse(bundle.traeger.code.match(/= ("(?:[^"\\]|\\.)*");/)[1]));
    expect(neu.slice(0, altUrls.length)).toEqual(altUrls);
    expect(neu).toEqual(expect.arrayContaining(["/assets/p0.js", "/assets/p1.js", "/assets/p2.js"]));
    expect(new Set(neu).size).toBe(neu.length);
  });
});
