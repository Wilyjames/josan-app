// ============================================================
//  K1-BAU-KERN-N · KERN N2 (31.10.2026, Auflage K1-PRÜFER-R39 N2)
//  — DAS KERN-RUNBOOK docs/schalter/umzug-kern.md KENNT (D), 161900 UND N1.
//   (r1) (D) : Marke kv_zeilen_fremd und Prüfzeile *blob sind beschrieben
//   (r2) Rücksprung-Kette beginnt bei 161950, dann 161900, dann 161800 … (Reihenfolge im Text)
//   (r3) EIN-Regel « alle aktiven Sitzungen ≥ r363.6 » steht ausdrücklich da ; (D) ergänzt sie,
//        ersetzt sie erst nach Entscheid Deploy, wenn alle Wächter-Gesten *blob senden (D8 e0cc7f4677)
//   (r4) N1 : Prüfzeile « keine ungültigen Muster » vor EIN
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RB = fs.readFileSync(path.join(process.cwd(), "docs", "schalter", "umzug-kern.md"), "utf8");
const abschnitt = (titel) => {
  const i = RB.indexOf(titel);
  if (i < 0) return "";
  const j = RB.indexOf("\n## ", i + titel.length);
  return RB.slice(i, j < 0 ? RB.length : j);
};

describe("KERN-Runbook (R39 N2)", () => {
  it("(r1) (D) : kv_zeilen_fremd und die Prüfzeile *blob sind beschrieben", () => {
    expect(RB).toContain("kv_zeilen_fremd");
    expect(RB).toContain("*blob");
    expect(RB).toContain("20261031161900");
  });

  it("(r2) die Rücksprung-Kette beginnt bei 161950, dann 161900, dann 161800, 161700, 161600", () => {
    const r = abschnitt("## 3. Rücksprung");
    const pos = ["- 161950", "- 161900", "- 161800", "- 161700", "- 161600"].map((m) => r.indexOf(m));
    expect(pos.every((p) => p >= 0), JSON.stringify(pos)).toBe(true);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    expect(r).toMatch(/beginnt bei 161950/);
  });

  it("(r3) EIN erst, wenn alle aktiven Sitzungen ≥ r363.6 ; (D) ergänzt, ersetzt erst nach Entscheid Deploy", () => {
    const v = abschnitt("## 2. Vor dem Einschalten");
    expect(v).toMatch(/EIN erst, wenn alle aktiven Sitzungen ≥ r363\.6/);
    expect(v).toMatch(/\(D\) ergänzt diese Regel, ersetzt sie aber nicht/);
    expect(v).toMatch(/Entscheid von Deploy/);
    expect(v).toContain("e0cc7f4677");
  });

  it("(r4) N1 : vor EIN keine ungültigen Muster (kv_zeilen_muster_gueltig, CHECK)", () => {
    const v = abschnitt("## 2. Vor dem Einschalten");
    expect(v).toContain("kv_zeilen_muster_gueltig(muster)");
    expect(v).toContain("kv_zeilen_domaenen_muster_gueltig");
    expect(v).toContain("20261031161950");
  });
});
