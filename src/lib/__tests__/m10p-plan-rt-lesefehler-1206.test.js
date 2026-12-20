// ============================================================
//  06.12.2026 · M10-P (mission 21, point 1 ; défaut transmis par B1, audit des
//  circuits du 04.12) — une relecture temps réel qui TOMBE retirait la semaine
//  de l'écran (App.jsx : `.catch(() => undefined)` puis `if (!w)` → retrait).
//  On exécute les VRAIES lignes d'App.jsx (de `const w=await
//  planungRepository.readWeek(tag,{basis:false})` à la fin de leur `if`)
//  contre un écran simulé : `setData` rejoue le réducteur, `readWeek` est
//  doublé. Lignes VIVANTES (App.jsx l.1703 porte la garde depuis le oui de
//  principe de M3, 06.12 06:00Z) et lignes reconstruites SANS la garde (HEUTE,
//  l'app d'avant) : le défaut est rejoué sur les secondes, la correction sur les
//  premières.
//  Clé planung:rt_lesefehler_behalten_1206 (AUS = hier). Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { planRtLesungAnwendbar, planRtLesefehlerAn, PLAN_RT_LESEFEHLER_SCHALTER } from "../planRtLesung.js";

const zeilen = fs.readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const von = zeilen.findIndex((l) => l.includes("const w=await planungRepository.readWeek(tag,{basis:false})"));
const bis = zeilen.findIndex((l, i) => i > von && l.includes("if(vorher&&nachher){verankerRef.current=nachher;setWi(i=>wocheNeuVerankern(vorher,nachher,i));}"));
const BLOCK = zeilen.slice(von, bis + 2).join("\n");   // + la ligne `}` qui ferme le `if`
const ALT = 'if(!inTipparbeit(tag)&&antwortAnwenden("plan:week:"+tag,losAm)){';
const NEU = 'if(planRtLesungAnwendbar(w)&&!inTipparbeit(tag)&&antwortAnwenden("plan:week:"+tag,losAm)){';
const GEPATCHT = BLOCK.includes(NEU);
const VORSCHLAG = GEPATCHT ? BLOCK : BLOCK.replace(ALT, NEU);
const HEUTE = GEPATCHT ? BLOCK.replace(NEU, ALT) : BLOCK;

const woche = (tag, monday, kunde) => ({ tag, monday, blocks: [{ titles: ["Musterstadt"], days: [{ kunde }] }] });
const W1 = woche("30.11-06.12.26", "2026-11-30", "Musterbahn");
const W2 = woche("07.12-13.12.26", "2026-12-07", "Musterbahn");

