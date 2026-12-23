// B.kosten (07.11.2026) — GF-02, « Kosten gesamt » : sans Lohn mesuré, la somme des coûts ne se chiffre pas
// (elle serait trop basse de toute la main-d'œuvre). Avec le Lohn mesuré, elle se chiffre comme avant.
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { gfKennzahlen, abteilungsKacheln } from "../logic.js";
import { ZahlenCockpit } from "../components/GfCockpit.jsx";

const rendre = (lohnFehlt) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(ZahlenCockpit, {
  zahlen: {
    kennzahlen: { ...gfKennzahlen({ erloese: 10000, lohn: lohnFehlt ? 0 : 3000, kraftstoff: 500, kfzKosten: 500, verwaltungKosten: 1000 }) },
    kacheln: abteilungsKacheln({}), stundenJeName: new Map(), fuelModus: {}, geldFehler: false, lohnFehlt,
    digest: { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 },
  },
  mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: null,
})));

describe("GF-02 — Kosten gesamt", () => {
  it("sans Lohn : ni 2.000,00 € de Kosten gesamt, et la pastille « nicht gemessen »", () => {
    const html = rendre(true);
    expect(html).not.toMatch(/2\.000,00/);
    expect(html).toMatch(/koordination\.gf\.geld-nicht-gemessen/);
  });
  it("avec Lohn : Kosten gesamt 5.000,00 €, Gewinn 5.000,00 €, Marge 50 %", () => {
    const html = rendre(false);
    expect(html).toMatch(/5\.000,00/);
    expect(html).toMatch(/Marge 50 %/);
    expect(html).not.toMatch(/koordination\.gf\.geld-nicht-gemessen/);
  });
});
