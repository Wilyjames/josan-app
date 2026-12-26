// START-APP-TEILE 24.12.2026 — legacy/App.jsx en quatre morceaux au build (scripts/lib/app-teile.mjs).
//  ① le découpage sur de petits textes ; ② ses gardes ; ③ le vrai App.jsx : rien ne manque, rien n'est en double ;
//  ④ aucun module qui agit à son chargement ne quitte le noyau sans être nommé ; ⑤ la porte : qui charge quoi, quand.
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parseAst } from "vite";
import { appSchneiden, appGraph, indexAufloesen, umwegeSparen, leserNamen, leserSpaeter, leserUmschreiben, DISPO, MA, SPAET, LESER, WIRKEN } from "../../../scripts/lib/app-teile.mjs";
import { umschreiben, appQuelle, blaetterPruefen, BUERO, BLAETTER } from "../../../scripts/lib/ma-leicht.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../.."), lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const klein = (code, o = {}) => appSchneiden(code, { dispo: ["Dispo"], ma: ["Handy"], spaet: ["Gross"], ...o });
const BASIS = `import React from "react"; import { a, b as c } from "./x.js"; import "./effekt.js"; import * as Z from "./z.js";
const nurDispo = () => a(1);
const geteilt = 3;
function Gross() { return <b>{geteilt}{c}{Z.q}</b>; }
function Dispo() { return <i>{nurDispo()}{geteilt}<Gross /></i>; }
const Zeile = () => <u>{geteilt}</u>;
function Handy() { return <u><Zeile />{c}</u>; }
export function Rest() { return <s>{c}</s>; }
export default function App() { return <><Dispo n={geteilt} /><Handy /></>; }
export { Zeile, Handy };
`;

