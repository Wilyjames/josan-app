// ============================================================
//  AUTO-KOMM pour DOK (14.12.2026) — clé concept:impakt_vor_speichern_1214 (audit AUTO-GELD #90, voie B de DOK).
//  La Wirkung « comme si » sous « + Mitarbeiter », AVANT le clic qui écrit ; le chemin d'écriture ne change pas.
//   ① AUS (absente / « aus » / « AN ») : rien rendu, rien calculé ;
//   ② AN, Soll 2 × 100 SI et une seule personne : « es fehlen 1 → 0 (100 SI) » et « +9,0 h geplant in dieser Woche » ;
//   ③ AN, sans Soll : la fonction la plus planifiée, les heures seulement ; ArbZG jamais devinée ;
//   ④ pur : la semaine d'origine n'est pas touchée ; jour ou Kasten absents → rien ;
//   ⑤ App.jsx : deux lignes existantes COMPLÉTÉES (l'import l.265, le volet en tête de l.10948, juste sous « + Mitarbeiter ») ;
//      couche VORSPEICHERN déclarée dans tagesbericht/__tests__/_patchStand.js ; aucune ligne ajoutée (22520).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KEY = "concept:impakt_vor_speichern_1214";
const tag7 = (d, v) => Array.from({ length: 7 }, (_, i) => (i === d ? v : {}));
const block = (soll) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === 0 ? "Baustelle West (erfunden)" : "")),
  days: tag7(0, { status: "Geplant", uhrzeit: "07:00-17:00", anr: "" }).map((x, i) => (i === 0 ? x : { status: "", uhrzeit: "", anr: "" })),
  pers: [{ perDay: tag7(0, { funktion: "100 SI", gemeldet: "Person A (erfunden)" }) }, { perDay: tag7(0, { funktion: "150 SA", gemeldet: "Person B (erfunden)" }) }, { perDay: tag7(0, { funktion: "150 SA", gemeldet: "Person C (erfunden)" }) }],
  ...(soll ? { soll } : {}),
});
const WOCHE = (soll) => ({ tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [block(soll)] });

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return import("../vorSpeichern/WirkungVorab.jsx");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("concept:impakt_vor_speichern_1214 — la Wirkung avant le clic « + Mitarbeiter »", () => {
  it("① AUS : rien rendu (clé absente, « aus », « AN »)", async () => {
    for (const v of [undefined, "aus", "AN"]) {
      const V = await lade(v === undefined ? {} : { [KEY]: v });
      expect(r(h(V.default, { week: WOCHE([{ funktion: "100 SI", anzahl: 2 }]), bi: 0, d: 0 }))).toBe("");
    }
  });

  it("② AN, Soll 2 × 100 SI : la Besetzung comblée et les heures de plus", async () => {
    const V = await lade({ [KEY]: "an" });
    const w = WOCHE([{ funktion: "100 SI", anzahl: 2 }]);
    expect(V.wirkungVorab(w, 0, 0)).toEqual({ funktion: "100 SI", tagKurz: "Mo", minuten: 540, besetzung: { fehltVor: 1, fehltNach: 0 } });
    const html = r(h(V.default, { week: w, bi: 0, d: 0 }));
    expect(html).toContain('data-anker="zwilling.vor-speichern"');
    expect(html).toContain("Vor dem Speichern · mit einer Person mehr (100)");
    expect(html).toContain('<li data-ton="ok">Besetzung Mo: es fehlen 1 → 0</li>');
    expect(html).toContain("+9,0 h geplant in dieser Woche");
    expect(html).toContain("ArbZG prüft sich, sobald die Person gewählt ist.");
    expect(html).not.toMatch(/undefined|NaN|\[object|<select|type="date"|\d+px(?<!1px)/);
  });

  it("③ AN, sans Soll : la fonction la plus planifiée, les heures seulement", async () => {
    const V = await lade({ [KEY]: "an" });
    const w = WOCHE(null);
    expect(V.vorschauFunktion(w.blocks[0], 0)).toBe("150 SA");
    expect(V.wirkungVorab(w, 0, 0)).toEqual({ funktion: "150 SA", tagKurz: "Mo", minuten: 540, besetzung: null });
    const html = r(h(V.default, { week: w, bi: 0, d: 0 }));
    expect(html).not.toContain("Besetzung");
    expect(html).toContain("(150)");
  });

  it("④ pur : la semaine d'origine intacte ; Kasten ou jour absents → rien", async () => {
    const V = await lade({ [KEY]: "an" });
    const w = WOCHE([{ funktion: "100 SI", anzahl: 2 }]);
    const avant = JSON.stringify(w);
    const neu = V.wocheMitPerson(w, 0, 0, "100 SI");
    expect(JSON.stringify(w)).toBe(avant);
    expect(neu.blocks[0].pers).toHaveLength(4);
    expect(neu.blocks[0].pers[3].perDay[0]).toEqual({ funktion: "100 SI", gemeldet: V.VORSCHAU_NAME });
    expect(V.wirkungVorab(w, 3, 0)).toBe(null);
    expect(V.wirkungVorab(w, 0, 9)).toBe(null);
    expect(V.wirkungVorab(null, 0, 0)).toBe(null);
  });

  it("⑤ App.jsx : deux lignes existantes complétées, aucune ligne ajoutée", async () => {
    const { readFileSync } = await import("node:fs");
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
    expect(app.length).toBe(22521);   // 22520 lignes + le saut de ligne final : aucune ligne ajoutée
    expect(app[264].endsWith('BilanzWoche.jsx" ; import WirkungVorab from "../modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx";')).toBe(true);   // une ligne qu'aucune autre couche ne touche
    expect(app[10946]).toContain('<ImpaktVorschau geste="schicht_besetzung"');
    expect(app[10946]).toContain('+ {tt("Mitarbeiter")}</button><ImpaktVorschau geste="schicht_besetzung"');   // la ligne de Z1R7, intacte
    expect(app[10947].startsWith("            {!nurLesen&&<WirkungVorab week={week} bi={bi} d={d}/>}{/* U1.3 / DEFAUT n153")).toBe(true);   // couche VORSPEICHERN (_patchStand.js)
  });
});
