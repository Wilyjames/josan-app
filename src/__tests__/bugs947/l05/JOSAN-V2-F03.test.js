//  JOSAN-V2-F03 — la detection du jour de la semaine lisait des SOUS-CHAINES.
//
//  `zeitAus` cherchait chaque racine de jour avec `n.includes(w)`. Une racine
//  courte se cache dans un mot ordinaire : « marti » (mardi roumain) dort dans
//  « Martin », « joi » (jeudi roumain) dans « joint », « sali » (mardi turc)
//  dans « Salih ». La phrase gagnait alors un `wochentag`, donc `hatTag`, et la
//  question partait en TAGESLAGE ou WER_KANN au lieu de ce qui etait demande.
//
//  Ce que la correction garde : le mot ENTIER decide. Un prefixe n'est accepte
//  que pour les racines longues, celles qui portent vraiment une forme flechie
//  (« dienstags », « montags »).
import { describe, it, expect } from "vitest";
import { zeitAus } from "../../../lib/assistent/grammatik.js";

describe("JOSAN-V2-F03 — un nom propre n'est pas un jour de la semaine", () => {
  it("« Martin » ne porte pas mardi", () => {
    const z = zeitAus("Wer arbeitet mit Martin");
    expect(z == null || z.wochentag === null).toBe(true);
  });

  it("« joint » ne porte pas jeudi", () => {
    const z = zeitAus("Wir brauchen noch joint Material");
    expect(z == null || z.wochentag === null).toBe(true);
  });

  it("« Salih » ne porte pas mardi", () => {
    const z = zeitAus("Hat Salih schon abgegeben");
    expect(z == null || z.wochentag === null).toBe(true);
  });

  it("« cumartesi » (samedi turc) reste samedi, pas vendredi", () => {
    //  « cuma » (vendredi) est un prefixe de « cumartesi » : la lecture par
    //  sous-chaine donnait vendredi (index 4) au lieu de samedi (index 5).
    expect(zeitAus("cumartesi").wochentag).toBe(5);
  });

  it("les jours reellement nommes sont toujours lus", () => {
    expect(zeitAus("Was machen wir Montag").wochentag).toBe(0);
    expect(zeitAus("Dienstag frei").wochentag).toBe(1);
    expect(zeitAus("mercredi").wochentag).toBe(2);
    expect(zeitAus("joi").wochentag).toBe(3);
    expect(zeitAus("Wer kann Freitag").wochentag).toBe(4);
    expect(zeitAus("samedi").wochentag).toBe(5);
    expect(zeitAus("Sonntag").wochentag).toBe(6);
  });

  it("la forme flechie allemande passe encore", () => {
    expect(zeitAus("dienstags immer Fruehschicht").wochentag).toBe(1);
    expect(zeitAus("montags").wochentag).toBe(0);
  });
});
