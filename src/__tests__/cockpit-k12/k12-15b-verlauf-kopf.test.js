// ============================================================
//  COCKPIT-TEST · K3-COCKPIT-12 · 30.10.2026 — K12.15b.
//  Beschreibung S. 12 : « Eine Richtigstellung ergänzt die Geschichte, statt
//  die ursprüngliche Entscheidung unsichtbar umzuschreiben. » Am Schirm stand
//  « Nur Lesen: ein Verlauf wird nie korrigiert. », und jede Zeile darunter
//  bietet « Diese Eintragung richtigstellen » an. ROT ohne den Fix.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("K12.15b · der Verlauf-Kopf widerspricht der Richtigstellung nicht", () => {
  it("der Kopftext sagt nicht « nie korrigiert », sondern dass die Richtigstellung ergänzt", () => {
    const src = readFileSync("src/modules/verlauf/components/VerlaufView.jsx", "utf8");
    expect(src).toMatch(/Diese Eintragung richtigstellen/);
    expect(src).not.toMatch(/ein Verlauf wird nie korrigiert/);
    expect(src).toMatch(/eine Richtigstellung kommt als neue Zeile dazu/);
  });
});
