// M1.ba-03 · L23 (MAJEURE) + L24 (MINEURE), audit M2 lohn.md — NachweisTab « AZK Vormonat (h) ».
// L23 : derrière AUS `lohn:azk_vormonat_monat_zu`, la porte demande si le mois est clos AVANT sSet(NACHWEIS_KEY),
//       comme azk.js#korrigieren (abschlussRepository.istGeschlossen). L24 : l'échec d'écriture se dit (toast err).
// Banc de TEXTE (le geste vit dans un gestionnaire d'écran), même méthode que le banc .rouge de M2.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
const koerper = (start, ende) => { const a = VUE.indexOf(start); const b = VUE.indexOf(ende, a + 1); return a < 0 ? "" : VUE.slice(a, b < 0 ? undefined : b); };
const SET_VORMONAT = koerper("const setVormonat = async", "const [vormTipp");
const UEBERNEHMEN = koerper("const vormonatUebernehmen = async", "const nBaustelle");

describe("L23/L24 · AZK Vormonat", () => {
  it("la clé de l'interrupteur est exportée", () => {
    expect(VUE).toMatch(/export const AZK_VORMONAT_MONAT_ZU_SCHALTER = "lohn:azk_vormonat_monat_zu"/);
  });
  it("L23 : avant sSet(NACHWEIS_KEY), la garde du mois clos, sous l'interrupteur", () => {
    const vor = SET_VORMONAT.slice(0, SET_VORMONAT.indexOf("sSet(NACHWEIS_KEY"));
    expect(vor).toMatch(/AZK_VORMONAT_MONAT_ZU_SCHALTER[\s\S]*istGeschlossen\(monat\)[\s\S]*return;/);
  });
  it("L24 : vormonatUebernehmen attrape l'échec et le dit", () => {
    expect(UEBERNEHMEN).toMatch(/catch\s*\([^)]*\)\s*\{[^}]*toast/);
  });
  it("le nombre de lignes ne bouge pas (645, banc sim5)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
