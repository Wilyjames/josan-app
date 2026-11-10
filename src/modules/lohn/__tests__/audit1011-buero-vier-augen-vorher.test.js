// AUDIT 10.11.2026 · LOHN m5 — Büro « Validieren » par la même personne : seulement un toast après le clic.
// Le bouton est grisé avec le motif de la porte (vierAugenFehler). ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { vierAugenFehler, VIER_AUGEN_TEXT } from "../buero.js";

describe("Lohn m5 · les quatre yeux se disent avant le clic", () => {
  it("① la règle : l'auteur ne valide pas sa propre ligne, un second oui", () => {
    expect(vierAugenFehler({ akteur: "Lena Lohn" }, "Lena Lohn")).toBe(VIER_AUGEN_TEXT);
    expect(vierAugenFehler({ akteur: "Lena Lohn" }, "Gerd GF")).toBe(null);
  });
  it("② le bouton « Validieren » lit la même règle : grisé, avec le motif", () => {
    const B = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");
    expect(B).toContain('data-anker="lohn.buero.pruefen" data-buero-key={e.id} data-ma={e.maId} data-datum={e.datum} disabled={!!vierAugenFehler(e, wer)} title={vierAugenFehler(e, wer) ? tt(VIER_AUGEN_TEXT) : undefined}');
  });
});
