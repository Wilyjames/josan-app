// ROUGE VOULU : « + Neue Fahrt · 2026-11-11 » — la carte de saisie écrit la date en ISO au milieu d'un écran en TT.MM.JJJJ — à verdir par la correction dans src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx
//
// Parcours 069 (Geschäftsführung · Fahrgemeinschaften › Fahrten), joué en local
// à 390 et 1366 px : le sélecteur de jour dit « Mi., 11.11.2026 », la
// Statistik « 11.11.2026 », et la carte de saisie juste dessous
// « + Neue Fahrt · 2026-11-11 » (AUD-D12-012 : la date se lit TT.MM.JJJJ).
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import FahrgemeinschaftBereich from "../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx";

describe("Parcours 069 · Fahrgemeinschaft — « Neue Fahrt » datée comme le reste de l'écran", () => {
  it("la carte de saisie porte le jour en TT.MM.JJJJ, jamais en AAAA-MM-JJ", () => {
    setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
    const qc = new QueryClient();
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(FahrgemeinschaftBereich, { mitarbeiter: [], baustellen: [], weeks: [], toast: () => {},
        akteur: "banc", drole: "chefin", startSeg: "fahrten" })));
    const kopf = html.match(/\+ (?:<!-- -->)?Neue Fahrt(?:<!-- -->)? · (?:<!-- -->)?([^<]+)</);
    expect(kopf, "carte « Neue Fahrt » absente du rendu").toBeTruthy();
    expect(kopf[1]).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
  });
});
