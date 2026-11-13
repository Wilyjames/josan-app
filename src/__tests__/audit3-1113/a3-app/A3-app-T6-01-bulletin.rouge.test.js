// A3-app-T6-01 (audit métier, 13.11) — LE BULLETIN PDF NE PASSE PAS PAR LA PORTE DE LA PAIE.
// Lohn-Monat (legacy) › Mitarbeiter-Verlauf › « 📄 Lohnabrechnung als PDF » appelle
// printLohnabrechnung, qui choisit SES Einsätze par `wirk.zaehlt` seul. La table
// « LOHN-GRUNDLAGE » de la même vue passe par useLohnMonatQuellen → zaehltMit
// (konfig bornée au jour : bisTag/bisJetzt). Une Schicht planifiée APRÈS aujourd'hui
// (même mois) entre donc au Brutto du bulletin et pas à la table — le salarié reçoit
// un montant que la paie ne verse pas. Rouge sur ee18 ; vert quand le bulletin lit la
// même porte (zaehltMit / lohnZaehltMarkiert / bisTag / l'agrégat du module).
import { describe, it, expect } from "vitest";
import { appAllein } from "../../_quelle.js";

function koerper() {
  const src = appAllein();
  const a = src.indexOf("function printLohnabrechnung(");
  expect(a).toBeGreaterThan(0);
  const b = src.indexOf("\nfunction ", a + 10);
  return src.slice(a, b > a ? b : a + 20000);
}

describe("A3-app-T6-01 · bulletin PDF = même porte que la paie", () => {
  it("printLohnabrechnung ne choisit pas ses Einsätze par wirk.zaehlt seul", () => {
    const k = koerper();
    const gardeDeLaPaie = /zaehltMit|lohnZaehltMarkiert|bisTag|lohnMonatEinheitlich|berechneLohnMonat/.test(k);
    expect(gardeDeLaPaie, "le bulletin doit passer par la porte zaehltMit (borne du jour) comme la table Lohn-Grundlage").toBe(true);
  });
});
