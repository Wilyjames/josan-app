// C2-ROLLEN16 · 23.12.2026 — was nicht gelesen ist, steht mit seinem Namen da, nicht mit dem Schlüssel.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server"; import { createElement as h } from "react";
import { deckungFehltText, quellenNamen } from "../quellenNamen.js";
import DatencenterDossiers from "../components/DatencenterDossiers.jsx";

describe("nicht gelesene Quellen", () => {
  it("heißen wie im Haus", () => {
    expect(quellenNamen(["state:verwaltung", "weeks", "app:stammdaten"])).toBe("Verwaltung, Wochenplan, Stammdaten");
    expect(quellenNamen(["state:gibt_es_nicht_xyz"])).toBe("Weitere Daten"); expect(quellenNamen(null)).toBe("");
    expect(deckungFehltText(["state:verwaltung"])).toBe("Nicht gemessen, weil nicht gelesen: Verwaltung."); expect(deckungFehltText([])).toBeNull();
  });
  it("am Bildschirm steht kein Schlüssel", () => {
    const html = renderToStaticMarkup(h(DatencenterDossiers, { dossiers: { gruppen: [], ohneZeiger: [], systemErzeugt: [], deckungGemessen: false, fehlendeQuellen: ["state:verwaltung"] }, onFiche: () => {} }));
    expect(html).toContain("Verwaltung"); expect(html).not.toContain("state:");
  });
});
