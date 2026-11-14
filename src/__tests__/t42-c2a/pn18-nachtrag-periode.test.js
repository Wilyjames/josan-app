// PN-18 (train 42) · PJ-03 — le bandeau Nachträge suit la période choisie,
// derrière `statistik.nachtrag_periode` (AUS : tous les Zeiträume, comme hier).
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { NACHTRAG_PERIODE_SCHALTER, nachtragPeriodeAn, nachtragTag, nachtraegeDerPeriode } from "../../modules/statistik/nachtragPeriode.js";

const nt = (id, nach, ts) => ({ id, projektId: "p1", status: nach, betrag: 100,
  verlauf: ts ? [{ von: "eingereicht", nach, ts }] : [] });
const JUNI = nt("a", "genehmigt", "2026-06-10T09:00:00Z");
const JULI = nt("b", "genehmigt", "2026-07-03T09:00:00Z");
const ABGER = nt("c", "abgerechnet", "2026-06-20T09:00:00Z");
const OHNE = nt("d", "genehmigt", null);
const QUELLE = readFileSync(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");

describe("PN-18 · Nachträge der gewählten Periode", () => {
  afterEach(() => _readFromFuerBank(null));

  it("clé et lecteur : AUS par défaut, \"an\" seulement", () => {
    expect(NACHTRAG_PERIODE_SCHALTER).toBe("statistik.nachtrag_periode");
    _readFromFuerBank(null); expect(nachtragPeriodeAn()).toBe(false);
    _readFromFuerBank({ [NACHTRAG_PERIODE_SCHALTER]: "ja" }); expect(nachtragPeriodeAn()).toBe(false);
    _readFromFuerBank({ [NACHTRAG_PERIODE_SCHALTER]: "an" }); expect(nachtragPeriodeAn()).toBe(true);
  });

  it("le jour d'un Nachtrag : genehmigt, sinon abgerechnet, sinon rien", () => {
    expect(nachtragTag(JUNI)).toBe("2026-06-10T09:00:00Z");
    expect(nachtragTag(ABGER)).toBe("2026-06-20T09:00:00Z");
    expect(nachtragTag(OHNE)).toBe(null);
  });

  it("juin : deux dedans, juillet dehors, le sans-jour compté à part", () => {
    const r = nachtraegeDerPeriode([JUNI, JULI, ABGER, OHNE], "monat", "2026-06-15");
    expect(r.drin.map((n) => n.id).sort()).toEqual(["a", "c"]);
    expect(r.ohneTag.map((n) => n.id)).toEqual(["d"]);
  });

  it("juillet : seul b", () => {
    expect(nachtraegeDerPeriode([JUNI, JULI, ABGER], "monat", "2026-07-15").drin.map((n) => n.id)).toEqual(["b"]);
  });

  it("l'écran : la période passe au bandeau ; AUS garde le texte d'hier", () => {
    expect(QUELLE).toContain("<NachtragErloesStreifen periode={periode} anker={anker} />");
    expect(QUELLE).toContain('tt("alle Zeiträume, nicht auf die gewählte Periode begrenzt")');
    expect(QUELLE).toMatch(/nachtragPeriodeAn\(\) && periode \? nachtraegeDerPeriode\(genehmigt, periode, anker\) : null/);
  });
});
