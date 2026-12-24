// ressourcen:platz_1223 im Fuhrpark : am Telefon wird kein Fahrzeug, kein Führerschein, kein TÜV-Termin und kein ADAC zugeklappt (Chef, 24.12.). Nur Erklärungen stehen zu, unten.
import { it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
it("kein « Kurz » im Fuhrpark", () => {
  const ort = "src/modules/fuhrpark/components/", l = readdirSync(ort).filter((f) => f.endsWith(".jsx")); expect(l).toContain("FuhrparkBereich.jsx");
  for (const f of l) expect(readFileSync(ort + f, "utf8"), f).not.toMatch(/<Kurz[\s>]|import \{[^}]*\bKurz\b/);
});
