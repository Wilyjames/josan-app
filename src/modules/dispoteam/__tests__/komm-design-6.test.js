// 08.11.2026 · KOMM-DESIGN-6 — aufgPanel (lignes du module Aufgaben), jour de Frist, phrase des droits du Profil.
import { describe, it, expect } from "vitest";
import { aufgabeZeile, fristTag, profilRechteSatz } from "../komm/kommRubriken.js";
import { teamAufgabenAnsicht } from "../../todo/teamAufgabenAnsicht.js";
import { _kommWeltBauen, ICH_EMAIL } from "../../../lib/demo/kommWelt.js";

const L = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", lohn: "Lohnbuchhaltung", fuhrpark: "Fuhrpark" };
const label = (d) => L[d] || d;

describe("komm-design-6", () => {
  it("fristTag : Heute, Morgen, jour de la semaine jusqu'à 6 jours, sinon TT.MM.", () => {
    const jetzt = new Date(2026, 10, 9, 10).getTime();   // lundi
    expect(fristTag(new Date(2026, 10, 9, 17).toISOString(), jetzt)).toBe("Heute");
    expect(fristTag(new Date(2026, 10, 10, 8).toISOString(), jetzt)).toBe("Morgen");
    expect(fristTag(new Date(2026, 10, 13, 16).toISOString(), jetzt)).toBe("Freitag");
    expect(fristTag(new Date(2026, 10, 20, 16).toISOString(), jetzt)).toBe("20.11.");
    expect(fristTag(null, jetzt)).toBe("");
  });
  it("aufgPanel : la ligne de l'image (« für dich · von MA-1 · Frist Freitag », zugewiesen), Abteilung, sans Frist", () => {
    const jetzt = new Date(2026, 10, 9, 10).getTime();
    const w = _kommWeltBauen(jetzt);
    const ich = { kontoId: ICH_EMAIL, drole: w.rolle };
    const zeilen = (f) => teamAufgabenAnsicht(w.aufgaben, f, ich, new Date(jetzt)).zeilen.map((z) => aufgabeZeile(z, w.aufgaben.find((t) => t.id === z.id), ich, { jetzt, label }));
    const [mir] = zeilen("mir");
    expect(mir).toMatchObject({ titel: "Einsatzplan KW 46 prüfen und freigeben.", tm: "Freitag", pv: "für dich · von MA-1 · Frist Freitag", ini: "DU", mein: true, status: { k: "or", l: "zugewiesen" } });
    const abt = zeilen("abt");
    expect(abt.map((z) => z.pv)).toEqual(["für Abteilung Lohnbuchhaltung · von MA-1 · Frist Morgen", "für Abteilung Fuhrpark · von MA-1 · ohne Frist"]);
    expect(zeilen("vergeben")[0].pv).toBe("für MA-7 · von dir · ohne Frist");
  });
  it("Profil : gestes aux mêmes porteurs regroupés, ordre Administrator · GF · Teamleiter", () => {
    expect(profilRechteSatz([["„📢 An ALLE“", ["teamleiter", "master", "chefin"]], ["Anheften", ["chefin", "master", "teamleiter"]], ["Aufgaben zuweisen", ["master", "chefin", "teamleiter"]]], label))
      .toBe("„📢 An ALLE“, Anheften und Aufgaben zuweisen nur Administrator, Geschäftsführung, Teamleiter");
    expect(profilRechteSatz([["A", ["master"]], ["B", ["master", "einsatzleiter"]], ["C", []]], label)).toBe("A nur Administrator · B nur Administrator, Einsatzleitung");
  });
});
