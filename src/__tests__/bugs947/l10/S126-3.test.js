// ============================================================
//  BUGS-947 / L10 · S126-3 — DEUX HOMONYMES VOYAIENT CHACUN LES ABSENCES
//  DE L'AUTRE.
//
//  Le fait : dans `meineAngaben`, les Scheine passent par le garde-fou
//  `nameGeteilt` — quand un nom est porte par plusieurs personnes, on ne
//  prete a personne ce qu'on ne sait pas lui attribuer. Les ABSENCES, dix
//  lignes plus bas, n'avaient pas ce garde : un Antrag sans
//  `mitarbeiterId` etait rapproche par le NOM SEUL. Deux Thomas Mueller
//  voyaient donc chacun les conges ET LES MALADIES de l'autre — une donnee
//  de sante montree a qui n'y a aucun droit, et un planificateur qui croit
//  l'homme en conge quand il est au chantier.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { meineAngaben } from "../../../modules/einsatzsteuerung/logic.js";

const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Thomas Muster", start: "Musterweg 1, Hansestadt" },
    { id: "MA-2", name: "Thomas Muster", start: "Beispielallee 2, Seestadt" },
    { id: "MA-3", name: "Anna Beispiel", start: "Probeweg 3, Hansestadt" },
  ],
};
const A = (o) => ({ typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-05", ...o });

const MA = (id) => SD.mitarbeiter.find((m) => m.id === id);
const akte = (id, antraege) => meineAngaben(
  { stammdaten: SD, antraege: antraege || [], qualis: [] }, MA(id), { heute: "2026-05-01" });

describe("S126-3 · un nom partage ne prete plus les absences d'un autre", () => {
  it("un Antrag SANS identifiant n'est attribue a aucun des deux homonymes", () => {
    const antraege = [A({ id: "AN-1", name: "Thomas Muster", typ: "krank" })];
    expect(akte("MA-1").abwesenheiten).toEqual([]);
    expect(akte("MA-1", antraege).abwesenheiten).toEqual([]);
    expect(akte("MA-2", antraege).abwesenheiten).toEqual([]);
  });

  it("et la lacune le DIT — le silence n'est pas une reponse", () => {
    const a = akte("MA-1", [A({ id: "AN-1", name: "Thomas Muster", typ: "krank" })]);
    expect(a.luecken.some((l) => l.code === "person_unklar")).toBe(true);
  });

  it("avec l'identifiant, l'absence revient a son homme, et a lui seul", () => {
    const antraege = [A({ id: "AN-1", name: "Thomas Muster", mitarbeiterId: "MA-2", typ: "krank" })];
    expect(akte("MA-2", antraege).abwesenheiten).toEqual([{ art: "Krank", von: "2026-06-01", bis: "2026-06-05" }]);
    expect(akte("MA-1", antraege).abwesenheiten).toEqual([]);
  });

  it("un nom UNIQUE garde la lecture par nom — rien n'est perdu", () => {
    const antraege = [A({ id: "AN-2", name: "Anna Beispiel" })];
    expect(akte("MA-3", antraege).abwesenheiten)
      .toEqual([{ art: "Urlaub genehmigt", von: "2026-06-01", bis: "2026-06-05" }]);
  });

  it("la meme doctrine que les Scheine, mesuree cote a cote", () => {
    const qualis = [{ maId: "thomas-muster", name: "SKT-Schein", ablauf: "2026-01-01" }];
    const mit = meineAngaben({ stammdaten: SD, antraege: [], qualis }, MA("MA-1"), { heute: "2026-05-01" });
    expect(mit.scheine).toEqual([]);
    expect(mit.abwesenheiten).toEqual([]);
  });
});
