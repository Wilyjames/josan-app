// ============================================================
//  NETZ · « Einstufung » (M9, 02.12, lot netz-schutz-erweitert, décision M3 ; clé client netz:schutz_liste_1202).
//   ① clé AUS (absente, "aus") : la Steuerung ouverte rend EXACTEMENT l'écran d'hier (aucun bloc, aucun appel) ;
//   ② clé AN : un bouton replié « Einstufung » AVANT « Automatisch ohne Schutz » ; replié = aucune lecture ;
//   ③ ouvert : les éléments NON CLASSÉS, chacun « neu — noch nicht eingestuft », la Wortliste s'il y en a une, un choix de
//      catégorie (JosanWahl, jamais <select>) ; clé serveur AUS : une phrase ; liste vide : une phrase ;
//   ④ textes allemands de la confirmation « frei » et des refus (PT409, 42501, 55000) ;
//   ⑤ relecture M3 : les éléments « frei » sont listés APRÈS les non classés (pour les descendre ; « frei » absent de leur
//      choix), une ligne périmée (modèle changé) dit « Modell geändert » et sa catégorie d'avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import NetzSchutzEinstufung, { EINSTUFUNG_TEXT, EINSTUFUNG_KATEGORIEN, einstufungFehler } from "../components/NetzSchutzEinstufung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { stufenGrenze } from "../netzSteuerung.js";

const M = [{ id: "banc_ablauf", name: "Gerüst prüfen", schritte: [{ nr: 1, funktion_id: "sicherung", titel: "Gerüst ansehen" }] }];
const VERLAUF = {
  format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: true },
  einstellungen: { version: 2, werte: { ...STANDARD } }, stufen: [], ablaeufe: [], stand: "0".repeat(32),
  schutz: { "ablauf:banc_ablauf": "neu" }, feiertage: [], funktionen: [], gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [],
};
const DATEN = { an: true, anzahl_offen: 3, klassen: { frei: 2 }, offen: [
  { art: "ablauf", element: "banc_ablauf", version: 0, schutz_jetzt: null },
  { art: "schritt", element: "banc_ablauf#1", version: 0, schutz_jetzt: null },
  { art: "signal", element: "regel:sepa_lastschrift_offen", version: 0, schutz_jetzt: "geld" }] };
