// ============================================================
//  DÉFAUT n°356 — GARDES-FOUS, STATUTS ET MOTIFS (dix textes courts).
//
//  26.10.2026 (WP4) — la maison ne parle plus qu'allemand : l'ancien banc
//  mesurait les CINQ traductions de ces dix textes dans `i18n.auto.js`,
//  supprimé. Le fichier reste (le registre d'héritage le nomme) et garde
//  la seule moitié encore vraie : l'allemand EST la clé, `tt` rend le texte
//  tel quel, y compris pour une « langue nommée ».
// ============================================================
import { describe, it, expect } from "vitest";
import { tt, ttFor } from "../i18n.js";

const TEXTES_RELUS = [
  "abgelehnt — Ersatz nötig",
  "noch nicht bestätigt",
  "bitte kurz bestätigen",
  "vom Lohn abgezogen",
  "wartet auf die Zusage des Kollegen",
  "vom Mitarbeiter gemeldet",
  "Restanspruch des Vorjahres verfällt am 30.03 (automatisch)",
  "nahe Region",
  "gleicher Ort",
  "fachliche Korrektur — braucht eine verantwortliche Freigabe",
];

describe("n°356 · les dix textes relus restent des clés allemandes", () => {
  it("① tt et ttFor rendent chaque texte tel quel, quelle que soit la langue demandée", () => {
    for (const t of TEXTES_RELUS) {
      expect(tt(t)).toBe(t);
      expect(ttFor("de", t)).toBe(t);
      expect(ttFor("fr", t), "plus de traduction : l'allemand seul").toBe(t);
    }
  });
});
