// ============================================================
//  R3.3 · Etappe 2 · Befund 4 (27.10.2026) — der Stundenzettel (Nachweis,
//  Schirm und PDF) zählte die 8-h-Aufstockung in « Lohnkosten-Gesamt »,
//  zeigte sie aber in keiner Zeile: Std. + Zulagen + VMA ergaben nicht das
//  Gesamt (790,00 + 0 ≠ 810,00). Der Mitarbeiter und der Steuerberater sahen
//  20 € ohne Herkunft.
//
//  Jetzt: nachweis.js legt die Minuten des Planchers ab (mindestMin), die
//  Vorlage trägt mindest/mindestTage/mindestMin, und Schirm und PDF drucken
//  die Zeile « Mindestvergütung 8 h (Aufstockung) · n Tage » mit demselben
//  Wort (mindestLabel) — nur wenn es eine Aufstockung gibt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten, mindestLabel } from "../nachweisVorlage.js";
import { setLohnSonderfaelle } from "../logic.js";

const NAME = "P-R33-MINDEST";
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, personalnr: "P-1", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] }, azkAuszahlung: { abbauBezahlt: false } });   // B-13 (K1E-17) : diese Bank misst nicht das AZK-Geld — der Abbau-Schalter (Standard EIN ab 01.11.2026) ist hier aus, damit ihre Zahl bleibt ; die Wechselwirkung hält b13-azk-auszahlung-einstellungen
const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const E = (tag, von, bis, net) => ({ id: `e-${tag}`, name: NAME, monday: MONTAG, tag, funktion: "225 ARB W",
  von, bis, net, baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`, date: new Date(Date.UTC(2026, 10, 2 + tag)) });
const EINSAETZE = [E(0, "07:00", "14:30", 420), E(1, "06:00", "14:30", 480)];   // 7 h (→ +1 h) und 8 h

describe("R3.3 E2 · die Aufstockung hat ihre Zeile im Nachweis", () => {
  it("nachweis.js: Gesamt = Std.+Zulagen + Mindest + VMA, und die Minuten liegen bei", () => {
    setLohnSonderfaelle(null);
    const n = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(n.lohnkosten.mindest).toBe(20);
    expect(n.lohnkosten.mindestTage).toBe(1);
    expect(n.lohnkosten.mindestMin).toBe(60);
    expect(n.lohnkosten.gesamt).toBe(geldLinie(n.lohnkosten.stdUndZulagen + n.lohnkosten.mindest + n.lohnkosten.vmaAusgezahlt));
    // aus der Paie geliefert: dieselben Felder
    const g = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EINSAETZE,
      mindestAusLohn: { betrag: 20, tage: 1, minuten: 60 } });
    expect([g.lohnkosten.mindest, g.lohnkosten.mindestTage, g.lohnkosten.mindestMin]).toEqual([20, 1, 60]);
  });

  it("die Vorlage (Grundlage des PDF) trägt die Aufstockung; ohne Aufstockung kein Feld", () => {
    const n = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EINSAETZE });
    const d = nachweisVorlageDaten(n);
    expect(d.lohnkosten).toMatchObject({ mindest: 20, mindestTage: 1, mindestMin: 60 });
    const voll = nachweisVorlageDaten(nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: [E(1, "06:00", "14:30", 480)] }));
    expect("mindest" in voll.lohnkosten).toBe(false);
  });

  it("ein Wort für Schirm und PDF", () => {
    expect(mindestLabel({ mindestTage: 1 })).toBe("Mindestvergütung 8 h (Aufstockung) · 1 Tag");
    expect(mindestLabel({ mindestTage: 3 })).toBe("Mindestvergütung 8 h (Aufstockung) · 3 Tage");
  });

  it("das PDF und der Schirm drucken die Zeile zwischen Std.+Zulagen und VMA", () => {
    const pdf = readFileSync("src/modules/lohn/nachweisPdf.js", "utf8");
    const i = pdf.indexOf('["Lohnkosten-Std. + Zulagen"');
    const j = pdf.indexOf("[vmaLabel(d.lohnkosten)");
    const k = pdf.indexOf("...(d.lohnkosten.mindest ? [[mindestLabel(d.lohnkosten)");
    expect(i).toBeGreaterThan(0);
    expect(k).toBeGreaterThan(i);
    expect(k).toBeLessThan(j);
    const tab = readFileSync("src/modules/lohn/components/NachweisTab.jsx", "utf8");
    const a = tab.indexOf("{euro(n.lohnkosten.stdUndZulagen)}");
    const b = tab.indexOf("{n.lohnkosten.mindest ? <tr><td data-lbl={tt(\"Funktion\")}>{mindestLabel(n.lohnkosten)}</td>");
    const c = tab.indexOf("{vmaLabel(n.lohnkosten)}");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(b).toBeLessThan(c);
  });
});
