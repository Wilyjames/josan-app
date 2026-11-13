// ============================================================
//  AUDIT MÉTIER 12.11.2026 · FAUTE-lohn-01 (M1.ba-17) — BANC ROUGE, ne corrige rien.
//  Zeiterfassung, décompte d'une Schicht par le Lohn : le champ « Grund unter dem 8-h-Minimum »
//  est AFFICHÉ selon `mindestGrundPflicht` SANS les minutes des autres Schichten du jour
//  (Zeiterfassung.jsx, rendu du champ), alors que le blocage du bouton (`mindestGrundFehler`, même
//  écran) et la porte (`zeitbefundRepository.abrechnungSetzen` → `mindestGrundPruefen`) passent
//  `andereMinuten`. Le commit « audit 10.11 Lohn-m2 » a corrigé la porte et le bouton, pas le champ.
//  Geste : un homme a deux Schichten le même jour (6 h + 4 h). Le Lohn décompte la seconde à 3 h.
//  Obtenu : le champ et son texte « ohne sie würde der Tag auf 8 h aufgestockt » apparaissent.
//  Attendu : rien (9 h ce jour-là : pas de plancher, pas de Grund).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mindestGrundPflicht, MINDEST_GRUND_HINWEIS } from "../../modules/lohn/mindestGrund.js";

const SRC = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
const aufrufe = (fn) => [...SRC.matchAll(new RegExp(fn + "\\(\\{[^}]*\\}\\)", "g"))].map((m) => m[0]);

describe("FAUTE-lohn-01 · le champ « Grund unter 8 h » se juge sur la journée, comme le bouton et la porte", () => {
  it("la règle elle-même : 3 h + 6 h d'autres Schichten le même jour → aucun Grund", () => {
    expect(mindestGrundPflicht({ tag: "2026-11-10", minuten: 180, funktion: "100 SI", andereMinuten: 360 })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-10", minuten: 180, funktion: "100 SI" })).toBe(true);   // sans les autres Schichten : le champ s'ouvre
    expect(MINDEST_GRUND_HINWEIS).toMatch(/aufgestockt/);
  });
  it("Zeiterfassung : CHAQUE appel à mindestGrundPflicht / mindestGrundFehler passe andereMinuten", () => {
    const alle = [...aufrufe("mindestGrundPflicht"), ...aufrufe("mindestGrundFehler")];
    expect(alle.length).toBeGreaterThanOrEqual(2);
    const ohne = alle.filter((a) => !/andereMinuten/.test(a));
    expect(ohne).toEqual([]);
  });
});
