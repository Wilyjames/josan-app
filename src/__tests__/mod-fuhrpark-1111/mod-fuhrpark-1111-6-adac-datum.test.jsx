// ============================================================
//  11.11.2026 · AUDIT « fuhrpark » ⑥ — LA DATE DE L'ADAC SE LIT EN DATE.
//  La puce « 🛟 ADAC · … · bis 2027-03-31 » (écran ADAC-Schutz) et l'info-bulle
//  de la Fahrzeugliste rendaient `adacBis` en ISO brut ; le permis (S48) et le
//  TÜV (S44) parlent déjà « 31.03.2027 ». Rendu réel de l'écran, sans DOM.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import FuhrparkBereich from "../../modules/fuhrpark/components/FuhrparkBereich.jsx";

const stand = {
  fahrzeuge: [{ id: "fz1", kennzeichen: "MOD-A 1", name: "Testwagen", typ: "auto", status: "verfuegbar",
    adac: true, adacNummer: "ADAC-4711", adacBis: "2027-03-31", mitarbeiterId: null }],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
};
const schirm = (view) => {
  queryClient.setQueryData(["fuhrpark", "uebersicht"], stand);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(FuhrparkBereich, { view, mitarbeiter: [], data: {}, toast: () => {}, drole: "fuhrpark" })));
};

describe("⑥ ADAC « gültig bis » : une date allemande, jamais l'ISO", () => {
  it("écran ADAC-Schutz : la puce dit « bis 31.03.2027 »", () => {
    const html = schirm("fzadac");
    expect(html).toContain("ADAC-4711");
    expect(html).toContain("bis 31.03.2027");
    expect(html).not.toContain("2027-03-31");
  });
  it("Fahrzeugliste : l'info-bulle de la puce ADAC aussi", () => {
    const html = schirm("fzliste");
    expect(html).toContain("bis 31.03.2027");
    expect(html).not.toContain("bis 2027-03-31");
  });
});
