// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw) — BANC DE RENDU de fuhrpark:fahrzeug_notiz_eng = "an" (migration 432410, A3-01).
//  La clé retire la lecture REST directe de fahrzeuge.notiz et .daten. Fiche : « une Kraftstoff-Anfrage d'un Mitarbeiter montre
//  toujours la liste des véhicules et l'avertissement TÜV ». Jugé ici : MA Tank et Neue Anfrage, fuhrpark et kraftstoff (Lage),
//  390 px ; même liste reçue (GET fahrzeuge, même nombre de lignes) et même nombre de boutons véhicule AUS / EIN ;
//  aucun appel REST en erreur NEUF sous EIN ; 0 sortie. DONNÉES INVENTÉES. Lanceur-piège.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { laufen, finde, gemeinsam, schluessel } from "./rendu-serveur-hilfe.js";

let aus, ein;
beforeAll(() => { ({ aus, ein } = laufen("notiz")); }, 3600000);

describe("notiz_eng : le monde porte la clé seule", () => {
  it("EIN : an ; AUS : absente", () => schluessel(aus, ein, "fuhrpark:fahrzeug_notiz_eng", "an"));
});

describe("notiz_eng : rendu 390 px, rien de neuf sous EIN", () => {
  for (const nr of ["notiz-ma-tank", "notiz-ma-anfrage", "notiz-fuhrpark", "notiz-kraftstoff"]) {
    it(`${nr} : ouvert, propre, 0 appel REST en erreur neuf, 0 sortie`, () => { gemeinsam(aus, ein, nr); });
  }
  it("Neue Anfrage (MA) : la liste des véhicules est lue et rendue, la même sous AUS et sous EIN", () => {
    const e = finde(ein, "notiz-ma-anfrage"); const a = finde(aus, "notiz-ma-anfrage");
    expect(a.fahrzeugeN, "AUS : GET fahrzeuge lu (témoin du banc)").toBeGreaterThan(0);
    expect(e.fahrzeugeN, "EIN : même nombre de véhicules reçus").toBe(a.fahrzeugeN);
    expect(e.zeichen, "EIN : même nombre de boutons véhicule (.kfs-list)").toBe(a.zeichen);
  });
});
