// 050-F8 × P100-10 — le CHEMIN RÉEL de la loupe (cas demandé par A, 22:48Z, ajouté au banc p050-lupe) :
// App.jsx passe papierkorbLesbar={darfPapierkorbLesen(drole)} à <GlobalSearch>, et GlobalSearch le transmet à
// sucheAlles (src/components/GlobalSearch.jsx). Ce banc rend la VRAIE loupe (renderToStaticMarkup) avec le VRAI moteur ;
// seule la requête est fixée à « papierkorb » (pas de DOM pour taper) et les requêtes de données sont posées vides.
// Sans la prop transmise (GlobalSearch d'avant), un profil sans le droit trouve « Personal » : ROUGE.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { darfPapierkorbLesen } from "../../modules/papierkorb/logic.js";

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: () => ({ data: undefined, isFetching: false, isLoading: true, isError: false, error: null, refetch: () => {} }),
}));
vi.mock("../../modules/material/hooks.js", async (orig) => ({ ...(await orig()),
  useMaterial: () => ({ inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [], laedt: false }) }));
vi.mock("../../lib/globalSuche.js", async (orig) => {
  const m = await orig();
  return { ...m, sucheAlles: (_q, quellen) => m.sucheAlles("papierkorb", quellen) };
});

const GlobalSearch = (await import("../../components/GlobalSearch.jsx")).default;
const DATA = { weeks: [], stammdaten: { mitarbeiter: [] } };
const SCHIRME = [{ view: "dokumente", label: "Personal", gruppe: "PERSONAL" }];
const ALLOW = ["dokumente"];
const html = (props) => renderToStaticMarkup(createElement(GlobalSearch, { data: DATA, allow: ALLOW, schirme: SCHIRME, onNavigate: () => {}, onClose: () => {}, ...props }));
const findetPersonal = (props) => /data-anker="schale-suche-treffer-\d+"[^>]*>[\s\S]*?Personal/.test(html(props));

describe("PARCOURS 050 · la vraie loupe : « papierkorb » ne mène pas à Personal sans le droit", () => {
  it("papierkorbLesbar=false (Teamleiter) : la loupe ne propose PAS Personal", () => {
    expect(darfPapierkorbLesen("teamleiter")).toBe(false);
    expect(findetPersonal({ papierkorbLesbar: darfPapierkorbLesen("teamleiter") })).toBe(false);
  });
  it("témoin : papierkorbLesbar=true (Verwaltung) ou absent : Personal est proposé, comme avant (P100-10)", () => {
    expect(findetPersonal({ papierkorbLesbar: darfPapierkorbLesen("verwaltung") })).toBe(true);
    expect(findetPersonal({})).toBe(true);
  });
});
