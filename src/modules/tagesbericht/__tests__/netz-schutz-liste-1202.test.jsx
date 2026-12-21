// ============================================================
//  NETZ · « Automatisch ohne Schutz » (M9, 02.12, lot netz-schutz-erweitert ; clé client netz:schutz_liste_1202).
//   ① clé AUS (absente, "aus") : la Steuerung ouverte rend EXACTEMENT l'écran d'hier (aucun bloc, aucun appel au dépôt) ;
//   ② clé AN : un bouton replié « Automatisch ohne Schutz » ; replié = aucune lecture (ouvert = UNE lecture : -lesen.test.jsx) ;
//   ③ les lignes : titre du modèle (Ablauf, « Ablauf · n. Titel »), id d'un signal coupable (<wbr>), niveaux ≥ 2 par action ;
//   liste vide : une phrase. (④ refus du serveur : netz-schutz-liste-1202-lesen.test.jsx)
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import NetzSchutzListe, { schutzListeTitel } from "../components/NetzSchutzListe.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

const M = [
  { id: "problem_baustelle", name: "Problem auf der Baustelle", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Meldung aufnehmen" }] },
  { id: "urlaub_antrag", name: "Urlaubsantrag", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen" }] },
];
const VERLAUF = {
  format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: true },
  einstellungen: { version: 2, werte: { ...STANDARD } }, stufen: [], ablaeufe: [], stand: "0".repeat(32),
  schutz: { "ablauf:problem_baustelle": null, "schritt:problem_baustelle#1": null, "ablauf:urlaub_antrag": "paie", "schritt:urlaub_antrag#1": "paie" },
  feiertage: [], funktionen: [], gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [],
};
const VERSIONEN = { version: 2, mit_momentaufnahme: false, liste: [] };
const LISTE = { stufen_an: false, anzahl: 3, liste: [
  { art: "ablauf", element: "problem_baustelle", stufen: { starten: 3, schliessen: 3, weitergeben: 1, erinnern: 2 }, hoechste: 3, jetzt_automatisch: false },
  { art: "schritt", element: "problem_baustelle#1", stufen: { erinnern: 2 }, hoechste: 2, jetzt_automatisch: false },
  { art: "signal", element: "ereignis:fuhrpark:versicherung_faellig", stufen: { starten: 3 }, hoechste: 3, jetzt_automatisch: true }] };
const steuerung = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  return renderToStaticMarkup(createElement(NetzSteuerung, { modelle: M, funktionen: [], start: VERLAUF, startVersionen: VERSIONEN, startOffen: true, ...p }));
};
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · Automatisch ohne Schutz — clé client netz:schutz_liste_1202", () => {
  it("① AUS : l'écran d'hier à l'octet, aucun appel", () => {
    const lesen = vi.fn();
    const aus = steuerung({}, { schutzRepo: { lesen } });
    expect(steuerung({ "netz:schutz_liste_1202": "aus" }, { schutzRepo: { lesen } })).toBe(aus);
    expect(steuerung(null)).toBe(aus);
    expect(steuerung({ "netz:schutz_liste_1202": "an" }, { schutzListe: false })).toBe(aus);
    expect(aus).not.toMatch(/schutzliste|Automatisch ohne Schutz/);
    expect(aus).toContain("Steuerung des Netzes");
    expect(lesen).not.toHaveBeenCalled();
  });

  it("② AN : un bouton replié, aucune lecture au montage", () => {
    const lesen = vi.fn(async () => LISTE);
    const an = steuerung({ "netz:schutz_liste_1202": "an" }, { schutzRepo: { lesen } });
    expect(an).toMatch(/data-anker="tagesbericht\.netz\.steuerung\.schutzliste"/);
    expect(an).toMatch(/aria-expanded="false"[^>]*>Automatisch ohne Schutz</);
    expect(lesen).not.toHaveBeenCalled();
  });

  it("③ les lignes : titres des modèles, id coupable, niveaux ≥ 2", () => {
    const html = renderToStaticMarkup(createElement(NetzSchutzListe, { modelle: M, start: LISTE, startOffen: true }));
    expect(html).toContain("Automatisch ohne Schutz (3)");
    expect(html).toContain("Ablauf: Problem auf der Baustelle");
    expect(html).toContain("Schritt: Problem auf der Baustelle · 1. Meldung aufnehmen");
    expect(html).toContain("Signal: ereignis:<wbr/>fuhrpark:<wbr/>versicherung_<wbr/>faellig");
    expect(html).toContain("3 · Automatisch · Starten 3, Schließen 3, Erinnern 2");
    expect(html).toContain("läuft jetzt automatisch");
    expect(html).toContain("noch nicht freigeschaltet");
    expect(schutzListeTitel({ art: "schritt", element: "fehlt#2" }, M)).toBe("fehlt · 2. ");
    expect(renderToStaticMarkup(createElement(NetzSchutzListe, { start: { stufen_an: true, anzahl: 0, liste: [] }, startOffen: true })))
      .toContain("Kein Element läuft ohne Schutz auf Stufe 2 oder 3.");
  });
});
