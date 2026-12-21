// M1.ba-03 · AF-15 — LohnabzuegeTab : une lecture tombée des Vorschuss-Anträge n'est pas une liste vide.
// Avant : « (0) » et « Keine Vorschuss-Anträge. » ; le Lohn-Manager oubliait la retenue du 15. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const zustand = vi.hoisted(() => ({ vorschuss: {} }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: (o) => (Array.isArray(o && o.queryKey) && o.queryKey[0] === "sonstige_antraege")
    ? { data: undefined, isLoading: false, isError: false, refetch: () => {}, ...zustand.vorschuss }
    : { data: undefined, isLoading: false, isError: false, refetch: () => {} } }));
import LohnabzuegeTab from "../components/LohnabzuegeTab.jsx";

const html = () => renderToStaticMarkup(<LohnabzuegeTab monat="2026-10" bearbeiter={{ name: "Lohn Test" }} toast={() => {}} suche=""
  einsaetze={[]} sd={{ mitarbeiter: [] }} konfig={{}} ist={{}} statusMap={{}} drole="lohn" />);
beforeEach(() => { zustand.vorschuss = {}; });

describe("AF-15 · Vorschüsse : panne ≠ vide", () => {
  it("lecture tombée : le dire, pas « Keine Vorschuss-Anträge »", () => {
    zustand.vorschuss = { isError: true, error: new Error("Failed to fetch") };
    const h = html();
    expect(h).toContain('data-testid="vorschuss-nicht-lesbar"');
    expect(h).not.toContain("Keine Vorschuss-Anträge.");
    expect(h).toContain("ABZUG AM 15.") ;
    expect(h).toMatch(/ABZUG AM 15\.<!-- -->\s*\(<!-- -->\?<!-- -->\)|ABZUG AM 15\. \(\?\)/);
  });
  it("chargement : pas encore « vide »", () => {
    zustand.vorschuss = { isLoading: true };
    expect(html()).not.toContain("Keine Vorschuss-Anträge.");
  });
  it("lu et vide : « Keine Vorschuss-Anträge. » (inchangé)", () => {
    zustand.vorschuss = { data: { antraege: [] } };
    const h = html();
    expect(h).toContain("Keine Vorschuss-Anträge.");
    expect(h).not.toContain("vorschuss-nicht-lesbar");
  });
});
