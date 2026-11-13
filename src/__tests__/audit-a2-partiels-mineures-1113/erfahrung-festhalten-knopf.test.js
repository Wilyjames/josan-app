// FAUTE-A2-partiels-31 (audit 13.11, mineure) — « Lehre festhalten » éteint (avec sa raison) tant que le formulaire
// dit lui-même qu'il manque le Geltungsbereich ou la Quelle. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as F from "../../modules/erfahrung/festhalten.js";

const Q = [{ verlaufId: "v1", am: "2026-11-01" }];

describe("FAUTE-A2-partiels-31 · bouton « Lehre festhalten »", () => {
  it("sans Geltungsbereich : une raison", () => {
    expect(F.festhaltenFehlt).toBeTypeOf("function");
    expect(F.festhaltenFehlt({ dims: ["kunde"], geltung: {}, kontext: { kunde: "K" }, kandidaten: Q })).toMatch(/Geltungsbereich/);
    expect(F.festhaltenFehlt({ dims: [], geltung: {}, kontext: {}, kandidaten: Q })).toMatch(/Geltungsbereich/);
  });
  it("sans Quelle (aucune ou toutes abgewählt) : une raison", () => {
    expect(F.festhaltenFehlt({ dims: ["kunde"], geltung: { kunde: true }, kontext: { kunde: "K" }, kandidaten: [] })).toMatch(/Quelle/);
    const s = F.quelleSchluessel(Q[0], 0);
    expect(F.festhaltenFehlt({ dims: ["kunde"], geltung: { kunde: true }, kontext: { kunde: "K" }, kandidaten: Q, abgewaehlt: { [s]: true } })).toMatch(/Quelle/);
  });
  it("témoin : tout est là → null", () => {
    expect(F.festhaltenFehlt({ dims: ["kunde"], geltung: { kunde: true }, kontext: { kunde: "K" }, kandidaten: Q })).toBeNull();
  });
  it("le bouton lit festhaltenFehlt (disabled et title)", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/erfahrung/components/ErfahrungAbschnitt.jsx"), "utf8");
    expect(d).toContain('disabled={laeuft || !!festhaltenFehlt({ dims, geltung, kontext, kandidaten, abgewaehlt })}');
  });
});
