// P019 (corrigée par rev-unterkunft) : le dossier Unterkunft-Entscheidung se date sur un Einsatz PASSÉ (échéance passée, « Einsatz läuft seit 116 Tag(en) ») au lieu du prochain — à verdir par la correction dans src/modules/unterkunft/entscheidung.js
// ============================================================
//  PARCOURS 019 (11.11.2026) · Teamleiter · Unterkunft › Entscheidung.
//
//  VU À L'ÉCRAN (monde de banc, 25 semaines de plan, aujourd'hui 11.11.2026) :
//  « Linus Tannreich · BÜ Wiesloch » est planifié le samedi 14.11 (KW 46, onglet
//  Bedarf). Sa fiche « Fakten und Entscheidung » dit pourtant
//      Tage in Folge: 1 (18.07.2026 → 18.07.2026)
//      Einsatz läuft seit 116 Tag(en) · Entscheiden bis: 15.07.2026
//  CAUSE : faelleAusPlan (pruefung.js) donne TOUS les jours du plan, passés
//  compris ; tageInFolge (entscheidung.js:321) garde le bloc le plus long et,
//  à égalité, le PREMIER — le plus ancien. dringlichkeit() part de folge.von.
//  ATTENDU : un bloc entièrement passé ne date jamais le dossier quand un
//  bloc à venir (ou en cours) existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheidungFuerMitarbeiter } from "../../modules/unterkunft/entscheidung.js";

const basis = { mitarbeiterId: "ma-x", mitarbeiterName: "Erfunden Person", baustelle: "BÜ Erfunden",
  routeKm: 450, routeMinuten: 240, heute: "2026-11-11" };

describe("parcours 019 · le dossier Unterkunft se date sur le prochain Einsatz", () => {
  it("un samedi passé (18.07) et un samedi à venir (14.11) : la décision vise le 14.11", () => {
    const d = entscheidungFuerMitarbeiter({ ...basis, tage: ["2026-07-18", "2026-11-14"] });
    expect(d.dringlichkeit.tageBisAbfahrt, "départ dans 3 jours, pas « depuis 116 jours »").toBe(3);
    expect(d.dringlichkeit.entscheidenBis >= basis.heute, "l'échéance n'est pas déjà passée").toBe(true);
    expect(d.dringlichkeit.gruende.join(" ")).not.toMatch(/läuft seit/);
  });

  it("douze semaines passées d'un jour et une à venir : toujours la prochaine", () => {
    const tage = ["2026-08-15", "2026-08-22", "2026-08-29", "2026-09-05", "2026-09-12", "2026-11-14"];
    const d = entscheidungFuerMitarbeiter({ ...basis, tage });
    expect(d.dringlichkeit.tageBisAbfahrt).toBe(3);
  });

  it("témoin : un Einsatz EN COURS reste « läuft seit » (le bloc qui contient aujourd'hui)", () => {
    const d = entscheidungFuerMitarbeiter({ ...basis, tage: ["2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12"] });
    expect(d.dringlichkeit.tageBisAbfahrt).toBe(-2);
  });
});
