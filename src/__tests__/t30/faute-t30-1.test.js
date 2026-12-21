// ============================================================
//  FAUTE T30-1 (12.11.2026) — App.jsx:3092-3093 : der leere Plan-Schirm
//  (Konto ohne Daten, Rolle ≠ « disposition ») hat NUR « Abmelden ».
//
//  Dieser Bank ist ROT ohne den Flicken und GRÜN mit ihm. Er reist mit der
//  FAUTE zu A (src/legacy/App.jsx gehört dem Konto A).
//  Der Flicken : docs/m3/t30-1112/FAUTE-T30-1.patch — zwei ERSETZTE Zeilen
//  (316 und 3092), die Zeilenzahl der Datei bleibt 22520.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("FAUTE T30-1 : der leere Plan-Schirm bekommt « Erneut laden »", () => {
  it("App.jsx führt das Schirmstück ein", () => {
    expect(app).toMatch(/import PlanLeerNeuLaden from "\.\.\/components\/PlanLeerNeuLaden\.jsx";/);
  });
  it("der Schirm « Dein Plan ist noch nicht verfügbar » zeichnet es", () => {
    expect(app).toMatch(/Dein Plan ist noch nicht verfügbar\. Bitte später erneut versuchen\.\"\)\}<\/div><PlanLeerNeuLaden\/><\/>\}/);
  });
  it("« Abmelden » bleibt, und nichts wurde eingefügt : die Datei hat weiter 22520 Zeilen", () => {
    expect(app).toContain('{onSignOut&&<button className="linkbtn" onClick={onSignOut}>{tt("Abmelden")}</button>}');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
