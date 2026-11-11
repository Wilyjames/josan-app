// ============================================================
//  l-revue-d (relève) — CANDIDATE 5 : pflichten/deckung.js `passt` (l.229) et
//  `geltungDeckt` (l.255) lisaient `p.umfang.…` sans garde : une obligation
//  venue d'AILLEURS que le registre (sans `umfang`) faisait LEVER deckungVon,
//  et deckungenVon (PflichtenDeckung.jsx, dans un useMemo) avec lui : l'écran
//  entier tombait. Le fichier dit lui-même (l.250-253) qu'une telle obligation
//  se rend « Non évalué », et teileVon (l.197) se protège déjà.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckungVon, deckungenVon, PFLICHT_ART, DECKUNG } from "../../lib/pflichten/index.js";

const ln = { id: "p:ln", art: PFLICHT_ART.LEISTUNGSNACHWEIS, nachweisVerlangt: { art: PFLICHT_ART.LEISTUNGSNACHWEIS, baustelleKey: "bs-1" } };
const doku = { id: "p:doc", art: PFLICHT_ART.DOKUMENT, nachweisVerlangt: { art: PFLICHT_ART.DOKUMENT, typId: "t1" } };

describe("candidate 5 · une obligation sans `umfang` ne fait pas tomber le jugement", () => {
  it("Leistungsnachweis sans umfang : pas d'exception", () => {
    expect(() => deckungVon(ln, [{ id: "n1", deckt: { sids: ["s1"] } }])).not.toThrow();
  });
  it("Dokument daté sans umfang : pas d'exception, et rien de « couvert » inventé", () => {
    let d;
    expect(() => { d = deckungVon(doku, [{ id: "n1", typId: "t1", gueltigVon: "2026-01-01", gueltigBis: "2027-01-01" }]); }).not.toThrow();
    expect(d.ergebnis).not.toBe(DECKUNG.GEDECKT);
  });
  it("deckungenVon sur une liste mêlée ne lève pas", () => {
    expect(() => deckungenVon([ln, doku], () => [{ id: "n1", typId: "t1", gueltigBis: "2027-01-01" }])).not.toThrow();
  });
  it("TÉMOIN : Dokument sans dates de validité, sans umfang → couvert comme avant", () => {
    expect(deckungVon(doku, [{ id: "n1", typId: "t1" }]).ergebnis).toBe(DECKUNG.GEDECKT);
  });
});
