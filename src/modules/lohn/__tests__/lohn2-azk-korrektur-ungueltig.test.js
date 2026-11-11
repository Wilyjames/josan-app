// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2) — P068-F2 (MAJEUR, parcours 068)
//  AZK-Korrektur (Hand) : « 7:30 » → ZahlFeld crie « Keine gültige Zahl » mais
//  n'émet que le dernier préfixe lisible (« 7 ») ; le bouton restait armé et
//  buchait +7 h. Attendu : bouton grisé, avec son motif, tant que la frappe est
//  illisible. Aucun calcul de paie touché (seule une écriture fausse est
//  empêchée) : pas d'interrupteur. Données fictives.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { zahlEingabeLesen } from "../../../lib/zahlEingabe.js";
import { azkKorrekturSperre, AZK_KORREKTUR_UNGUELTIG, AZK_KORREKTUR_PFLICHT } from "../components/nachweis/schirmRegeln.js";

const QUELLE = readFileSync("src/modules/lohn/components/NachweisTab.jsx", "utf8");
const PANEL = QUELLE.slice(QUELLE.indexOf("function AzkKorrekturPanel"), QUELLE.indexOf("Korrektur buchen\")}</button>"));

describe("lohn2 · P068-F2 — une frappe illisible ne se buche pas", () => {
  it("témoin : « 7:30 » est illisible pour ZahlFeld (punktIstDezimal), « 7 » lisible", () => {
    expect(zahlEingabeLesen("7:30", { nachkomma: 2, punktIstDezimal: true }).wert).toBeNull();
    expect(zahlEingabeLesen("7", { nachkomma: 2, punktIstDezimal: true }).wert).toBe(7);
  });
  it("la règle : illisible → grisé avec son motif, même si `stunden` garde « 7 »", () => {
    expect(azkKorrekturSperre({ stunden: "7", gueltig: false, grund: "Nachtrag" })).toBe(AZK_KORREKTUR_UNGUELTIG);
    expect(azkKorrekturSperre({ stunden: "", gueltig: true, grund: "Nachtrag" })).toBe(AZK_KORREKTUR_PFLICHT);
    expect(azkKorrekturSperre({ stunden: "7", gueltig: true, grund: "  " })).toBe(AZK_KORREKTUR_PFLICHT);
    expect(azkKorrekturSperre({ stunden: "-7.5", gueltig: true, grund: "Nachtrag" })).toBe("");
  });
  it("l'écran écoute `onGueltig` et le bouton lit la règle (disabled ET title)", () => {
    expect(PANEL).toMatch(/<ZahlFeld[^>]*onGueltig=\{setGueltig\}/);
    expect(PANEL).toContain("const sperre = azkKorrekturSperre({ stunden, gueltig, grund });");
    expect(PANEL).toContain("disabled={!!sperre} onClick={buchen}");
    expect(PANEL).toContain("title={sperre ? tt(sperre) : \"\"}");
    expect(PANEL).not.toContain("disabled={!stunden || !String(grund).trim()}");
  });
  it("buchen lui-même refuse une frappe illisible (Entrée, double clic, bouton forcé)", () => {
    const buchen = PANEL.slice(PANEL.indexOf("const buchen = async"), PANEL.indexOf("const zurueck"));
    expect(buchen).toContain("if (sperre) return;");
  });
});
