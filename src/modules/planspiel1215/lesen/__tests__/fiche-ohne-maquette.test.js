// PLANSPIEL-3 · 18.12.2026 — E8 : la fiche sans la maquette (option ohneMaquette, clé planspiel:ohne_maquette_1218 lue par l'hôte).
import { describe, it, expect } from "vitest";
import { lesenFiche, OHNE_MAQUETTE_SCHALTER, ELEMENT_IDS } from "../fiche.js";
import RELEVE from "../fiche.gen.json";
import ZUORDNUNG from "../innen/zuordnung.gen.json";

const O = { profil: "chefin", heute: "2026-12-18" };
const UEBUNG = /Übungswelt|\berfunden\b|Montag 16:00|Mo 05:40|KW 51\s*=\s*jetzt/i;

describe("fiche sans la maquette", () => {
  it("clé littérale ; AUS (option absente ou false) : identique à l'octet, aucun champ ajouté", () => {
    expect(OHNE_MAQUETTE_SCHALTER).toBe("planspiel:ohne_maquette_1218");
    const a = JSON.stringify(lesenFiche({}, O));
    expect(JSON.stringify(lesenFiche({}, { ...O, ohneMaquette: false }))).toBe(a);
    expect(JSON.stringify(lesenFiche({}, { ...O, ohneMaquette: "ja" }))).toBe(a);   // seul `true` allume
    expect(a).not.toContain('"innen":');
    expect(a).toContain("fiche.gen.json");
  });
  it("AN : chaque fiche porte son intérieur (la table unique), jamais le texte figé du relevé", () => {
    const r = lesenFiche({}, { ...O, ohneMaquette: true });
    expect(r.eintraege).toHaveLength(ELEMENT_IDS.length);
    for (const f of r.eintraege) {
      expect(f.innen, f.id).toEqual(ZUORDNUNG.elemente[f.id]);
      expect(f.maquette).toBe(false);
      expect(f.reiter.was.stand, f.id).toBe("nicht gelesen");
      expect(f.reiter.was.fakten.length === 0 || /^prof\./.test(f.id), f.id).toBe(true);   // un profil : faits de l'app (rôle, Startansicht)
      expect(f.reiter.passiert.verbunden, f.id).toEqual([]);
      const roh = RELEVE.elemente[f.id];
      if (roh && roh.satz && roh.satz.length > 20) expect(f.reiter.was.satz, f.id).not.toBe(roh.satz);
      expect(f.quellen[0]).toBe("innen/zuordnung.gen.json");
    }
    expect(JSON.stringify(r.eintraege.map((f) => ({ name: f.name, was: f.reiter.was, kurz: f.kurz })))).not.toMatch(UEBUNG);
  });
  it("AN : entités inventées sans nom ; paie : kein Inneres (Lohn)", () => {
    const f = (id) => lesenFiche({}, { ...O, ohneMaquette: true, element: id }).eintraege[0];
    for (const id of ["bs.A", "bs.B", "bs.C"]) if (RELEVE.elemente[id]) expect(f(id).name, id).toBe("nicht gelesen");
    expect(f("prof.lohn").innen).toEqual({ keinInneres: "kein Inneres (Lohn)" });
    expect(f("abl.vorschuss").innen).toEqual({ keinInneres: "kein Inneres (Lohn)" });
  });
});
