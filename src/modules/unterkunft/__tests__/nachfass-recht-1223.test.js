// 23.12.2026 — « Noch aktuell » (Übersicht der Unterkunft) suit le droit d'écrire, sous unterkunft:nachfassen_nach_recht_1223 (AUS).
// Repris de fix/k3-waechter-server (30.10., audit 08-B7), jamais passé en production. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";

let KARTE = {};
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";
import { NACHFASS_RECHT_SCHALTER, nachfassWer } from "../nachfassRecht1223.js";

const HAUS = { id: "nf-1", name: "HAUS ERFUNDEN", plaetze: 4, status: "Aktiv", vertragsBeginn: "2026-01-01",
  belegungen: [{ id: "b-1", maId: "m1", name: "Mann Erfunden", von: "2026-01-01", bis: "" }] };
const seite = (drole, schreibRechte = null) => renderToStaticMarkup(createElement(UnterkunftUebersicht, { unterkuenfte: [HAUS], drole, schreibRechte }));
const GESTE = "unterkunft.uebersicht.nachfassen.geste";
beforeEach(() => { KARTE = {}; });

describe("Belegung nachfassen : le bouton suit le droit", () => {
  it("AUS (absent, « aus ») : le bouton chez tous et le même appel, comme aujourd'hui", () => {
    for (const v of [undefined, "aus"]) {
      KARTE = v ? { [NACHFASS_RECHT_SCHALTER]: v } : {};
      for (const d of ["unterkunft", "teamleiter", "fahrgemeinschaft"]) expect(seite(d), d).toContain(GESTE);
      expect(nachfassWer("W", "teamleiter", { unterkunft: ["teamleiter"] })).toEqual({ akteur: "W", rolle: "teamleiter" });
    }
  });
  it("AN : qui écrit l'Unterkunft a le bouton ; qui la lit voit la ligne, sans bouton", () => {
    KARTE = { [NACHFASS_RECHT_SCHALTER]: "an" };
    for (const d of ["unterkunft", "einsatzleiter", "verwaltung", "chefin"]) expect(seite(d), d).toContain(GESTE);
    for (const d of ["teamleiter", "fahrgemeinschaft"]) {
      const h = seite(d);
      expect(h, d).toContain("Mann Erfunden");
      expect(h, d).not.toContain(GESTE);
    }
  });
  it("AN : la surcharge des Stammdaten vaut dans les deux sens, et part avec le geste", () => {
    KARTE = { [NACHFASS_RECHT_SCHALTER]: "an" };
    const plus = { unterkunft: ["teamleiter"] };
    expect(seite("teamleiter", plus)).toContain(GESTE);
    expect(seite("einsatzleiter", { unterkunft: ["verwaltung"] })).not.toContain(GESTE);
    expect(nachfassWer("W", "teamleiter", plus)).toEqual({ akteur: "W", rolle: "teamleiter", schreibRechte: plus });
  });
});
