// 11.11.2026 · revue du domaine « suche » — la feuille de recherche du Mitarbeiter :
// le champ ne désigne pas une liste absente ; Échap déjà pris par une question
// ouverte au-dessus ne ferme pas aussi la recherche.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const effekte = [];
vi.mock("react", async (orig) => {
  const r = await orig();
  return { ...r, useEffect: (f) => { effekte.push(f); }, useRef: (v) => ({ current: v }), useState: (v) => [v, () => {}], useMemo: (f) => f() };
});
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => ({ inventar: [], bewegungen: [], laedt: false }) }));

const { C2SucheBlatt, default: MaC2Suche } = await import("../MaC2Suche.jsx");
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
});
