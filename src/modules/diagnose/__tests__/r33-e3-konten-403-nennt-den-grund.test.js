// ============================================================
//  r33 · Etappe 3 (Koordination, Punkt 5) — System-Health nennt den Grund,
//  wenn admin-accounts die Konten-Liste verweigert.
//
//  Vorher : 403 → `konten` null → „Nicht geprüft (keine Daten geladen)“ für
//  Empfänger und Rollen, ohne Grund. Wer die Seite las, konnte nicht
//  unterscheiden : Recht fehlt, Funktion nicht deployt, Netz weg.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kontenLeseHinweis } from "../sammler.js";

describe("kontenLeseHinweis", () => {
  it("403 : keine Berechtigung, mit Quelle und den betroffenen Prüfungen", () => {
    const t = kontenLeseHinweis({ context: { status: 403 } });
    expect(t).toContain("Keine Berechtigung für die Konten-Liste");
    expect(t).toContain("HTTP 403");
    expect(t).toContain("admin-accounts");
    expect(t).toMatch(/Empfänger.*Rollen.*nicht geprüft/);
  });
  it("kein Netz : sagt das, nicht „Berechtigung“", () => {
    const t = kontenLeseHinweis({ status: 0 });
    expect(t).toContain("keine Verbindung");
    expect(t).not.toContain("Berechtigung");
  });
  it("anderer Status : die Phrase der Kontenfehler-Regel", () => {
    expect(kontenLeseHinweis({ status: 500 })).toContain("HTTP 500");
  });
  it("Liste gelesen : kein Hinweis", () => {
    expect(kontenLeseHinweis(null, { profiles: [] })).toBe(null);
  });
});

describe("die Ansicht zeigt ihn", () => {
  const V = readFileSync(new URL("../components/DiagnoseView.jsx", import.meta.url), "utf8");
  it("Antwort und Fehler setzen den Grund ; die Prüfungen zeigen ihn", () => {
    expect(V).toContain("setKontenGrund(kontenLeseHinweis(error, data));");
    expect(V).toContain("kontenGrund={kontenGrund}");
    expect(V).toContain('data-testid="dg-konten-grund"');
  });
});
