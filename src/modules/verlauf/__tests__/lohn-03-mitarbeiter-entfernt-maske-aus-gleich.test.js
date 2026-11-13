// audit 12.11.2026 · FAUTE-lohn-03 (M1.ba-17) — garde de la correction : SOUS AUS (verlauf:lohnsatz_maske absent),
// l'entrée « mitarbeiter_entfernt » passe MOT POUR MOT, pour tous les profils ; AN, seul `details.stundenlohn` se tait,
// et seulement pour qui n'a pas siehtLohnJePerson. Données inventées.
import { describe, it, expect } from "vitest";
import { gehaltMaskieren } from "../lohnMaske.js";

const e = () => ({ id: "v-9", ts: "2026-11-10T09:00:00Z", domaene: "stammdaten", aktion: "mitarbeiter_entfernt", ref: "ma-x", vorher: "aktiv", nachher: "entfernt",
  details: { name: "Fiktiv C", unbestaetigt: 2, stundenlohn: 17.75 } });

describe("FAUTE-lohn-03 · masque du Stundenlohn d'un MA retiré", () => {
  it("AUS : identique au centime pour tous les profils (objet égal)", () => {
    for (const r of ["teamleiter", "qm", "einsatzleiter", "lohn", "chefin", ""]) expect(gehaltMaskieren(e(), r, false)).toEqual(e());
  });
  it("AN : le Lohn, la GF lisent tout", () => {
    for (const r of ["lohn", "chefin"]) expect(gehaltMaskieren(e(), r, true)).toEqual(e());
  });
  it("AN : TL et QM — seul le taux se tait, le reste de l'entrée reste", () => {
    for (const r of ["teamleiter", "qm"]) {
      const m = gehaltMaskieren(e(), r, true);
      expect(m.details.stundenlohn).toBe("—");
      expect({ ...m, details: { ...m.details, stundenlohn: 17.75 } }).toEqual(e());
    }
  });
  it("AN : une entrée sans taux (retrait par un profil sans taux chargés) ne bouge pas", () => {
    const o = { ...e(), details: { name: "Fiktiv C", unbestaetigt: 0, stundenlohn: null } };
    expect(gehaltMaskieren(o, "teamleiter", true)).toEqual(o);
  });
});
