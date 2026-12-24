// S5 (24.12.2026, C4-ABNAHME-2) — LES DEUX ÉCRANS MONTÉS, pas la fonction seule : les cas viennent de la file du serveur,
// les heures de la liste qu'App.jsx passe à l'écran. Sans elle, « Stunden: nicht gelesen » s'écrivait à chaque ligne de mois. Noms inventés.
import { createElement } from "react";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { entscheidungenFuer } from "../../lib/entscheidungen.js";
import { zustandSetzen, _zustandZuruecksetzen } from "../../modules/zwillingZustand/zustand.js";

const KO = { laedt: false, gelesen: true, todos: [], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [], refresh: () => {} };
vi.mock("../../modules/koordination/hooks.js", async (orig) => ({ ...(await orig()), useKoordination: () => KO }));
const { default: GfCockpit } = await import("../../modules/koordination/components/GfCockpit.jsx");
const { default: TeamleiterBereich } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");

const lohnIst = Array.from({ length: 12 }, (_, i) => ({ sid: `s-${i}`, id: `ist_abweichung_${i}`, title: `Person ${i}`, person: `Person ${i}`, tag: `2026-10-${String(i + 1).padStart(2, "0")}`, stand: i < 10 ? "mehr" : "weniger", minuten: i < 10 ? 30 : -60 }));
const karte = { "zwilling:ein_zustand_1213": "an" };

beforeAll(() => {
  const vomServer = entscheidungenFuer("chefin", { lohnIstAbweichung: lohnIst }).filter((e) => e.regel === "lohn_ist_abweichung");
  expect(vomServer).toHaveLength(12);
  schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
  zustandSetzen({ ich: ["chefin"], fakten: vomServer.map((e) => ({ id: `kompass:${e.id}`.toLowerCase(), regel: e.regel, quelle: "kompass", profile: ["chefin"], zustand: "offen", schwere: e.schwere, titel: e.text, daten: { ...e } })) });
});
afterAll(() => { _zustandZuruecksetzen(); schalterLeserSetzen(() => ({})); _readFromFuerBank({}); });

const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const male = (Schirm, view, lohnStunden) => text(renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Schirm, { view, akteur: "chefin", toast: () => {}, goto: () => {}, istErreichbar: () => true, mitarbeiter: [], data: { weeks: [], stammdaten: {} }, einstellungen: {}, fin: {}, fuelwk: {}, week: null, lnState: {}, waState: {}, lohnStunden }))));

describe("die Stunden der Monatszeile stehen auf beiden Schirmen", () => {
  for (const [name, Schirm, view] of [["Zahlen-Cockpit", GfCockpit, "gfcockpit"], ["Koordination", TeamleiterBereich, "koord"]]) {
    it(`${name} : 12 Fälle vom Server, eine Zeile, ihre Stunden, und beide Zahlen`, () => {
      const t = male(Schirm, view, lohnIst);
      expect(t).toContain("Oktober 2026: 12 Schichten mit anderen Stunden als geplant");
      expect(t).toContain("Mehr: 5 Std. · Weniger: 2 Std."); expect(t).not.toContain("Stunden: nicht gelesen");
      expect(t).toMatch(/\d+ Zeilen? · \d+ Fälle/);
    });
    it(`${name} : ohne die Liste sagt er es, nie eine falsche Null ; eine Teil-Liste sagt, wie viele sie deckt`, () => {
      expect(male(Schirm, view, undefined)).toContain("Stunden: nicht gelesen");
      expect(male(Schirm, view, lohnIst.slice(0, 9))).toContain("(Stunden für 9 von 12 gelesen)");
    });
  }
});
