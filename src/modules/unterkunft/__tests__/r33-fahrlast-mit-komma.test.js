// ============================================================
//  R33 · UNTERKUNFT — « FAHRBELASTUNG 469.2 KM ».
//
//  Rolle Unterkunft, Ansicht Entscheidung, Fall-Karte « Fahrbelastung »
//  (Browser-Probe Etappe 3) : km und Stunden standen mit Dezimalpunkt neben
//  Beträgen mit Komma (« 24,87 € »). Dieselbe Klasse wie die Prozentzahl der
//  Dringlichkeit (Entscheid e).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../components/UnterkunftEntscheidung.jsx", import.meta.url), "utf8");
const karte = src.slice(src.indexOf('data-anker="unterkunft-entscheidung.fall.fahrlast"'), src.indexOf('data-anker="unterkunft-entscheidung.fall.fahrlast"') + 1600);

describe("R33 — die Fahrbelastung spricht deutsch", () => {
  it("jede km- und Stunden-Zahl der Karte geht durch das Komma", () => {
    for (const feld of ["taeglichKm", "mitUnterkunftKm", "taeglichStunden", "mitUnterkunftStunden"])
      expect(karte, feld).toContain(`deZahl(last.${feld})`);
    expect(karte).not.toMatch(/\$\{last\.(taeglich|mitUnterkunft)(Km|Stunden)\}/);
  });
  it("das Komma ersetzt den Punkt", () => {
    const deZahl = eval(src.match(/const deZahl = (\(n\) => [^;]+);/)[1]);
    expect(deZahl(469.2)).toBe("469,2");
    expect(deZahl(156)).toBe("156");
  });
});
