// ============================================================
//  M1.ba-02 · BA07-F6 (relevé par M1.ba-07, 11.11.2026) — LE BANDEAU
//  « UNVOLLSTÄNDIG GEZÄHLT » MONTRAIT LA CLÉ BRUTE.
//  Vu chez chefin, master et qm, à 390 et 1440 px :
//  « Unvollständig gezählt — mindestens eine Quelle schweigt: dokumente ».
//  « dokumente » est la clé interne de l'écran (`ziel`), pas un mot pour l'homme.
//  Attendu : le bandeau nomme la source par le libellé de son menu
//  (`ANSICHT_LABEL`, la seule source des libellés de vue), traduit.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import * as Q from "../quelleLabel.js";

describe("BA07-F6 · la source muette se nomme comme son menu", () => {
  it("dokumente → « Dokumente & Scheine », jamais la clé", () => {
    expect(typeof Q.quellenSchweigenText).toBe("function");
    const t = Q.quellenSchweigenText(["dokumente"]);
    expect(t).toContain("Dokumente & Scheine");
    expect(t).not.toMatch(/: dokumente\b/);
  });
  it("plusieurs sources, dans l'ordre, séparées par une virgule", () => {
    expect(Q.quellenSchweigenText(["ln", "lohnmonat"])).toContain("Leistungsnachweise, Lohn-Monat");
  });
  it("Zeuge : une clé inconnue garde au moins une majuscule, rien ne casse", () => {
    expect(Q.quellenSchweigenText(["xyzneu"])).toContain("Xyzneu");
    expect(Q.quellenSchweigenText([])).toBe("");
  });
  it("le bandeau d'Entscheidungsfeld passe par ce texte, plus par join brut", () => {
    const src = fs.readFileSync(new URL("../components/Entscheidungsfeld.jsx", import.meta.url), "utf8");
    expect(src).toContain("quellenSchweigenText(unvollstaendig)");
    expect(src).not.toContain("unvollstaendig.join(");
  });
  // P24 (T40) : le nouveau libellé n'est servi que sous Schalter EIN ; AUS (Standard) = texte d'hier.
  it("P24 · AUS : la clé brute reste, texte d'hier mot pour mot", () => {
    expect(Q.QUELLE_LABEL_SCHALTER).toBe("entscheidungen:quelle_label");
    expect(Q.quellenRohText(["dokumente"])).toBe("Unvollständig gezählt — mindestens eine Quelle schweigt: dokumente");
    expect(Q.quellenRohText(["ln", "lohnmonat"])).toBe("Unvollständig gezählt — mindestens eine Quelle schweigt: ln, lohnmonat");
  });
  it("P24 · le bandeau choisit par schalterAn(QUELLE_LABEL_SCHALTER), dans un try → AUS", () => {
    const src = fs.readFileSync(new URL("../components/Entscheidungsfeld.jsx", import.meta.url), "utf8");
    expect(src).toContain("try { return schalterAn(QUELLE_LABEL_SCHALTER); } catch { return false; }");
    expect(src).toContain("? quellenSchweigenText(unvollstaendig) : quellenRohText(unvollstaendig)");
  });
});
