// PARCOURS 100 · P100-04 (repris par la revue papierkorb, vert depuis mod-papierkorb 1 eec8f0b3ae) — était : le Papierkorb dont la lecture ÉCHOUE affiche « Der Papierkorb ist leer. » — à verdir par la correction dans src/modules/papierkorb/components/PapierkorbAnsicht.jsx
//
// PARCOURS 100 (11.11.2026, Administrator, Personal › Dokumente › Papierkorb).
// Mesuré à l'écran local : la lecture `papierkorb` revient en 400 ; l'écran
// montre le message d'erreur ET, juste dessous, « Der Papierkorb ist leer. ».
// Échec ≠ absence (doctrine de la maison, lib/kontenFehler.js) : une liste
// qu'on n'a pas pu lire n'est pas une liste vide — l'administrateur qui lit
// « leer » croit que les éléments supprimés ne sont plus récupérables.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async () => ({ data: null, error: null }), from: () => { throw new Error("pas de lecture directe dans ce banc"); } },
}));
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";

/** La lecture a échoué : la requête est en erreur, sans données. */
function zeigeMitFehler(drole = "master") {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
  const query = qc.getQueryCache().build(qc, { queryKey: PAPIERKORB_QK });
  query.setState({ status: "error", fetchStatus: "idle", error: new Error("Verbindung unterbrochen"), errorUpdatedAt: Date.now(), data: undefined });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(PapierkorbAnsicht, { drole, lesen: async () => { throw new Error("Verbindung unterbrochen"); } })));
}

describe("P100-04 · Papierkorb : un échec de lecture ne se dit pas « leer »", () => {
  it("l'erreur est montrée (déjà vrai aujourd'hui)", () => {
    const html = zeigeMitFehler();
    expect(html).toContain('data-testid="papierkorb-fehler"');
    expect(html).toContain("Verbindung unterbrochen");
  });
  it("et l'écran ne dit PAS que le Papierkorb est vide", () => {
    const html = zeigeMitFehler();
    expect(html).not.toContain('data-testid="papierkorb-leer"');
    expect(html).not.toContain("Der Papierkorb ist leer.");
  });
  it("même chose pour la Geschäftsführung et la Verwaltung", () => {
    for (const d of ["chefin", "verwaltung"]) expect(zeigeMitFehler(d), d).not.toContain("Der Papierkorb ist leer.");
  });
});
