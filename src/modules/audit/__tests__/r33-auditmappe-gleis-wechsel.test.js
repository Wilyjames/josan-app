// ============================================================
//  R3.3 QM/Audit — die Gleissicherungs-Eingabe einer Audit-Mappe landete
//  beim Wechsel der Mappe in der ANDEREN Mappe.
//
//  Weg: der QM tippt in Mappe „Q3“ bei A-123 Posten ein (nicht gespeichert),
//  wählt oben Mappe „Q4“, die A-123 ebenfalls enthält (beim Wechsel öffnet
//  sich die erste Baustelle). Der Formular-Baustein trug nur
//  `key={k.aNummer}`: React behielt ihn, und weil er „berührt“ war, übernahm
//  er Q4s Stand NICHT — Q4 zeigte die Eingabe aus Q3, und „Speichern“
//  schrieb sie in Q4 (gleisSetzen mit Q4s id).
//
//  Die Liste der Baustellen trägt jetzt die Mappe als Schlüssel: ein
//  Mappenwechsel baut die Formulare neu, eine neue VERSION derselben Mappe
//  nicht (S093-1 bleibt gewahrt: die Formular-Clef bleibt `k.aNummer`).
//  Ohne DOM-Umgebung im Banc wird die Quelle gelesen.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/AuditMappe.jsx", import.meta.url), "utf8");

describe("R3.3 · Audit-Mappe — Wechsel der Mappe nimmt keine fremde Eingabe mit", () => {
  it("die Baustellen-Liste ist an die gewählte Mappe gebunden", () => {
    expect(SRC).toMatch(/<ul className="amp-baustellen" key=\{mappe\.id\}>/);
  });
  it("S093-1 bleibt: die Formular-Clef trägt keine Version", () => {
    expect(SRC).toMatch(/<GleisFormular key=\{k\.aNummer\}/);
    expect(SRC).not.toMatch(/key=\{[^}]*mappe\.version/);
  });
});
