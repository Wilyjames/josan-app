// ============================================================
//  DÉFAUT n°356 — GARDES-FOUS, STATUTS ET MOTIFS PARLAIENT ALLEMAND.
//
//  File v6, l.245 (tranches 3 et 4, fin du volet source) : dix textes
//  courts portés par des .js — statuts de la relance de confirmation
//  (versionierung), états d'Anträge, motif du Fuhrpark, avis d'Urlaub
//  (Wortlaut n°144 : le reliquat expire le 30.03), motifs de
//  proposition (geo) et de diagnose — rendus par tt(variable)
//  (tt(rel.text), tt(c.grund), tt(st.label)) mais sans entrée au
//  dictionnaire : l'écran restait allemand dans les cinq langues.
//
//  Les PRÉFIXES CONSTRUITS (« Klärung zur Schicht  », « Lohn-Klärung:  »,
//  « Antwort der Einsatzleitung —  », « Nachtrag eingereicht:  »,
//  « Stellungnahme:  ») ne sont PAS ici : une clé tronquée ne se
//  traduit pas, ils attendent le mécanisme de l.253 (clé à trous ou
//  découpage — décision de Wilfrid, RECENSEMENT-GABARITE-L253.md).
// ============================================================
import { describe, it, expect } from "vitest";
import auto from "../i18n.auto.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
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

describe("n°356 · les dix textes relus portent leurs cinq langues", () => {
  it("① chaque texte a une entrée dans chaque langue, différente de l'allemand", () => {
    for (const langue of LANGUES)
      for (const t of TEXTES_RELUS) {
        expect(auto[langue], `${langue} · ${t}`).toHaveProperty(t);
        expect(auto[langue][t], `${langue} · ${t}`).not.toBe(t);
      }
  });
});
