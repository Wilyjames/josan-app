// ============================================================
//  08.11.2026 · MA-DESIGN M2 option (c) (A 10:54Z, reco B 8lca) — « Verfügbarkeit pflegen » de Heute comme la palette :
//  la rangée reste tant qu'une des trois semaines calendaires à venir n'a aucun jour posé. Les jours du Profil (seed c1 :
//  18, 21, 22.11, tous en KW 47) ne l'effacent donc pas, dans aucun des quatre moments (vor, während, nach : lundi 09.11 ;
//  frei : dimanche 08.11) — Heute et Profil ne se contredisent plus, sans toucher aux dates de c1.
//  Mutant tué : l'ancienne règle (« un jour posé sur 21 → plus rien ») → rouge sur ①.
// ============================================================
import { describe, it, expect } from "vitest";
import { verfuegbarkeitOffen } from "../logic.js";

const C1 = { "ma-13": { "2026-11-18": "plus", "2026-11-21": "nein", "2026-11-22": "nein" } };
const MOMENTE = { vor: new Date(2026, 10, 9, 6, 30), waehrend: new Date(2026, 10, 9, 11, 30), nach: new Date(2026, 10, 9, 16, 30), frei: new Date(2026, 10, 8, 12, 0) };
const alt = (verf, id, jetzt) => { const m = verf && verf[id]; if (!m) return true;
  for (let i = 0; i < 21; i++) { const d = new Date(jetzt); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i);
    if (m[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`]) return false; } return true; };

describe("Heute · Verfügbarkeit pflegen (M2 c)", () => {
  for (const [m, jetzt] of Object.entries(MOMENTE)) {
    it(`① ${m} : avec les jours du Profil c1, la rangée reste`, () => {
      expect(verfuegbarkeitOffen(C1, "ma-13", jetzt)).toBe(true);
      expect(alt(C1, "ma-13", jetzt)).toBe(false);   // mutant : l'ancienne règle l'effaçait
    });
  }
  it("② les trois semaines tenues → plus rien ; un jour passé de la semaine en cours ne compte pas", () => {
    const j = MOMENTE.vor;
    expect(verfuegbarkeitOffen({ "ma-13": { "2026-11-10": "nein", "2026-11-18": "plus", "2026-11-24": "nein" } }, "ma-13", j)).toBe(false);
    expect(verfuegbarkeitOffen({ "ma-13": { "2026-11-08": "nein", "2026-11-18": "plus", "2026-11-24": "nein" } }, "ma-13", j)).toBe(true);
    expect(verfuegbarkeitOffen({}, "ma-13", j)).toBe(true);
    expect(verfuegbarkeitOffen(C1, "", j)).toBe(false);
  });
});
