// REVUE 1111 · D3 (TRANCHÉ) — une lecture ratée des Einsatz-Freigaben ne se lit
// plus comme « rien à trancher » : l'écran le DIT et offre de relire. Rien n'est
// caché ni retiré : quand la lecture tient, l'écran est celui d'avant.
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";

const KEY = ["verwaltung", "einsatzfreigaben"];
const html = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}>
  <AbwesenheitenView antraege={[]} verf={{}} data={{ stammdaten: { mitarbeiter: [] }, weeks: [] }}
    drole="admin" akteur="Bank" setAntraege={async () => true} toast={() => {}} /></QueryClientProvider>);

beforeEach(() => { queryClient.clear(); queryClient.setQueryDefaults(KEY, {}); });

describe("D3 · Einsatz-Freigaben nicht geladen", () => {
  it("lecture en échec → l'avis « nicht geladen » et le bouton « Erneut laden »", async () => {
    // L'état « erreur » tel que le client le tient APRÈS ses essais (retry) : pas de nouvel essai au montage du rendu de banc.
    queryClient.setQueryDefaults(KEY, { retryOnMount: false });
    await queryClient.prefetchQuery({ queryKey: KEY, queryFn: () => Promise.reject(new Error("offline")), retry: false });
    expect(queryClient.getQueryState(KEY).status).toBe("error");
    const h = html();
    expect(h).toContain('data-testid="einsatzfreigaben-nicht-geladen"');
    expect(h).toContain("Einsatz-Freigaben nicht geladen");
    expect(h).toContain("Erneut laden");
  });
  it("lecture réussie et vide → rien (comme avant)", async () => {
    queryClient.setQueryData(KEY, []);
    expect(html()).not.toContain("einsatzfreigaben-nicht-geladen");
  });
  it("lecture réussie avec une demande ouverte → la file s'affiche, sans l'avis", async () => {
    queryClient.setQueryData(KEY, [{ antragId: "u1", status: "offen", maName: "Anna Bank", von: "2026-11-16", bis: "2026-11-18", schichten: [] }]);
    const h = html();
    expect(h).toContain("Anna Bank");
    expect(h).not.toContain("einsatzfreigaben-nicht-geladen");
  });
});
