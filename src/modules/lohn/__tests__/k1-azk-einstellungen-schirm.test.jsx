// ============================================================
//  30.10.2026 · K1-AZK — der Schirm « AZK-Einstellungen » :
//   ① die Tagesreferenz wird GELESEN (die der ÜZ-Regel), es gibt kein
//     Eingabefeld dafür (EINE Referenz, K3 #43 6524555703) ;
//   ② wer im Lohn schreiben darf, gibt ein ; wer es nicht darf, LIEST
//     (fieldset disabled + Hinweis) — der Schirm verschwindet nicht.
//  Auf ad11ace5f rot (die Komponente fehlt), mit K1-AZK grün.
//  DATEN ERFUNDEN : « P-K1-AZK ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AzkEinstellungen from "../components/AzkEinstellungen.jsx";

const SD = { mitarbeiter: [{ id: "m-k1-azk", name: "P-K1-AZK" }], loehne: { "m-k1-azk": { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] } };
const zeig = (drole) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(AzkEinstellungen, { sd: SD, toast: () => {}, drole })));

describe("K1-AZK · der Schirm", () => {
  it("① Tagesreferenz gelesen, kein eigenes Feld", () => {
    const html = zeig("lohn");
    expect(html).toContain('data-testid="azk-tagesreferenz">8 h<');
    expect(html).not.toMatch(/aria-label="Tagesreferenz/);
    expect(html).toMatch(/aria-label="Arbeitstage je Woche"/);
    expect(html).toMatch(/aria-label="Wochenstunden \(h\)"/);
  });

  it("② Lohn schreibt ; ohne Schreibrecht im Lohn : lesend, nicht verborgen", () => {
    const lohn = zeig("lohn");
    expect(lohn).not.toContain("azk-einstellung-nur-lesen");
    expect(lohn).not.toMatch(/<fieldset disabled/);
    const pm = zeig("fuhrpark");
    expect(pm).toContain("azk-einstellung-nur-lesen");
    expect(pm).toMatch(/<fieldset disabled/);
    expect(pm).toContain('data-anker="lohn-azk-einstellungen"');
    expect(pm).toMatch(/type="month"[^>]*value="\d{4}-\d{2}"(?![^>]*disabled)/);   // der Monat bleibt wählbar
  });
});