describe("① le découpage", () => {
  const r = klein(BASIS);
  it("chaque déclaration va à son morceau, le partagé reste au noyau et s'exporte", () => {
    expect(r.namen.dispo.sort()).toEqual(["Dispo", "nurDispo"]); expect(r.namen.spaet).toEqual(["Gross"]); expect(r.namen.ma.sort()).toEqual(["Handy", "Zeile"]); expect(r.niemand).toEqual(["Rest"]);
    expect(r.ma).toContain('export const TEILE = { "app#Handy": Handy };'); expect(r.ma).not.toContain("appDispo");
    expect(r.kern).toContain('const Dispo = /* @__PURE__ */ __appTeil("app#Dispo", true, "dispo");'); expect(r.kern).toContain("export { geteilt as __a_geteilt };"); expect(r.kern).not.toContain("nurDispo");
    expect(r.dispo).toContain('import { __a_geteilt as geteilt } from "./App.jsx";'); expect(r.dispo).toContain('const Gross = /* @__PURE__ */ __appTeil("app#Gross", true, "spaet");'); expect(r.dispo).toContain('export const TEILE = { "app#Dispo": Dispo };');
    expect(r.spaet).toContain('export const TEILE = { "app#Gross": Gross };');
  });
  it("chaque morceau n'importe que ce dont il se sert ; l'import pour son seul effet reste au noyau", () => {
    expect(r.kern).toContain('import "./effekt.js";'); expect(r.kern).not.toContain("./x.js"); expect(r.dispo).toContain('import { a } from "./x.js";'); expect(r.dispo).not.toContain("./z.js"); expect(r.dispo).not.toContain("./effekt.js");
    expect(r.spaet).toContain('import { b as c } from "./x.js";'); expect(r.spaet).toContain('import * as Z from "./z.js";');
  });
  it("un nom exporté va chez son lecteur, et le lecteur le prend là ; un lecteur inconnu le trouve au noyau ; partagé avec le bureau, il reste au noyau", () => {
    const m = klein(BASIS, { gelesen: { ma: ["Zeile"], spaet: ["Rest"] } }); expect([...m.wo]).toEqual([["Zeile", "ma"], ["Rest", "spaet"]]); expect(m.ma).toContain("export { Zeile };"); expect(m.spaet).toContain("export function Rest()"); expect(m.kern).not.toContain("Rest");
    expect(leserUmschreiben('import { Zeile, Rest as R, App2 } from "../../legacy/App.jsx";\nlet x;', m.wo)).toBe('import { Zeile } from "../../legacy/appMa.gebaut.jsx"; import { Rest as R } from "../../legacy/appSpaet.gebaut.jsx"; import { App2 } from "../../legacy/App.jsx";\nlet x;');
    const k = klein(BASIS, { gelesen: { kern: ["Rest", "Handy"], spaet: ["Zeile"] } }); expect(k.kern).toContain("export function Rest()"); expect(k.kern).toMatch(/export \{[^}]*\bHandy\b[^}]*\};/); expect(k.wo.get("Zeile")).toBe("kern"); expect(k.kern).toMatch(/export \{[^}]*\bZeile\b[^}]*\};/);
    expect(() => klein(BASIS, { gelesen: { ma: ["Fort"] } })).toThrow(/n'exporte plus Fort/);
  });
  it("un nom pris au clic (import()) reste exporté, et le lecteur le prend là où il vit ; une autre forme arrête le build (25.12 : « Plan als PDF » de Wily)", () => {
    const klick = 'const f = async () => { const { Rest } = await import("../../legacy/App.jsx"); Rest(); };';
    expect(leserSpaeter(klick).map((x) => x.namen)).toEqual([["Rest"]]); expect(leserUmschreiben(klick, new Map([["Rest", "spaet"]]))).toBe(klick.replace("App.jsx", "appSpaet.gebaut.jsx")); expect(leserUmschreiben(klick, new Map([["Rest", "kern"]]))).toBe(klick);
    const mitStil = klick.replace(/import\([^)]*\)/u, (x) => `__mitAppStil(${x})`); expect(mitStil).not.toBe(klick); expect(leserSpaeter(mitStil).map((x) => x.namen)).toEqual([["Rest"]]);   // S5 25.12 : so kommt die Datei nach css-datei-1223.mjs an ; der Build stand
    expect(() => leserSpaeter('import("../../legacy/App.jsx").then((m) => m.Rest());')).toThrow(/sans les noms/); expect(() => leserSpaeter('const m = await import("../../legacy/App.jsx");')).toThrow(/sans les noms/);
    expect(() => leserUmschreiben('const { A, B } = await import("../legacy/App.jsx");', new Map([["A", "ma"], ["B", "spaet"]]))).toThrow(/plusieurs morceaux/);
    const wily = lies("src/modules/assistent/alltag1224.js"); expect(leserSpaeter(wily).flatMap((x) => x.namen)).toEqual(["printEinsatzplan"]);
    const wo = echt.wo.get("printEinsatzplan"); expect(wo).not.toBe("ma"); expect(echt[wo]).toMatch(/export \{[^}]*\bprintEinsatzplan\b[^}]*\};/); expect(leserSpaeter(leserUmschreiben(wily, echt.wo))).toEqual([]);
  });
  it("les modules à charger pour leur effet sont écrits dans le noyau", () => expect(klein(BASIS, { wirken: ["./w.js"] }).kern).toContain('import "./w.js";'));
});

