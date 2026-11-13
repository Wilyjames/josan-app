// (ex-ROUGE, P083-F2 corrigé par a/l-p083-1111 le 11.11 : refus « nicht_gemessen ») « Was ist beim Kraftstoff auffällig? » reçoit la réponse des HEURES DU WOCHENPLAN (« Alle 25 gelesenen Werte sind gleich: nichts sticht heraus. Quelle: Wochenplan ») — à verdir par la correction dans src/lib/assistent/fachfragen.js (anomalieFrage, l.268-270)
//
// Parcours 083 (Material / Lager · Kraftstoff), 11.11.2026, joué en local (1366×768), compte p-rolle-material :
// /assistent, « Was ist beim Kraftstoff auffällig? » → « Alle 25 gelesenen Werte sind gleich: nichts sticht heraus.
// Quelle: Wochenplan ». Sur le même écran, le catalogue (src/lib/smart/katalog.js:200, « fuel-f5 ») dit de cette phrase
// « NOCH NICHT LESBAR — Das kann: Geschäftsführung, Kraftstoff, Lohnbuchhaltung, Administrator, Qualitätsmanagement,
// Teamleiter ». Josan rassure donc (« nichts sticht heraus ») sur un domaine qu'il ne lit pas, pour un profil sans
// la vue « fuel », avec des chiffres d'un autre domaine.
//
// La cause : fachfragen.js:59 reconnaît « auffällig » quel que soit le sujet ; anomalieFrage (l.270) ramène tout ce
// qui n'est pas « Abweichung » à MASS.STUNDEN (les heures du plan) ; le droit jugé est celui du plan (l.271-273).
import { describe, it, expect } from "vitest";
import { frageStellen } from "../../lib/assistent/faktenraum.js";

const WELT = { weeks: [] };

describe("P083-2 · une question d'anomalie sur le Kraftstoff ne reçoit pas les heures du plan", () => {
  it("témoin : « Gibt es Auffälligkeiten? » (sans sujet) reste la série des heures du plan", () => {
    const r = frageStellen("Gibt es Auffälligkeiten?", { drole: "material" }, WELT);
    expect(r.erkannt).toBe(true);
    expect(r.parameter && r.parameter.mass).toBe("stunden");
  });

  for (const satz of ["Was ist beim Kraftstoff auffällig?", "Gibt es Auffälligkeiten bei den Tankbelegen?"]) {
    it(`Material (sans vue fuel) : « ${satz} » n'est pas répondu par les heures du plan`, () => {
      const r = frageStellen(satz, { drole: "material" }, WELT);
      expect(r.parameter && r.parameter.mass).not.toBe("stunden");
      expect(r.antwort && r.antwort.frage).not.toBe("anomalie");
    });
  }

  it("Kraftstoff-Manager : même question, pas de réponse « Wochenplan » non plus (la phrase est « geplant »)", () => {
    const r = frageStellen("Was ist beim Kraftstoff auffällig?", { drole: "kraftstoff" }, WELT);
    expect(r.parameter && r.parameter.mass).not.toBe("stunden");
  });

  // Ajout de la correction (a/l-p083-1111) : le refus est NOMMÉ, et il n'avale pas les questions voisines.
  for (const satz of ["Was ist beim Kraftstoff auffällig?", "Gibt es Auffälligkeiten bei den Tankbelegen?", "Ist beim Diesel etwas ungewöhnlich?", "Auffälligkeiten beim Sprit?"]) {
    it(`« ${satz} » : refus « nicht_gemessen », sans réponse ni chiffre`, () => {
      const r = frageStellen(satz, { drole: "kraftstoff" }, WELT);
      expect(r.erkannt).toBe(true);
      expect(r.refus && r.refus.code).toBe("nicht_gemessen");
      expect(r.refus.text).toMatch(/Kraftstoff misst Josan noch nicht/);
      expect(r.antwort).toBeNull();
    });
  }

  it("témoin : « Sind die Abweichungen auffällig? » reste la série des écarts (pas de refus Kraftstoff)", () => {
    const r = frageStellen("Sind die Abweichungen auffällig?", { drole: "gf" }, WELT);
    expect(r.refus == null || r.refus.code !== "nicht_gemessen").toBe(true);
  });
});
