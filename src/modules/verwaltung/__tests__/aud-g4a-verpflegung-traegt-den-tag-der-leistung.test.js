// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D17-002.
//  « La Verpflegung est datée du jour de SAISIE, pas de la semaine affichée :
//  le coût change de KW » (simulation, ANOMALIEN « Kosten » : Verpflegung de la
//  KW 46 saisie le 16.11, datée du 16.11, KW 47 ; Rentabilität KW 46 ne la
//  montre pas). Et `betrag >= 0` acceptait une Verpflegung à 0,00 €.
//  Attendu : le jour de la prestation se choisit et part avec la position ;
//  0 € est refusé, au panneau comme à la porte (`kostenFehler`).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { verpflegungFehler, kostenFehler } from "../logic.js";

const SRC = readFileSync(fileURLToPath(new URL("../components/VerwaltungBereich.jsx", import.meta.url)), "utf8");
const vpfSpeichern = SRC.slice(SRC.indexOf("const vpfSpeichern"), SRC.indexOf("const summe = kostenSumme"));

describe("AUD-D17-002 · la Verpflegung porte le jour de la prestation", () => {
  it("0,00 € est refusé, au panneau et à la porte", () => {
    expect(verpflegungFehler({ betrag: 0, datum: "2026-11-11" })).toMatch(/größer als 0/);
    expect(kostenFehler({ kategorie: "verpflegung", betrag: 0, verteilungsregel: "direkt" })).toMatch(/größer als 0/);
    expect(kostenFehler({ kategorie: "verpflegung", betrag: 12.5, verteilungsregel: "direkt" })).toBe(null);
    // les autres catégories gardent leur règle (0 € reste permis, p. ex. une correction)
    expect(kostenFehler({ kategorie: "steuern", betrag: 0 })).toBe(null);
  });

  it("sans jour de prestation, rien ne s'enregistre", () => {
    expect(verpflegungFehler({ betrag: 40, datum: "" })).toMatch(/Datum der Verpflegung/);
    expect(verpflegungFehler({ betrag: 40, datum: "2026-11-11" })).toBe(null);
  });

  it("le panneau envoie le jour CHOISI, plus jamais `heuteIso()`", () => {
    expect(vpfSpeichern).toContain("datum: vpfDatum");
    expect(vpfSpeichern).not.toMatch(/datum:\s*heuteIso\(\)/);
    expect(vpfSpeichern).toContain("verpflegungFehler({ betrag, datum: vpfDatum })");
    expect(SRC).toMatch(/<DatumFeld className="inp" aria-label=\{tt\("Datum der Verpflegung"\)\} value=\{vpfDatum\}/);
  });
});
