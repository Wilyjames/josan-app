// ROUGE VOULU : le Baustellen-Postfach s'ouvre sur la PLUS ANCIENNE semaine chargée (KW 29, juillet) au lieu de la semaine en cours — à verdir par la correction dans src/modules/dateien/components/BaustellenPostfach.jsx:710
//
// Parcours 083 (Material / Lager · Kraftstoff), 11.11.2026, bureau et téléphone : Disposition › Baustellen-Postfach →
// « 🗂 Baustelle : Karlsruhe Gbf · KW 29 · 13.07.26 · InfraGo », section Kraftstoff de juillet ; il faut 17 clics « ▶ »
// ou « Diese KW » pour lire la semaine du jour. Le bouton « Diese KW » (postfachNachbarn, l.1214) prouve que l'écran
// sait quelle est la semaine courante ; seul le choix initial l'ignore.
// La cause : l.710 `useState(props.baustelleKey || (baustellen[0] && baustellen[0].key) || "")`, et `postfachBaustellen`
// trie du plus ancien au plus récent (dateien/logic.js:218).
//
// Banc de RENDU : le vrai composant, horloge simulée au 11.11.2026, deux semaines de la même Baustelle (juillet, novembre).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BaustellenPostfach from "../../modules/dateien/components/BaustellenPostfach.jsx";

const woche = (tag, monday) => ({ tag, monday,
  blocks: [{ addr: "Güterbahnhof Karlsruhe", titles: ["Karlsruhe Gbf"],
    days: [{}, { uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2270" }, {}, {}, {}, {}, {}], pers: [] }] });
const WEEKS = [woche("13.07-19.07.26", "2026-07-12T22:00:00.000Z"), woche("09.11-15.11.26", "2026-11-08T23:00:00.000Z")];

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00+01:00")); });
afterAll(() => { vi.useRealTimers(); });

function gewaehlt() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  const html = renderToStaticMarkup(h(QueryClientProvider, { client: qc },
    h(BaustellenPostfach, { data: { weeks: WEEKS, stammdaten: { mitarbeiter: [] } }, drole: "material", embedded: true })));
  return (/<span class="jw-wert" title="([^"]*)"/.exec(html) || [])[1] || "";
}

describe("P083-7 · le Postfach s'ouvre sur la semaine en cours", () => {
  it("témoin : les deux semaines de la Baustelle sont dans la liste (le Kasten choisi porte la Baustelle)", () => {
    expect(gewaehlt()).toMatch(/Karlsruhe Gbf/);
  });
  it("le 11.11.2026, le Kasten choisi est celui de KW 46, pas celui de KW 29", () => {
    expect(gewaehlt()).toMatch(/KW 46/);
  });
});
