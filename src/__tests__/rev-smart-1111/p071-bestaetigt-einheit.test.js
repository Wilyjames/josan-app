// REPRIS DU PARCOURS 071 (rev-smart, vert) : « 0/7 bestätigt » (Lage, compte en SCHICHTEN) et « 0/5 bestätigt » (Cockpit, en-tête du Wochenplan : compte en PERSONNES) pour la même KW, sans unité — à verdir par la correction dans src/lib/smart/startTag.js:122 (mot du compteur) et App.jsx:6348 (anneau du Cockpit)
//
// Parcours 071 (QM, 11.11.2026), mesuré dans l'app locale, KW 42 : Lage « Bestätigungen
// nachfassen · 5 Leute · KW 42 · 0/7 bestätigt » ; Cockpit « 0/5 BESTÄTIGT » ;
// Wochenplan « ✓ 0/5 bestätigt ». Les deux nombres sont justes (wochenBilanz,
// bestaetigung/logic.js:415, compte les PERSONNES entièrement vertes ; dispoBestaetigung,
// startTag.js:86, compte les SCHICHTEN) — mais le même mot pour deux unités fait lire
// au QM deux chiffres contradictoires.
// Correction proposée : startTag.js:122 `wort: "Schichten bestätigt"` ; App.jsx:6348
// label `${confN}/${confGesamt} ${tt("Leute bestätigt")}` (ligne remplacée une pour une) ;
// idem pour l'en-tête du Wochenplan s'il lit wochenBilanz.
import { describe, it, expect } from "vitest";
import { dispoErledigen } from "../../lib/smart/startTag.js";

describe("Parcours 071 · le compteur « bestätigt » dit son unité", () => {
  it("le compteur de la Lage nomme les Schichten", () => {
    const z = dispoErledigen({ bestaetigung: { wocheTag: "KW 42", leute: 5, schichten: 7, abgelehnt: 0, ueberfaellig: 0, gesamt: 7, bestaetigt: 0, rueckmeldungen: 0 }, erlaubt: ["unbest"] });
    expect(z[0].meter).toEqual({ wert: 0, von: 7, wort: expect.stringMatching(/Schicht/) });
  });
});
