// Q3 (17.11.2026) · QUI peut libérer une Ist-Zeit (marque « ok » = payée sur l'Ist) ?
// La porte du client (zeitbefund/repository.js#istSetzen) et la garde du serveur (app_state_ist_pruefung_garde) ne jugent
// pas elles-mêmes le droit de libérer d'un profil interne : elles ne refusent « ok » qu'à la session Mitarbeiter.
// Ce qui tient la règle, ce sont les DROITS : tout rôle qui écrit le Zeitbefund porte l'un des deux droits de libération
// (sonder.ist_freigabe — Zeiterfassung ; sonder.ist_bestaetigen — « Ist-Zeiten bestätigen », Monat).
// Ce banc fige cet invariant sur les droits de PRODUCTION : un rôle qui recevrait l'écriture sans l'un des deux droits
// pourrait libérer pour la paie sans y être habilité — le banc rougit ce jour-là. Aucune donnée de personne.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const zeilen = JSON.parse(readFileSync("supabase/baseline/rollenrechte-produktion.json", "utf8")).zeilen;
const je = new Map();
for (const [rolle, recht] of zeilen) (je.get(rolle) || je.set(rolle, new Set()).get(rolle)).add(recht);
const SCHREIBT = ["schreiben.zeitbefund", "zeitbefund.write"], LIBERE = ["sonder.ist_freigabe", "sonder.ist_bestaetigen"];

describe("Q3 · libérer une Ist-Zeit : les droits tiennent la règle", () => {
  it("droits de production : tout rôle qui écrit le Zeitbefund porte ist_freigabe ou ist_bestaetigen", () => {
    const schreiber = [...je].filter(([, r]) => SCHREIBT.some((x) => r.has(x))).map(([rolle]) => rolle).sort();
    expect(schreiber.length).toBeGreaterThan(0);
    expect(schreiber.filter((rolle) => !LIBERE.some((x) => je.get(rolle).has(x)))).toEqual([]);
  });
  it("le Lohn libère (ist_freigabe) et écrit le Zeitbefund — la base du lot « Istzeit du Lohn »", () => {
    expect(je.get("lohn").has("sonder.ist_freigabe") && je.get("lohn").has("schreiben.zeitbefund")).toBe(true);
  });
  it("les deux droits de libération existent au catalogue ; la session Mitarbeiter, elle, est refusée par le serveur (banc kv-droits, P4)", () => {
    const katalog = readFileSync("src/lib/rechteKatalog.js", "utf8"), kvd = readFileSync("src/__tests__/kv-droits/kv-droits-pglite.test.js", "utf8");
    for (const recht of LIBERE) expect(katalog).toContain(`["${recht}"`);
    expect(kvd).toContain("state:ist — la Sakra ne libère pas (st « ok ») l'Ist-Zeit d'un collègue");
  });
});
