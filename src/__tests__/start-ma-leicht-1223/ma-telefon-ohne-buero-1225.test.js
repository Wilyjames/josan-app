// 25.12.2026 (K7) — le téléphone du salarié ne charge plus, ni ne garde, les écrans tardifs du bureau.
// Mesuré avant : `funktionenRepository.js`, rangé avec eux, faisait descendre geteilt-app-spaet et geteilt-beginn (4,5 Mo) à chaque accueil.
// Jugé sur la règle elle-même (bootPlan) avec un petit graphe : la construction de vitest se fait sans perf:ma_leicht_1223.
import { describe, expect, it } from "vitest";
import { bootPlan, BUERO_TEILE, BUERO_SPAET, BLAETTER_BEIDE, FAUL_KLEIN } from "../../../scripts/lib/chunk-plan.mjs";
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
const plan = (g = G) => bootPlan(Object.keys(g), (id) => g[id] && { isEntry: !!g[id].isEntry, importedIds: g[id].i || [], dynamicallyImportedIds: g[id].d || [], importers: Object.keys(g).filter((k) => (g[k].i || []).includes(id)), dynamicImporters: Object.keys(g).filter((k) => (g[k].d || []).includes(id)) });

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
  it("sans l'interrupteur (pas de module du bureau) : rien ne change", () => {
    const ohne = { ...G }; delete ohne[R + BUERO_TEILE]; const p = plan(ohne);
    expect([p.lauf.size, p.gemein.size, p.kleinBuero.size]).toEqual([0, 0, 0]);
  });
  it("les deux réserves n'ont rien en commun, et une partie du bureau disparue se voit à la construction", () => {
    expect(BUERO_VORRAT.filter((x) => MA_LEICHT_VORRAT.includes(x))).toEqual([]);
    expect(maVorratListe([{ fileName: "assets/a.js", moduleIds: ["/r/src/x.js"], imports: [] }], BUERO_VORRAT).ohne).toEqual(BUERO_VORRAT);
  });
});
