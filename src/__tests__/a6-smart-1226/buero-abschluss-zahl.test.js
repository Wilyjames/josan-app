// 26.12.2026 · A6 — der Büro-Abschluss nennt, was er festhält (Fixgehalt und bezahlte Abwesenheit mit),
// und die Ventilation zeigt die Stunden, die im Büro-Betrag stecken. Am Prüfstand gefunden : « 1 Person », zwei im Foto. ERFUNDENE DATEN.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bueroLohnMonat, bueroDatevZeilen } from "../../modules/lohn/buero.js";
import { bueroMonatZahl as zahl } from "../../modules/lohn/bueroExportVermerk.js";
import { bueroMonatSicht } from "../../modules/zwillingFolgen/lohn.js";
const BT = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
const sd = { mitarbeiter: [{ id: "a", name: "Probe A", vertrag: "vollzeit_168", datevPersonalnr: "901", eintritt: "2022-01-01" }, { id: "b", name: "Probe B", datevPersonalnr: "902", eintritt: "2022-01-01" }], loehne: { a: { std: 20.15 } } };
const buero = bueroLohnMonat([{ maId: "a", datum: "2026-12-01", stunden: 7.75, geprueft: true }], sd, "2026-12", { b: { modus: "fix", fixgehalt: 3000.5 } }, new Map([["a", [{ datum: "2026-12-25", kuerzel: "F", stunden: 8 }]]]));
describe("Büro-Abschluss : die Zahl der Frage", () => {
  it("zählt das Fixgehalt und die bezahlte Abwesenheit mit, wie die DATEV-Datei", () => {
    const z = zahl(buero, "2026-12"), d = bueroDatevZeilen(buero, sd, "2026-12");
    expect(z.personen).toBe(2); expect(d.length).toBe(2);
    expect(z.stunden).toBeCloseTo(d.reduce((s, x) => s + x.stunden, 0), 2);
    expect(JSON.stringify(bueroMonatSicht(z))).toContain("2 Personen");
  });
  it("der Schirm fragt mit dieser Zahl", () => { expect(BT).toContain("const monatZahl = () => bueroMonatZahl(buero, monat);"); });
  it("ein leerer Monat nennt niemanden", () => { expect(zahl({}, "2026-12").personen).toBe(0); expect(bueroMonatSicht(zahl({}, "2026-12"))).toBeNull(); });
  it("die bezahlten freien Stunden stehen nur neben sichtbaren Beträgen", () => { expect(BT).toMatch(/euroJePerson && bueroOk && z\.abwStd > 0 && <span className="wchip" data-testid="lohn-buero-abwesenheit"/); });
});
