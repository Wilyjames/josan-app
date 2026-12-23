// AUDIT-GFCOCKPIT GF-02 (ROUGE attendu sur la prod 9af5ce11f et sur k3/deploy-t24d)
// R3.3 (firmenkosten.js:281 ohneLohnKeinGewinn) : « une période dont le Lohn
// n'est ni calculé ni déposé n'a PAS de Gewinn — sans la main-d'œuvre il serait
// trop haut, en silence ». La Geschäftsführung (chefin) n'a PAS les taux
// (firmenkosten.js:249 « Qui n'a pas les taux (chefin) ») : sans agrégat
// `state:lohnkosten` pour l'ancre « jahr », useGfZahlen rend lohnFehlt=true,
// le poste Lohn dit « nicht gemessen »… mais « Kosten gesamt », « Gewinn » et la
// pastille « Marge » restent chiffrés SANS le Lohn (GfCockpit.jsx:517-526).
// Exemple : Erlöse 10 000 €, autres Kosten 2 000 €, Lohn réel 6 000 € →
// l'écran annonce Gewinn 8 000 € / Marge 80 % au lieu de « nicht gemessen ».
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { gfKennzahlen, abteilungsKacheln } from "../logic.js";
import { ZahlenCockpit } from "../components/GfCockpit.jsx";

const rendre = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(ZahlenCockpit, {
  zahlen: {
    // ce que useGfZahlen rend quand jahr.lohnFehlt : lohn = 0
    kennzahlen: { ...gfKennzahlen({ erloese: 10000, lohn: 0, kraftstoff: 500, kfzKosten: 500, verwaltungKosten: 1000 }) },
    kacheln: abteilungsKacheln({}), stundenJeName: new Map(), fuelModus: {}, geldFehler: false, lohnFehlt: true,
    digest: { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 },
  },
  mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: null,
})));

describe("GF-02 — Gewinn sans Lohn mesuré", () => {
  it("ni Gewinn 8 000 € ni Marge 80 % ne s'affichent quand le Lohn n'est pas mesuré", () => {
    const html = rendre();
    expect(html).not.toMatch(/Marge 80 ?%/);
    expect(html).not.toMatch(/8\.000,00/);
  });
});
