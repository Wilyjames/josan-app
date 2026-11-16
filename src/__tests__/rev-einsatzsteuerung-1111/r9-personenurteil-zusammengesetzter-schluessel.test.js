// ============================================================
//  REVUE einsatzsteuerung 11.11 · R9 — UNE CLÉ COMPOSÉE NE CONTOURNE PLUS
//  LA GARDE DU JUGEMENT DE PERSONNE.
//
//  `systematikOhnePersonenurteil` refuse de dire « systématique » d'une
//  PERSONNE sans `ueberPersonen: true`. La garde ne reconnaissait que la clé
//  exactement égale au nom : « Baustelle · Mitarbeiter » passait, et le
//  verdict nominatif sortait. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { systematikOhnePersonenurteil, ACHSE, LAGE } from "../../modules/einsatzsteuerung/logic.js";

const REF = { baustelle: "Teststadt", mitarbeiter: "Anna Test" };
const zeilen = [10, 14, 11, 13, 12, 15].map((p) => ({ ref: REF,
  achsen: { [ACHSE.STUNDEN]: { prozent: p, vergleichbar: true, lage: LAGE.GEMESSEN } } }));

describe("R9 · clé composée", () => {
  it("« Baustelle · Mitarbeiter » est refusée sans ueberPersonen", () => {
    const r = systematikOhnePersonenurteil(zeilen, { achse: ACHSE.STUNDEN, schluesselVon: (x) => `${x.baustelle} · ${x.mitarbeiter}` });
    expect(r.abgelehnt).toBe(true);
    expect(r.grund).toBe("personenurteil_nicht_angefordert");
  });
  it("la clé Baustelle seule passe toujours", () => {
    const r = systematikOhnePersonenurteil(zeilen, { achse: ACHSE.STUNDEN, schluesselVon: (x) => x.baustelle });
    expect(r.abgelehnt).toBe(false);
  });
});
