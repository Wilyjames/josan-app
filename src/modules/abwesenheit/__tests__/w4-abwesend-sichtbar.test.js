// ============================================================
//  W4 · 27.10.2026 — « ABWESEND » RESTE UNE ABSENCE (Staging, Deploy-Agent).
//  Sans personal.gesundheit_lesen ni lohn.betraege_lesen, 040770 rend la
//  maladie d'un autre comme typ « abwesend », sans motif. L'écran
//  Abwesenheiten ne connaissait que urlaub et krank : l'absence disparaissait
//  de la liste ET du bandeau « Heute abwesend ».
// ============================================================
import { describe, it, expect } from "vitest";
import { abwesenheitsListe, heuteAbwesend } from "../logic.js";

const HEUTE = new Date("2026-10-27T10:00:00Z");
const ANTRAEGE = [
  { id: "u1", typ: "urlaub", name: "Anna Muster", von: "2026-11-02", bis: "2026-11-04", status: "genehmigt" },
  { id: "k1", typ: "abwesend", name: "Bert Beispiel", maId: "ma-2", von: "2026-10-26", bis: "2026-10-28", status: "genehmigt" },
  { id: "k2", typ: "abwesend", name: "Cem Neu", von: "2026-10-30", status: "eingereicht" },
];

describe("W4 · abwesend dans l'écran Abwesenheiten", () => {
  it("la famille « Abwesend » porte les absences sans motif, en vigueur seulement", () => {
    const l = abwesenheitsListe({ antraege: ANTRAEGE, heute: HEUTE });
    expect(l.abwesend.map((a) => [a.name, a.art, a.von, a.bis, a.status]))
      .toEqual([["Bert Beispiel", "Abwesend", "2026-10-26", "2026-10-28", "aktiv"]]);
    expect(l.krank).toEqual([]);
    expect(l.urlaub.map((a) => a.antragId)).toEqual(["u1"]);
  });

  it("le bandeau « Heute abwesend » la compte", () => {
    const h = heuteAbwesend(abwesenheitsListe({ antraege: ANTRAEGE, heute: HEUTE }));
    expect(h).toEqual([{ name: "Bert Beispiel", art: "Abwesend" }]);
  });
});
