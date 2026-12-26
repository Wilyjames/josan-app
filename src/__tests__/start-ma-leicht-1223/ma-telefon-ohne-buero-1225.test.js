// 25.12.2026 (K7) — le téléphone du salarié ne charge plus, ni ne garde, les écrans tardifs du bureau.
// Mesuré avant : `funktionenRepository.js`, rangé avec eux, faisait descendre geteilt-app-spaet et geteilt-beginn (4,5 Mo) à chaque accueil.
// Jugé sur la règle elle-même (bootPlan) avec un petit graphe : la construction de vitest se fait sans perf:ma_leicht_1223.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { bootPlan, chunkPlan, BUERO_TEILE, BUERO_SPAET, BLAETTER_BEIDE, FAUL_KLEIN, FRAGE_WURZEL, LAGE_DATEN, LESEN_HOECHSTENS, APP_MA } from "../../../scripts/lib/chunk-plan.mjs";
import { BUERO_VORRAT, MA_LEICHT_VORRAT } from "../../../scripts/lib/ma-leicht.mjs";
import { maVorratListe } from "../../../scripts/lib/ma-vorrat.mjs";

const R = "/r", s = (n) => R + "/src/" + n, PONT = s("lib/vernetzung/pont.js"), GEN = s("lib/vernetzung/pont.gen.js"), DOM = s("lib/vernetzung/pontDomaenen/netz.js");
const G = {
  [s("main.jsx")]: { isEntry: true, d: [PONT, R + BUERO_TEILE, ...BUERO_SPAET.map((x) => R + x), R + BLAETTER_BEIDE] },
  [PONT]: { i: [GEN, DOM] }, [GEN]: { d: [s("repoA.js")] }, [DOM]: { d: [s("repoB.js")] },
  [s("repoA.js")]: { i: [s("repoA-teil.js")] }, [s("repoA-teil.js")]: {}, [s("repoB.js")]: {},
  [R + BUERO_TEILE]: { i: [s("gemeinsam.js"), s("nurBuero.js"), s("repoB.js")] }, [s("gemeinsam.js")]: {}, [s("nurBuero.js")]: {},
  [R + BUERO_SPAET[0]]: { i: [s("repoA.js"), s("spaetSeite.js")] }, [R + BUERO_SPAET[1]]: {}, [s("spaetSeite.js")]: {},
  [R + BLAETTER_BEIDE]: { i: [s("gemeinsam.js")] },
  [R + FAUL_KLEIN.find((x) => x.endsWith("WochePruefen.jsx"))]: { i: [s("spaetSeite.js")] }, [R + FAUL_KLEIN.find((x) => x.endsWith("MaNkErklaerungen.jsx"))]: {},
};
const plan = (g = G) => bootPlan(Object.keys(g), (id) => g[id] && { isEntry: !!g[id].isEntry, code: g[id].code || "", importedIds: g[id].i || [], dynamicallyImportedIds: g[id].d || [], importers: Object.keys(g).filter((k) => (g[k].i || []).includes(id)), dynamicImporters: Object.keys(g).filter((k) => (g[k].d || []).includes(id)) });

