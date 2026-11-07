// AUDIT-GFCOCKPIT GF-03 (ROUGE attendu sur la prod 9af5ce11f et sur k3/deploy-t24d)
// Wortlaut 287 : « le Qualitätsmanager n'est pas un Teamleiter, il ne donne pas
// d'ordre, il PROPOSE ». Wortlaut 82/149 : GF et Teamleiter assignent.
// roles.js:551 ouvre `gfcockpit` au profil qm (lecture, r35 Q4) ; ZahlenCockpit
// rend la ZuweisenBox sans condition (GfCockpit.jsx:728) ; todoSpeichern
// (repository.js:241) n'a aucune garde de rôle et le serveur (c15_e18_garde)
// ne garde que `ziele` dans state:koordination. Le QM peut donc poser une
// Aufgabe « zugewiesen » à n'importe quelle Abteilung, cloche comprise
// (repository.js:387).
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { gfKennzahlen, abteilungsKacheln } from "../logic.js";
import { ZahlenCockpit } from "../components/GfCockpit.jsx";

const rendre = (akteur) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(ZahlenCockpit, {
  zahlen: {
    kennzahlen: gfKennzahlen({}), kacheln: abteilungsKacheln({}), stundenJeName: new Map(), fuelModus: {},
    digest: { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 },
  },
  mitarbeiter: [], noten: {}, ko: {}, akteur, oeffne: () => {}, welt: null,
})));

describe("GF-03 — qui peut « Aufgabe zuweisen » depuis le Zahlen-Cockpit", () => {
  it("la Geschäftsführung voit le bouton", () => {
    expect(rendre("chefin")).toContain('data-anker="gf.aufgabe-neu"');
  });
  it("le Qualitätsmanager (propose, n'ordonne pas) ne le voit pas", () => {
    expect(rendre("qm")).not.toContain('data-anker="gf.aufgabe-neu"');
  });
});
