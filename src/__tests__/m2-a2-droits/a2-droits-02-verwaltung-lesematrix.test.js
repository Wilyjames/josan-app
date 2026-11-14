// ============================================================
//  FAUTE-A2-droits-02 (mineur, audit A2 droits 13.11.2026) — lib/kvLeseRecht.js
//  Le miroir de la lesematrix pour state:verwaltung suivait 20261029180500
//  (verwaltung.daten_lesen | schreiben.abschluss). Depuis B2 (20261106120500
//  l.177-180) le serveur ne livre la ligne ENTIÈRE qu'à dokumente.medizinisch.select ;
//  les autres reçoivent la part « dispo ». Un profil Lohn (verwaltung.daten_lesen,
//  sans le médical) voyait « Quelle fehlt — Lesefehler » au lieu de « Eingeschränkte Sicht ».
//  Seule la bande change : aucune requête n'est arrêtée (le serveur juge). Rouge sur ee18deeb2c.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { kvGanzLesbar, quelleFehltGeteilt, kvGanzRechte } from "../../lib/kvLeseRecht.js";

const TABELLE = [
  { rolle: "lohn", permission: "verwaltung.daten_lesen" },
  { rolle: "verwaltung", permission: "verwaltung.daten_lesen" },
  { rolle: "verwaltung", permission: "dokumente.medizinisch.select" },
  { rolle: "administrator", permission: "dokumente.medizinisch.select" },
];
beforeEach(() => setRechteZeilen(TABELLE));

describe("A2-droits-02 : state:verwaltung suit la lesematrix d'aujourd'hui", () => {
  it("le miroir porte le droit de B2", () => {
    expect([...kvGanzRechte("state:verwaltung")]).toEqual(["dokumente.medizinisch.select"]);
  });
  it("Lohn (verwaltung.daten_lesen sans le médical) : un Nein connu → « Eingeschränkte Sicht »", () => {
    expect(kvGanzLesbar("state:verwaltung", ["lohn"])).toBe(false);
    expect(quelleFehltGeteilt(["state:verwaltung"], ["lohn"])).toEqual({ lesefehler: [], eingeschraenkt: ["state:verwaltung"] });
  });
  it("cas contraire : Verwaltung (avec le médical) → une ligne absente reste un Lesefehler", () => {
    expect(kvGanzLesbar("state:verwaltung", ["verwaltung"])).toBe(true);
    expect(quelleFehltGeteilt(["state:verwaltung"], ["verwaltung"])).toEqual({ lesefehler: ["state:verwaltung"], eingeschraenkt: [] });
  });
  it("cas contraire : table non lue → inconnu, rien n'est filtré (fail-open)", () => {
    setRechteZeilen([]);
    expect(kvGanzLesbar("state:verwaltung", ["lohn"])).toBe(null);
  });
});
