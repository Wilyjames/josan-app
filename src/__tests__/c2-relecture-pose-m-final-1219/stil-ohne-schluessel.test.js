// C2-RELECTURE-POSE-M-FINAL (F51, 19.12.2026) — commit 76a0f941e5 (P audit-gesten, fusion d8af6a4cf4).
// La règle `,.v2e-knopf[aria-disabled="true"]` (33 caractères) est ajoutée à V2E_CSS (src/modules/v2/ansicht/stil.js:34)
// SANS clé : toute page V2 change à l'octet, clé absente comme clé AUS. Preuve : warum-dossier-aus-1218.test.jsx
// passe de 4/4 (cea0b203ea, 76a0f941e5^) à 1/4 (76a0f941e5, tête d25b2dccd9), longueur 15915 → 15948 (+33), UTC et Berlin.
// Gravité : BLOQUE la prod de la pose m (règle « 0 rouge » ; clé AUS = octet).
// Banc it.fails : il passe tant que la règle est dans V2E_CSS hors clé ; il devient rouge (à retirer) une fois corrigé.
import { describe, it, expect } from "vitest";
import { V2E_CSS } from "../../modules/v2/ansicht/stil.js";

describe("F51 · V2E_CSS ne change pas sans clé (clé AUS = octet)", () => {
  it.fails("aucune règle aria-disabled ajoutée hors clé dans V2E_CSS", () => {
    expect(V2E_CSS).not.toContain('.v2e-knopf[aria-disabled="true"]');
  });
});
