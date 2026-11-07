// 07.11.2026 · MINEURS PAIE m1 — le droit aux congés du CONTRAT suit § 5 BUrlG à l'entrée et à la sortie.
// AUDIT-lohn volet-buero-absences m1 : « MA Vollzeit, Eintritt 01.07 → Konto affiche 24 ». § 5 Abs. 1 BUrlG :
// 1/12 par mois ENTIER d'emploi (a) l'année d'entrée si les 6 mois d'attente (§ 4) n'y sont pas remplis,
// (b) à la sortie avant les 6 mois, (c) à la sortie au premier semestre ; Abs. 2 : une fraction ≥ ½ jour s'arrondit
// à un jour entier (sans effet pour 24/12 et 12/12, gardé pour la règle). Une saisie à la main (« Urlaub/J. ») reste la décision humaine (Wortlaut n°64). MONDE INVENTÉ.
import { describe, it, expect } from "vitest";
import { urlaubsAnspruchStandard, vertragsAnspruch, urlaubAnteilig } from "../../../../lib/vertrag.js";

const VZ = { id: "ma-1", name: "MA-1", vertrag: "vollzeit_168" };
const TZ = { id: "ma-2", name: "MA-2", vertrag: "teilzeit_80" };

describe("m1 · Urlaubsanspruch anteilig (§ 5 BUrlG)", () => {
  it("Vollzeit, Eintritt 02.07.2026 : 5 mois entiers → 10 jours en 2026 ; 24 en 2027 ; Eintritt 01.07 : 6 mois remplis le 31.12 → 24", () => {
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-07-02" }, 2026)).toBe(10);
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-07-02" }, 2027)).toBe(24);
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-07-01" }, 2026)).toBe(24);
  });
  it("Eintritt 15.10.2026 : 2 mois entiers (15.10–14.12) → 4 jours ; Teilzeit 12/12 → 2", () => {
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-10-15" }, 2026)).toBe(4);
    expect(urlaubsAnspruchStandard({ ...TZ, eintritt: "2026-10-15" }, 2026)).toBe(2);
  });
  it("Eintritt 01.03.2026 : 6 mois remplis dans l'année → plein droit 24", () => {
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-03-01" }, 2026)).toBe(24);
  });
  it("sortie au 1er semestre (Austritt 31.03.2027, ancien) : 3 mois → 6 jours ; sortie au 2nd semestre : 24", () => {
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2020-01-01", austritt: "2027-03-31" }, 2027)).toBe(6);
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2020-01-01", austritt: "2027-09-30" }, 2027)).toBe(24);
  });
  it("VERDICT C.rel-lohn T1 N4 · BUrlG § 5 Abs. 2 : une fraction ≥ ½ s'arrondit au jour entier ; en dessous elle reste (jamais arrondie vers le bas)", () => {
    expect(urlaubAnteilig(30, { eintritt: "2026-08-01" }, 2026)).toBe(13);      // 30 × 5/12 = 12,5 → 13
    expect(urlaubAnteilig(26, { eintritt: "2026-08-01" }, 2026)).toBe(11);      // 10,83 → 11
    expect(urlaubAnteilig(25, { eintritt: "2026-12-01" }, 2026)).toBe(2.08);    // 25 × 1/12 = 2,083 : reste
  });
  it("C.aud-lohn 07:46 — BUrlG § 5 par Beschäftigungsmonat : Eintritt 15.02 + Austritt 14.06 = 4 mois → 8 j ; sans Eintritt, Austritt au 2nd semestre → jamais sous le plein", () => {
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-02-15", austritt: "2026-06-14" }, 2026)).toBe(8);
    expect(urlaubsAnspruchStandard({ ...VZ, austritt: "2026-08-31" }, 2026)).toBe(24);
  });
  it("Teilzeit : 5 mois entiers = 5 jours ; 1 mois = 1 jour ; Eintritt 02.12 : aucun mois entier → 0", () => {
    expect(urlaubsAnspruchStandard({ ...TZ, eintritt: "2026-08-01" }, 2026)).toBe(5);
    expect(urlaubsAnspruchStandard({ ...TZ, eintritt: "2026-12-01" }, 2026)).toBe(1);
    expect(urlaubsAnspruchStandard({ ...TZ, eintritt: "2026-12-02" }, 2026)).toBe(0);
  });
  it("témoins : sans date, ou saisie à la main, rien ne change", () => {
    expect(urlaubsAnspruchStandard(VZ, 2026)).toBe(24);
    expect(urlaubsAnspruchStandard({ ...VZ, eintritt: "2026-10-15", urlaubTage: 30 }, 2026)).toBe(30);
    expect(vertragsAnspruch({ ...VZ, eintritt: "2026-10-15", urlaubTage: 30 }, 2026)).toBe(4);
    expect(urlaubsAnspruchStandard({ ...VZ, vertrag: "werkstudent" }, 2026)).toBe(null);
  });
});
