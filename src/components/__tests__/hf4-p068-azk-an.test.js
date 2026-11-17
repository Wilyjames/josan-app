// ============================================================
//  HF4 (16.11.2026, DIAG) — le VRAI parcours p068 (build local + Playwright,
//  monde de banc) sous read_from["zahlfeld:illisible_zurueck"] = "an" :
//  « 7:30 » dans l'AZK-Korrektur → rien n'est buché. (Le banc d'origine,
//  preuves-1111/p068-azk-ungueltig.test.js, est devenu le TÉMOIN AUS — acte de registre du 17.11.)
//  NB : la sonde garde son build dans BANK_TMP/josan-p068-dist-<scénario> et ne
//  le refait que s'il manque : lancer avec un BANK_TMP propre après un changement de code.
// ============================================================
import { describe, it, expect } from "vitest";
import { spielen } from "../../__tests__/preuves-1111/p068-_lauf.js";

describe("HF4 · parcours 068 sous zahlfeld:illisible_zurueck = an", () => {
  it("« 7:30 » → après le blur le champ revient vide, le bouton reste gris, aucune ligne au compte", () => {
    const e = spielen("azk-ungueltig-an.szenario.mjs");
    expect(e.schalter, "témoin : la clé est posée").toBe("an");
    expect(e.vorher.knopfAus, JSON.stringify(e)).toBe(true);
    expect(e.gebucht, JSON.stringify(e)).toEqual([]);
  }, 900000);
});