describe("le téléphone du salarié sans les écrans tardifs du bureau", () => {
  it("les Repositories que le Pont demande suivent le moteur des Abläufe, avec leurs parties ; pas les écrans du bureau", () => {
    const p = plan();
    for (const n of ["repoA.js", "repoA-teil.js", "repoB.js"]) { expect(p.lauf.has(s(n)), n).toBe(true); expect(p.bueroSpaet.has(s(n)) || p.buero.has(s(n)), n).toBe(false); }
    expect(p.bueroSpaet.has(s("spaetSeite.js"))).toBe(true);
    expect(p.gemein.has(s("repoB.js"))).toBe(true);   // le bureau l'attend aussi au démarrage : dans le morceau commun
  });
  it("ce que les feuilles et le bureau partagent va dans le morceau commun ; le reste du bureau n'y va pas", () => {
    const p = plan(); expect(p.gemein.has(s("gemeinsam.js"))).toBe(true); expect(p.gemein.has(s("nurBuero.js"))).toBe(false);
  });
  it("les petits morceaux réunis : ceux qui tirent le bureau à part, ceux du salarié ensemble", () => {
    expect([...plan().kleinBuero].map((x) => x.split("/").pop())).toEqual(["WochePruefen.jsx"]);
  });
  it("l'assistant : le moteur et la Lage prennent leurs pièces sans lui ; un écran tardif qui l'importe a son morceau", () => {
    const g = { ...G, [s("main.jsx")]: { isEntry: true, d: [...G[s("main.jsx")].d, R + FRAGE_WURZEL] }, [s("nurBuero.js")]: { d: [R + LAGE_DATEN[0], s("schirmA.jsx"), s("schirmB.jsx")] },
      [R + FRAGE_WURZEL]: { i: [s("repoA-teil.js"), s("spaetSeite.js"), R + LAGE_DATEN[0], s("wissen.js")] }, [s("wissen.js")]: { code: "x".repeat(LESEN_HOECHSTENS) }, [R + LAGE_DATEN[0]]: {},
      [s("panel.jsx")]: { i: [s("wissen.js"), s("band.jsx")] }, [s("band.jsx")]: {}, [s("schirmA.jsx")]: { i: [s("panel.jsx")] }, [s("schirmB.jsx")]: { i: [s("panel.jsx"), s("band.jsx")] } }, p = plan(g);
    expect(p.lauf.has(s("repoA-teil.js"))).toBe(true); expect([...p.daten].sort()).toEqual([R + LAGE_DATEN[0], s("spaetSeite.js")].sort()); expect([...p.frage].sort()).toEqual([R + FRAGE_WURZEL, s("wissen.js")].sort());
    expect(p.spaetFrage.has(s("panel.jsx"))).toBe(true); expect(p.spaetFrage.has(s("band.jsx"))).toBe(false);
  });
  it("26.12.2026 (A5) : un écran tardif qui ne lit que de petites pièces de l'assistant les trouve à part (geteilt-lesen) et ne le tire pas", () => {
    const g = { ...G, [s("main.jsx")]: { isEntry: true, d: [...G[s("main.jsx")].d, R + FRAGE_WURZEL] }, [s("nurBuero.js")]: { d: [s("lohn.jsx"), s("ganz.jsx")] },
      [R + FRAGE_WURZEL]: { i: [s("wort.js"), s("wissen.js")] }, [s("wort.js")]: { i: [s("silbe.js")], code: "x" }, [s("silbe.js")]: { code: "x" }, [s("wissen.js")]: { code: "x".repeat(LESEN_HOECHSTENS) },
      [s("lohn.jsx")]: { i: [s("wort.js")] }, [s("ganz.jsx")]: { i: [s("wissen.js")] } }, p = plan(g);
    expect([...p.lesen].sort()).toEqual([s("silbe.js"), s("wort.js")]); expect([...p.frage].sort()).toEqual([R + FRAGE_WURZEL, s("wissen.js")].sort()); expect(p.spaetFrage.has(s("lohn.jsx"))).toBe(false); expect(p.spaetFrage.has(s("ganz.jsx"))).toBe(true);
  });
  it("le premier écran du salarié ne prend que ce qu'il importe ; ce que ses écrans tardifs partagent avec le bureau vient après", () => {
    const g = { ...G, [s("main.jsx")]: { isEntry: true, d: [...G[s("main.jsx")].d, R + APP_MA] }, [s("nurBuero.js")]: { d: [s("maTief.jsx")] }, [R + APP_MA]: { i: [s("sofort.js")] }, [s("sofort.js")]: {}, [s("maTief.jsx")]: { i: [s("lohnTeil.js")] }, [s("lohnTeil.js")]: {},
      [R + BUERO_TEILE]: { i: [...G[R + BUERO_TEILE].i, s("sofort.js"), s("lohnTeil.js")] } };
    const p = bootPlan(Object.keys(g), (id) => g[id] && { isEntry: !!g[id].isEntry, importedIds: g[id].i || [], dynamicallyImportedIds: g[id].d || [], importers: Object.keys(g).filter((k) => (g[k].i || []).includes(id)), dynamicImporters: [] }, [], [], ["/src/maTief.jsx"], []);
    expect([...p.gemeinMa]).toEqual([s("sofort.js")]); expect(p.gemein.has(s("lohnTeil.js"))).toBe(true);
  });
  it("l'ordre de la liste des groupes suit celui du calcul (rolldown ne garde que la partie entière de `priority`)", () => {
    const alt = process.env.VITE_PERF_MA_LEICHT_1223; process.env.VITE_PERF_MA_LEICHT_1223 = "an"; const g = chunkPlan().gruppen; if (alt === undefined) delete process.env.VITE_PERF_MA_LEICHT_1223; else process.env.VITE_PERF_MA_LEICHT_1223 = alt;
    const n = g.map((x) => x.name).filter((x) => ["geteilt-gemein-ma", "geteilt-gemein", "geteilt-buero", "geteilt-depot-ma", "geteilt-depot", "geteilt-lage-ma", "geteilt-lage-lauf", "geteilt-lage", "geteilt-app-ma", "geteilt-lauf", "geteilt-daten", "geteilt-lesen", "geteilt-frage", "geteilt-spaet", "geteilt-spaet-frage"].includes(x)); expect(n).toEqual(["geteilt-gemein-ma", "geteilt-gemein", "geteilt-buero", "geteilt-depot-ma", "geteilt-depot", "geteilt-lage-ma", "geteilt-lage-lauf", "geteilt-lage", "geteilt-app-ma", "geteilt-lauf", "geteilt-daten", "geteilt-lesen", "geteilt-frage", "geteilt-spaet", "geteilt-spaet-frage"]);
    for (let i = 1; i < g.length; i++) expect(Math.floor(g[i].priority), g[i].name).toBeLessThanOrEqual(Math.floor(g[i - 1].priority));
  });
  it("sans l'interrupteur (pas de module du bureau) : rien ne change", () => {
    const ohne = { ...G }; delete ohne[R + BUERO_TEILE]; const p = plan(ohne);
    expect([p.lauf.size, p.gemein.size, p.kleinBuero.size]).toEqual([0, 0, 0]);
  });
  it("les deux réserves n'ont rien en commun, et une partie du bureau disparue se voit à la construction", () => {
    expect(BUERO_VORRAT.filter((x) => MA_LEICHT_VORRAT.includes(x))).toEqual([]);
    expect(maVorratListe([{ fileName: "assets/a.js", moduleIds: ["/r/src/x.js"], imports: [] }], BUERO_VORRAT).ohne).toEqual(BUERO_VORRAT);
  });
});

