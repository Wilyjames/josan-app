// AUDIT 10.11.2026 · LOHN m2 — le Grund « unter 8 h » se jugeait par Schicht (mindestGrund.js:39-46) :
// un jour 5 h + 4 h dont le Lohn-Manager décompte une Schicht à 4 h exigeait un motif, alors que le jour
// fait 9 h. Le plancher se juge par JOUR (mindestJeTag). ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mindestGrundPflicht, mindestGrundFehler } from "../mindestGrund.js";

describe("Lohn m2 · le motif sous 8 h se juge sur la journée", () => {
  it("① 4 h décomptées + 5 h d'une autre Schicht le même jour : aucun motif exigé", () => {
    expect(mindestGrundPflicht({ tag: "2026-11-12", minuten: 240, andereMinuten: 300 })).toBe(false);
    expect(mindestGrundFehler({ tag: "2026-11-12", minuten: 240, andereMinuten: 300, mindestGrund: "" })).toBe("");
  });
  it("② seule Schicht du jour à 4 h : le motif reste exigé (rien d'affaibli)", () => {
    expect(mindestGrundPflicht({ tag: "2026-11-12", minuten: 240 })).toBe(true);
    expect(mindestGrundPflicht({ tag: "2026-11-12", minuten: 240, andereMinuten: 120 })).toBe(true);
  });
  it("③ l'écran et la porte reçoivent les minutes des autres lignes du jour", () => {
    const Z = readFileSync(new URL("../../zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(Z.match(/andereMinuten: z\.andereMinutenTag \|\| 0/g).length).toBe(4);   // audit 12.11 FAUTE-lohn-01 : + le champ « Grund unter 8 h » (l.1617), oublié par Lohn m2 — les 3 d avant + celui-ci
    const R = readFileSync(new URL("../../zeitbefund/repository.js", import.meta.url), "utf8");
    expect(R.match(/mindestGrund, andereMinuten \}\)/g).length).toBe(2);
    const E = readFileSync(new URL("../../zeitbefund/zeiterfassung.js", import.meta.url), "utf8");
    expect(E).toContain("r.andereMinutenTag = (tagSumme.get(tagKey(r)) || 0) - minutenVonZeile(r);");
  });
});
