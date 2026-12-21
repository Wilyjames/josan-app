// V2 · C2-RELECTURE (F29, lot 2, 19.12.2026) — plausibles de la relecture tranchés par banc (modell).
//  · ebenen.js `ebenePruefen` (clé concept:v2_modell_ebenen_1219) : une Personne ne garde QUE ses champs connus
//    (liste blanche) — un motif sous un autre nom (« motiv », « abwesenheit.grund », « bemerkung ») ne sort jamais ;
//  · verbessern.js : le banc est dans verstehen-1219.test.js (seul fichier autorisé à l'importer, garde AUS) ;
//  · tafel64.js `mehrkosten` : écarté — les sommes de kostenStand sont déjà au centime, B−A et A−B restent symétriques.
// Données fictives. À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { ebenePruefen } from "../ebenen.js";
import { mehrkosten } from "../tafel64.js";

describe("concept 5.1 · relecture 2 — Person : nur bekannte Felder, nie ein Grund", () => {
  const roh = { id: "ma-x", qualifikationen: ["SI"], verfuegbar: [], bestaetigungen: [], name: "Muster",
    motiv: "Krankheit", bemerkung: "Kur in Musterstadt", abwesenheit: { grund: "Krankheit" }, abwesend: "Krankheit", stadt: "Musterstadt" };
  const r = ebenePruefen("person", roh);
  it("kein Motiv, keine Stadt in der gespeicherten Kopie ; abwesend = true", () => {
    expect(JSON.stringify(r.objekt)).not.toMatch(/Krank|Kur|Musterstadt/);
    expect(r.objekt.abwesend).toBe(true);
    expect(r.objekt).toMatchObject({ id: "ma-x", qualifikationen: ["SI"], name: "Muster" });
  });
  it("andere Ebenen : unverändert (alle Felder bleiben)", () => {
    expect(ebenePruefen("fahrzeug", { id: "V-1", plaetze: 5, notiz: "x" }).objekt).toEqual({ id: "V-1", plaetze: 5, notiz: "x" });
  });
});

describe("concept 6.4 · relecture 2 — Mehrkosten : B−A und A−B gleich groß (écarté)", () => {
  it("Cent-Beträge mit Halbcent-Eingaben", () => {
    const a = [{ id: "1", stand: "festgestellt", betrag: 0.125 }, { id: "2", stand: "geschaetzt", betrag: 2.675 }];
    const b = [{ id: "1", stand: "festgestellt", betrag: 0 }, { id: "2", stand: "geschaetzt", betrag: 0 }];
    const ab = mehrkosten(a, b).je, ba = mehrkosten(b, a).je;
    for (const k of Object.keys(ab)) expect(Math.abs(ab[k])).toBe(Math.abs(ba[k]));
  });
});
