// ============================================================
//  E7 BRANCHÉ — LE BARÈME ATTEINT ENFIN LE VRAI CLASSEMENT.
//
//  E7 posait quatre stratégies et un jeu de poids par stratégie, mais rien ne
//  les appelait : `kandidatScore` lisait `GEWICHT` en dur. Une stratégie qu'on
//  ne peut pas passer au moteur n'est pas une stratégie, c'est une constante.
//
//  LE BRANCHEMENT DEVAIT NE RIEN CHANGER, ET C'EST LA CONDITION.
//  Un branchement qui déplacerait les nombres en même temps qu'il ouvre le
//  mécanisme serait irrelisable : on ne saurait plus si une différence vient
//  de la stratégie ou de nous. Même principe qu'en U2.1 — ouvrir la boîte
//  sans rien y changer.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  sans jeu de poids, le classement est EXACTEMENT celui d'avant.
//   F2  `Ausgewogen` donne le même score que le défaut — au centième.
//   F3  `Günstig` change réellement l'ordre quand le tarif diffère…
//   F4  …et il ne change RIEN quand les tarifs sont égaux (il pèse le coût,
//       pas le hasard).
//   F5  `bereitsGeplant` est inerte tant que personne ne le passe.
//   F6  `Wenigste Änderungen` fait remonter celui qui est déjà là.
//   F7  les deux implémentations restent d'accord SOUS TOUTES les stratégies.
//   F8  un verrou glissé dans le jeu de poids reste sans effet jusqu'ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { kandidatScore, GEWICHT } from "../../../lib/planungsAssistent.js";
import { scoreBeitraege, gewichteFuer, STRATEGIE } from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Weg 7, 64546 Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "Weg 7, 64546 Rodgau" };
const SD = {
  mitarbeiter: [ANNA, BERND],
  loehne: { "ma-anna": { std: 30 }, "ma-bernd": { std: 15 } },   // Bernd est MOINS cher
};
const CTX = {
  sd: SD, stammdaten: SD, noten: {}, monatsMinuten: {}, wochenMinuten: {},
  qualis: [], arbzg: {}, verfuegbar: () => "",
};
const OPT = { datum: new Date(2026, 7, 19), tag: 2, funktion: "100 SI", adresse: null };

describe("E7 branché — le barème atteint le classement", () => {
  it("F1 · sans jeu de poids, le classement est celui d'avant", () => {
    const a = kandidatScore(ANNA.name, CTX, OPT);
    expect(Number.isFinite(a)).toBe(true);
    // le defaut EST GEWICHT : on le verifie en le passant explicitement
    expect(kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: GEWICHT })).toBe(a);
  });

  it("F2 · `Ausgewogen` donne le même score que le défaut", () => {
    const g = gewichteFuer(STRATEGIE.AUSGEWOGEN);
    for (const ma of [ANNA, BERND]) {
      expect(kandidatScore(ma.name, CTX, { ...OPT, gewichte: g }),
        `${ma.name} : Ausgewogen doit etre le classement d'aujourd'hui`)
        .toBeCloseTo(kandidatScore(ma.name, CTX, OPT), 2);
    }
  });

  it("F3 · `Günstig` change réellement l'ordre quand le tarif diffère", () => {
    // Bernd est a 15 EUR, Anna a 30. Sous « Gunstig », l'ecart doit se creuser.
    const base = kandidatScore(BERND.name, CTX, OPT) - kandidatScore(ANNA.name, CTX, OPT);
    const g = gewichteFuer(STRATEGIE.GUENSTIG);
    const gunstig = kandidatScore(BERND.name, CTX, { ...OPT, gewichte: g })
      - kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: g });
    expect(gunstig, "l'avantage du moins cher TRIPLE").toBeGreaterThan(base);
    expect(gunstig).toBeCloseTo(base * 3, 2);
  });

  it("F4 · `Günstig` ne change rien quand les tarifs sont égaux", () => {
    // Il pese le COUT, pas le hasard : a tarif egal, aucune raison de bouger.
    const egal = { ...CTX, sd: { ...SD, loehne: { "ma-anna": { std: 20 }, "ma-bernd": { std: 20 } } } };
    egal.stammdaten = egal.sd;
    const g = gewichteFuer(STRATEGIE.GUENSTIG);
    expect(kandidatScore(ANNA.name, egal, { ...OPT, gewichte: g }))
      .toBeCloseTo(kandidatScore(BERND.name, egal, { ...OPT, gewichte: g }), 2);
  });

  it("F5 · `bereitsGeplant` est inerte tant que personne ne le passe", () => {
    const g = gewichteFuer(STRATEGIE.WENIGSTE_AENDERUNGEN);
    expect(kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: g }))
      .toBeCloseTo(kandidatScore(ANNA.name, CTX, OPT), 2);
  });

  it("F6 · `Wenigste Änderungen` fait remonter celui qui est déjà là", () => {
    // Moins de confirmations a redemander, moins de vies bousculees.
    const g = gewichteFuer(STRATEGIE.WENIGSTE_AENDERUNGEN);
    const dejaLa = kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: g, bereitsGeplant: true });
    const nouveau = kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: g });
    expect(dejaLa - nouveau).toBe(g.bereitsGeplant);
    expect(g.bereitsGeplant).toBeGreaterThan(0);
    // …et sous Ausgewogen, etre deja la ne rapporte RIEN
    const a = gewichteFuer(STRATEGIE.AUSGEWOGEN);
    expect(kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: a, bereitsGeplant: true }))
      .toBeCloseTo(kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: a }), 2);
  });

  it("F7 · les deux implémentations restent d'accord sous TOUTES les stratégies", () => {
    // u2-1 F7 le verifiait sur sept formes d'options ; ici sur les quatre
    // strategies, avec et sans le poids neuf.
    for (const s of Object.values(STRATEGIE)) {
      const g = gewichteFuer(s);
      for (const bg of [false, true]) {
        for (const ma of [ANNA, BERND]) {
          const o = { ...OPT, gewichte: g, bereitsGeplant: bg };
          expect(scoreBeitraege(ma.name, CTX, o).gesamt,
            `${ma.name} · ${s} · bereitsGeplant=${bg} : les deux ont DIVERGE`)
            .toBeCloseTo(kandidatScore(ma.name, CTX, o), 2);
        }
      }
    }
  });

  it("F8 · un verrou glissé dans le jeu de poids reste sans effet", () => {
    // La frontiere de U7.3 tient jusqu'au moteur : `gewichteFuer` a deja
    // ecarte la cle, donc le score ne peut pas la voir.
    const g = gewichteFuer(STRATEGIE.BENUTZERDEFINIERT, {
      satz: GEWICHT.satz, dokument: -999, darfEingeplantWerden: false,
    });
    expect(g.dokument).toBeUndefined();
    expect(kandidatScore(ANNA.name, CTX, { ...OPT, gewichte: g }))
      .toBeCloseTo(kandidatScore(ANNA.name, CTX, OPT), 2);
  });
});
