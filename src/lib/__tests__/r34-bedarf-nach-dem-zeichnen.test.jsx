// ============================================================
//  R3.4 · PERF P5 (27.10.2026) — LA BEDARFSPROGNOSE APRÈS LE PREMIER DESSIN.
//  Décision du Koordinator : elle se calcule après le premier dessin ; pendant
//  ce temps « Bedarf wird berechnet… », JAMAIS un chiffre qu'on prendrait pour
//  vrai ; ce qui dépend du besoin n'est pas proposé.
//   ① le hook : une valeur passe ; une fonction rend `rechnet` jusqu'au calcul,
//     puis SON résultat ; une fonction neuve (données changées) rend à nouveau
//     `rechnet`, jamais l'ancien résultat ; un calcul qui échoue → null ;
//   ② AssistentPanel avec une fonction : l'onglet « Bedarf (…) », la section
//     dit « Bedarf wird berechnet… », aucune ligne, aucun chiffre, aucun
//     bouton du besoin, aucun « Kein Bedarf » ;
//   ③ App.jsx passe une FONCTION (ROUGE SANS LE CORRECTIF : le calcul était
//     dans le rendu du Wochenplan).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import AssistentPanel from "../../modules/einsatzsteuerung/components/AssistentPanel.jsx";

afterEach(() => { vi.unstubAllGlobals(); vi.doUnmock("react"); vi.resetModules(); vi.restoreAllMocks(); });

/** Un double minimal de React : un état, des effets joués à la demande. */
async function hookMitDouble() {
  vi.resetModules();
  const welt = { state: undefined, effekte: [] };
  vi.doMock("react", () => ({
    useState: (init) => { if (welt.state === undefined) welt.state = typeof init === "function" ? init() : init; return [welt.state, (v) => { welt.state = v; }]; },
    useEffect: (fn) => { welt.effekte.push(fn); },
  }));
  vi.stubGlobal("requestAnimationFrame", (cb) => { cb(); return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const mod = await import("../nachDemZeichnen.js");
  const effekte = () => { const l = welt.effekte; welt.effekte = []; for (const f of l) f(); };
  return { ...mod, effekte };
}

describe("R3.4 P5 · Bedarf nach dem ersten Zeichnen", () => {
  it("① une fonction : rechnet → son résultat ; fonction neuve → rechnet ; échec → null", async () => {
    vi.useFakeTimers();
    try {
      const { useNachDemZeichnen, NOCH_IN_RECHNUNG, effekte } = await hookMitDouble();
      const wert = { zeilen: [] };
      expect(useNachDemZeichnen(wert)).toBe(wert);
      let n = 0;
      const f1 = () => { n++; return { zeilen: [{ kw: 44 }] }; };
      expect(useNachDemZeichnen(f1)).toBe(NOCH_IN_RECHNUNG);
      expect(n, "rien dans le rendu").toBe(0);
      effekte(); vi.runAllTimers();
      expect(n).toBe(1);
      expect(useNachDemZeichnen(f1)).toEqual({ zeilen: [{ kw: 44 }] });
      const f2 = () => ({ zeilen: [] });
      expect(useNachDemZeichnen(f2), "jamais l'ancien résultat").toBe(NOCH_IN_RECHNUNG);
      effekte(); vi.runAllTimers();
      expect(useNachDemZeichnen(f2)).toEqual({ zeilen: [] });
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const f3 = () => { throw new Error("kaputt"); };
      useNachDemZeichnen(f3); effekte(); vi.runAllTimers();
      expect(useNachDemZeichnen(f3)).toBe(null);
    } finally { vi.useRealTimers(); }
  });

  it("② AssistentPanel avec une fonction : « Bedarf wird berechnet… », aucun chiffre", () => {
    let gerechnet = 0;
    const h = renderToStaticMarkup(<AssistentPanel tag={0} baustelle="Musterstadt" kandidaten={[]} vorschlaege={[]}
      bedarf={() => { gerechnet++; return { zeilen: [{ kw: 44, funktion: "150 SA", bedarf: 12, kapazitaet: 0, defizit: 12 }], stand: {} }; }} sektionStart="bedarf" />);
    expect(gerechnet, "pas de calcul dans le rendu").toBe(0);
    expect(h).toContain("Bedarf wird berechnet…");
    expect(h).toContain('data-anker="vorschau.bedarf.rechnet"');
    expect(h).toContain("Bedarf (…)");
    expect(h).not.toMatch(/Bedarf \(\d+\)/);
    expect(h).not.toContain("vorschau.bedarf.zeile");
    expect(h).not.toContain("vorschau.bedarf.leer");
    expect(h).not.toContain("vorschau.bedarf.ungelesen");
    expect(h).not.toContain("vorschau.bedarf.warum");
  });

  it("③ App.jsx passe une fonction au panneau", () => {
    const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain("const bedarfVorschau=useMemo(()=>()=>bedarfsprognose({");
    expect(APP).toContain("bedarf={bedarfVorschau}");
  });
});
