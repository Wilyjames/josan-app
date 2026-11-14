// ============================================================
//  UK-08 · CORRECTIF (14.11.2026, rouge signalé par M4 …dkol) — LE COCKPIT
//  NE DOIT PAS DÉPENDRE DE `select`.
//
//  ROUGE MESURÉ : « (qKand.data || []).filter is not a function » sur
//  UnterkunftBereich, au banc `src/__tests__/audit-schirm-rendu.test.js`.
//  La cause : ce banc-là remplace `useQuery` par un double qui rend la valeur
//  BRUTE du cache et IGNORE `select` (voir son pavé ①). UK-08 a mis les quatre
//  lecteurs sur une clé commune et leur a donné chacun son `select` ; là où
//  `select` ne tourne pas, `q.data` est l'objet `{ entscheidungen, kandidaten }`
//  et non une liste. Trois lecteurs se gardaient par `Array.isArray` et
//  rendaient donc VIDE en silence ; le quatrième (l.114) appelait `.filter`
//  sur l'objet et cassait l'écran.
//
//  LA RÉPARATION : les extracteurs deviennent IDEMPOTENTS (une liste entre,
//  la même liste sort) et chaque lecteur les applique sur `q.data`. Avec
//  `select`, c'est un passage à vide ; sans lui, c'est la lecture qui manquait.
//  Aucune règle d'affaires ne change.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";

// Le MÊME double que l'audit des écrans : il ignore `select`.
const CACHE = new Map();
const cleVon = (k) => JSON.stringify(k || []);
vi.mock("@tanstack/react-query", () => {
  const lesen = (opts) => {
    const o = opts || {};
    const k = cleVon(o.queryKey);
    const da = CACHE.has(k);
    return { data: da ? CACHE.get(k) : undefined, isLoading: !da, isPending: !da,
      isFetching: false, isError: false, error: null, status: da ? "success" : "pending",
      isSuccess: da, refetch: async () => ({}), dataUpdatedAt: 0 };
  };
  const useQueryClient = () => ({ invalidateQueries: () => {}, setQueryData: () => {},
    getQueryData: () => undefined, refetchQueries: async () => {}, removeQueries: () => {},
    cancelQueries: async () => {}, getQueryState: () => undefined });
  class QueryClient {}
  return { useQuery: lesen, useQueries: (o) => (o && o.queries ? o.queries.map(lesen) : []),
    useMutation: () => ({ mutate: () => {}, mutateAsync: async () => undefined, isPending: false,
      isError: false, isSuccess: false, error: null, data: undefined, reset: () => {} }),
    useQueryClient, QueryClient, QueryClientProvider: ({ children }) => children,
    keepPreviousData: undefined };
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftBereich from "../components/UnterkunftBereich.jsx";
import { UK_ENTSCHEIDUNG_ROH_QK, ukKandidatenAus, ukEntscheidungenAus } from "../entscheidungRoh.js";

// la forme BRUTE de la clé : ce que `beides()` rend, avant `select`
const ROH = {
  entscheidungen: [{ id: "e1", mitarbeiterId: "m1", wahl: "unterkunft", von: "2026-12-01", bis: "2026-12-10" }],
  kandidaten: [{ id: "k1", name: "Muster Kandidat", bis: "2026-12-31" },
    { id: "k2", name: "Retire", bis: "2026-12-31", entfernt: true }],
};

describe("UK-08 · le cockpit tient sans `select`", () => {
  it("① les extracteurs sont IDEMPOTENTS : une liste entre, la même liste sort", () => {
    expect(ukKandidatenAus(ROH)).toEqual(ROH.kandidaten);
    expect(ukKandidatenAus(ukKandidatenAus(ROH))).toEqual(ROH.kandidaten);
    expect(ukEntscheidungenAus(ukEntscheidungenAus(ROH))).toEqual(ROH.entscheidungen);
    // et rien d'autre ne passe pour une liste
    for (const faux of [null, undefined, 42, "liste", {}, { kandidaten: "non" }])
      expect(ukKandidatenAus(faux)).toEqual([]);
  });

  it("② le cockpit se peint sur la forme BRUTE, sans casser", () => {
    CACHE.clear();
    CACHE.set(cleVon(UK_ENTSCHEIDUNG_ROH_QK), ROH);   // `select` n'a pas tourné
    expect(() => renderToStaticMarkup(createElement(UnterkunftBereich,
      { mitarbeiter: [], baustellen: [], weeks: [], drole: "unterkunft" }))).not.toThrow();
  });

  it("③ et il se peint aussi sur la forme DÉJÀ triée — les deux chemins tiennent", () => {
    CACHE.clear();
    CACHE.set(cleVon(UK_ENTSCHEIDUNG_ROH_QK), ROH.kandidaten);
    expect(() => renderToStaticMarkup(createElement(UnterkunftBereich,
      { mitarbeiter: [], baustellen: [], weeks: [], drole: "unterkunft" }))).not.toThrow();
  });

  it("④ aucun lecteur de la clé commune ne touche `q.data` sans l'extracteur", async () => {
    const fs = await import("node:fs");
    for (const f of ["UnterkunftBereich.jsx", "UnterkunftEntscheidung.jsx", "UnterkunftWaechter.jsx"]) {
      const src = fs.readFileSync(new URL("../components/" + f, import.meta.url), "utf8");
      expect(src, f + " : un `.filter` nu sur la donnée de la clé commune")
        .not.toMatch(/\((qKand|qEnt|qE|qK)\.data \|\| \[\]\)/);
    }
  });
});
