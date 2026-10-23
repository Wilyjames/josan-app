//  S055-7 (LOW) — la fiche changeait sans le dire.
//
//  `geaendert` ne se levait que pour trois choses : une version inconnue, un
//  quelleId de plus, un traitement divergent. Or une piece qui SORT de la
//  corbeille change, et un champ ABSENT qui se complete change aussi. La
//  fusion rendait alors `geaendert: false` et `geaendertAm` restait celui
//  d'avant : le semis comptait la fiche « laissee telle quelle », et personne
//  ne voyait la correction passer.
import { describe, it, expect } from "vitest";
import { ficheVereinen } from "../../../lib/dokument/register.js";

const version = (n) => ({ versionId: `v${n}`, version: n, dateien: [] });
const fiche = (extra = {}) => ({
  wurzel: "akte-1", kategorie: "ln", typ: "ln", name: "LN KW40",
  richtung: "eingang", versionen: [version(1)], herkunft: { quelleIds: ["q1"] },
  zustand: { bearbeitung: "offen" }, geaendertAm: "2026-10-02T08:00:00Z", ...extra,
});

describe("S055-7 — ce qui change le dit", () => {
  it("une piece qui sort de la corbeille se dit changee", () => {
    const r = ficheVereinen(fiche({ geloescht: true }), fiche({ geloescht: false, geaendertAm: "2026-10-09T08:00:00Z" }));
    expect(r.fiche.geloescht).toBe(false);
    expect(r.geaendert).toBe(true);
    expect(r.fiche.geaendertAm).toBe("2026-10-09T08:00:00Z");
  });

  it("un champ absent qui se complete se dit changee", () => {
    for (const feld of ["kategorie", "typ", "name", "verantwortlich"]) {
      const r = ficheVereinen(fiche({ [feld]: null }), fiche({ [feld]: "etwas", geaendertAm: "2026-10-09T08:00:00Z" }));
      expect(r.fiche[feld], feld).toBe("etwas");
      expect(r.geaendert, feld).toBe(true);
    }
  });

  it("les deux a la corbeille y restent, et rien n'a change", () => {
    const r = ficheVereinen(fiche({ geloescht: true }), fiche({ geloescht: true }));
    expect(r.fiche.geloescht).toBe(true);
    expect(r.geaendert).toBe(false);
  });

  it("un rejeu a l'identique ne se dit pas change", () => {
    expect(ficheVereinen(fiche(), fiche()).geaendert).toBe(false);
  });
});
