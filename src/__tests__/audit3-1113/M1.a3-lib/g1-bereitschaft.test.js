// ============================================================
//  AUDIT 3e tour (M1.a3-lib, groupe g1) — SCHICHT-BEREITSCHAFT. A3-lib-05.
//
//  Question : une Stellungnahme ouverte (« hinweis », bereitschaft.js:93-99)
//  rend « Kritisch » une Schicht prête à moins de 24 h (bereitschaft.js:145).
//  Deux lectures du Wortlaut §117.2 (SZENARIEN TEST 31, exigence 3
//  « NON BLOQUANT … aucun verrou, aucun refus de planifier ») :
//   (a) le signal ne doit jamais donner le niveau « Kritisch » ;
//   (b) « non bloquant » veut dire : pas de verrou (`blockierend` faux, la
//       Schicht se planifie) ; le NIVEAU suit la règle commune « à 24 h, tout
//       point ouvert est Kritisch ».
//  DÉCISION M1 13.11 06:21Z : on applique la lecture qui suit le texte mot
//  pour mot, et si le texte reste ambigu, la plus prudente pour le MA (alerte
//  plus tôt). Le texte dit « aucun verrou » : c'est (b), qui est aussi la plus
//  prudente. Ce n'est donc PAS une faute ; ce banc ÉPINGLE le comportement
//  décidé (vert sur ee18deeb2c) pour qu'il ne change pas sans décision.
//
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtBereitschaft } from "../../../lib/bereitschaft.js";

const mitHinweis = (stundenBisStart) => schichtBereitschaft({
  personen: [{ name: "A. Muster", funktion: "150 SA", bestaetigt: true }],
  zeitOk: true, stundenBisStart,
  hinweise: [{ name: "A. Muster", text: "Schuldfrage offen: Muster-Vorfall" }],
});

describe("g1 · Bereitschaft — le signal qui suit l'homme : aucun verrou (décision M1 06:21Z, lecture b)", () => {
  it("le signal n'est jamais un verrou : la Schicht reste planifiable", () => {
    for (const h of [10, 48, 200]) expect(mitHinweis(h).blockiert).toBe(false);
  });
  it("à 10 h du départ, le niveau suit la règle commune des 24 h : « Kritisch » (alerte plus tôt)", () => {
    expect(mitHinweis(10).stufe).toBe("kritisch");
  });
  it("le signal reste gradué loin du départ (« Heute bearbeiten » à 48 h, « Beobachten » à 200 h)", () => {
    expect(mitHinweis(48).stufe).toBe("heute");
    expect(mitHinweis(200).stufe).toBe("beobachten");
  });
});
