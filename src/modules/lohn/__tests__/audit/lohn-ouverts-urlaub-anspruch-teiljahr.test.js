// ============================================================
//  LAUF 4 · lohn-ouverts (07.11.2026) — AUDIT m1 : le droit aux congés
//  dérivé du contrat (Wortlaut n°64 : Vollzeit 24 / Teilzeit 12) tombait
//  ENTIER pour une entrée ou une sortie en cours d'année. BUrlG §5 Abs. 1 :
//  1/12 par mois COMPLET d'emploi dans l'année, arrondi au demi-jour
//  supérieur ; la saisie manuelle (Stammdaten « Urlaub/J. ») prime toujours.
//  Plancher légal (§5 Abs. 1 c, §3, §4) : Vollzeit dont la Wartezeit de six
//  mois s'accomplit dans l'année et qui ne sort pas au 1er semestre →
//  20 jours au moins. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { urlaubsAnspruchStandard, vertragsAnspruch } from "../../../../lib/vertrag.js";
import { anspruchQuelle } from "../../../verwaltung/urlaubAnspruch.js";

const V = (p = {}) => ({ id: "v", name: "P-Voll", vertrag: "vollzeit", ...p });
const T = (p = {}) => ({ id: "t", name: "P-Teil", vertrag: "teilzeit_80", ...p });

describe("AUDIT m1 · Urlaubsanspruch im Ein-/Austrittsjahr", () => {
  it("Eintritt 01.07 → Vollzeit 20 j (Wartezeit erfüllt le 31.12 : minimum légal, §§ 4, 3 BUrlG), Teilzeit 6 j (6 mois complets)", () => {
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-07-01" }), 2026)).toBe(20);
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-07-02" }), 2026)).toBe(10);   // Wartezeit pas remplie dans l'année → 1/12 par mois complet (§ 5 I a)
    expect(urlaubsAnspruchStandard(T({ eintritt: "2026-07-01" }), 2026)).toBe(6);
  });
  it("Austritt 31.03 → 6 j Vollzeit (3 mois complets)", () => {
    expect(urlaubsAnspruchStandard(V({ eintritt: "2020-01-01", austritt: "2026-03-31" }), 2026)).toBe(6);
  });
  it("ajustement manuel 20 → 20 (prime toujours)", () => {
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-07-01", urlaubTage: 20 }), 2026)).toBe(20);
    expect(anspruchQuelle(V({ eintritt: "2026-07-01", urlaubTage: 20 }))).toMatchObject({ wert: 20 });
  });
  it("arrondi au demi-jour supérieur : Eintritt 15.08 → 4 mois complets (sept–déc) → Teilzeit 4 ; Eintritt 01.11 Vollzeit → 4", () => {
    expect(urlaubsAnspruchStandard(T({ eintritt: "2026-08-15" }), 2026)).toBe(4);
    expect(urlaubsAnspruchStandard(T({ eintritt: "2026-12-01" }), 2026)).toBe(1);
    expect(urlaubsAnspruchStandard(T({ eintritt: "2026-10-01" }), 2026)).toBe(3);
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-11-01" }), 2026)).toBe(4);
    expect(urlaubsAnspruchStandard(T({ eintritt: "2026-02-15", austritt: "2026-06-30" }), 2026)).toBe(4);   // mars–juin
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-12-01" }), 2026)).toBe(2);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit", eintritt: "2026-06-01" }, 2026)).toBe(7);   // 7/12 × 12 = 7
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit", eintritt: "2026-07-15", austritt: "2026-09-30" }, 2026)).toBe(4);   // août–sept
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit", eintritt: "2026-07-15", austritt: "2026-08-31" }, 2026)).toBe(1);   // août : 1
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit", eintritt: "2026-01-01", austritt: "2026-01-20" }, 2026)).toBe(0);   // aucun mois complet
  });
  it("Eintritt 01.08 : 5 mois complets → Teilzeit 5, Vollzeit 10 (24 et 12 / 12 donnent toujours un entier : l'arrondi au demi-jour ne mord pas)", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit", eintritt: "2026-08-01" }, 2026)).toBe(5);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit", eintritt: "2026-08-01" }, 2026)).toBe(10);
  });
  it("plancher légal Vollzeit : Eintritt 01.03 (Wartezeit le 01.09) → 20 au moins ; Austritt 31.08 après 6 mois → 20 au moins", () => {
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-03-01" }), 2026)).toBe(20);   // 10/12 × 24 = 20
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-05-01" }), 2026)).toBe(20);   // 8/12 × 24 = 16 → 20 (§5 Abs. 1 a ne s'applique pas)
    expect(urlaubsAnspruchStandard(V({ eintritt: "2020-01-01", austritt: "2026-08-31" }), 2026)).toBe(20);   // 8/12 × 24 = 16 → 20 (§5 Abs. 1 c)
    expect(urlaubsAnspruchStandard(V({ eintritt: "2020-01-01", austritt: "2026-06-30" }), 2026)).toBe(12);   // 1er semestre : prorata
  });
  it("témoins : année pleine, années voisines, sans contrat", () => {
    expect(urlaubsAnspruchStandard(V(), 2026)).toBe(24);
    expect(urlaubsAnspruchStandard(T(), 2026)).toBe(12);
    expect(urlaubsAnspruchStandard(V({ eintritt: "2026-07-01" }), 2027)).toBe(24);
    expect(urlaubsAnspruchStandard(V({ eintritt: "2020-01-01", austritt: "2026-03-31" }), 2025)).toBe(24);
    expect(urlaubsAnspruchStandard(V({ eintritt: "2027-02-01" }), 2026)).toBe(0);
    expect(urlaubsAnspruchStandard({ vertrag: "minijob", eintritt: "2026-07-01" }, 2026)).toBe(null);
    expect(vertragsAnspruch(V({ eintritt: "2026-07-01", urlaubTage: 30 }), 2026)).toBe(20);   // défaut du contrat : Wartezeit erfüllt le 31.12 → minimum légal
  });
});
