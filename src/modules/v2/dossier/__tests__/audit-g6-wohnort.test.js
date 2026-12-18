// AUDIT §19 G6 (18.12.2026) — le miroir client (speicher.js) : clé v2audit:g6_wohnort_1218 AUS = comme hier ; AN = lieu de vie refusé.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { dossierOeffnen, varianteHinzufuegen } from "../entscheidung.js";
import { verboteneSchluessel, wohnortAn, zumSpeichern, WOHNORT_SCHALTER } from "../speicher.js";

afterEach(() => schalterLeserSetzen(null));
const dossier = (ergebnis) => varianteHinzufuegen(dossierOeffnen({ mandat: { objekt: "B", verantwortlich: "dispo" }, ausgang: { stichtag: 1 } }), { name: "A", ergebnis });

describe("AUDIT 19 · G6 client", () => {
  it("AUS : le lieu de vie passe (même résultat qu'avant) ; la paie reste refusée", () => {
    expect(wohnortAn()).toBe(false);
    expect(verboteneSchluessel({ p: { wohnort: "x" } })).toBe(false);
    expect(zumSpeichern(dossier({ wohnort: "x" })).ok).toBe(true);
    expect(verboteneSchluessel({ lohn: 1 })).toBe(true);
  });
  it("AN : lieu de vie refusé à toute profondeur ; lieu de la Baustelle permis", () => {
    schalterLeserSetzen(() => ({ [WOHNORT_SCHALTER]: "an" }));
    expect(wohnortAn()).toBe(true);
    expect(verboteneSchluessel({ a: [{ Anschrift: "x" }] })).toBe(true);
    expect(zumSpeichern(dossier({ heimatort: "x" }))).toEqual({ ok: false, fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" });
    expect(zumSpeichern(dossier({ baustelle: { ort: "B", adresse: "Weg 1" } })).ok).toBe(true);
  });
});
