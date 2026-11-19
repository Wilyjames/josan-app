// AUDIT 10.11.2026 · ÉCRANS m1 — Monat & Statistik : les flèches de mois ‹ › grisées sans motif (un seul mois de
// données). Règle du FIX-BRIEF : un bouton disabled porte un title qui dit pourquoi. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { quellen } from "./_quelle.js";

// 5C-R2 (train 41, T36 W2) : MonatView est sorti d'App.jsx vers modules/statistik/MonatView.jsx — RÉÉCRITURE DÉCLARÉE : on lit App.jsx ET les écrans sortis (quellen()), mêmes expects, même nombre.
const A = quellen().join("\n");
const zahl = (n) => A.split(n).length - 1;

describe("Écrans m1 · une flèche de mois grisée dit pourquoi", () => {
  it("① la flèche gauche : « Kein früherer Monat mit Daten » (title et aria-label, dans les deux barres)", () => {
    expect(zahl('title={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")}')).toBe(2);
    expect(zahl('aria-label={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")}')).toBe(2);
  });
  it("② la flèche droite : « Kein späterer Monat mit Daten »", () => {
    expect(zahl('title={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")}')).toBe(2);
    expect(zahl('aria-label={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")}')).toBe(2);
  });
  it("③ plus aucune flèche de mois muette", () => {
    expect(A).not.toContain("monthLabel(months[mi-1]):undefined");
    expect(A).not.toContain("monthLabel(months[mi+1]):undefined");
  });
});