describe("② les gardes : le build s'arrête", () => {
  it("un écran sorti est appelé, passé ou exporté", () => {
    expect(() => klein(BASIS.replace("<Gross />", "{Gross()}"))).toThrow(/Gross employé autrement qu'en balise \(dans Dispo, ligne 5\)/);
    expect(() => klein(BASIS + "export const K = { Dispo };")).toThrow(/Dispo employé autrement/); expect(() => klein(BASIS.replace("function Gross", "export function Gross"))).toThrow(/export/);
  });
  it("un écran de la liste n'existe plus ; une variable est écrite depuis un autre morceau", () => {
    expect(() => klein(BASIS.replaceAll("Gross", "Anders"))).toThrow(/Gross n'existe plus/);
    expect(() => klein(BASIS.replace("const geteilt = 3", "let geteilt = 3").replace("a(1)", "(geteilt = a(1))"))).toThrow(/nurDispo \(dispo\) écrit geteilt \(kern\)/);
  });
});

const APP = "/src/legacy/App.jsx", quelle = umschreiben(appQuelle(lies("src/legacy/App.jsx"), (q) => lies(path.posix.join("src/legacy", q))), APP, BUERO.filter((b) => b.von === APP), "./bueroTor.jsx").code;
const gelesen = { spaet: [], ma: [] }; for (const [f, t] of Object.entries(LESER)) gelesen[t].push(...leserNamen(lies(f.slice(1))).map((x) => x.name), ...leserSpaeter(lies(f.slice(1))).flatMap((x) => x.namen));
const echt = appSchneiden(quelle, { wirken: WIRKEN, gelesen });
const importe = (code) => parseAst(code, { lang: "jsx" }).body.filter((n) => n.type === "ImportDeclaration" || (/^Export/.test(n.type) && n.source));

describe("③ le vrai App.jsx", () => {
  it("un index de module (seulement des `export … from`) est contourné au build ; un index qui calcule reste", () => {
    const code = 'import { a, b as c } from "./m/index.js"; import { d } from "./n/index.js";', t = { "./m/index.js": 'export { default as a } from "./A.jsx"; export { b } from "./b.js";', "./n/index.js": 'export { d } from "./d.js"; export const e = 1;' };
    expect(indexAufloesen(code, (q) => t[q])).toBe('import { default as a } from "./m/A.jsx"; import { b as c } from "./m/b.js"; import { d } from "./n/index.js";');
    expect(importe(quelle).filter((n) => /ln\/index\.js$/.test(n.source.value))).toEqual([]);
  });
  it("les morceaux se lisent, chaque déclaration est dans un seul, rien ne se perd", () => {
    const nameVon = (c) => [...appGraph(c).oben.keys()].filter((n) => n !== "TEILE"), teile = ["kern", "dispo", "ma", "spaet"].map((t) => nameVon(echt[t])), porte = new Set([...DISPO, ...MA, ...SPAET]);
    const zahl = new Map(); for (const t of teile) for (const n of t) if (!porte.has(n)) zahl.set(n, (zahl.get(n) || 0) + 1);
    expect([...zahl].filter(([, z]) => z !== 1)).toEqual([]); for (const n of nameVon(quelle)) expect(teile.some((t) => t.includes(n)) || echt.niemand.includes(n), n).toBe(true);
    // « niemand » : exporté pour un banc ou réexporté, lu par aucun fichier de l'app
    const fremd = echt.niemand.filter((n) => [...appGraph(quelle).einheiten].some((u) => !u.namen.some((x) => echt.niemand.includes(x)) && (u.wert.has(n) || u.balise.has(n)))); expect(fremd).toEqual([]);
  });
  it("le bureau et le Mitarbeiter ne se tirent pas l'un l'autre", () => { for (const [t, x] of [["dispo", "appMa"], ["ma", "appDispo"], ["ma", "appSpaet"], ["spaet", "appMa"], ["kern", "gebaut"]]) expect(echt[t].includes(x), `${t} → ${x}`).toBe(false); });
  it("les détours : une fonction asynchrone de démonstration se charge à l'appel, une autre reste ; un petit nom pris à un grand écran vient de son fichier", () => {
    const c = 'import { seedeDemoBuero } from "../modules/lohn/buero.js"; import { seedeDemoStatistik, z } from "../modules/statistik/repository.js"; import H from "./h.jsx";\nMaHeuteTor.demoSaatKette(1);', r = umwegeSparen(c, (q, n) => n === "seedeDemoStatistik");
    expect(r).toContain('import { demoSaatKette as __demoSaatKette } from "../modules/ma-design/paletteSaat.js";'); expect(r).toContain("\n__demoSaatKette(1);"); expect(r).toContain('import { seedeDemoBuero } from');
    expect(r).toContain('import { z } from "../modules/statistik/repository.js"; const seedeDemoStatistik = (...a) => import("../modules/statistik/repository.js").then((m) => m.seedeDemoStatistik(...a));');
    const q = importe(quelle).map((n) => n.source.value); for (const m of ["../modules/lohn/buero.js", "../modules/ma-design/MaHeuteTor.jsx"]) expect(importe(echt.kern).some((n) => n.source.value === m), m).toBe(false); expect(q.length).toBeGreaterThan(100);
  });
  it("chaque lecteur trouve ses noms là où il les prend", () => {
    const gibt = (t) => appGraph(echt[t]).gibt, datei = { appMa: "ma", appSpaet: "spaet", appDispo: "dispo", App: "kern" };
    for (const f of Object.keys(LESER)) for (const n of importe(leserUmschreiben(lies(f.slice(1)), echt.wo))) { const m = /legacy\/(App|appMa|appSpaet|appDispo)(\.gebaut)?\.jsx$/.exec(n.source.value); if (m) for (const s of n.specifiers) expect(gibt(datei[m[1]]).has(s.imported.name), `${f} : ${s.imported.name}`).toBe(true); }
  });
  it("chaque nom employé d'un morceau y est déclaré, importé ou pris au noyau", () => {
    const alle = new Set([...appGraph(quelle).oben.keys(), ...appGraph(quelle).importe.keys()]);
    for (const t of ["kern", "dispo", "ma", "spaet"]) {
      const g = appGraph(echt[t]), da = new Set([...g.oben.keys(), ...g.importe.keys()]), fehlt = new Set();
      // un nom du fichier d'origine, lu quelque part dans ce morceau, et qui n'y a aucune déclaration (ni en haut, ni dans une fonction)
      const lokal = new Set(), gelesen = new Set(), geh = (n, e, f) => {
        if (!n || typeof n !== "object") return; if (Array.isArray(n)) { for (const x of n) geh(x, e, f); return; }
        if (n.type === "Identifier" || n.type === "JSXIdentifier") { if (!alle.has(n.name) || da.has(n.name)) return;
          if ((e.type === "MemberExpression" && f === "property" && !e.computed) || (e.type === "Property" && f === "key" && !e.shorthand) || e.type === "JSXAttribute" || (n.type === "JSXIdentifier" && /^[a-z]/.test(n.name) && e.type !== "JSXMemberExpression") || (e.type === "JSXMemberExpression" && f === "property")) return;
          if (/^(VariableDeclarator)$/.test(e.type) && f === "id" || f === "params" || e.type === "ExportSpecifier" || e.type === "ImportSpecifier" || (e.type === "Property" && e.shorthand && f === "key")) lokal.add(n.name); else gelesen.add(n.name); return; }
        if (n.type === "ObjectPattern" || n.type === "ArrayPattern") { JSON.stringify(n, (k, v) => { if (v && v.type === "Identifier") lokal.add(v.name); return v; }); }
        for (const k of Object.keys(n)) if (k !== "type" && k !== "start" && k !== "end") geh(n[k], n, k);
      };
      geh(parseAst(echt[t], { lang: "jsx" }), { type: "" }, ""); for (const n of gelesen) if (!lokal.has(n)) fehlt.add(n);
      expect([...fehlt], t).toEqual([]);
    }
  });
});

// Connus et voulus : ils n'agissent que pour ceux qui les importent (un style, une table à eux, le réglage de leur propre requête, la première lecture du Leitstand).
const NUR_FUER_SICH = ["src/lib/ketten/repository.js", "src/modules/zwillingRegler/leitstand/vorab1224.js", "src/modules/statistik/components/wirtschaftLageStil.js", "src/modules/smart/components/VerbundenEins.jsx",
  "src/modules/abwesenheit/components/AbwesenheitWaechter.jsx", "src/modules/notifications/hooks.js", "src/lib/assistent/lesehilfe.js",
  "src/modules/statistik/repository.js", "src/modules/ma-design/MaHeuteTor.jsx",
  "src/modules/planspiel1215/host/plan1222/ville-autopilot/spuren.js", "src/modules/chat/teamRechte.js" /* sa porte : eingangWarten.js va la chercher lui-même */,
  "src/modules/wilyTeam1224/buero/platz.js" /* 25.12 : merkt sich, ob die Stadt zu « Frag Wily » zurückführt ; gesendet wird das erst aus der offenen Stadt, gelesen nur in Team, das dieselbe Datei importiert */,
  "src/lib/zwilling/loesen/register.js" /* 25.12 : remplit sa propre table des solutions (import.meta.glob), lue par lui seul */,
  // 25.12 (Zug 47) : le premier écran sans la coque ne tire plus Smart ni la ville dans le noyau.
  "src/modules/smart/lageErste.js" /* la première lecture de la Lage part à l'arrivée du morceau du bureau, que l'app attend (⑤) ; seuls speicher.js et lageQuelle.js la prennent, par import */,
  "src/modules/wilyTeam1224/buero/platz.js" /* 26.12 : retour de la ville vers « Frag Wily » ; seul Team envoie en ville par ce chemin, et Team l'a déjà chargé */,
  "src/modules/planspiel1215/host/schalter.js", "src/modules/planspiel1215/host/schnell1222.js", "src/modules/planspiel1215/host/karteRuhe1222.js" /* posent leurs portes window.PL_… ; seule la ville les lit, et son hôte (PlanspielTor.jsx, appDaten.jsx) les importe avant elle */];
describe("④ ce qui agit à son chargement", () => {
  it("un module atteint seulement par un morceau sorti et qui s'inscrit quelque part est dans WIRKEN (ou connu)", () => {
    const cache = new Map(), da = (p) => [p, p + ".js", p + ".jsx", p + "/index.js", p + "/index.jsx"].find((x) => /\.jsx?$/.test(x) && fs.existsSync(path.join(RACINE, x)));
    const modul = (m) => { if (!cache.has(m)) { const c = lies(m); cache.set(m, { c, ast: parseAst(c, { lang: "jsx" }) }); } return cache.get(m); };
    const ziele = (body, von) => body.filter((n) => n.source && /^(Import|Export)/.test(n.type) && /^\./.test(n.source.value)).map((n) => da(path.posix.join(path.posix.dirname(von), n.source.value))).filter(Boolean);
    const huelle = (r) => { const s = new Set(), o = [...r]; while (o.length) { const x = o.pop(); if (s.has(x) || x === "src/legacy/App.jsx") continue; s.add(x); o.push(...ziele(modul(x).ast.body, x)); } return s; };
    const von = (c) => ziele(importe(c), "src/legacy/App.jsx"), K = huelle([...von(echt.kern), "src/main.jsx"]), rest = new Set([...huelle(von(echt.dispo)), ...huelle(von(echt.ma)), ...huelle(von(echt.spaet))].filter((m) => !K.has(m)));
    const wirkt = (m) => modul(m).ast.body.some((n) => ["ExpressionStatement", "IfStatement", "ForOfStatement", "ForStatement", "TryStatement"].includes(n.type) && !n.directive);
    expect(rest.size).toBeGreaterThan(200); expect([...rest].filter(wirkt).filter((m) => !NUR_FUER_SICH.includes(m))).toEqual([]);
    for (const q of WIRKEN) expect(da(path.posix.join("src/legacy", q)), q).toBeTruthy();
  }, 60000);
});

describe("les feuilles", () => {
  it("toutes passent la garde aujourd'hui ; une feuille qui ne la passe plus reste où elle est, sans arrêter le build", () => {
    const l = (p) => { try { return lies(p.replace(/^\//, "")); } catch { return null; } }; expect(blaetterPruefen(BLAETTER, l).nicht).toEqual([]);
    const t = { "/src/a.jsx": 'import B from "./b.jsx"; import C from "./c.jsx"; export const X = () => <><B ref={1} /><C /></>;', "/src/c.jsx": "", "/src/b.jsx": "" }, r = blaetterPruefen([{ von: "/src/a.jsx", gruppe: "spaet", module: ["./b.jsx", "./c.jsx", "./weg.jsx"] }, { von: "/src/fort.jsx", gruppe: "spaet", module: ["./b.jsx"] }], (p) => t[p] ?? null);
    expect(r.gut.map((x) => x.module[0])).toEqual(["./c.jsx"]); expect(r.nicht).toHaveLength(3);
  });
});

describe("⑤ la porte", () => {
  const laden = async () => { vi.resetModules(); const ruf = [], T = await import("../../legacy/bueroTor.jsx"); for (const g of Object.keys(T.LADER)) T.LADER[g] = async () => { ruf.push(g); return { [g]: 1 }; }; return { ruf, ...T }; };
  it("Mitarbeiter : l'app et sa partie, jamais le bureau ; profil pas encore connu : l'app seule d'abord", async () => {
    let rolle = "mitarbeiter"; vi.stubGlobal("localStorage", { getItem: (k) => (k === "josan:letzteRolle" ? rolle : null) }); const a = await laden(); expect(await a.mitBuero(Promise.resolve("app"), () => "ma")).toBe("app"); expect(a.ruf[0]).toBe("ma"); expect(a.ruf.filter((g) => ["buero", "dispo", "spaet"].includes(g))).toEqual([]);
    rolle = null; const b = await laden(); let app; const p = b.mitBuero(new Promise((r) => { app = r; }), () => "ma"); await null; expect(b.ruf).toEqual([]); app("app"); expect(await p).toBe("app"); await new Promise((r) => setTimeout(r, 5)); expect([...b.ruf].sort()).toEqual(["beide", "ma", "nach"]); expect(b.ruf.at(-1)).toBe("beide");   // 26.12. : les onglets proches, puis ce qu'un geste ouvre
    const c = await laden(); let wahl = "ma"; const q = c.mitBuero(Promise.resolve("app"), () => wahl); wahl = "app"; await q; await new Promise((r) => setTimeout(r, 5)); expect(c.ruf).toEqual([]);   // le compte est du bureau : la partie Mitarbeiter ne part pas
    vi.unstubAllGlobals();
  });
  it("bureau : l'app attend les composants du bureau et la coque, pas les grands écrans", async () => {
    vi.stubGlobal("location", { pathname: "/" }); vi.stubGlobal("window", globalThis); const { ruf, mitBuero } = await laden(); expect(await mitBuero(Promise.resolve("app"), () => "app")).toBe("app"); expect(ruf.sort()).toEqual(["buero", "dispo"]); vi.unstubAllGlobals();
  });
  it("26.12.2026 : les écrans suivants, et les pièces discrètes que la coque monte d'elle-même, attendent les chiffres de la Lage ; un grand écran ouvert, jamais", async () => {
    vi.stubGlobal("location", { pathname: "/" }); vi.stubGlobal("window", globalThis); const { ruf, mitBuero, teil } = await laden(), L = await import("../../lib/nachDerLage.js"), { renderToStaticMarkup } = await import("react-dom/server"), { createElement } = await import("react");
    await mitBuero(Promise.resolve("app"), () => "app"); const Still = teil("x", false, "spaet"), Gross = teil("y", true, "spaet"), ruhe = () => new Promise((r) => { setTimeout(r, 30); });
    renderToStaticMarkup(createElement(Still)); await ruhe(); expect(ruf.sort()).toEqual(["buero", "dispo"]);
    renderToStaticMarkup(createElement(Gross)); await ruhe(); expect(ruf.sort()).toEqual(["buero", "dispo", "spaet"]);
    L.lageZeigt(); await ruhe(); expect(ruf.sort()).toEqual(["beide", "buero", "dispo", "nach", "spaet"]); L._lageVergessen(); vi.unstubAllGlobals();
  });
  it("une autre adresse : les grands écrans partent avec l'app", async () => {
    vi.stubGlobal("location", { pathname: "/plan" }); const { ruf, mitBuero } = await laden(); await mitBuero(Promise.resolve("app"), () => "app"); expect(ruf.sort()).toEqual(["beide", "buero", "dispo", "nach", "spaet"]); vi.unstubAllGlobals();
  });
  it("« Disposition » touché avant le mot de passe : le bureau se charge pendant la frappe, même sur un téléphone inconnu", async () => {
    const { vorladenZiel, weltGewaehlt } = await import("../../lib/maSchlank.js"); const f = { an: true, letzteRolle: null, schmal: true };
    expect(vorladenZiel(f)).toBe("ma"); weltGewaehlt("disposition"); expect(vorladenZiel(f)).toBe("app"); expect(vorladenZiel({ ...f, letzteRolle: "mitarbeiter" })).toBe("app"); weltGewaehlt("mitarbeiter"); expect(vorladenZiel({ ...f, schmal: false })).toBe("ma"); weltGewaehlt(null); expect(vorladenZiel(f)).toBe("ma");
    expect(vorladenZiel({ ...f, an: false, wahl: "ma" })).toBe("app");
  });
  it("un morceau qui n'arrive pas ne retient pas l'app, et se redemande", async () => {
    vi.stubGlobal("location", { pathname: "/" }); const { mitBuero, LADER, gruppeLaden } = await laden(); LADER.dispo = async () => { throw new Error("weg"); };
    expect(await mitBuero(Promise.resolve("app"), () => "app")).toBe("app"); LADER.dispo = async () => ({ da: 1 }); expect(await gruppeLaden("dispo")).toEqual({ da: 1 }); vi.unstubAllGlobals();
  });
});
