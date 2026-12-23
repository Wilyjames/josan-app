// ============================================================
//  M1.ba-01 · 12.11.2026 — T42 · « Anreise am Vorabend / Abreise am Folgetag » et
//  « Als Unterkunft anlegen » depuis l'offre (travail/concepts/T42.md). Banc du concept : NUITS JUSTES.
//  Rouge sur la 33a @bcf6e6d236 : le dossier ne recevait pas les deux faits (UnterkunftEntscheidung.jsx:1104) —
//  un cas qui arrive la veille montrait 4 nuits au dossier, son prix en divisait 5 ; aucune case, aucun bouton.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_PARAMETER_STANDARD, naechteRechnen, aufenthaltDaten } from "../entscheidung.js";

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const cle = Array.isArray((opts || {}).queryKey) ? opts.queryKey.join("/") : "";
    const data = cle.includes("entscheidung-regeln") ? { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3 } : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false, error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({ invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined, refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {} });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider: ({ children }) => children };
});
vi.setConfig({ testTimeout: 120000 });

const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");
const { anreiseAbreise, dossierMitVorabend, angebotAnlegbar, unterkunftAusAngebot } = await import("../angebotZurUnterkunft.js");

const TAGE = ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"];
const fall = (extra = {}) => ({ mitarbeiterId: "p-t42", mitarbeiterName: "P-T42-MA", baustelle: "P-T42-BAUSTELLE", tage: TAGE,
  nachtSchicht: false, routeKm: 380, routeMinuten: 240, plzStufe: "fern", fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03", ...extra });
const zeig = (f) => renderToStaticMarkup(createElement(UnterkunftEntscheidung, { faelle: [f], messen: () => {}, toast: () => {}, unterkuenfte: [], akteur: "banc", geladen: true }));
const naechteImDossier = (html) => {
  const b = html.split('data-anker="unterkunft-entscheidung.fall.naechte"')[1] || "";
  const m = /<dd[^>]*>\s*(\d+)/.exec(b);
  return m ? +m[1] : null;
};

describe("T42 · nuits justes", () => {
  it("le calcul : 5 jours = 4 nuits ; +1 la veille ; +1 le lendemain ; les deux = 6", () => {
    const n = (o) => naechteRechnen({ tage: 5, ...o }).naechte;
    expect([n({}), n({ anreiseVorabend: true }), n({ abreiseFolgetag: true }), n({ anreiseVorabend: true, abreiseFolgetag: true })]).toEqual([4, 5, 5, 6]);
  });

  it("le DOSSIER compte les mêmes nuits que le prix — rouge sur la 33a (4 au lieu de 5, 4 au lieu de 6)", () => {
    expect(naechteImDossier(zeig(fall()))).toBe(4);
    expect(naechteImDossier(zeig(fall({ anreiseVorabend: true })))).toBe(5);
    expect(naechteImDossier(zeig(fall({ anreiseVorabend: true, abreiseFolgetag: true })))).toBe(6);
  });

  it("les deux faits : ceux du cas, sinon les cases de l'offre ; le séjour commence la veille", () => {
    expect(anreiseAbreise({}, {})).toEqual({ anreiseVorabend: false, abreiseFolgetag: false });
    expect(anreiseAbreise({}, { anreiseVorabend: true })).toEqual({ anreiseVorabend: true, abreiseFolgetag: false });
    expect(anreiseAbreise({ abreiseFolgetag: true }, {})).toEqual({ anreiseVorabend: false, abreiseFolgetag: true });
    const d = { naechte: naechteRechnen({ tage: 5, anreiseVorabend: true, abreiseFolgetag: true }) };
    expect(dossierMitVorabend(d)).toBe(true);
    expect(aufenthaltDaten({ von: "2099-10-05", naechte: d.naechte.naechte, anreiseVorabend: dossierMitVorabend(d) }))
      .toEqual({ anreise: "2099-10-04", abreise: "2099-10-10" });
  });

  it("les deux CASES sont sur la décision, éteintes par défaut", () => {
    const h = zeig(fall());
    for (const a of ["anreise-vorabend", "abreise-folgetag"]) {
      const bloc = h.split(`data-anker="unterkunft-entscheidung.fall.${a}"`)[1] || "";
      expect(bloc, a).toMatch(/^[^]*?<input type="checkbox"/);
      expect(bloc.split("</label>")[0], a).not.toMatch(/checked=""/);
    }
  });
});

describe("T42 · « Als Unterkunft anlegen » depuis l'offre", () => {
  it("l'offre externe nommée seulement — pas une maison déjà à nous, pas une offre sans nom", () => {
    expect(angebotAnlegbar({ name: "Pension Muster" })).toBe(true);
    expect(angebotAnlegbar({ name: "Haus Linde", unterkunftId: "u1" })).toBe(false);
    expect(angebotAnlegbar({ name: "  " })).toBe(false);
  });

  it("la fiche est PRÉREMPLIE de l'offre et du séjour ; rien d'inventé", () => {
    const vor = unterkunftAusAngebot({
      ang: { name: "Pension Muster", quelle: "Portal X", lien: "https://example.invalid/p", preis: "45", kapazitaet: "3", stornoBedingungen: "bis 48 h", geprueftAm: "2099-10-01" },
      d: { mitarbeiterName: "P-T42-MA", baustelle: "P-T42-BAUSTELLE" }, aufenthalt: { anreise: "2099-10-04", abreise: "2099-10-10" } });
    expect(vor).toMatchObject({ name: "Pension Muster", baustelle: "P-T42-BAUSTELLE", plaetze: 3, kostenMonat: 0, kontakt: "Portal X",
      verfuegbarVon: "2099-10-04", verfuegbarBis: "2099-10-10", status: "Aktiv", adresse: "", typ: "" });
    expect(vor.notiz).toContain("Preis/Nacht: 45,00 €");
    expect(vor.notiz).toContain("Storno: bis 48 h");
    expect(unterkunftAusAngebot({ ang: { name: "X" } }).plaetze).toBe(1);
  });
});
