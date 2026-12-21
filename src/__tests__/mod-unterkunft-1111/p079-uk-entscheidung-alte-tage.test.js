// P079 (corrigée par rev-unterkunft ; était ROUGE VOULU) : P079-03 — Unterkunft › Entscheidung : le dossier d'un homme planifié chaque semaine se cale sur son PLUS
// VIEUX jour de plan (juillet), pas sur l'Einsatz à venir — à verdir par la correction dans
// src/modules/unterkunft/entscheidung.js (entscheidungKern, `const folge = tageInFolge(tage);`) : ne garder que les blocs
// qui finissent aujourd'hui ou plus tard.
//
// Mesuré au navigateur (parcours 079, compte QM, 11.11.2026) : « Linus Tannreich · BÜ Wiesloch » (planifié KW 46–49) →
// « Tage in Folge: 1 (18.07.2026 → 18.07.2026) · DRINGLICHKEIT niedrig · Einsatz läuft seit 116 Tag(en) ·
// Entscheiden bis: 15.07.2026 ». Cause : `tageInFolge` rend le PLUS LONG bloc ; à égalité (des jours isolés, une
// Schicht par semaine) c'est le premier, donc le plus ancien — et la fenêtre de plan chargée porte des semaines passées.
import { describe, it, expect } from "vitest";
import { entscheidungFuerMitarbeiter } from "../../modules/unterkunft/entscheidung.js";

const HEUTE = "2026-11-11";

describe("P079-03 · le dossier Unterkunft regarde l'Einsatz qui vient, pas un jour de juillet", () => {
  it("jours isolés (un passé, trois à venir) : la suite part du prochain jour, sans « läuft seit »", () => {
    const d = entscheidungFuerMitarbeiter({ mitarbeiterName: "Bank Person A", baustelle: "BÜ Bank",
      tage: ["2026-07-18", "2026-11-16", "2026-11-23", "2026-11-30"], heute: HEUTE });
    expect(d.tageInFolge.von >= HEUTE, `von = ${d.tageInFolge.von}`).toBe(true);
    expect(d.dringlichkeit.entscheidenBis >= HEUTE, `entscheidenBis = ${d.dringlichkeit.entscheidenBis}`).toBe(true);
    expect(d.dringlichkeit.gruende.join(" | ")).not.toMatch(/läuft seit/);
  });

  it("un Einsatz qui court (commencé avant-hier, fini après-demain) se dit « läuft seit » — et c'est lui qui compte", () => {
    const d = entscheidungFuerMitarbeiter({ mitarbeiterName: "Bank Person A", baustelle: "BÜ Bank",
      tage: ["2026-07-17", "2026-07-18", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12"], heute: HEUTE });
    expect(d.tageInFolge.von).toBe("2026-11-09");
    expect(d.tageInFolge.laenge).toBe(4);
  });

  it("témoin (vert avant et après) : un bloc à venir plus long que le passé l'emporte déjà", () => {
    const d = entscheidungFuerMitarbeiter({ mitarbeiterName: "Bank Person A", baustelle: "BÜ Bank",
      tage: ["2026-07-18", "2026-11-16", "2026-11-17", "2026-11-18"], heute: HEUTE });
    expect(d.tageInFolge.von).toBe("2026-11-16");
  });
});
