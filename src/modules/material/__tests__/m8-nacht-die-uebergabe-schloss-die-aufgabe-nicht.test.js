// NUIT 21.11.2026 · M8.material — LA REMISE ENREGISTRÉE NE FERMAIT PAS LA TÂCHE.
//
// S176-5 (BUGS-947) a donné au juge `uebergabeFuer` le catalogue (un `ausgabe`
// en base ne porte que son `artikelId`, un signalement de la Sakra-Mappe ne
// porte souvent que le NOM), et BA-05 · A6 lui a donné l'instant (`now`) pour
// qu'une sortie planifiée ferme le manque quand son jour est là. Mais les deux
// SOURCES qui alimentent les écrans — `materialNichtErhaltenQuelle` (la Mappe
// du Mitarbeiter) et `materialNichtBereitQuelle` (la file de la
// Materialverwaltung) — appelaient le juge SANS catalogue et SANS instant :
// la remise était enregistrée, et la tâche restait ouverte des deux côtés.
import { describe, it, expect } from "vitest";
import { materialNichtErhaltenQuelle, materialNichtBereitQuelle, offeneMeldungen }
  from "../nichterhalten.js";

const BAU = "Bf Altona";
const INVENTAR = [{ id: "a1", name: "Leitkegel 75 cm", bestand: 20 }];
const JETZT = new Date("2026-10-14T10:00:00Z");
/** Signalement venu de la Mappe : le NOM de l'article, pas d'artikelId. */
const MELDUNG = {
  id: "m1", datum: "2026-10-12", baustelle: BAU,
  artikel: "Leitkegel 75 cm", artikelId: null, menge: 2, person: "Marek",
  gemeldetAm: "2026-10-12T07:00:00Z", zurueckgezogen: false,
};
/** La remise, stockée comme la base le fait : artikelId SEUL. */
const UEBERGABE = {
  id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: BAU, menge: 2,
  empfaenger: "Marek", ts: "2026-10-12T09:00:00Z",
};
const welt = (bewegungen) => ({ inventar: INVENTAR, bewegungen, nichtErhalten: [MELDUNG], weeks: [], now: JETZT });

describe("la remise enregistrée ferme la tâche dans les deux sources", () => {
  it("le juge, lui, la ferme déjà (catalogue + instant)", () => {
    expect(offeneMeldungen([MELDUNG], [UEBERGABE], { inventar: INVENTAR, now: JETZT })).toHaveLength(0);
  });

  it("file de la Materialverwaltung : ouverte avant la remise, fermée après", () => {
    expect(materialNichtBereitQuelle(welt([]))).toHaveLength(1);
    expect(materialNichtBereitQuelle(welt([UEBERGABE]))).toEqual([]);
  });

  it("Mappe du Mitarbeiter : la source accepte le catalogue et l'instant", () => {
    expect(materialNichtErhaltenQuelle([MELDUNG], [], { inventar: INVENTAR, now: JETZT })).toHaveLength(1);
    expect(materialNichtErhaltenQuelle([MELDUNG], [UEBERGABE], { inventar: INVENTAR, now: JETZT })).toEqual([]);
  });

  it("une sortie planifiée ferme quand son jour (Berlin) est là, pas avant", () => {
    const geplant = (tag) => ({ ...UEBERGABE, geplantFuer: tag });
    expect(materialNichtBereitQuelle(welt([geplant("2026-10-14")]))).toEqual([]);
    expect(materialNichtBereitQuelle(welt([geplant("2026-10-15")]))).toHaveLength(1);
  });

  it("sans catalogue ni instant, la source ne devine rien (comme avant)", () => {
    expect(materialNichtErhaltenQuelle([MELDUNG], [UEBERGABE])).toHaveLength(1);
    expect(materialNichtErhaltenQuelle(null, [])).toBe(null);
  });
});
