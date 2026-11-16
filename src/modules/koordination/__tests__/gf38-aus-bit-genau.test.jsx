// gf38 (13.11.2026) — condition (1) du jeton M1 : read_from["gf:profil_v2"] AUS
// → GfCockpit rend AU BIT PRÈS l'écran d'aujourd'hui, en chefin et en master.
// Les deux vues neuves (gfaufgaben, gfkontrolle) tombent dans `default` :
// leur rendu est identique, caractère pour caractère, à celui de gfcockpit.
// EIN (surcharge locale v2:read_from) : elles rendent leurs écrans propres.
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KO = {
  laedt: false, gelesen: true,
  todos: [{ id: "t1", titel: "Angebot prüfen", besitzerRolle: "chefin", status: "offen", frist: "2026-11-01" }],
  ziele: [{ id: "z1", titel: "Quote", status: "gemeldet" }],
  berichte: [{ id: "b1", titel: "Wochenbericht", status: "neu", abteilung: "lohn" }],
  entscheidungen: [], entscheidungAufschuebe: [],
  refresh: () => {}, todoSpeichern: async () => {}, entscheidungSchliessen: async () => {}, fadenEroeffnen: async () => {},
};
vi.mock("../hooks.js", async (orig) => ({ ...(await orig()), useKoordination: () => KO }));
const schalter = { an: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an && d === "gf:profil_v2" }));

const { default: GfCockpit } = await import("../components/GfCockpit.jsx");
const WOCHE = null;
const rendre = (view, akteur) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(GfCockpit, { view, akteur, toast: () => {}, mitarbeiter: [], data: { weeks: [], stammdaten: {} }, fin: {}, fuelwk: {}, week: WOCHE, lnState: {}, waState: {} })));

describe("gf38 · AUS = écran actuel au bit près", () => {
  beforeEach(() => { schalter.an = false; });
  for (const akteur of ["chefin", "master"]) {
    it(`${akteur} : gfaufgaben et gfkontrolle rendent exactement gfcockpit`, () => {
      rendre("gfcockpit", akteur);   // chauffe : le premier rendu remplit des caches de module
      const heute = rendre("gfcockpit", akteur);
      expect(heute.length).toBeGreaterThan(500);
      expect(rendre("gfaufgaben", akteur)).toBe(heute);
      expect(rendre("gfkontrolle", akteur)).toBe(heute);
      expect(heute).not.toContain("gf38.");
    });
  }
  it("EIN : les deux vues neuves rendent leurs écrans", () => {
    schalter.an = true;
    const a = rendre("gfaufgaben", "chefin");
    expect(a).toContain("gf38.aufgabenblick");
    expect(a).toContain("Angebot prüfen");
    const k = rendre("gfkontrolle", "chefin");
    expect(k).toContain("gf38.kontrolle");
    expect(k).toContain('data-rolle="qm"');
    expect(k).toContain('data-rolle="teamleiter"');
    // l'écran d'aujourd'hui ne bouge pas même EIN
    schalter.an = false; const aus = rendre("gfcockpit", "chefin"); schalter.an = true;
    expect(rendre("gfcockpit", "chefin")).toBe(aus);
  });
});
