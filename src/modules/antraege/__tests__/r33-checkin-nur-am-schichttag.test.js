// R3.3 — Check-in „Ich bin vor Ort“ wurde für jede Schicht der Woche
// angeboten: Montag für Freitag getippt = „pünktlich“ (−5 700 min) und der
// Freitagsknopf war weg; ein vergangener Tag erzeugte Tage an Verspätung.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { checkinTagFehler, CHECKIN_NUR_HEUTE } from "../logic.js";

describe("R3.3 Check-in nur am Tag der Schicht (Berliner Kalendertag)", () => {
  const heute = new Date("2026-10-27T05:00:00Z");          // Di 27.10., 06:00 Berlin
  it("heute ja, Freitag und gestern nein", () => {
    expect(checkinTagFehler(new Date(2026, 9, 27), heute)).toBe("");
    expect(checkinTagFehler(new Date(2026, 9, 30), heute)).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", heute)).toBe(CHECKIN_NUR_HEUTE);
  });
  it("kurz nach Mitternacht zählt der Berliner Tag, nicht der UTC-Tag", () => {
    expect(checkinTagFehler("2026-10-28", new Date("2026-10-27T23:30:00Z"))).toBe("");
  });
  it("der Knopf ist an anderen Tagen gesperrt und sagt warum", () => {
    const src = readFileSync(new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
    expect(src).toContain("const tagFehler = checkinTagFehler(s.dd, new Date(), { von: s.uhrzeit, bis: s.bis })");   // 11.11.2026 (X3) : même épingle, avec l'horaire de la Schicht
    // 23.12 (tête du Mitarbeiter) : trop tôt, un bouton gris à part porte la raison comme texte ; sinon le bouton d'arrivée, fermé les autres jours
    expect(src).toContain("{!done && frueh && <button className=\"checkin-btn no-print\" disabled ");
    expect(src).toContain("title={tt(frueh.text)}>{tt(frueh.text)}</button>}");
    expect(src).toContain("{!done && !frueh && <button className=\"checkin-btn no-print\" disabled={nurLesen || !!tagFehler}");
    expect(src).toContain("if (nurLesen || tagFehler) return; check(s);");
  });
});
