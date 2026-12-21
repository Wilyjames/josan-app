// ============================================================
//  13.11.2026 · HOTFIX B5 (préparé, NON posé) — règle du propriétaire du 11.11 :
//  « le calcul prend le nombre de jours SAISI, l'app ne réduit rien ».
//  Le Lohn-Monat affichait une réduction au prorata du droit à l'Urlaub pour
//  l'absence non payée (QCM B5, 30.10). Clé `lohn:urlaub_kuerzung_ausblenden` :
//  AUS (défaut) = la ligne s'affiche comme aujourd'hui ; AN = elle disparaît.
//  L'alerte de la 7e semaine de maladie reste dans les deux cas. Rien n'est écrit.
//  Données inventées (MA-B5).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const KARTE = { werte: {} };
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" }));

const MA = { id: "b5", name: "MA-B5", vertrag: "vollzeit_168", urlaubTage: 24 };
const ANTRAEGE = [
  { id: "k1", typ: "krank", status: "genehmigt", name: "MA-B5", von: "2026-09-01", bis: "2026-10-20" },
  { id: "u1", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-B5", von: "2026-03-02", bis: "2026-03-27" },
];
const male = async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const AbwesenheitHinweise = (await import("../../components/AbwesenheitHinweise.jsx")).default;
  return renderToStaticMarkup(createElement(AbwesenheitHinweise, { antraege: ANTRAEGE, sd: { mitarbeiter: [MA] }, monat: "2026-10", heute: "2026-10-30" }));
};
afterEach(() => { KARTE.werte = {}; });

describe("hotfix B5 · la réduction au prorata du droit à l'Urlaub ne s'affiche plus sous AN", () => {
  it("AUS (défaut) : la ligne « anteilig gekürzt » s'affiche, comme en prod", async () => {
    const html = await male();
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
    expect(html).toContain('data-anker="lohn-krank-7-woche"');
  });
  it("AN : plus de ligne de réduction ; l'alerte 7e semaine reste", async () => {
    KARTE.werte = { "lohn:urlaub_kuerzung_ausblenden": "an" };
    const html = await male();
    expect(html).not.toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
    expect(html).not.toContain("anteilig gekürzt");
    expect(html).toContain('data-anker="lohn-krank-7-woche"');
  });
  it("P1 P36 (14.11) : ausblenden AN + entscheidung AN, profil lohn : la ligne devient la PROPOSITION à décider (elle ne disparaît pas)", async () => {
    KARTE.werte = { "lohn:urlaub_kuerzung_ausblenden": "an" };
    const { urlaubKuerzungEntscheidungSetzen } = await import("../../urlaubKuerzung.js");
    urlaubKuerzungEntscheidungSetzen(true);
    try {
      const { createElement } = await import("react");
      const { renderToStaticMarkup } = await import("react-dom/server");
      const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
      const AbwesenheitHinweise = (await import("../../components/AbwesenheitHinweise.jsx")).default;
      const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
        createElement(AbwesenheitHinweise, { antraege: ANTRAEGE, sd: { mitarbeiter: [MA] }, monat: "2026-10", heute: "2026-10-30", drole: "lohn" })));
      expect(html).toContain('data-anker="lohn-urlaub-kuerzung-vorschlag"');
      expect(html).not.toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
    } finally { urlaubKuerzungEntscheidungSetzen(null); }
  });
});
