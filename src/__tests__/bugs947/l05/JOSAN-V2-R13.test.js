//  JOSAN-V2-R13 — « KW 1/2026 » cherchait l'annee du CALENDRIER.
//
//  Une semaine ISO ne vit pas dans une seule annee civile : la KW 1 de 2026
//  commence le lundi 29.12.2025, et la KW 53 de 2026 finit le 03.01.2027. Le
//  filtre comparait `dt.getFullYear()` a l'annee demandee, donc une piece
//  couvrant le 29.12.2025 n'etait PAS rendue par « KW 1/2026 » — et une piece
//  du 01.01.2027 sortait sur « KW 53/2027 », une semaine qui n'existe pas.
//
//  La bonne annee d'une semaine ISO est celle de son JEUDI.
import { describe, it, expect } from "vitest";
import { dokumenteSuchen, SUCH_ART } from "../../../lib/dokument/suche.js";

const eintrag = (wurzel, tage) => ({
  wurzel, name: `${wurzel}.pdf`, kategorie: "ln", dateien: [], zeiger: [],
  leistung: { von: tage[0], bis: tage[tage.length - 1], tage }, anzeige: {},
});

//  Le lundi 29.12.2025 est dans la KW 1 de 2026 (annee civile 2025).
const VOR_NEUJAHR = eintrag("ln:2025-12-29", ["2025-12-29", "2025-12-30"]);
//  Le vendredi 01.01.2027 est dans la KW 53 de 2026 (annee civile 2027).
const NACH_NEUJAHR = eintrag("ln:2027-01-01", ["2027-01-01"]);

const such = (q, liste) => dokumenteSuchen(liste, q).treffer.map((t) => t.eintrag.wurzel);

describe("JOSAN-V2-R13 — la KW porte son annee ISO, pas l'annee civile", () => {
  it("le 29.12.2025 est trouve par « KW 1/2026 »", () => {
    expect(such("KW 1/2026", [VOR_NEUJAHR])).toEqual(["ln:2025-12-29"]);
  });

  it("le 29.12.2025 n'est PAS trouve par « KW 1/2025 »", () => {
    expect(such("KW 1/2025", [VOR_NEUJAHR])).toEqual([]);
  });

  it("le 01.01.2027 est trouve par « KW 53/2026 », pas par « KW 53/2027 »", () => {
    expect(such("KW 53/2026", [NACH_NEUJAHR])).toEqual(["ln:2027-01-01"]);
    expect(such("KW 53/2027", [NACH_NEUJAHR])).toEqual([]);
  });

  it("sans annee, la KW seule trouve toujours", () => {
    expect(such("KW 1", [VOR_NEUJAHR])).toEqual(["ln:2025-12-29"]);
  });

  it("une semaine ordinaire garde son annee", () => {
    const e = eintrag("ln:2026-09-29", ["2026-09-29"]);
    expect(such("KW 40/2026", [e])).toEqual(["ln:2026-09-29"]);
    expect(such("KW 40/2025", [e])).toEqual([]);
    expect(such("KW 40", [e]).length).toBe(1);
    expect(SUCH_ART.KW).toBe("kw");
  });
});
