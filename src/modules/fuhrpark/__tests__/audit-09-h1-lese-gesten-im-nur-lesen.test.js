// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 09-H1 — NUR-LESE-ROLLEN : DER `<fieldset
//  disabled>` SPERRTE AUCH DIE LESE-GESTEN.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/09-fuhrpark-tuev.md, H1) : nur das
//  Postfach-Tab hatte den Ausweg `LeseKnopf` (n°406). „Welches Fahrzeug“
//  (Öffnen, Personen, km), 🕓 Historie, das Suchfeld der Führerscheine, 📮
//  Fahrzeugpostfach in der Zuordnung und 👁 Rechnung öffnen/ansehen waren
//  echte `<button>`/`<input>` — für Einsatzleitung, Kraftstoff und
//  Fahrgemeinschaft grau.
//
//  Die Regel bleibt die von n°406 : der Garde bleibt ganz, und eine Geste, die
//  nichts schreibt, ist kein Formular-Steuerelement mehr. Knöpfe werden
//  `LeseKnopf` ; Eingaben, die nur filtern oder rechnen, werden `LeseFeld`
//  (im Nur-Lesen ein `role="textbox"`, sonst das gewohnte `<input>`).
//  Wie n°406 hält der Banc die STRUKTUR (kein jsdom im Depot).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const zwischen = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));

describe("09-H1 · der Garde bleibt ganz", () => {
  it("fieldset disabled um {inhalt}, und kein Portal", () => {
    expect(src).toMatch(/<fieldset disabled[^>]*>\s*\{inhalt\}/);
    expect(src).not.toMatch(/createPortal/);
  });
});

describe("09-H1 · jede Lese-Geste ist kein Formular-Steuerelement", () => {
  it("„Welches Fahrzeug“ : Öffnen und Schließen sind LeseKnopf", () => {
    expect(src).toMatch(/<LeseKnopf className="btn-ghost sm" onClick=\{\(\) => setOffen\(true\)\}>/);
    expect(src).toMatch(/<LeseKnopf className="btn-ghost sm" onClick=\{\(\) => setOffen\(false\)\}>/);
    expect(src).not.toMatch(/<button[^\n]*setOffen\(/);
  });
  it("„Welches Fahrzeug“ : Personen und km sind LeseFeld", () => {
    expect(src).toMatch(/<LeseFeld[^>]*value=\{personen\}/);
    expect(src).toMatch(/<LeseFeld[^>]*value=\{km\}/);
  });
  it("🕓 Historie ist ein LeseKnopf", () => {
    expect(src).toMatch(/<LeseKnopf[^\n]*setHistorie\(/);
    expect(src).not.toMatch(/<button[^\n]*setHistorie\(/);
  });
  it("die Suche der Führerscheine ist ein LeseFeld", () => {
    // 09.11.2026 (LAUF 4, FUHRPARK-SUCHE, lot 2) : la recherche est alignée sur <ListenFilter>, qui
    // reçoit le MÊME échappement (`Eingabe={LeseFeld}`) ; le garde de la lecture seule tient toujours.
    expect(src).toMatch(/<ListenFilter[^>]*platzhalter=\{tt\("Mitarbeiter suchen …"\)\}[^>]*Eingabe=\{LeseFeld\}/);
    expect(src).not.toMatch(/<input[^>]*placeholder=\{tt\("Mitarbeiter suchen …"\)\}/);
  });
  it("📮 Fahrzeugpostfach in der Zuordnung ist ein LeseKnopf", () => {
    expect(src).toMatch(/<LeseKnopf[^\n]*setPostfach\(\{ f, artStart: null \}\)/);
  });
  it("👁 Rechnung öffnen / ansehen sind LeseKnopf", () => {
    expect(src).not.toMatch(/<button[^\n]*rechnungOeffnen\(/);
    expect((src.match(/<LeseKnopf[^\n]*rechnungOeffnen\(/g) || []).length).toBeGreaterThanOrEqual(2);
  });
});

describe("09-H1 · LeseFeld", () => {
  const feld = zwischen("function LeseFeld(", "\n}\n");
  it("im Nur-Lesen ein textbox ohne Formular-Element, sonst ein <input>", () => {
    expect(feld).toContain("NurLesenKontext");
    expect(feld).toContain('role="textbox"');
    expect(feld).toContain("contentEditable");
    expect(feld).toContain(`createElement("input"`);
  });
  it("der Garde liefert den Kontext", () => {
    expect(src).toMatch(/<NurLesenKontext\.Provider value=\{true\}>/);
  });
});
