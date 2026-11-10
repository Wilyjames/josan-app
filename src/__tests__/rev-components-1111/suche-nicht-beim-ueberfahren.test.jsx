// ============================================================
//  REV-COMPONENTS 5 (11.11.2026) — LA LOUPE REFAISAIT TOUTE LA RECHERCHE AU
//  SIMPLE SURVOL D'UNE LIGNE.
//
//  GlobalSearch (`antraege = []`, `allow = []`) et MaSearch (`antraege = []`)
//  prenaient un tableau NEUF à chaque rendu quand l'hôte ne les passait pas :
//  le `useMemo` de la recherche voyait une dépendance changée et relançait
//  `sucheAlles` / `maSuchTreffer` — à chaque flèche ↑/↓ et à chaque
//  `onMouseEnter` d'une ligne (setSel), sur toute l'app.
//
//  Banc de COMPORTEMENT : un `useMemo` qui compare ses dépendances comme
//  React ; deux rendus avec les mêmes props → UNE recherche.
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";

let slots = [], memo = [], iS = 0, iM = 0;
vi.mock("react", async (orig) => {
  const R = await orig();
  return {
    ...R,
    useState: (v) => { const i = iS++; if (!(i in slots)) slots[i] = typeof v === "function" ? v() : v; return [slots[i], () => {}]; },
    useEffect: () => {}, useRef: (v) => ({ current: v }),
    useMemo: (f, deps) => {
      const i = iM++; const alt = memo[i];
      if (alt && deps && alt.deps.length === deps.length && deps.every((d, k) => Object.is(d, alt.deps[k]))) return alt.wert;
      const wert = f(); memo[i] = { deps, wert }; return wert;
    },
  };
});
const sucheAlles = vi.fn(() => []);
vi.mock("../../lib/globalSuche.js", () => ({ sucheAlles: (...a) => sucheAlles(...a), MIN_ZEICHEN: 2 }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: undefined }) }));
const MATERIAL = { inventar: [], bewegungen: [] };
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => MATERIAL }));
const scanTreffer = vi.fn(() => ({ ids: new Set(), einheitNr: null }));
vi.mock("../../modules/material/logic.js", () => ({
  scanTreffer: (...a) => scanTreffer(...a), meinMaterial: () => [], matArtikelCode: () => "", matEinheitCode: () => "", matKategorieLabel: () => "",
}));
vi.mock("../../modules/projekte/repository.js", () => ({ aktenRepository: { lesen: () => [] }, AKTEN_QK: ["akten"] }));
vi.mock("../../lib/dokument/listenLeser.js", () => ({ dokumenteListeAbfrage: () => ({ queryKey: ["d"] }) }));
vi.mock("../../modules/smart/components/JosanBand.jsx", () => ({ JosanMarke: () => null }));

beforeEach(() => { slots = []; memo = []; sucheAlles.mockClear(); scanTreffer.mockClear(); });
const zweimal = (C, props, seed) => { if (seed !== undefined) slots[0] = seed; for (let n = 0; n < 2; n++) { iS = 0; iM = 0; C(props); } };

it("GlobalSearch : deux rendus aux mêmes props (survol, flèche) — une seule recherche", async () => {
  const { default: GlobalSearch } = await import("../../components/GlobalSearch.jsx");
  zweimal(GlobalSearch, { data: { weeks: [], stammdaten: {} }, onClose: () => {} }, "ab");
  expect(sucheAlles).toHaveBeenCalledTimes(1);
});
it("MaSearch : idem", async () => {
  const { default: MaSearch } = await import("../../components/MaSearch.jsx");
  zweimal(MaSearch, { data: { weeks: [] }, name: "Person A", onClose: () => {} }, "ab");
  expect(scanTreffer).toHaveBeenCalledTimes(1);
});
