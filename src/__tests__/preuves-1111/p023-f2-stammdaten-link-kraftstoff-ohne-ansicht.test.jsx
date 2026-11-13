// BANC (vert sur la prod 145305cc56, la faute est corrigée) : Verwaltung & System › Stammdaten › « PARAMETER » offre « → Kraftstoff » à un profil qui n'a PAS
// la vue Kraftstoff (Einsatzleitung) ; au clic : toast « Kraftstoff — Diese Ansicht ist für dein Profil nicht
// freigegeben (Einsatzleitung) » — à verdir par la correction dans src/legacy/App.jsx:18970.
//
// PARCOURS 023 (Einsatzleiter · Kraftstoff), vu au build local (compte p-rolle-einsatzleiter, 1366×768 et
// 390×844) : le lien est souligné, actif, et ne mène qu'au refus de `go` (App.jsx:4712). L'Einsatzleitung n'a pas
// « fuel » dans DISPO_ALLOW (roles.js:279) ni `ansicht.fuel` dans la table. Les autres liens vers un écran fermé
// sont cachés à la source (même règle : ne pas offrir un geste qui ne peut qu'échouer, cf. le banc r35 Q4 ④).
// Le banc rend le VRAI écran (export `Stammdaten`, App.jsx:6933), comme r35-q4-qm-nur-lesend-pglite.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

describe("PARCOURS 023 · Stammdaten › Parameter — le lien « → Kraftstoff » suit la vue Kraftstoff", () => {
  let h, renderToString;
  beforeAll(async () => {
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
      history: { pushState: () => {}, replaceState: () => {} }, localStorage: globalThis.localStorage });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    ({ createElement: h } = await import("react"));
    ({ renderToString } = await import("react-dom/server"));
  }, 300000);
  afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  const stamm = async (drole) => {
    const { Stammdaten } = await import("../../legacy/App.jsx");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const noop = () => {};
    const html = renderToString(h(QueryClientProvider, { client: new QueryClient() }, h(Stammdaten, {
      data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "p023-m1", name: "P023 Muster" }], verbrauch: 8, preis: 2 } }, drole,
      setStammdaten: noop, mutiereStammdaten: noop, onExport: noop, onImport: noop, toast: noop, hinweise: {}, qualis: [],
      setQualis: noop, clearWeeks: noop, importSharePoint: noop, demoOn: false, setDemoMode: noop, updateWeek: noop,
      mitarbeiterUmbenennen: noop, onZiel: noop })));
    return html.replace(/<!-- -->/g, "");
  };

  it("témoin : la phrase « … im Modul Kraftstoff geändert » est lue par l'Einsatzleitung (les valeurs restent lisibles)", async () => {
    expect(await stamm("einsatzleiter")).toContain("Verbrauch und Kraftstoffpreis werden im Modul Kraftstoff geändert");
  }, 300000);
  it("témoin : le Kraftstoff-Manager (vue « fuel ») garde le lien", async () => {
    expect(await stamm("kraftstoff")).toContain("→ Kraftstoff");
  }, 300000);
  it("ROUGE : l'Einsatzleitung (sans vue « fuel ») ne reçoit pas le lien « → Kraftstoff »", async () => {
    expect(await stamm("einsatzleiter")).not.toContain("→ Kraftstoff");
  }, 300000);
});
