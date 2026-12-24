// ============================================================
//  R33 · UNTERKUNFT — DIE ENTSCHEIDUNG ZEIGTE SCHREIBKNÖPFE OHNE RECHT.
//
//  Das Onglet « Entscheidung » bekam als einziges der fünf keinen `drole` :
//  Fahrgemeinschaft und QM (sie sehen Unterkunft, schreiben aber nicht im
//  Bereich `unterkunft`) sahen « Entscheidung festhalten », « Kandidat von
//  Hand eintragen », « Parameter bearbeiten » — und die Porte (torWache)
//  verweigerte beim Klick : ein Knopf ohne Wirkung. Die Rollen mit Recht
//  behalten jeden Knopf.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";
import { darfSchreiben } from "../../../lib/roles.js";

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const cle = Array.isArray(opts && opts.queryKey) ? opts.queryKey.join("/") : "";
    const data = cle.includes("entscheidung-regeln") ? { ...ENTSCHEIDUNG_PARAMETER_STANDARD } : [];
    return { data, isLoading: false, isPending: false, isError: false, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient: () => ({ invalidateQueries: () => {}, setQueryData: () => {} }),
    QueryClient, QueryClientProvider: ({ children }) => children };
});

const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");

const FAELLE = [{
  mitarbeiterId: "p-r33-ma", mitarbeiterName: "P-R33-MA", baustelle: "P-R33-BS",
  tage: ["2099-10-05", "2099-10-06", "2099-10-07"], nachtSchicht: false, routeKm: 400,
  routeMinuten: null, plzStufe: "fern", fahrtenProWoche: 3, vorhandeneUnterkunft: null,
  freiePlaetze: 0, heute: "2099-10-03",
}];
const peint = (drole) => renderToStaticMarkup(createElement(UnterkunftEntscheidung, {
  faelle: FAELLE, messen: () => {}, toast: () => {}, unterkuenfte: [], akteur: "P-R33",
  geladen: true, drole }));
const SCHREIB_ANKER = ["unterkunft-entscheidung.kandidat-neu", "unterkunft-entscheidung.fall.angebot.name", "unterkunft-entscheidung.fall.festhalten"];

describe("R33 — Schreibknöpfe nur für Rollen mit schreiben.unterkunft", () => {
  for (const drole of ["fahrgemeinschaft", "qm"]) {
    it(`${drole} : kein Schreibknopf, ein Nur-Lesen-Hinweis`, () => {
      expect(darfSchreiben("unterkunft", drole), "Voraussetzung : kein Recht").toBe(false);
      const html = peint(drole);
      expect(html).toContain("P-R33-MA");
      for (const a of SCHREIB_ANKER) expect(html).not.toContain(`data-anker="${a}"`);
      expect(html).toContain('data-anker="unterkunft-entscheidung.fall.nur-lesen"');
    });
  }
  for (const drole of ["unterkunft", "verwaltung", "einsatzleiter", "chefin", "master"]) {
    it(`${drole} : alle Schreibknöpfe da`, () => {
      expect(darfSchreiben("unterkunft", drole)).toBe(true);
      const html = peint(drole);
      for (const a of SCHREIB_ANKER) expect(html).toContain(`data-anker="${a}"`);
      expect(html).not.toContain("fall.nur-lesen");
    });
  }
  it("der Bereich reicht den drole weiter (Quelle)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/UnterkunftBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain("kraftstoffWerte={kraftstoffWerte} drole={drole} />}");
  });
});