describe("la Lage n'attend pas les grands écrans tardifs pour deux petits calculs", () => {
  // Mesuré le 25.12.2026 (Chefin, /lage) : « Scheine enden am … » tirait geteilt-spaet, geteilt-mz et faul-ville (2,1 Mo gz), et les alarmes des LV geteilt-app-spaet (0,7 Mo gz).
  it.each(["/src/modules/verwaltung/scheineEnde1224.js", "/src/modules/projekte/alarmZentrale.js"])("%s : lu par l'assistant et par un écran tardif, il reste dans geteilt-daten", (m) => {
    const g = { ...G, [s("main.jsx")]: { isEntry: true, d: [...G[s("main.jsx")].d, R + FRAGE_WURZEL] }, [s("karteDerLage.jsx")]: { i: [R + m] }, [R + m]: { i: [s("rechnung.js")] }, [s("rechnung.js")]: {},
      [R + FRAGE_WURZEL]: { i: [R + m] }, [R + BUERO_SPAET[0]]: { i: [R + m, s("spaetSeite.js")] } };
    const p = plan(g);
    for (const x of [R + m, s("rechnung.js")]) { expect(p.daten.has(x), x).toBe(true); expect(p.frage.has(x) || p.bueroSpaet.has(x) || p.beginn.has(x), x).toBe(false); }
  });
  it("les deux cartes de la Lage lisent bien ces fichiers-là", () => {
    const lies = (f) => fs.readFileSync(f, "utf8");
    expect(lies("src/modules/verwaltung/components/ScheineEnde.jsx")).toContain('"../scheineEnde1224.js"'); expect(lies("src/modules/zwillingRegler/leitstand/schnell.js")).toContain('import("../../projekte/alarmZentrale.js")');
  });
});
