// ============================================================
//  23.10.2026 · TRAIN 6 (constat T6-K) — LE REFUS « FREIGABE ENTZOGEN »
//  PARLE LES CINQ LANGUES.
//
//  LE CONSTAT : `entscheidungsRechtFehler` (kraftstoff/repository.js:263)
//  rend « Kein Schreibrecht „Kraftstoff“ — die Freigabe wurde entzogen ».
//  Huit portes le lèvent (`annehmen`, `ablehnen`, …) et le toast l'affiche
//  par `tt(e.message)` (LeitstandAnfragen.jsx:204/217) : le CHEMIN de la
//  traduction existe, mais la CLÉ manquait dans les cinq blocs de
//  i18n.auto.js — un lecteur fr/en/tr/pl/ro lisait l'allemand. Défaut
//  d'avant le lot tolérance (dont le propre message, lui, est traduit).
//
//  `i18n.coverage` ne pouvait pas le voir : il lit les textes JSX et les
//  tt("…") littéraux, pas une phrase qui voyage dans `e.message`. D'où ce
//  banc : la phrase exacte du refus, présente et TRADUITE dans chaque bloc.
// ============================================================
import { describe, it, expect } from "vitest";
import woerter from "../../../i18n.auto.js";

const SATZ = "Kein Schreibrecht „Kraftstoff“ — die Freigabe wurde entzogen";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

describe("le refus « Freigabe entzogen » du Kraftstoff parle les cinq langues", () => {
  it("la phrase du code est bien celle qu'on traduit (source : repository.js)", async () => {
    const fs = await import("node:fs");
    const quelle = fs.readFileSync("src/modules/kraftstoff/repository.js", "utf8");
    expect(quelle).toContain(SATZ);
  });
  for (const sp of SPRACHEN) {
    it(`bloc ${sp} : la clé existe et n'est pas restée en allemand`, () => {
      const bloc = woerter[sp];
      expect(bloc, `le bloc ${sp} existe`).toBeTruthy();
      expect(Object.prototype.hasOwnProperty.call(bloc, SATZ),
        `la clé du refus manque au bloc ${sp}`).toBe(true);
      expect(String(bloc[SATZ]).trim().length, "une traduction vide ne traduit rien").toBeGreaterThan(0);
      expect(bloc[SATZ], `le bloc ${sp} rend l'allemand tel quel`).not.toBe(SATZ);
    });
  }
});
