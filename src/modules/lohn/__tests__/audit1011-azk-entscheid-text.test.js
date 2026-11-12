// ============================================================
//  AUDIT 10.11.2026 · LOHN M3 — le texte de l'AZK-Entscheid annonçait
//  « Aufbau wird im Folgemonat ausgezahlt » pour tous les mois. Règle réelle
//  (le propriétaire 09.11, ①) : dès 12.2026, vortragen par défaut ; auszahlen si réglé
//  ainsi pour le MA. ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { azkVorschlagText, AZK_VORSCHLAG_VORTRAGEN, AZK_VORSCHLAG_ALT } from "../azkMonatsentscheidRegel.js";

describe("Lohn M3 · l'AZK-Entscheid dit la règle qui s'applique", () => {
  it("① Aufbau de novembre (Folgemonat décembre) : vortragen par défaut, auszahlen si réglé pour le MA", () => {
    expect(azkVorschlagText({}, "2026-11")).toBe(AZK_VORSCHLAG_VORTRAGEN);
    expect(AZK_VORSCHLAG_VORTRAGEN).toMatch(/bleibt im AZK-Konto \(vortragen\)/);
    expect(AZK_VORSCHLAG_VORTRAGEN).toMatch(/„Auszahlen“ eingestellt/);
    expect(azkVorschlagText({}, "2027-03")).toBe(AZK_VORSCHLAG_VORTRAGEN);
  });
  it("② avant la règle (Aufbau d'octobre payé en novembre) : l'ancien texte, juste pour ce mois-là", () => {
    expect(azkVorschlagText({}, "2026-10")).toBe(AZK_VORSCHLAG_ALT);
  });
  it("③ l'écran lit la règle, plus un texte figé", () => {
    const C = readFileSync(new URL("../components/AzkMonatsentscheid.jsx", import.meta.url), "utf8");
    expect(C).toContain("{tt(azkVorschlagText(sd, monat))}");
    expect(C).not.toContain("Aufbau wird im Folgemonat ausgezahlt");
  });
});