const steuerung = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  return renderToStaticMarkup(createElement(NetzSteuerung, { modelle: M, funktionen: [], start: VERLAUF, startVersionen: { version: 2, mit_momentaufnahme: false, liste: [] }, startOffen: true, ...p }));
};
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · Einstufung — clé client netz:schutz_liste_1202", () => {
  it("① AUS : l'écran d'hier à l'octet, aucun appel", () => {
    const lesen = vi.fn(); const einstufen = vi.fn();
    const aus = steuerung({}, { einstufungRepo: { lesen, einstufen } });
    expect(steuerung({ "netz:schutz_liste_1202": "aus" }, { einstufungRepo: { lesen, einstufen } })).toBe(aus);
    expect(steuerung(null)).toBe(aus);
    expect(aus).not.toMatch(/einstufung|Einstufung/);
    expect(lesen).not.toHaveBeenCalled();
    expect(einstufen).not.toHaveBeenCalled();
  });

  it("② AN : « Einstufung » replié, avant « Automatisch ohne Schutz », aucune lecture", () => {
    const lesen = vi.fn(async () => DATEN);
    const an = steuerung({ "netz:schutz_liste_1202": "an" }, { einstufungRepo: { lesen, einstufen: vi.fn() } });
    expect(an).toMatch(/data-anker="tagesbericht\.netz\.steuerung\.einstufung"/);
    expect(an).toMatch(/aria-expanded="false"[^>]*>Einstufung</);
    expect(an.indexOf("steuerung.einstufung")).toBeLessThan(an.indexOf("steuerung.schutzliste"));
    expect(lesen).not.toHaveBeenCalled();
  });

  it("③ ouvert : les non classés, « neu — noch nicht eingestuft », la Wortliste, un choix de catégorie sans <select>", () => {
    const html = renderToStaticMarkup(createElement(NetzSchutzEinstufung, { modelle: M, start: DATEN, startOffen: true }));
    expect(html).toContain("Einstufung (3 offen)");
    expect(html).toContain(EINSTUFUNG_TEXT.hinweis);
    expect(html).toContain("Ablauf: Gerüst prüfen");
    expect(html).toContain("Schritt: Gerüst prüfen · 1. Gerüst ansehen");
    expect(html).toContain("Signal: regel:<wbr/>sepa_<wbr/>lastschrift_<wbr/>offen");
    expect(html.split("neu — noch nicht eingestuft").length - 1).toBe(1 + 3);   // la phrase d'en-tête + une par ligne
    expect(html).toContain("Schutz jetzt: Geld");
    expect(html).not.toMatch(/<select/);
    expect(html.match(/data-einstufung-speichern=/g).length).toBe(3);
    expect(html).toMatch(/disabled=""[^>]*data-einstufung-speichern="ablauf:banc_ablauf"/);   // rien choisi : rien à écrire
    expect(EINSTUFUNG_KATEGORIEN.map((k) => k.wert)).toEqual(["paie", "plan", "person", "signatur", "kunde", "geld", "unumkehrbar", "frei"]);
    expect(renderToStaticMarkup(createElement(NetzSchutzEinstufung, { start: { an: false, anzahl_offen: 0, offen: [] }, startOffen: true })))
      .toContain(EINSTUFUNG_TEXT.aus);
    expect(renderToStaticMarkup(createElement(NetzSchutzEinstufung, { start: { an: true, anzahl_offen: 0, offen: [] }, startOffen: true })))
      .toContain(EINSTUFUNG_TEXT.leer);
  });

  it("④ textes : la confirmation « frei » dit l'automatique ; refus en mots ; plafond « neu » dans la Steuerung", () => {
    expect(EINSTUFUNG_TEXT.frei_frage).toMatch(/automatisch \(Stufe 3\)/);
    expect(einstufungFehler({ code: "PT409", fehler: "x" })).toBe(EINSTUFUNG_TEXT.geaendert);
    expect(einstufungFehler({ code: "42501", fehler: "x" })).toMatch(/Nur die Geschäftsführung/);
    expect(einstufungFehler({ code: "55000", fehler: "x" })).toMatch(/ausgeschaltet/);
    expect(einstufungFehler({ code: "22023", fehler: "Bestätigung fehlt" })).toBe(EINSTUFUNG_TEXT.frei_frage);
    expect(stufenGrenze("neu")).toEqual({ max: 1, text: "max. Stufe 1 (Schutz: neu — noch nicht eingestuft)" });
  });

  it("⑤ « frei » listés pour descendre ; ligne périmée : « Modell geändert » et la catégorie d'avant", () => {
    const d = { an: true, anzahl_offen: 1, anzahl_frei: 2, offen: [
      { art: "schritt", element: "banc_ablauf#1", version: 4, kategorie: null, vorher: "frei", schutz_jetzt: null },
      { art: "ablauf", element: "banc_ablauf", version: 2, kategorie: "frei", schutz_jetzt: null },
      { art: "signal", element: "kalender:monatlich", version: 1, kategorie: "frei", schutz_jetzt: "paie" }] };
    const html = renderToStaticMarkup(createElement(NetzSchutzEinstufung, { modelle: M, start: d, startOffen: true }));
    expect(html).toContain("Einstufung (1 offen · 2 frei)");
    expect(html.split(EINSTUFUNG_TEXT.frei).length - 1).toBe(2);
    expect(html).toContain(`${EINSTUFUNG_TEXT.veraltet} (frei (automatisch))`);
    expect(html).toContain("Schutz jetzt: Lohn");
    const zeilen = Object.fromEntries(html.split('data-einstufung-element="').slice(1).map((t) => [t.slice(0, t.indexOf('"')), t]));
    expect(Object.keys(zeilen)).toEqual(["schritt:banc_ablauf#1", "ablauf:banc_ablauf", "signal:kalender:monatlich"]);   // non classés d'abord
    expect(zeilen["ablauf:banc_ablauf"]).toContain(EINSTUFUNG_TEXT.frei);   // (le choix sans « frei » : banc d'écriture ⑤)
    expect(zeilen["schritt:banc_ablauf#1"]).not.toContain(EINSTUFUNG_TEXT.frei);
    expect(zeilen["schritt:banc_ablauf#1"]).toContain(EINSTUFUNG_TEXT.neu);
    expect(html.match(/data-einstufung-speichern=/g).length).toBe(3);
  });
});
