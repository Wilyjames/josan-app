// ============================================================
//  LE DROIT AUX CONGÉS VIENT DU CONTRAT — n°64, et il COMPTE (06.08.2026).
//
//  Wortlaut n°64 : « Droit aux congés : TEILZEIT = 12 jours, VOLLZEIT = 24
//  jours (défaut dérivé du contrat ; la Verwaltung peut ajuster à la main). »
//
//  Défaut trouvé au navigateur : la dérivation existait bien, mais SEULEMENT
//  comme pré-remplissage du formulaire d'édition. Le solde AFFICHÉ, lui,
//  comptait l'Anspruch pour 0 tant que personne n'avait ouvert la fiche et
//  enregistré. Séquence réelle : on donne un contrat Vollzeit à Daniel, on
//  approuve 5 jours de congé — l'écran de la Verwaltung annonce
//
//      Anspruch: —   Rest: −5
//
//  au lieu de 24 et 19. Un solde négatif inventé est plus dangereux qu'un
//  solde absent : celui-ci se remarque, celui-là se croit.
//
//  Le défaut par défaut doit donc s'APPLIQUER, pas seulement se proposer.
// ============================================================
import { describe, it, expect } from "vitest";
import { urlaubRest, urlaubAnspruchAnzeige } from "../modules/verwaltung/logic.js";
import { urlaubsAnspruchStandard } from "../lib/vertrag.js";

const VOLL = { vertrag: "vollzeit_168" };
const TEIL = { vertrag: "teilzeit_80" };
const SANS = { vertrag: "" };

describe("le droit dérivé du contrat compte dans le solde", () => {
  it("Vollzeit sans saisie : 24 jours de droit, 5 pris → il reste 19", () => {
    const std = urlaubsAnspruchStandard(VOLL);
    expect(std).toBe(24);
    expect(urlaubRest({ genommen: 5 }, new Date("2026-08-06"), std)).toBe(19);
  });

  it("Teilzeit sans saisie : 12 jours de droit", () => {
    const std = urlaubsAnspruchStandard(TEIL);
    expect(urlaubRest({ genommen: 5 }, new Date("2026-08-06"), std)).toBe(7);
  });

  it("le solde ne part JAMAIS en négatif sur un droit non configuré", () => {
    // C'est le défaut, dans sa forme exacte : Vollzeit, 5 jours approuvés.
    const std = urlaubsAnspruchStandard(VOLL);
    expect(urlaubRest({ genommen: 5 }, new Date("2026-08-06"), std)).toBeGreaterThan(0);
  });

  it("une saisie à la main garde le dernier mot sur le contrat", () => {
    const std = urlaubsAnspruchStandard(VOLL);   // 24
    expect(urlaubRest({ anspruch: 30, genommen: 5 }, new Date("2026-08-06"), std)).toBe(25);
  });

  it("un Anspruch saisi à 0 est une DÉCISION, pas un vide", () => {
    const std = urlaubsAnspruchStandard(VOLL);
    expect(urlaubRest({ anspruch: 0, genommen: 5 }, new Date("2026-08-06"), std)).toBe(-5);
  });

  it("sans contrat, rien n'est inventé", () => {
    expect(urlaubsAnspruchStandard(SANS)).toBe(null);
    expect(urlaubRest({ genommen: 0 }, new Date("2026-08-06"), null)).toBe(0);
  });

  it("le Übertrag valable s'ajoute au droit du contrat", () => {
    const std = urlaubsAnspruchStandard(VOLL);
    const avant = new Date("2026-02-01");            // avant le 30.03
    expect(urlaubRest({ uebertrag: 5, genommen: 0, jahr: 2026 }, avant, std)).toBe(29);
  });

  it("après le 30.03 le Übertrag est perdu, le droit du contrat reste", () => {
    const std = urlaubsAnspruchStandard(VOLL);
    const apres = new Date("2026-04-01");
    expect(urlaubRest({ uebertrag: 5, genommen: 0, jahr: 2026 }, apres, std)).toBe(24);
  });
});

describe("ce que l'écran affiche comme Anspruch", () => {
  it("dit la valeur du contrat ET qu'elle en vient", () => {
    expect(urlaubAnspruchAnzeige({}, 24)).toEqual({ wert: 24, ausVertrag: true });
  });
  it("dit la saisie sans prétendre qu'elle vient du contrat", () => {
    expect(urlaubAnspruchAnzeige({ anspruch: 30 }, 24)).toEqual({ wert: 30, ausVertrag: false });
  });
  it("n'affiche rien quand il n'y a ni saisie ni contrat", () => {
    expect(urlaubAnspruchAnzeige({}, null)).toEqual({ wert: null, ausVertrag: false });
  });
});
