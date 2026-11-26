// DESIGN TB.2 (25.11.2026) — décision n° 4 sous la clé PROPRE `tagesbericht:design` (client seul).
//   ① Clé AUS : l'ordre et les libellés d'hier, onglets et bande.
//   ② Clé AN, tous les onglets allumés : Cockpit · Kalender · Lesen · Vertretung · Aufträge · Abläufe · Ziele · Stand ·
//      Lernen · Stamm ; « Vorschläge » s'appelle « Lernen » (onglet ET bande) ; liste stable d'un rendu à l'autre.
//   ③ Clé AN sans le module : éteinte.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ karte: {}, band: false, meldungen: [] }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: () => Z.band,
  useModulBandMelden: (view, daten) => { Z.meldungen.push([view, daten]); },
}));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));

import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import { tagesberichtDesignAn, DESIGN_SCHALTER } from "../schalter.js";

const HEUTE = "2026-11-24";
const ALLE = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an", "tagesbericht:vertretung": "an",
  "tagesbericht:ziele": "an", "tagesbericht:auftrag": "an", "tagesbericht:lernen": "an", "tagesbericht:ablauf": "an" };
const reiter = (t) => [...t.matchAll(/data-reiter="([a-z]+)"/g)].map((m) => m[1]);
const rendern = () => renderToStaticMarkup(createElement(TagesberichteTeam, { heute: HEUTE }));

beforeEach(() => { Z.karte = {}; Z.band = false; Z.meldungen = []; });

describe("Design TB.2 · onglets Team (décision n° 4)", () => {
  it("① clé AUS : l'ordre d'hier, « Vorschläge », onglets et bande", () => {
    Z.karte = { ...ALLE };
    const t = rendern();
    expect(reiter(t)).toEqual(["cockpit", "kalender", "lesen", "stamm", "stand", "vertretung", "ziele", "auftraege", "vorschlaege", "ablauf"]);
    expect(t).toContain(">Vorschläge<");
    expect(t).not.toContain(">Lernen<");
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual(reiter(t));
    Z.karte = { "tagesbericht:modul": "an" };
    expect(reiter(rendern())).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
  });
  it("② clé AN : l'ordre de la décision n° 4, « Lernen », liste stable", () => {
    Z.karte = { ...ALLE, [DESIGN_SCHALTER]: "an" };
    expect(tagesberichtDesignAn()).toBe(true);
    const t = rendern();
    expect(reiter(t)).toEqual(["cockpit", "kalender", "lesen", "vertretung", "auftraege", "ablauf", "ziele", "stand", "vorschlaege", "stamm"]);
    expect(t).toContain(">Lernen<");
    expect(t).not.toContain(">Vorschläge<");
    const b1 = Z.meldungen.at(-1)[1].bereiche;
    expect(b1.map((x) => x.id)).toEqual(["cockpit", "kalender", "lesen", "vertretung", "auftraege", "ablauf", "ziele", "stand", "vorschlaege", "stamm"]);
    expect(b1.find((x) => x.id === "vorschlaege").titel).toBe("Lernen");
    rendern();
    expect(Z.meldungen.at(-1)[1].bereiche).toBe(b1);
    // seule la clé du module : 4 onglets d'hier, même ordre (Stamm déjà dernier)
    Z.karte = { "tagesbericht:modul": "an", [DESIGN_SCHALTER]: "an" };
    expect(reiter(rendern())).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
  });
  it("banc 390 · la barre de période du Team : clé AN → nav.tb-navi.tb-navi-team (3 périodes puis ‹ période › Heute au téléphone) ; AUS → nav.tb-navi d'hier", () => {
    Z.karte = { ...ALLE, [DESIGN_SCHALTER]: "an" };
    const an = rendern();
    expect(an).toContain('<nav class="tb-navi tb-navi-team" aria-label="Zeitraum">');
    expect((an.match(/<nav class="tb-navi tb-navi-team"[\s\S]*?<\/nav>/) || [""])[0].match(/data-periode=/g)).toHaveLength(3);
    Z.karte = { ...ALLE };
    const aus = rendern();
    expect(aus).toContain('<nav class="tb-navi" aria-label="Zeitraum">');
    expect(aus).not.toContain("tb-navi-team");
  });
  it("③ sans le module : éteinte", () => {
    Z.karte = { [DESIGN_SCHALTER]: "an" };
    expect(tagesberichtDesignAn()).toBe(false);
  });
});
