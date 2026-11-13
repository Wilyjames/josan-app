// ============================================================
//  BA-07 · FAUTE 477-7.3 (A.chef-lib, part assistent, 12.11.2026) — LE RELAIS
//  ENTRE PROFILS DOIT DIRE QUEL COMPTE ATTEND LA RÉPONSE.
//  La lib (a/l-refus-8-1111 @685dc66baf) lit `opt.konto` dans
//  `relaisVorschlagen` : la question porte `antwortKonto`, la réponse va à
//  `konto:<id>` au lieu de tout le profil (Q21). L'écran doit le lui passer
//  depuis `kontext.kontoId` (posé par l'hôte, App.jsx). Banc sur la source :
//  l'appel de l'écran est le seul endroit qui connaît le compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/AssistentFrage.jsx", import.meta.url), "utf8");

describe("477-7.3 — relaisVorschlagen reçoit le compte", () => {
  it("l'appel du relais passe `konto: kontext && kontext.kontoId`", () => {
    const i = SRC.indexOf("relaisVorschlagen(null, {");   // RÉÉCRIT ET DÉCLARÉ (12.11, chef-uniques-a) : SMART enveloppe l'appel dans mitZustaendig(…) ; on lit l'appel lui-même
    expect(i).toBeGreaterThan(0);
    const appel = SRC.slice(i, SRC.indexOf("});", i));
    expect(appel).toMatch(/konto:\s*kontext && kontext\.kontoId/);
  });
});
