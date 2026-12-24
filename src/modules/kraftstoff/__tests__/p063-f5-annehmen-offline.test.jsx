// ============================================================
//  P063-F5 (parcours 063, routé par M1.r16c) — « ✓ Angenommen » annoncé
//  HORS LIGNE alors que rien n'est parti. Attendu : hors ligne, la quittance
//  dit « Offline gespeichert … » et la carte reste ouverte jusqu'au vrai
//  retour du serveur ; en ligne, rien ne change. Aucun montant touché.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { freigabeQuittung } from "../freigabeQuittung.js";

const r = { betragFreigegeben: 12.5, aufrechnung: 0, auszahlung: 12.5 };

describe("P063-F5 · la quittance de la Freigabe hors ligne", () => {
  it("hors ligne : pas de « Angenommen », la carte reste ouverte", () => {
    const q = freigabeQuittung(r, { offline: true });
    expect(q.text).not.toMatch(/Angenommen/);
    expect(q.text).toMatch(/^⏳ Offline gespeichert — wird gesendet, sobald Netz da ist — 12,50/);
    expect(q.schliessen).toBe(false);
  });
  it("en ligne : « ✓ Angenommen — montant », la carte se ferme", () => {
    const q = freigabeQuittung(r, { offline: false });
    expect(q.text).toMatch(/^✓ Angenommen — 12,50/);
    expect(q.schliessen).toBe(true);
  });
  it("Aufrechnung dite comme avant", () => {
    expect(freigabeQuittung({ betragFreigegeben: 20, aufrechnung: 5, auszahlung: 15 }, { offline: false }).text)
      .toMatch(/Aufrechnung 5,00.*→ gesendet 15,00/);
  });
  it("l'écran passe par la quittance et ferme au vrai retour", () => {
    const s = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/freigabeQuittung\(r, \{ offline: istOffline\(\), wartet: fuelreqWartet\(\), tt \}\)/);
    expect(s).toMatch(/if \(quittiert\) setModus\(null\); setBusy\(false\); \} finally \{ laeuftRef\.current = false; \}/);
  });
});
