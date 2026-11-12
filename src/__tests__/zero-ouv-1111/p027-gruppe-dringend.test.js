// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : P027-4 — « Dringend » choisi dans « Ganzes Team » est jeté avant le serveur — à verdir par la correction dans
//   src/modules/dispoteam/gruppe.js:151-165 (gruppeInhalt garde `dringend: true`) et src/modules/dispoteam/komm/KommTeam.jsx:819 (onSenden le passe).
//   Le serveur l'accepte déjà : dispo_gruppe_senden, supabase/migrations/20261108260500_team_dispo_gruppe_arten.sql l.104.
// Banc de comportement (appel réel de la fonction, pas de lecture de source).
import { describe, it, expect } from "vitest";
import { gruppeInhalt, gruppeNormalisieren } from "../../modules/dispoteam/gruppe.js";

describe("P027-4 · gruppeInhalt garde la marque « dringend » (toute art, booléen true seulement)", () => {
  it("une Nachricht dringend part avec dringend: true", () => {
    expect(gruppeInhalt({ text: "Gleis 3 gesperrt", art: "nachricht", dringend: true }).dringend).toBe(true);
  });
  it("une Empfehlung dringend aussi", () => {
    expect(gruppeInhalt({ text: "Mehr Leute", art: "empfehlung", titel: "Freitag", dringend: true }).dringend).toBe(true);
  });
  it("sans Dringend (ou une valeur qui n'est pas true) : aucune clé — le contenu d'avant ne change pas", () => {
    expect(gruppeInhalt({ text: "x" })).toEqual({ text: "x" });
    expect("dringend" in gruppeInhalt({ text: "x", dringend: "ja" })).toBe(false);
  });
  it("aller-retour : ce que le serveur rend (inhalt.dringend) redevient une bulle dringend", () => {
    const inhalt = gruppeInhalt({ text: "Gleis 3 gesperrt", dringend: true });
    const n = gruppeNormalisieren({ nachrichten: [{ id: "n1", von: "a@b.de", ts: "2026-11-11T00:00:00Z", inhalt }], mitglieder: [] });
    expect(n.nachrichten[0].dringend).toBe(true);
  });
});
