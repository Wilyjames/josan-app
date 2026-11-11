// AUDIT PLAN 11.11 — F-PLAN-02 (rouge sur la prod 32i @c15b37dde7).
// La porte (`darfEingeplantWerden`) lit un homme SANS fonction comme Helfer
// (mitStandardFunktion, « Meldung 10 »). L'écran PLANSPERRE — JE FUNKTION
// compte et nomme les personnes fermées avec `lageFuerFunktion`, qui ne
// regarde QUE les hommes dont la liste porte le code : l'homme sans fonction
// est fermé par la porte et absent du compte — et du dialogue « Sperre
// verschärfen? » (il n'apparaît pas, et si tous les Helfer sont sans
// fonction, le dialogue ne s'ouvre même pas). Cas inventé, noms fictifs.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { darfEingeplantWerden } from "../../modules/einsatzsteuerung/logic.js";
import { PLANSPERRE_SCHALTER, STUFE, typMitStufe } from "../../modules/verwaltung/plansperreFunktion.js";
import { lageFuerFunktion } from "../../modules/verwaltung/plansperreLage.js";

const PS = { id: "typ-ps-200", name: "Prüfungsschein Helfer (fiktiv)", kategorie: "pruefung", pflicht: false,
  voraussetzungFuerFunktionen: ["200"], warnungTage: [30, 7] };

describe("F-PLAN-02 lageFuerFunktion oublie l'homme sans fonction que la porte lit Helfer", () => {
  afterEach(() => _readFromFuerBank({}));
  it("la porte le ferme pour 200 ; l'écran doit le compter parmi les gesperrt", () => {
    _readFromFuerBank({ [PLANSPERRE_SCHALTER]: "ein" });
    const typ = typMitStufe(PS, "200", STUFE.STRENG);
    const ma = { id: "ma-x", name: "Xaver Fiktiv", funktionen: [] };
    const tuer = darfEingeplantWerden(ma, { datum: "2026-11-12" },
      { maDokumente: [], dokumentTypen: [typ], stammdaten: {}, maFunktionen: {} });
    expect(tuer.erlaubt).toBe(false);   // la porte : fermé (Helfer par défaut)
    const lage = lageFuerFunktion({ code: "200", mitarbeiter: [ma], maDokumente: [], dokumentTypen: [typ],
      maFunktionen: {}, einstellungen: null, jetzt: new Date("2026-11-12T10:00:00") });
    expect(lage.gesperrt).toEqual(["Xaver Fiktiv"]);   // prod : [] — l'écran ne le voit pas
  });
});
