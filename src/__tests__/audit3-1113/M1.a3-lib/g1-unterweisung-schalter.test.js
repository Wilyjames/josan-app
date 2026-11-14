// ============================================================
//  A3-lib-03 — l'interrupteur `unterweisung:nur_eigene`.
//  AUS (nurEigene: false, ce que lit eigeneUnterweisungen tant que la clé
//  n'est pas « an ») = le résultat d'avant, au bit près. AN = seule la ligne
//  vivante qui nomme le dossier reste. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { unterweisungenAusAblage, tabellenZeilenErgaenzen } from "../../../lib/unterweisung-zeilen.js";

const HEUTE = new Date("2026-11-13T12:00:00.000Z");
const ABLAGE = { schulungen: [{ id: "s-mein", mitarbeiterId: "m-tl", thema: "Muster-Unterweisung TL", von: "2026-10-01", ablaufAm: "2027-10-01" }] };
const TABELLE = [
  { id: "t2", source_key: "s-fremd", mitarbeiter_id: "m-andere", thema: "Muster-Andere", datum: "2026-09-01", ablauf_am: null, notiz: null },
  { id: "t4", source_key: null, mitarbeiter_id: "m-tl", thema: "Muster-Tabelle eigen", datum: "2026-07-01", ablauf_am: null, notiz: null },
  { id: "t5", source_key: null, mitarbeiter_id: "m-tl", thema: "Muster-Tabelle gelöscht", datum: "2026-06-01", ablauf_am: null, notiz: null, deleted_at: "2026-06-02T00:00:00Z" },
];
const themen = (r) => r.zeilen.map((z) => z.thema);

describe("A3-lib-03 · interrupteur unterweisung:nur_eigene", () => {
  it("AUS : tout ce que la table rend est ajouté, comme avant", () => {
    const a = unterweisungenAusAblage(ABLAGE, "m-tl", HEUTE);
    expect(themen(tabellenZeilenErgaenzen(a, TABELLE, HEUTE, { maId: "m-tl", nurEigene: false })))
      .toEqual(["Muster-Unterweisung TL", "Muster-Andere", "Muster-Tabelle eigen", "Muster-Tabelle gelöscht"]);
  });
  it("AN : seule la ligne vivante du dossier est ajoutée", () => {
    const a = unterweisungenAusAblage(ABLAGE, "m-tl", HEUTE);
    expect(themen(tabellenZeilenErgaenzen(a, TABELLE, HEUTE, { maId: "m-tl", nurEigene: true })))
      .toEqual(["Muster-Unterweisung TL", "Muster-Tabelle eigen"]);
  });
});
