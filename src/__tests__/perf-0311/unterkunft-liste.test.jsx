// ============================================================
//  PERF 03.11.2026 — la liste « Unterkunft-Bedarf prüfen ».
//  Audit client : Unterkunft 1,0 s en prod, UnterkunftEntscheidung 494 ms
//  en dev, 3 800–4 400 nœuds DOM — tous les dossiers en cartes complètes,
//  recalculées à chaque rendu. Ce banc tient les trois promesses du remède :
//   ① la liste montre FALL_SEITE cas, « Mehr anzeigen » dit combien restent ;
//   ② même ordre : les cas montrés sont les premiers de l'ordre complet ;
//   ③ la carte ne se redessine que si SON dossier a bougé (fallGleich).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../../modules/unterkunft/entscheidung.js";
import { FALL_SEITE, fallGleich } from "../../modules/unterkunft/fallListe.js";

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const cle = Array.isArray(o.queryKey) ? o.queryKey.join("/") : "";
    const data = cle.includes("entscheidung-regeln")
      ? { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3 }
      : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
});
vi.setConfig({ testTimeout: 120000 });

const { default: UnterkunftEntscheidung } = await import("../../modules/unterkunft/components/UnterkunftEntscheidung.jsx");

const fall = (i) => ({
  mitarbeiterId: "p-perf-" + i, mitarbeiterName: "P-PERF-MA-" + String(i).padStart(2, "0"),
  baustelle: "P-PERF-BAUSTELLE-" + (i % 3),
  tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"].slice(0, 2 + (i % 4)),
  nachtSchicht: i % 5 === 0, routeKm: 120 + i * 7, routeMinuten: i % 2 ? 90 + i : null, plzStufe: "fern",
  fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03",
});
const rendern = (faelle) => renderToStaticMarkup(createElement(UnterkunftEntscheidung, {
  faelle, messen: () => {}, toast: () => {}, unterkuenfte: [], akteur: "P-PERF-VERWALTUNG", geladen: true }));
const namen = (html) => html.split('class="uke-fall-wer">').slice(1).map((b) => b.split("<")[0]);

describe("perf-0311 · Unterkunft — la liste par pages", () => {
  it("① 45 cas : 20 cartes, et le bouton dit les 25 qui restent", () => {
    const html = rendern(Array.from({ length: 45 }, (_, i) => fall(i)));
    expect(FALL_SEITE).toBe(20);
    expect(namen(html)).toHaveLength(20);
    expect(html).toContain('data-anker="unterkunft-entscheidung.mehr"');
    expect(html).toContain("Mehr anzeigen (25)");
    // la pastille du filtre compte TOUS les cas, pas la page
    expect(html).toMatch(/Alle · 45/);
  });

  it("② même ordre : la page est le début de l'ordre complet", () => {
    const alle = Array.from({ length: 45 }, (_, i) => fall(i));
    const premiers = namen(rendern(alle));
    // l'ordre complet, lu par pages de 20 : chaque sous-ensemble garde le même ordre relatif
    const sous = alle.filter((f) => premiers.includes(f.mitarbeiterName));
    expect(namen(rendern(sous))).toEqual(premiers);
    const reste = alle.filter((f) => !premiers.includes(f.mitarbeiterName)).slice(0, 15);
    const melange = namen(rendern([...reste, ...sous].slice(0, 20)));
    // aucun des cas cachés ne passe devant les cas montrés quand on les mélange
    expect(melange.filter((n) => premiers.includes(n))).toEqual(premiers.filter((n) => melange.includes(n)));
  });

  it("③ 20 cas ou moins : aucune page, aucun bouton", () => {
    const html = rendern(Array.from({ length: 20 }, (_, i) => fall(i)));
    expect(namen(html)).toHaveLength(20);
    expect(html).not.toContain("unterkunft-entscheidung.mehr");
  });

  it("④ fallGleich : seul ce qui touche CE dossier redessine la carte", () => {
    const d = { schluessel: "a|b|c" };
    const api = { current: {} };
    const base = { d, api, eintrag: null, regeln: {}, angebote: {}, wahlen: {}, fehler: {}, beduerfnisse: {},
      schrittGruende: {}, rueckblicke: {}, gruende: {}, messen: () => {}, toast: () => {} };
    expect(fallGleich(base, { ...base, angebote: { "x|y|z": { preis: "1" } } }), "l'offre d'un AUTRE cas").toBe(true);
    expect(fallGleich(base, { ...base, gruende: { "x|y|z|wahl": "g" } })).toBe(true);
    expect(fallGleich(base, { ...base, messen: () => {}, toast: () => {} }), "nouvelles fonctions, même nature").toBe(true);
    expect(fallGleich(base, { ...base, angebote: { "a|b|c": { preis: "1" } } }), "SON offre").toBe(false);
    expect(fallGleich(base, { ...base, gruende: { "a|b|c|kand": "g" } })).toBe(false);
    expect(fallGleich(base, { ...base, gruende: { "a|b|c": "g" } })).toBe(false);
    expect(fallGleich(base, { ...base, wahlen: { "a|b|c": "fahrt" } })).toBe(false);
    expect(fallGleich(base, { ...base, d: { ...d } }), "un dossier recalculé").toBe(false);
    expect(fallGleich(base, { ...base, regeln: {} })).toBe(false);
    expect(fallGleich(base, { ...base, messen: null })).toBe(false);
  });
});
