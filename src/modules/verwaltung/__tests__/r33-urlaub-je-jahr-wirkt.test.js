// ============================================================
//  r33 · VERWALTUNG — Stammdaten › Spalte « Urlaub/J. ».
//
//  Gemessen im Browser (Demo-Welt, Profil Verwaltung, 27.10.2026): die Spalte
//  schreibt `m.urlaubTage`, aber kein Schirm las das Feld mehr — Urlaubskonto
//  (Verwaltung › Urlaub) und Mitarbeiter-Sicht nahmen den Vertrags-Standard
//  (24/12). Die Eingabe blieb ohne Wirkung, und der graue Platzhalter « 25 »
//  widersprach dem Standard 24, den die Urlaub-Verwaltung nennt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { urlaubsAnspruchStandard, vertragsAnspruch } from "../../../lib/vertrag.js";
import { urlaubAnspruchAnzeige } from "../logic.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

describe("der in Stammdaten eingetragene Jahresanspruch wirkt", () => {
  it("ein eingetragener Wert geht dem Vertrags-Standard vor", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: 30 })).toBe(30);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_80", urlaubTage: "20" })).toBe(20);
    expect(urlaubsAnspruchStandard({ vertrag: "minijob_520", urlaubTage: 10 }), "auch ohne ableitbaren Vertrag").toBe(10);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: 0 }), "0 ist eine Entscheidung").toBe(0);
  });

  it("leer bleibt der Vertrag — nichts wird erfunden", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "" })).toBe(24);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_80", urlaubTage: null })).toBe(12);
    expect(urlaubsAnspruchStandard({ vertrag: "minijob_520" })).toBe(null);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "abc" })).toBe(24);
  });

  it("das Urlaubskonto zeigt ihn, solange dort nichts von Hand steht", () => {
    const ma = { vertrag: "vollzeit_168", urlaubTage: 30 };
    expect(urlaubAnspruchAnzeige({}, urlaubsAnspruchStandard(ma)).wert).toBe(30);
    expect(urlaubAnspruchAnzeige({ anspruch: 26 }, urlaubsAnspruchStandard(ma)).wert, "das Konto behält das letzte Wort").toBe(26);
  });

  it("der Platzhalter der Spalte ist der Vertrags-Standard, nicht eine erfundene 25", () => {
    expect(vertragsAnspruch({ vertrag: "vollzeit_168", urlaubTage: 30 })).toBe(24);
    expect(APP).not.toContain("placeholder={String(sd.urlaubTage||25)}");
    // transposé (A.u-app1, congés « nicht erfasst », décision du propriétaire) : sous AUS verwaltung:urlaub_saisie_fest, le placeholder reste le standard du contrat ; sous EIN, « nicht erfasst »
    expect(APP).toContain('placeholder={urlaubSaisieFestAn()?tt(URLAUB_NICHT_ERFASST):(vertragsAnspruch(m)==null?"—":String(vertragsAnspruch(m)))}');
  });
});
