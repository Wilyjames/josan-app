// F-080-2 (parcours 080, QM) — repris par rev-verlauf en banc unitaire (la sonde navigateur
// p080-qm-navigateur.rouge porte aussi des fautes hors du domaine verlauf) : les clés vues
// dans le filtre « Bereich » ont un nom allemand.
import { describe, it, expect } from "vitest";
import { bereichName } from "../../modules/verlauf/bereiche.js";

describe("F-080-2 · le filtre « Bereich » ne montre plus de clé brute", () => {
  const ERWARTET = { audit: "Audit", dossier: "Dossiers", einsatzsteuerung: "Einsatzsteuerung", erfahrung: "Erfahrung",
    kette: "Ketten", projekte: "Projekte", smart: "Aufgaben (Smart)", woerterbuch: "Wörterbuch", plan: "Einsatzplanung",
    zeitbefund: "Zeiterfassung", stammdaten: "Stammdaten", kaskade_journal: "Kaskaden-Journal", sonstige_antraege: "Sonstige Anträge" };
  for (const [k, v] of Object.entries(ERWARTET)) it(`« ${k} » → « ${v} »`, () => expect(bereichName(k)).toBe(v));
});
