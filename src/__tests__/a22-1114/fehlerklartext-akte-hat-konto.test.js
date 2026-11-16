// ============================================================
//  A22 (42) · M2.a2-droits, 14.11.2026 — le motif 23505 n'est pas toujours un « doublon ».
//  Le serveur (G38, 20261113433220) refuse un second compte pour une même Personalakte avec
//  errcode 23505 + hint « akte_hat_konto » et un message allemand exact. fehlerKlartext traduisait
//  TOUT 23505 en « Diesen Eintrag gibt es schon » : la personne ne savait pas quoi faire.
//  Règle : lib/fehlerKlartext.js#fehlerKlartext — le hint (ou le message G38) passe AVANT le code.
//  Mutant : retirer la règle akte_hat_konto → ①②③ tombent.
// ============================================================
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const G38 = "G38 : diese Personalakte hat bereits ein aktives Konto — erst jenes Konto lösen oder löschen.";
const DOPPELT = "Diesen Eintrag gibt es schon — bitte die vorhandenen Daten prüfen.";

describe("A22 · 23505 akte_hat_konto", () => {
  it("① l'erreur Supabase (message + code + hint) → le vrai motif", () => {
    const t = fehlerKlartext({ message: G38, code: "23505", hint: "akte_hat_konto" });
    expect(t).not.toBe(DOPPELT);
    expect(t).toMatch(/Personalakte hat bereits ein aktives Konto/);
  });
  it("② le texte avec le code (« (23505) ») → le vrai motif, pas « doublon »", () => {
    expect(fehlerKlartext(`${G38} (23505)`)).toMatch(/Personalakte hat bereits ein aktives Konto/);
    expect(fehlerKlartext(`code 23505: ${G38}`)).toMatch(/Personalakte hat bereits ein aktives Konto/);
  });
  it("③ un objet dont le message est générique mais le hint dit akte_hat_konto → le vrai motif", () => {
    expect(fehlerKlartext({ message: "duplicate key value violates unique constraint", code: "23505", hint: "akte_hat_konto" }))
      .toMatch(/Personalakte hat bereits ein aktives Konto/);
  });
  it("④ témoin : un vrai doublon reste « doublon »", () => {
    expect(fehlerKlartext("duplicate key value violates unique constraint \"x_pkey\" (23505)")).toBe(DOPPELT);
    expect(fehlerKlartext({ message: "code 23505", code: "23505" })).toBe(DOPPELT);
  });
});
