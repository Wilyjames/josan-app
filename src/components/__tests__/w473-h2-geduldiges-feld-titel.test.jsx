// ============================================================
//  WORTLAUT 473, LOT H2 (08.10.2026) — UN CHAMP FERMÉ DIT POURQUOI.
//  Mesuré au navigateur (recette kunden-r3) : GeduldigesFeld fermé annonçait
//  « Wird geprüft, wenn das Feld verlassen wird » et écrasait le motif du droit
//  que l'hôte lui passait. Fermé, il garde le title de l'hôte ; ouvert, il dit
//  quand il jugera ; refusé, il dit son refus.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GeduldigesFeld from "../GeduldigesFeld.jsx";

const rendu = (p) => renderToStaticMarkup(createElement(GeduldigesFeld, { value: "", onCommit: () => {}, ...p }));

describe("GeduldigesFeld · le title d'un champ fermé", () => {
  it("fermé, il porte le motif de l'hôte", () => {
    const html = rendu({ disabled: true, title: "Keine Berechtigung: nur die Verwaltung" });
    expect(html).toContain("Keine Berechtigung: nur die Verwaltung");
    expect(html).not.toContain("Wird geprüft, wenn das Feld verlassen wird");
  });
  it("ouvert, il annonce quand il jugera", () => {
    expect(rendu({})).toContain("Wird geprüft, wenn das Feld verlassen wird");
  });
  it("refusé, il dit son refus avant tout", () => {
    const html = rendu({ refusAussen: "Format falsch", disabled: true, title: "x" });
    expect(html).toContain("Format falsch");
  });
});
