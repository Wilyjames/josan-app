// 11.11.2026 · revue du domaine « suche » — la feuille de recherche du Mitarbeiter :
// le champ ne désigne pas une liste absente ; Échap déjà pris par une question
// ouverte au-dessus ne ferme pas aussi la recherche.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const effekte = [];
vi.mock("react", async (orig) => {
  const r = await orig();
  return { ...r, useEffect: (f) => { effekte.push(f); }, useRef: (v) => ({ current: v }), useState: (v) => [globalThis.__zustand && v !== null && typeof v === "object" ? { ...v, ...globalThis.__zustand.sel } : globalThis.__zustand && v === "" ? globalThis.__zustand.q : v, () => {}], useMemo: (f) => f(), useSyncExternalStore: (_ab, lesen) => lesen() };
});
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => ({ inventar: [], bewegungen: [], laedt: false }) }));

const { C2SucheBlatt, default: MaC2Suche } = await import("../MaC2Suche.jsx");
const { zeigen } = await import("../auswahl.js");
const blatt = (p) => renderToStaticMarkup(<C2SucheBlatt q="" onQ={() => {}} results={[]} aktiv={0} onAktiv={() => {}} onWahl={() => {}} onClose={() => {}} onTaste={() => {}} {...p} />);

describe("rev-suche-1111 · feuille Suche", () => {
  it("R2 · sans résultat, le champ ne nomme pas une liste qui n'existe pas", () => {
    for (const q of ["", "b", "bohr"]) {
      const h = blatt({ q });
      expect(h).not.toContain("aria-controls");
      expect(h).not.toContain('id="mas-liste"');
    }
    const mit = blatt({ q: "bohr", results: [{ art: "Material", titel: "Bohrhammer", tab: "material", ziel: null }] });
    expect(mit).toContain('aria-controls="mas-liste"');
    expect(mit).toContain('id="mas-liste"');
  });

  describe("R3 · Échap", () => {
    let hoerer;
    beforeEach(() => { effekte.length = 0; hoerer = []; globalThis.window = { addEventListener: (n, f) => hoerer.push(f), removeEventListener: () => {} }; });
    afterEach(() => { delete globalThis.window; });
    const oeffnen = (onClose) => { MaC2Suche({ data: { weeks: [] }, name: "X", onClose }); effekte.forEach((f) => f()); };
    it("Échap libre ferme la recherche", () => {
      const onClose = vi.fn(); oeffnen(onClose);
      hoerer.forEach((f) => f({ key: "Escape", defaultPrevented: false }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });
    it("Échap déjà pris par la question du dessus ne ferme pas la recherche", () => {
      const onClose = vi.fn(); oeffnen(onClose);
      hoerer.forEach((f) => f({ key: "Escape", defaultPrevented: true }));
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe("R5 · l'option active reste à l'écran au clavier (audit K2)", () => {
    it("zeigen fait défiler l'option visée, au plus près", () => {
      const appels = []; const el = { scrollIntoView: (o) => appels.push(o) };
      const doc = { getElementById: (id) => (id === "mas-opt-17" ? el : null) };
      expect(zeigen(doc, 17)).toBe(el);
      expect(appels).toEqual([{ block: "nearest" }]);
      expect(zeigen(doc, 99)).toBeNull();            // option absente : rien, pas d'exception
      expect(zeigen(null, 0)).toBeNull();
    });
    it("la feuille montée avec des résultats amène l'option active à l'écran", () => {
      effekte.length = 0; const vus = [];
      globalThis.window = { addEventListener: () => {}, removeEventListener: () => {} };
      globalThis.document = { getElementById: (id) => ({ scrollIntoView: (o) => vus.push([id, o]) }) };
      const antraege = Array.from({ length: 40 }, (_, i) => ({ id: "a" + i, name: "X", typ: "urlaub", status: "eingereicht", detail: "Sommer " + i }));
      MaC2Suche({ data: { weeks: [] }, name: "X", antraege, onClose: () => {} });
      // q vaut "" (useState simulé) → aucun résultat → rien ne défile
      effekte.forEach((f) => f());
      expect(vus).toEqual([]);
      // « sommer » tapé, ↓ jusqu'à la 18ᵉ option : elle est amenée à l'écran, au plus près
      globalThis.__zustand = { q: "sommer", sel: { q: "sommer", i: 17 } };
      effekte.length = 0;
      MaC2Suche({ data: { weeks: [] }, name: "X", antraege, onClose: () => {} });
      effekte.forEach((f) => f());
      expect(vus).toEqual([["mas-opt-17", { block: "nearest" }]]);
      delete globalThis.__zustand; delete globalThis.window; delete globalThis.document;
    });
  });
});
