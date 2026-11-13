// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — FAUTE-MA-06, banc ROUGE, aucun correctif.
//  PK-12 (wagon r27, …29al) a posé papierkorbEndgueltigNachziehenWennNoetig
//  (repository.js:96) : ne PAS reposer la ligne du Verlauf quand la porte neuve l'a
//  déjà écrite (protokolliert) là où le poste lit (tables). Mais l'écran
//  (PapierkorbAnsicht.jsx:86) appelle toujours la version SANS garde : en « tables »
//  avec la porte neuve, « Endgültig löschen » laisse DEUX lignes au Verlauf.
//  CORRIGÉ (m1/fix-ma06-1112), sans interrupteur : une écriture en double ; en kv/dual, ou sans
//  `protokolliert`, la ligne est posée comme avant (la garde ne bloque aucun geste).
//  Lecture de la source (comme les bancs n303 / k3-fn-retours ①).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SICHT = readFileSync("src/modules/papierkorb/components/PapierkorbAnsicht.jsx", "utf8");
describe("FAUTE-MA-06 · l'écran passe par la garde PK-12", () => {
  it("après endgueltig(), l'écran appelle …NachziehenWennNoetig(r, roh, was) (aujourd'hui : la version sans garde)", () => {
    expect(SICHT).toMatch(/papierkorbEndgueltigNachziehenWennNoetig\(\s*r\s*,\s*roh/);
    expect(SICHT).not.toMatch(/await papierkorbEndgueltigVerlaufNachziehen\(/);
  });
});
