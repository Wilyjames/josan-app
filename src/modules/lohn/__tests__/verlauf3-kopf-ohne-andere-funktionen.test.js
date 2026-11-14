// ============================================================
//  14.11.2026 · VERLAUF n°3 (t41, couloir lm2) — le Kopf ne lit que ce qu'on écrit.
//
//  stundenzettelRegel.js:365 fusionnait `kopf.andereFunktionen` dans les Lohngruppen du Kopf.
//  Personne n'écrit ce champ (9e8c3547dc ; aucun import de Stundenzettel ne le produit), et le
//  registre de l'item (RAPPORT-m1-lohn-algo-okt-1111.md, « Règle de référence RÉGLABLE ») ne le
//  demande pas. DÉCIDÉ : le garde mort part ; le Kopf se lit dans `kopf.funktionen` seul.
//  Tout est ERFUNDEN (aucune personne, aucune vraie donnée de paie).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { stundenzettelPruefen } from "../stundenzettelRegel.js";

const QUELLE = readFileSync(fileURLToPath(new URL("../stundenzettelRegel.js", import.meta.url)), "utf8");
const VZ = { art: "vollzeit", soll: 168 };
const schicht = (datum, von, bis, pauseMin, als = "100", extra = {}) => ({ datum, als, von, bis, pauseMin, ...extra });
const kopfFehler = (kopf) => stundenzettelPruefen({ monat: "2026-10", tage: [schicht("2026-10-13", "08:00", "16:30", 30, "100")], kopf }, { vertrag: VZ })
  .fehler.filter((f) => f.art === "KOPF_NICHT_SUMME" || f.art === "KOPF_LEER").map((f) => `${f.art}:${f.feld}`);

describe("VERLAUF n°3 · le Kopf ne lit plus un champ que personne n'écrit", () => {
  it("la source ne lit plus kopf.andereFunktionen (ni code, ni contrat de l'entrée)", () => {
    expect(QUELLE).not.toMatch(/andereFunktionen/);
  });
  it("un champ andereFunktionen glissé dans le Kopf ne compte pas : seul kopf.funktionen fait la somme", () => {
    // 8 h en 100 dans les lignes, 8 h en 100 dans funktionen : juste. Le champ fantôme ne doit rien ajouter.
    expect(kopfFehler({ funktionen: { 100: 8 }, andereFunktionen: { 100: 8, 375: 4 } })).toEqual([]);
  });
  it("sans funktionen, le Kopf est vide même si le champ fantôme porte des heures", () => {
    expect(kopfFehler({ andereFunktionen: { 100: 8 } })).toEqual(["KOPF_LEER:funktionen"]);
  });
  it("le comportement écrit ne change pas : funktionen juste = aucun écart ; funktionen faux = l'écart nommé", () => {
    expect(kopfFehler({ funktionen: { 100: 8 } })).toEqual([]);
    expect(kopfFehler({ funktionen: { 100: 6 } })).toEqual(["KOPF_NICHT_SUMME:funktion.100"]);
  });
});
