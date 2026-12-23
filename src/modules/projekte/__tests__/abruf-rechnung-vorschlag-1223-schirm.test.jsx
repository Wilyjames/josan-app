// P4-LN-AUTO (23.12.2026) — le numéro de facture confirmé au Kasten se reprend d'un clic au Los. AUS : rien. DONNÉES INVENTÉES.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { RECHNUNG_QK } = await import("../../ln/rechnungRepository.js");
const { default: AbrufRechnungVorschlag } = await import("../components/AbrufRechnungVorschlag.jsx");
afterEach(() => _readFromFuerBank(null));

const zeig = (zuordnung) => {
  const c = new QueryClient();
  c.setQueryData(["projekte", "abruf-rechnung-dokumente"], [{ id: "d1", lnProjekt: "p1", lnNummer: "F-2026-0001", baustelle: "w|0" }]);
  c.setQueryData(RECHNUNG_QK, zuordnung);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: c },
    createElement(AbrufRechnungVorschlag, { a: { ln: "F-2026-0001", rechnungNr: "" }, onLos: () => {}, projektId: "p1" })));
};
const JA = { "w|0": { nr: "RE-P-1", bestaetigt: true } };

describe("AbrufRechnungVorschlag", () => {
  it("AUS : rien", () => {
    _readFromFuerBank({});
    expect(zeig(JA)).toBe("");
  });
  it("AN, facture confirmée : le bouton la nomme", () => {
    _readFromFuerBank({ "projekte:abruf_rechnung_vorschlag_1223": "an" });
    const html = zeig(JA);
    expect(html).toContain('data-testid="lv-rechnung-uebernehmen-F-2026-0001"');
    expect(html).toContain("RE-P-1");
  });
  it("AN, rien de confirmé : rien", () => {
    _readFromFuerBank({ "projekte:abruf_rechnung_vorschlag_1223": "an" });
    expect(zeig({})).toBe("");
  });
});