/** Joue les lignes `code` pour la semaine W2 ; `lesen` = le readWeek doublé. Rend l'écran après coup. */
async function spielen(code, lesen) {
  let data = { weeks: [W1, W2] }, wi = 1;
  const basis = vi.fn();
  const umgebung = {
    planungRepository: { readWeek: lesen },
    tag: W2.tag, losAm: Date.now(), console: { warn: () => {} },
    inTipparbeit: () => false, antwortAnwenden: () => true,
    planBasisUebernehmen: basis,
    setData: (f) => { data = f(data); },
    setWi: (f) => { wi = f(wi); },
    verankerRef: { current: null },
    wochenGleich: (a, b) => JSON.stringify(a) === JSON.stringify(b),
    wocheNeuVerankern: (vorher, nachher, i) => { const t = vorher[i] && vorher[i].tag; const j = nachher.findIndex((x) => x.tag === t); return j >= 0 ? j : Math.min(i, nachher.length - 1); },
    planRtLesungAnwendbar,
  };
  const namen = Object.keys(umgebung);
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFunction(...namen, code)(...namen.map((n) => umgebung[n]));
  return { tags: data.weeks.map((w) => w.tag), data, wi, basis };
}
const tombe = () => Promise.reject(Object.assign(new Error("Zeitüberschreitung"), { planLesungGefallen: true }));
const AN = () => schalterLeserSetzen(() => ({ [PLAN_RT_LESEFEHLER_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("la clé et la garde", () => {
  it("son nom ; « an » seulement", () => {
    expect(PLAN_RT_LESEFEHLER_SCHALTER).toBe("planung:rt_lesefehler_behalten_1206");
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) { schalterLeserSetzen(() => ({ [PLAN_RT_LESEFEHLER_SCHALTER]: v })); expect(planRtLesefehlerAn(), String(v)).toBe(false); }
    AN(); expect(planRtLesefehlerAn()).toBe(true);
  });
  it("AUS : tout s'applique (hier) ; AN : seule la lecture tombée (undefined) ne s'applique pas", () => {
    for (const w of [undefined, null, W2]) expect(planRtLesungAnwendbar(w)).toBe(true);
    AN();
    expect(planRtLesungAnwendbar(undefined)).toBe(false);
    expect(planRtLesungAnwendbar(null)).toBe(true);
    expect(planRtLesungAnwendbar(W2)).toBe(true);
  });
});

describe("M10-P · point 1 — les vraies lignes d'App.jsx (cycle temps réel du plan)", () => {
  it("les lignes sont trouvées, et le diff proposé s'y applique à un seul endroit", () => {
    expect(von).toBeGreaterThan(0);
    expect(bis).toBeGreaterThan(von);
    expect(BLOCK).toContain("return undefined;");
    expect(BLOCK).toContain("if(!w){if(i<0)return d;nachher=d.weeks.filter(x=>x.tag!==tag);");
    expect(HEUTE.split(ALT).length - 1).toBe(1);
    expect(VORSCHLAG.split(NEU).length - 1).toBe(1);
  });

  it("App.jsx d'aujourd'hui : la lecture TOMBE → la semaine affichée disparaît de l'écran (le défaut)", async () => {
    AN();   // même sous AN : sans le diff, App.jsx ne demande rien
    const r = await spielen(HEUTE, tombe);
    expect(r.tags).toEqual([W1.tag]);
    expect(r.basis).toHaveBeenCalledWith(W2.tag, undefined);
  });

  it("App.jsx VIVANT, AN : la lecture tombe → la semaine reste à l'écran, rien n'est appliqué", async () => {
    AN();
    const r = await spielen(BLOCK, tombe);
    expect(r.tags).toEqual([W1.tag, W2.tag]);
    expect(r.basis).not.toHaveBeenCalled();
  });

  it("App.jsx VIVANT, AUS = hier : la lecture tombe → la semaine sort de l'écran", async () => {
    const r = await spielen(BLOCK, tombe);
    expect(r.tags).toEqual([W1.tag]);
  });

  it("diff proposé, AUS = hier : la semaine disparaît toujours", async () => {
    const r = await spielen(VORSCHLAG, tombe);
    expect(r.tags).toEqual([W1.tag]);
  });

  it("diff proposé, AN : la lecture tombe → rien n'est appliqué, la semaine et l'index affiché restent", async () => {
    AN();
    const r = await spielen(VORSCHLAG, tombe);
    expect(r.tags).toEqual([W1.tag, W2.tag]);
    expect(r.data.weeks[1]).toBe(W2);
    expect(r.wi).toBe(1);
    expect(r.basis).not.toHaveBeenCalled();
  });

  it("diff proposé, AN : semaine SUPPRIMÉE au serveur (null) → retirée, comme hier", async () => {
    AN();
    const r = await spielen(VORSCHLAG, async () => null);
    expect(r.tags).toEqual([W1.tag]);
    expect(r.basis).toHaveBeenCalledWith(W2.tag, null);
  });

  it("diff proposé, AN : semaine lue et changée → remplacée en place, comme hier", async () => {
    AN();
    const neu = woche(W2.tag, W2.monday, "Musterbahn Nord");
    const r = await spielen(VORSCHLAG, async () => neu);
    expect(r.tags).toEqual([W1.tag, W2.tag]);
    expect(r.data.weeks[1]).toBe(neu);
    expect(r.basis).toHaveBeenCalledWith(W2.tag, neu);
  });
});
