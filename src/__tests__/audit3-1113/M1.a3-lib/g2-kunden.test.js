// ============================================================
//  AUDIT 3e tour (13.11.2026) · M1.a3-lib · g2 — kunden.js
//
//  FAUTE : la bannière « Ohne LNW-Typ » de l'écran Kunden (Verwaltung ›
//  Stammdaten › Kunden, KundenStammdaten.jsx `ungeregelt`) et la pastille du
//  menu (legacy/App.jsx `kundenOffen`) jugent « réglé » par `normKunde(f).lnwTyp`
//  non vide, et NON par la porte que le LN franchit (`kundeEntscheidung`).
//   · une fiche d'avant la clause 257 qui porte « manuell » ou « andere » est
//     BLOQUÉE au LN (`kein_muster`) mais n'est pas nommée dans la bannière ;
//   · un client « DB InfraGO AG » sans fiche est RÉGLÉ par son nom (clause 257)
//     mais la bannière le réclame (« Der Name allein entscheidet nichts » —
//     phrase devenue fausse depuis la clause 257).
//  ATTENDU : la bannière nomme exactement les clients que `kundeEntscheidung`
//  refuse. Monde inventé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const data = o.initialData !== undefined ? o.initialData : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient {}
  const QueryClientProvider = ({ children }) => children;
  return { useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

const { default: KundenStammdaten } = await import("../../../modules/verwaltung/components/KundenStammdaten.jsx");
const { kundeEntscheidung } = await import("../../../lib/kunden.js");

const SD = {
  kunden: ["DB InfraGO AG", "Altkunde Gleisbau GmbH"],
  kundenStammdaten: [{ name: "Altkunde Gleisbau GmbH", lnwTyp: "manuell" }],
};

function bannerNamen(html) {
  const m = html.match(/data-testid="kst-ungeregelt"[\s\S]*?<\/div><\/div>/);
  if (!m) return [];
  return [...m[0].matchAll(/data-anker="kunden.ungeregelt-oeffnen"[^>]*>([^<]+)</g)].map((x) => x[1]);
}

describe("g2 · kunden — la bannière « Ohne LNW-Typ » suit la porte du LN", () => {
  it("contrôle : la porte du LN refuse « manuell » et règle « DB InfraGO AG » par son nom", () => {
    expect(kundeEntscheidung(SD, "Altkunde Gleisbau GmbH").geregelt).toBe(false);
    expect(kundeEntscheidung(SD, "DB InfraGO AG").geregelt).toBe(true);
  });

  it("la bannière nomme le client bloqué au LN, et pas celui que son nom règle", () => {
    const html = renderToStaticMarkup(createElement(KundenStammdaten, {
      stammdaten: SD, setStammdaten: () => {}, darfSchreiben: true, toast: () => {},
    }));
    const namen = bannerNamen(html);
    expect(namen, "le client « manuell » est bloqué au LN mais la bannière ne le nomme pas").toContain("Altkunde Gleisbau GmbH");
    expect(namen, "le client réglé par son nom (clause 257) est réclamé à tort").not.toContain("DB InfraGO AG");
  });
});
