// S3-PROFILE (23.12.2026) — la vraie Lage montée : clé AUS = l'écran d'hier ; AN = « Dein Tag » à la place de « Heute zuerst ».
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
let an = false;
vi.mock("../../../planspielFassung/josan/schalter.js", () => ({ ZWILLING_EINS_SCHALTER: "josan:zwilling_eins_1223", zwillingEinsAn: () => an }));
const { default: Lage } = await import("../../components/Lage.jsx");
const { lageFuer } = await import("../../../../lib/smart/lage.js");
const { setSmartSchalterLeser } = await import("../../schalter.js");
const { DROLE_LABEL, ansichtenVon } = await import("../../../../lib/roles.js");
const { WELT, QUELLEN } = await import("../../../../__tests__/smart-mass/_welt.js");
const { roh, MORGEN } = await import("./_welt.js");
const rendu = (p, abfragen = vi.fn()) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(["fuhrpark", "uebersicht"], roh.fuhrpark); qc.setQueryData(["unterkunft"], roh.unterkuenfte);
  const l = lageFuer(p, WELT, { jetzt: MORGEN.toISOString(), erlaubt: ansichtenVon(p), quellen: QUELLEN });
  const html = renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(Lage, { lage: l, drole: p, jetzt: MORGEN.toISOString(), onGehZu: () => {}, vorausblick: () => ({ weeks: roh.weeks, sd: roh.sd, antraege: roh.antraege }) })));
  abfragen(qc); return html;
};
beforeEach(() => { an = false; setSmartSchalterLeser(() => ({ "smart.morgen_abend": "ein" })); });
describe("« Dein Tag » dans la Lage", () => {
  it.each(Object.keys(DROLE_LABEL))("%s : AUS « Heute zuerst » d'hier, AN la fiche du métier, une seule des deux", (p) => {
    const aus = rendu(p); expect(aus).toContain('data-anker="lage.heute-zuerst"'); expect(aus).not.toContain("profil.tag");
    an = true; const neu = rendu(p); expect(neu).toContain('data-anker="profil.tag"'); expect(neu).not.toContain('data-anker="lage.heute-zuerst"');
    expect(neu.indexOf("profil.tag")).toBeLessThan(neu.indexOf("start.aufgaben"));
  });
  it("AN : les données du cache arrivent à l'écran (Fuhrpark, Unterkunft)", () => {
    an = true; expect(rendu("fuhrpark")).toContain("XX-B 2"); expect(rendu("unterkunft")).toContain("Haus Probe");
  });
});
