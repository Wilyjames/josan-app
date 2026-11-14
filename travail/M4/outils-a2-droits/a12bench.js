// ============================================================
//  A12 (42) · M2.a2-droits, 14.11.2026 — « medizinisch » SORT DU STANDARD DE QM,
//  derrière read_from["rollen:qm_ohne_gesundheit"] (AUS = le menu d'aujourd'hui).
//
//  Règle : roles.js#ansichtenVon (ansichtenLive, qmGesundheit).
//   ① AUS : QM garde « medizinisch » (comme aujourd'hui) ;
//   ② EIN : sans réponse de la matrice, QM n'a plus « medizinisch » ;
//   ③ EIN : les autres profils (verwaltung, chefin…) gardent leur menu ;
//   ④ EIN : le reste du menu de QM ne bouge pas.
//  sonder.verdienst_je_person : le Teamleiter n'est déjà pas dans LOHN_JE_PERSON (⑤, témoin).
//  Mutant : qmGesundheit qui rend `l` tel quel → ② tombe.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { ansichtenVon, setRollenSchalter, QM_OHNE_GESUNDHEIT, ALLE_PROFILE, LOHN_JE_PERSON } from "../../lib/roles.js";

const karte = (k) => setRollenSchalter(() => k);
afterEach(() => setRollenSchalter(null));

describe("A12 · QM sans la vue santé par défaut", () => {
  it("① AUS : QM garde « medizinisch »", () => {
    karte({});
    expect(ansichtenVon("qm")).toContain("medizinisch");
  });
  it("② EIN : QM n'a plus « medizinisch »", () => {
    karte({ [QM_OHNE_GESUNDHEIT]: "ein" });
    expect(ansichtenVon("qm")).not.toContain("medizinisch");
  });
  it("③ EIN : les autres profils gardent leur menu", () => {
    const vorher = Object.fromEntries(ALLE_PROFILE.filter((p) => p !== "qm").map((p) => [p, ansichtenVon(p)]));
    karte({ [QM_OHNE_GESUNDHEIT]: "ein" });
    for (const [p, l] of Object.entries(vorher)) expect(ansichtenVon(p), p).toEqual(l);
  });
  it("④ EIN : le reste du menu de QM ne bouge pas", () => {
    const vorher = ansichtenVon("qm").filter((v) => v !== "medizinisch");
    karte({ [QM_OHNE_GESUNDHEIT]: "ein" });
    expect(ansichtenVon("qm")).toEqual(vorher);
  });
  it("⑤ témoin : sonder.verdienst_je_person n'est pas au standard du Teamleiter", () => {
    expect(LOHN_JE_PERSON).not.toContain("teamleiter");
  });
});
