// ROUGE VOULU : le Baustellen-Postfach écrit les litres de Kraftstoff avec un point décimal (« 9.6 L ») dans une interface allemande — à verdir par la correction dans src/modules/dateien/components/BaustellenPostfach.jsx:1401
//
// Parcours 083 (Material / Lager · Kraftstoff), 11.11.2026, au téléphone 390×844 et au bureau 1366×768 :
// Disposition › Baustellen-Postfach › « KRAFTSTOFF & TANKBELEGE » → « 120 km STRECKE · 9.6 L VERBRAUCH ».
// Attendu « 9,6 L » (lib/format.js écrit déjà `stunden` et `euro` avec la virgule).
// La cause : BaustellenPostfach.jsx:1401 rend `{(Math.round(kraftstoff.liter * 10) / 10)} L` — le nombre JS brut.
//
// Banc de RENDU : le vrai composant, rendu côté serveur, son cache react-query pré-rempli avec la clé que lit
// `useDateiSidecars` (modules/dateien/hooks.js:18) ; un Kasten « Karlsruhe Gbf » et une Anfrage genehmigt de 120 km,
// Verbrauch 8 l/100 km (Stammdaten) → 9,6 L.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BaustellenPostfach from "../../modules/dateien/components/BaustellenPostfach.jsx";
const FUELREQ_QK = ["ln", "fuelreq"];   // la clé de useDateiSidecars (modules/dateien/hooks.js:14)

const TAG = "02.11-08.11.26";
const WEEK = {
  tag: TAG, monday: "2026-11-01T23:00:00.000Z",
  blocks: [{ addr: "Güterbahnhof Karlsruhe", titles: ["Karlsruhe Gbf"],
    days: [{}, { uhrzeit: "20:00-04:30", kunde: "InfraGo", anr: "A-2270" }, {}, {}, {}, {}, {}], pers: [] }],
};
const FUELREQ = {
  anfragen: [{ id: "ka-1", maId: "ma-banc", name: "Banc Fahrer", status: "angenommen", schichtId: `${TAG}_0_1_0`,
    schichtInfo: { baustelle: "Karlsruhe Gbf" }, zielAdresse: "Karlsruhe Gbf", kmBerechnet: 120, betragFreigegeben: 30.24, fahrzeugTyp: "auto" }],
  transaktionen: [], belege: [],
};

function rendern() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } } });
  qc.setQueryData(FUELREQ_QK, FUELREQ);
  return renderToStaticMarkup(h(QueryClientProvider, { client: qc },
    h(BaustellenPostfach, { data: { weeks: [WEEK], stammdaten: { verbrauch: 8, mitarbeiter: [] } }, drole: "material", embedded: true })));
}

describe("P083-4 · les litres du Postfach s'écrivent à l'allemande", () => {
  it("témoin : la section Kraftstoff du Kasten rend la Strecke de l'Anfrage", () => {
    expect(rendern()).toMatch(/120 km/);
  });
  it("« 9,6 L », jamais « 9.6 L »", () => {
    const liter = (/<div class="kv">([^<]*) L<\/div>/.exec(rendern()) || [])[1];
    expect(liter).toBe("9,6");
  });
});
