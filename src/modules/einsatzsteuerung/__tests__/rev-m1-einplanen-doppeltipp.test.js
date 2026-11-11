// ============================================================
//  Revue M1 (11.11.2026) · DOUBLE TAP — « ＋ einplanen » DU PLANUNGSASSISTENT.
//
//  MESURÉ AU NAVIGATEUR (vite local, ?dev=dispo, Wochenplan, Kasten ouvert,
//  Planungsassistent › Kandidaten (2)) :
//    · un clic sur « einplanen » de la 1re personne  → 3 lignes, elle seule posée ;
//    · un DOUBLE clic sur le même bouton             → 4 lignes : elle ET la
//      personne suivante. Le premier clic la planifie, la liste se redessine
//      sans elle, et le second clic tombe sur le bouton de la suivante, qui a
//      glissé sous le doigt. Personne n'a choisi la seconde.
//  Même risque sur « ✓ Übernehmen » des propositions.
//
//  LA GARDE est dans le GESTE du panneau, pas dans App.jsx : le second clic
//  vise un AUTRE bouton, aucune garde par bouton ne le voit. Après un geste
//  d'écriture, le panneau ignore les suivants pendant `TAP_SPERRE_MS`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tapSperre, TAP_SPERRE_MS } from "../tapSperre.js";

describe("tapSperre — un geste, pas deux, quand la liste glisse sous le doigt", () => {
  it("le second tap d'un double tap (≈ 120 ms) est ignoré, même sur un autre bouton", () => {
    const darf = tapSperre();
    expect(darf(1000)).toBe(true);
    expect(darf(1120)).toBe(false);
  });

  it("un geste délibéré après la fenêtre passe", () => {
    const darf = tapSperre();
    expect(darf(1000)).toBe(true);
    expect(darf(1000 + TAP_SPERRE_MS)).toBe(true);
  });

  it("la fenêtre couvre un double clic ordinaire sans gêner deux choix réfléchis", () => {
    expect(TAP_SPERRE_MS).toBeGreaterThanOrEqual(500);
    expect(TAP_SPERRE_MS).toBeLessThanOrEqual(1000);
  });

  it("chaque panneau a sa propre garde", () => {
    const a = tapSperre(), b = tapSperre();
    expect(a(1000)).toBe(true);
    expect(b(1010)).toBe(true);
  });

  it("AssistentPanel passe « einplanen » et « Übernehmen » par la même garde", () => {
    const src = readFileSync(new URL("../components/AssistentPanel.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const uebernehmen = \(v\) => \{ if \(!lesen && typeof onUebernehmen === "function" && darfTippen\(\)\) onUebernehmen\(v\); \};/);
    expect(src).toMatch(/onClick=\{\(\) => typeof onEinplanen === "function" && darfTippen\(\) && onEinplanen\(n\)\}/);
  });
});
