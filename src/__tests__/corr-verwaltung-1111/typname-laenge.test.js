// ============================================================
//  CORRECTIFS VERWALTUNG (11.11.2026) · 046-4 — LE NOM D'UN DOKUMENTTYP A UNE
//  BORNE À LA SAISIE (120 signes). Un nom sans fin cassait le registre entier
//  (banc navigateur ②). Un nom DÉJÀ enregistré plus long reste modifiable
//  tant qu'on ne le change pas (donnée ancienne : aucun type n'est condamné).
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumentTypFehler } from "../../modules/verwaltung/logic.js";

const typ = (name, id) => ({ id, name, kategorie: "sonstiges" });

describe("046-4 · Länge des Dokumenttyp-Namens", () => {
  it("121 Zeichen, neuer Typ : abgelehnt, auf Deutsch", () => {
    expect(dokumentTypFehler(typ("x".repeat(121)), [])).toBe("Name ist zu lang (höchstens 120 Zeichen)");
  });
  it("120 Zeichen : angenommen ; Leerzeichen am Rand zählen nicht", () => {
    expect(dokumentTypFehler(typ("x".repeat(120)), [])).toBeNull();
    expect(dokumentTypFehler(typ("  " + "x".repeat(120) + "  "), [])).toBeNull();
  });
  it("ein schon gespeicherter langer Name bleibt bearbeitbar, solange er nicht geändert wird", () => {
    const alt = typ("y".repeat(200), "t-alt");
    expect(dokumentTypFehler({ ...alt, warnungTage: [60] }, [alt])).toBeNull();
    expect(dokumentTypFehler({ ...alt, name: "y".repeat(201) }, [alt])).toBe("Name ist zu lang (höchstens 120 Zeichen)");
    expect(dokumentTypFehler({ ...alt, name: "kurz" }, [alt])).toBeNull();
  });
  it("die alten Regeln stehen : leer, Dublette", () => {
    expect(dokumentTypFehler(typ(""), [])).toBe("Name ist Pflicht");
    expect(dokumentTypFehler(typ("Schein"), [typ("schein", "a")])).toBe("Dokumenttyp bereits vorhanden");
  });
});
