// PARCOURS 050-F3 (repris par la revue papierkorb, vert depuis mod-papierkorb 1 eec8f0b3ae) : quand la lecture du Papierkorb TOMBE (hors ligne, réseau coupé, refus du serveur), la
// section dit en même temps l'erreur brute (« TypeError: Failed to fetch ») ET « Der Papierkorb ist leer. »
// — la Verwaltung lit qu'il n'y a rien à restaurer alors que rien n'a été lu (la maison l'interdit depuis
// S32 : « la liste n'a PAS pu être lue » est un troisième état, jamais un vide) — à verdir par la
// correction dans src/modules/papierkorb/components/PapierkorbAnsicht.jsx:33-34 et :109-110 :
//   const zeilen = q.data ? q.data.map(papierkorbZeile) : null;          // une erreur n'est pas une liste vide
//   const fehler = q.isError ? tt(fehlerKlartext(q.error)) : "";         // phrase allemande (lib/fehlerKlartext.js)
//   …{zeilen === null ? (fehler ? null : <div className="muted">{tt("Lädt …")}</div>) : zeilen.length === 0 ? …}
//
// PARCOURS 050 (Verwaltung, téléphone 390×844, 11.11.2026), monde de banc local avec service worker :
// Personal › Dokumente & Befähigungen › Papierkorb, réseau coupé → « Lädt … » puis, ~10 s plus tard,
// « TypeError: Failed to fetch » + « Der Papierkorb ist leer. » ; reste ainsi après le retour en ligne
// tant que la lecture ne repart pas.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), from: () => { throw new Error("pas de lecture directe dans ce banc"); } } }));
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";

async function zeige({ fehler = null, daten = undefined } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
  if (daten !== undefined) qc.setQueryData(PAPIERKORB_QK, daten);
  if (fehler) await qc.prefetchQuery({ queryKey: PAPIERKORB_QK, queryFn: async () => { throw fehler; } });   // la lecture tombe : la requête est en erreur, sans données
  if (fehler) expect(qc.getQueryState(PAPIERKORB_QK).status).toBe("error");
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(PapierkorbAnsicht, { drole: "verwaltung", lesen: async () => { throw fehler || new Error("x"); } })));
}

describe("PARCOURS 050 · Papierkorb : une lecture tombée n'est pas un Papierkorb vide", () => {
  it("lecture tombée → jamais « Der Papierkorb ist leer. »", async () => {
    const html = await zeige({ fehler: new TypeError("Failed to fetch") });
    expect(html).toContain('data-testid="papierkorb-fehler"');
    expect(html).not.toContain('data-testid="papierkorb-leer"');
  });
  it("lecture tombée → la phrase est allemande, pas « TypeError: Failed to fetch »", async () => {
    const html = await zeige({ fehler: new TypeError("Failed to fetch") });
    expect(html).toContain('data-testid="papierkorb-fehler"');
    expect(html).not.toMatch(/Failed to fetch/);
  });
  it("témoin : liste lue et vide → « Der Papierkorb ist leer. », sans erreur", async () => {
    const html = await zeige({ daten: [] });
    expect(html).toContain('data-testid="papierkorb-leer"');
    expect(html).not.toContain('data-testid="papierkorb-fehler"');
  });
});
