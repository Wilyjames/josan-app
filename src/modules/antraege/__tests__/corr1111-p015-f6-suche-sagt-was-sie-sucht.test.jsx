// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — P015-F6 (parcours 015, téléphone) :
//  le champ « Anträge durchsuchen » ne cherche QUE Tausch et Vorschuss ;
//  « Hellmann » rendait « Keine Treffer » sous trois Anträge de Hellmann
//  (Urlaub/Krank/Gespräch vivent dans l'écran d'au-dessus, hors de ce bloc).
//  Correction sûre : le champ dit ce qu'il cherche. On rend le bloc RÉEL.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Le champ ÉTROIT du téléphone (390 px) : le placeholder long ne passe pas, la forme courte est montrée
// (lib/feldPassung.js, mesuré au ResizeObserver — ici on rend directement ce cas).
vi.mock("../../../lib/feldPassung.js", async (orig) => ({ ...(await orig()), usePasstPlatzhalter: (lang, kurz) => [() => {}, kurz || lang, kurz ? lang : undefined] }));
vi.mock("../hooks.js", () => ({ useSonstigeAntraege: () => ({ laedt: false, antraege: [], checkins: [], papierkorb: [] }) }));
const { default: SonstigeAntraegeBereich } = await import("../components/SonstigeAntraegeBereich.jsx");

describe("P015-F6 · le champ de recherche ne promet pas « Anträge »", () => {
  const html = renderToStaticMarkup(createElement(SonstigeAntraegeBereich, { drole: "teamleiter", toast: null, mitarbeiter: [] }));
  const feld = /<input[^>]*>/.exec(html.slice(html.indexOf('data-modulsuche="antraege"')));
  it("① le champ existe", () => { expect(feld && feld[0]).toBeTruthy(); });
  it("② son placeholder au téléphone ne dit pas « Anträge durchsuchen »", () => {
    expect(feld[0]).not.toMatch(/placeholder="[^"]*Anträge/);
    expect(html).not.toContain("Anträge durchsuchen");
  });
  it("③ il nomme ce qu'il cherche : Tausch & Vorschuss", () => {
    expect(feld[0]).toMatch(/placeholder="Tausch (&amp;|&) Vorschuss suchen"/);
  });
});
