// 09.10.2026 · Stammdaten : rechercher un Mitarbeiter dans la liste.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maPasst, suchFalten } from "../maSuche.js";

const HONNORE = { name: "Honnore Nzoupet Kaptuemen", email: "h.nzoupet@example.org", tel: "+49 151 2345 678", start: "Mannheim" };
const DYLAN = { name: "Dylan Rühl", email: "", tel: "", start: "Frankfurt am Main" };

describe("Stammdaten · la recherche d'un Mitarbeiter", () => {
  it("une recherche vide laisse passer tout le monde", () => {
    expect(maPasst(HONNORE, "")).toBe(true);
    expect(maPasst(HONNORE, "   ")).toBe(true);
  });

  it("le début d'un mot, dans n'importe quel ordre, sans majuscules", () => {
    expect(maPasst(HONNORE, "nzou")).toBe(true);
    expect(maPasst(HONNORE, "Nzoupet hon")).toBe(true);
    expect(maPasst(HONNORE, "kapt honn")).toBe(true);
    expect(maPasst(HONNORE, "zoupet")).toBe(false);
    expect(maPasst(HONNORE, "nzoupet dylan")).toBe(false);
  });

  it("les accents et le ß ne comptent pas", () => {
    expect(maPasst(DYLAN, "ruhl")).toBe(true);
    expect(maPasst(DYLAN, "RÜHL")).toBe(true);
    expect(suchFalten("Straße")).toBe("strasse");
  });

  it("l'e-mail, le point de départ et le téléphone se cherchent aussi", () => {
    expect(maPasst(HONNORE, "h.nzoupet")).toBe(true);
    expect(maPasst(HONNORE, "mannh")).toBe(true);
    expect(maPasst(HONNORE, "1512345")).toBe(true);
    expect(maPasst(DYLAN, "1512345")).toBe(false);
  });

  it("une fiche absente ne répond jamais à une recherche", () => {
    expect(maPasst(null, "x")).toBe(false);
  });

  it("l'écran Stammdaten filtre sa table SANS déplacer l'index de la ligne", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/sd\.mitarbeiter\.map\(\(m,i\)=>!maPasst\(m,maSuche\)\?null:/);
    expect(app).toMatch(/data-anker="stammdaten\.mitarbeiter-suche"/);
  });

  it("« même dans l'Einladung » : les Zugänge de TEAM & ROLLEN se cherchent par e-mail et par rôle", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/data-anker="konto\.zugang-suche"/);
    expect(app).toMatch(/const kontoPasst=\(p\)=>maPasst\(\{email:p\.email,name:droleListe\(p\)/);
    expect(app).toMatch(/roleKontenGefiltert\.map\(p=>/);
    // Le rôle se cherche par son libellé : « einsatz » trouve un Einsatzleiter.
    expect(maPasst({ email: "chef@example.org", name: "Einsatzleitung Lohnbuchhaltung" }, "einsatz")).toBe(true);
    expect(maPasst({ email: "chef@example.org", name: "Einsatzleitung" }, "lohn")).toBe(false);
  });
});
