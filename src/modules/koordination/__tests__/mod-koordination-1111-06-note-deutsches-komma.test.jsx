// MOD-KOORDINATION 11.11.2026 · 06 — Mitarbeiter-Dashboard der GF: die Note stand
// als « 4.5 » neben Stunden mit Komma (« 7,5 h »).
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { gfKennzahlen, abteilungsKacheln } from "../logic.js";
import { ZahlenCockpit } from "../components/GfCockpit.jsx";

describe("mod-koordination 06 — die Note im Mitarbeiter-Dashboard trägt das deutsche Komma", () => {
  it("4.5 steht als 4,5 — wie die Stunden daneben", () => {
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(ZahlenCockpit, {
      zahlen: { kennzahlen: gfKennzahlen({}), kacheln: abteilungsKacheln({}), stundenJeName: new Map([["A. Erfunden", 450]]),
        fuelModus: {}, geldFehler: false, lohnFehlt: false,
        digest: { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 } },
      mitarbeiter: [{ id: "m1", name: "A. Erfunden" }], noten: { m1: 4.5 }, ko: {}, akteur: "chefin", oeffne: () => {}, welt: null,
    })));
    expect(html).toContain("7,5 h");
    expect(html).toMatch(/kf-chip gruen">4,5</);
    expect(html).not.toMatch(/kf-chip gruen">4\.5</);
  });
});
