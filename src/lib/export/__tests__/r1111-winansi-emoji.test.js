// Revue 11.11 (A.l-pdf) · FAUTE : un pictogramme dans un titre ou une cellule
// (« ⚠️ Achtung », « 👷‍♂️ Kolonne ») sortait en rafale de « ? » (« ?? Achtung »,
// « ???? Kolonne ») : le sélecteur de variante, le liant (ZWJ) et l'espace de
// largeur nulle comptaient chacun pour un signe perdu. Règle (R34, prolongée) :
// un « ? » dit qu'une LETTRE manque ; un signe invisible ou un pictogramme n'en
// est pas une — il tombe, sauf s'il était TOUT le texte (alors « ? » : la cellule
// ne se vide pas en silence). Les coches et alertes gardent une forme ASCII.
import { describe, it, expect } from "vitest";
import { winAnsiText } from "../winansi.js";

describe("winAnsiText · pictogrammes et signes invisibles", () => {
  it("un pictogramme devant un mot tombe sans laisser de « ? » ni d'espace en tête", () => {
    expect(winAnsiText("👷‍♂️ Kolonne Süd")).toBe("Kolonne Süd");
    expect(winAnsiText("Kolonne 🚧 Süd")).toBe("Kolonne Süd");
    expect(winAnsiText("Fertig 🎉")).toBe("Fertig");
  });
  it("alerte et coches : forme ASCII, pas de « ? »", () => {
    expect(winAnsiText("⚠️ Achtung")).toBe("! Achtung");
    expect(winAnsiText("✅ bestätigt")).toBe("v bestätigt");
    expect(winAnsiText("❌")).toBe("x");
  });
  it("signes invisibles : ils tombent, le mot reste entier", () => {
    expect(winAnsiText("Gleis​bau")).toBe("Gleisbau");
    expect(winAnsiText("﻿Name")).toBe("Name");
    expect(winAnsiText("12 345 €")).toBe("12 345 €");
  });
  it("un texte fait d'un seul pictogramme inconnu ne se vide pas : « ? »", () => {
    expect(winAnsiText("🚧")).toBe("?");
    expect(winAnsiText("🚧🚧")).toBe("?");
  });
  it("la règle R34 des lettres ne bouge pas", () => {
    expect(winAnsiText("Kılıç Şahin")).toBe("Kiliç Sahin");
    expect(winAnsiText("Łukasz → Müller 12 €")).toBe("Lukasz -> Müller 12 €");
    expect(winAnsiText("日本")).toBe("??");
    expect(winAnsiText("Größe „x“ – 5 ‰")).toBe("Größe „x“ – 5 ‰");
    expect(winAnsiText(null)).toBe(null);
  });
});
