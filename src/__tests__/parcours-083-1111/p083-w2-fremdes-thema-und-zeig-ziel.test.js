// REVUE P083, WAGON 2 (a/l-p083-1111, 11.11.2026) — les voisines de P083-F1 et P083-F2 dans
// src/lib/assistent/fachfragen.js et src/lib/assistent/auftragKatalog.js.
//
//  W2-1  « Vergleiche den Lohn / den Kraftstoff / die Kosten Oktober mit September » recevait la
//        comparaison des HEURES DU PLAN (massAus rend STUNDEN à tout ce qui n'est ni écart ni LN).
//  W2-2  « Ist beim Lohn / Material / Urlaub etwas auffällig? » : même rabat sur les heures du plan.
//  W2-3  « Sind die Leistungsnachweise auffällig? » : massAus dit LN, anomalieFrage le ramenait aux heures.
//  W2-4  le refus F2 (`tank\w*`) avalait « Sind die Stunden beim Tanklager Nord auffällig? ».
//  W2-5  « Zeig mir die Tankbelege » / « Zeig mir den Urlaub » ouvraient le PLAN sous l'étape
//        « Den Schirm öffnen, der das zeigt ».
import { describe, it, expect } from "vitest";
import { frageStellen } from "../../lib/assistent/faktenraum.js";
import { lesen } from "../../lib/assistent/grammatik.js";
import { zuAuftrag } from "../../lib/assistent/auftragKatalog.js";

const WELT = { jetzt: "2026-11-11T10:00:00Z", data: { weeks: [] }, abweichungen: [] };
const K = { drole: "material" };
const frage = (s, k = K) => frageStellen(s, k, WELT);

describe("W2-1 · comparer un sujet non mesuré ne compare pas les heures du plan", () => {
  for (const satz of ["Vergleiche den Kraftstoff im Oktober mit September", "Vergleiche den Lohn Oktober mit September",
    "Vergleiche die Kosten von Oktober mit September", "Vergleiche den Urlaub im Oktober mit September"]) {
    it(`« ${satz} » : refus « nicht_gemessen »`, () => {
      const r = frage(satz);
      expect(r.frage).toBe("vergleich");
      expect(r.refus && r.refus.code).toBe("nicht_gemessen");
      expect(r.antwort).toBeNull();
      expect(r.parameter).toBeNull();
    });
  }
  it("témoin : « Vergleiche Oktober mit September » reste la comparaison des heures", () => {
    const r = frage("Vergleiche Oktober mit September");
    expect(r.refus).toBeNull();
    expect(r.parameter.mass).toBe("stunden");
  });
  it("témoin : la mesure nommée gagne — « Vergleiche die Stunden beim Materiallager Durlach mit Kandel »", () => {
    const r = frage("Vergleiche die Stunden beim Materiallager Durlach mit Kandel");
    expect(r.refus == null || r.refus.code !== "nicht_gemessen").toBe(true);
  });
  it("témoin : un chantier « Tanklager » n'est pas un sujet — « Vergleiche Tanklager Nord mit Kandel »", () => {
    const r = frage("Vergleiche Tanklager Nord mit Kandel");
    expect(r.refus == null || r.refus.code !== "nicht_gemessen").toBe(true);
  });
});

describe("W2-2 / W2-3 · une anomalie d'un sujet non mesuré n'est pas répondue par les heures du plan", () => {
  for (const satz of ["Ist beim Lohn etwas auffällig?", "Gibt es Ausreißer beim Material?", "Ist beim Urlaub etwas ungewöhnlich?",
    "Sind die Leistungsnachweise auffällig?"]) {
    it(`« ${satz} » : refus « nicht_gemessen »`, () => {
      const r = frage(satz);
      expect(r.frage).toBe("anomalie");
      expect(r.refus && r.refus.code).toBe("nicht_gemessen");
      expect(r.antwort).toBeNull();
    });
  }
  it("le Kraftstoff garde sa phrase (P083-F2)", () => {
    expect(frage("Was ist beim Kraftstoff auffällig?").refus.text).toMatch(/beim Kraftstoff misst Josan noch nicht/);
  });
});

describe("W2-4 · le refus n'avale pas une question qui nomme sa mesure", () => {
  for (const satz of ["Sind die Stunden beim Tanklager Nord auffällig?", "Sind die Stunden beim Materiallager auffällig?"]) {
    it(`« ${satz} » reste la série des heures`, () => {
      const r = frage(satz);
      expect(r.refus).toBeNull();
      expect(r.parameter.mass).toBe("stunden");
    });
  }
  it("« Gibt es auffällige Abweichungen beim Kraftstoff? » reste la question des écarts (jugée sur sa vue)", () => {
    const r = frage("Gibt es auffällige Abweichungen beim Kraftstoff?", { drole: "master" });
    expect(r.refus == null || r.refus.code !== "nicht_gemessen").toBe(true);
    expect(r.parameter && r.parameter.mass).toBe("abweichungen");
  });
});

describe("W2-5 · « zeig » ouvre l'écran de l'objet lu, pas le plan à sa place", () => {
  const ziel = (satz) => {
    const { auftrag, fehlt } = zuAuftrag(lesen(satz, { jetzt: new Date(WELT.jetzt) }));
    expect(fehlt).toEqual([]);
    expect(auftrag.id).toBe("oeffnen");
    return auftrag.schritte[0].args;
  };
  it("« Zeig mir die Tankbelege » → vue fuel", () => {
    expect(ziel("Zeig mir die Tankbelege")).toEqual({ ziel: "fuel", view: "fuel" });
  });
  it("« Zeig mir den Urlaub » → vue abwesenheiten", () => {
    expect(ziel("Zeig mir den Urlaub")).toEqual({ ziel: "abwesenheiten", view: "abwesenheiten" });
  });
  it("témoins : Fahrzeuge → fzliste ; objet inconnu → plan (inchangé)", () => {
    expect(ziel("Zeig mir die Fahrzeuge").view).toBe("fzliste");
    expect(zuAuftrag({ verb: "zeig", objekt: null }).auftrag.schritte[0].args.view).toBe("plan");
  });
});
