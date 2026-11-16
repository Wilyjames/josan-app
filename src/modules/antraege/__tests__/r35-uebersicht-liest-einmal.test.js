// ============================================================
//  R3.5 · LOHN-PERF (28.10.2026) — L'APERÇU DES SONSTIGE ANTRÄGE LIT SA CLÉ
//  UNE FOIS.
//
//  Mesuré (Lohn-Bank, VT2609, RTT 250, CPU×4) : à l'ouverture de Lohn-Monat,
//  `sonstigeAntraegeRepository.uebersicht()` lisait `state:sonstige_antraege`
//  dans l'abgleich des Schichten, puis la RELISAIT aussitôt pour rendre la
//  liste — un aller-retour de plus, parti derrière le calcul du mois.
//  Rien fermé → la lecture de l'abgleich est la vue. Une demande fermée →
//  la vue relit, comme avant (elle doit voir ce qui vient d'être écrit).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const LESUNGEN = [];
let WERT = null;
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sGet: async (key, fb) => { LESUNGEN.push(key); return key === "state:sonstige_antraege" ? WERT : echt.sGet(key, fb); } };
});
const { sonstigeAntraegeRepository } = await import("../repository.js");

beforeEach(() => { LESUNGEN.length = 0; });

describe("R3.5 · uebersicht lit state:sonstige_antraege une fois", () => {
  it("rien d'ouvert sur une Schicht : une lecture, la même liste qu'avant", async () => {
    WERT = { antraege: [
      { id: "v1", typ: "vorschuss", status: "genehmigt", name: "A" },
      { id: "v2", typ: "vorschuss", status: "offen", name: "B", geloescht: true },
    ], checkins: [{ id: "c1" }] };
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege.map((a) => a.id)).toEqual(["v1"]);
    expect(u.checkins.map((c) => c.id)).toEqual(["c1"]);
    expect(LESUNGEN.filter((k) => k === "state:sonstige_antraege")).toHaveLength(1);
  });

  it("une clé vide : une lecture, une liste vide", async () => {
    WERT = null;
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege).toEqual([]);
    expect(LESUNGEN.filter((k) => k === "state:sonstige_antraege")).toHaveLength(1);
  });
});
