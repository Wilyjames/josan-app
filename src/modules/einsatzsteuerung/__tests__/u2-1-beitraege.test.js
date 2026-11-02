// ============================================================
//  E2 · U2.1 — LE SCORE REND SES CONTRIBUTIONS, PAS SEULEMENT SON TOTAL.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §2, constat ① —
//
//      « L'assistant existe déjà, et il est bon. […] un score pondéré nommé
//        (GEWICHT) et — le plus rare — un rapport de transparence. Beaucoup
//        de ce que demande le §2 est là ; **il est enfermé dans un
//        scalaire**. »
//
//  Et la contrainte D4-③ : « Tout classement est explicable en faits. Une
//  recommandation qu'on ne peut pas expliquer six mois plus tard est
//  indéfendable devant n'importe qui — Betriebsrat, salarié, ou soi-même. »
//
//  CE QUE CETTE UNITÉ FAIT, ET CE QU'ELLE NE FAIT PAS.
//  Elle ouvre le scalaire : chaque terme devient une contribution NOMMÉE,
//  avec sa valeur brute, son poids et son produit. Elle ne change AUCUN
//  poids — c'est U2.2 qui applique D1. Un refactoring qui déplace les
//  chiffres en même temps qu'il change la structure ne se relit pas : on ne
//  saurait plus si un classement a bougé à cause de la forme ou du fond.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la somme des contributions ÉGALE le scalaire, au centième. C'est la
//       seule preuve qu'on a ouvert la boîte sans rien y changer.
//   F2  le scalaire existe toujours, inchangé, pour les appelants actuels.
//   F3  chaque contribution porte son NOM, sa valeur brute et son poids —
//       « pourquoi 7ᵉ » doit se lire sans relire le code.
//   F4  aucun poids n'est modifié par cette unité.
//   F5  une contribution nulle reste PRÉSENTE et vaut 0 — un terme qui
//       disparaît quand il ne joue pas rend le total inexplicable.
//   F6  l'ordre des contributions est stable : on compare deux candidats
//       ligne à ligne, pas en cherchant.
// ============================================================
import { describe, it, expect } from "vitest";
import { kandidatScore, GEWICHT, SCHEIN_GEWICHT } from "../../../lib/planungsAssistent.js";
import { scoreBeitraege } from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, 64546 Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "Musterweg 5, 55116 Mainz" };
const SD = {
  mitarbeiter: [ANNA, BERND],
  loehne: { "ma-anna": { std: 17.5 }, "ma-bernd": { std: 21 } },
};

const DATUM = new Date(2026, 7, 19);
const CTX = {
  sd: SD, stammdaten: SD,
  noten: { "ma-anna": 4.5, "ma-bernd": 3 },
  monatsMinuten: { "Anna Weber": 1200, "Bernd Klein": 400 },
  wochenMinuten: { "Anna Weber": 300, "Bernd Klein": 900 },
  qualis: [{ maId: "anna-weber", name: "Sicherungsposten-Schein" }],
  arbzg: { "Anna Weber|2": [">10h"] },
  verfuegbar: (n) => (n === "Anna Weber" ? "plus" : ""),
};
const OPT = { datum: DATUM, tag: 2, funktion: "100 SI", adresse: "Hauptstr. 1, 64546 Rodgau" };

describe("U2.1 — le score rend ses contributions", () => {
  it("F1 · la somme des contributions ÉGALE le scalaire", () => {
    for (const ma of [ANNA, BERND]) {
      const skalar = kandidatScore(ma.name, CTX, OPT);
      const b = scoreBeitraege(ma.name, CTX, OPT);
      const summe = b.beitraege.reduce((s, x) => s + x.punkte, 0);
      expect(summe, `${ma.name} : ouvrir la boite ne doit rien y changer`)
        .toBeCloseTo(skalar, 2);
      expect(b.gesamt).toBeCloseTo(skalar, 2);
    }
  });

  // ---- revue de cloture E2 : la derive silencieuse ----
  it("F7 · l'égalité tient sur TOUTES les formes d'options, pas une seule", () => {
    // Revue E2 : `scoreBeitraege` et `kandidatScore` sont DEUX implementations
    // de la meme regle. E2 les laisse cote a cote (rien n'appelle la nouvelle).
    // C'est exactement la famille que U0.2 a fermee — « quatre copies
    // divergentes d'une regle ». F1 verifiait l'egalite sur UNE forme
    // d'options ; or la derive est PAR TERME : un plafond change d'un cote
    // seulement ne se voit que si l'option qui l'active est posee.
    const FORMEN = [
      { ...OPT },                                   // tout renseigne
      { ...OPT, adresse: null },                    // pas d'adresse -> naehe = 0
      { ...OPT, datum: null },                      // pas de date   -> zertifikat = 0
      { ...OPT, tag: null },                        // pas de jour   -> arbzg = 0
      { ...OPT, funktion: null },                   // pas de fonction -> schein/satz
      { datum: null, tag: null, funktion: null, adresse: null },  // rien
      {},                                           // appel nu
    ];
    for (const ma of [ANNA, BERND]) {
      for (const [i, o] of FORMEN.entries()) {
        expect(
          scoreBeitraege(ma.name, CTX, o).gesamt,
          `${ma.name} · forme ${i} : les deux implementations ont DIVERGE`,
        ).toBeCloseTo(kandidatScore(ma.name, CTX, o), 2);
      }
    }
    // Un inconnu doit lui aussi tomber pareil des deux cotes.
    expect(scoreBeitraege("Niemand Da", CTX, OPT).gesamt)
      .toBeCloseTo(kandidatScore("Niemand Da", CTX, OPT), 2);
  });

  it("F2 · le scalaire existe toujours, pour les appelants actuels", () => {
    expect(typeof kandidatScore(ANNA.name, CTX, OPT)).toBe("number");
    expect(Number.isFinite(kandidatScore(ANNA.name, CTX, OPT))).toBe(true);
  });

  it("F3 · chaque contribution porte son nom, sa valeur brute et son poids", () => {
    const b = scoreBeitraege(ANNA.name, CTX, OPT);
    expect(b.beitraege.length).toBeGreaterThan(5);
    for (const c of b.beitraege) {
      expect(c.code, "une contribution anonyme n'explique rien").toBeTruthy();
      expect(c.text, "il faut pouvoir la LIRE, pas la deviner").toBeTruthy();
      expect(typeof c.wert, `${c.code} : la valeur brute`).not.toBe("undefined");
      expect(typeof c.gewicht, `${c.code} : le poids applique`).toBe("number");
      expect(typeof c.punkte, `${c.code} : le produit`).toBe("number");
    }
  });

  it("F4 · aucun poids n'est modifié par cette unité", () => {
    // Les valeurs du 18.07, figees ici : si U2.2 les change, ce banc tombe
    // et c'est VOULU — on saura que le classement a bouge pour une raison
    // de fond, pas de forme.
    expect(GEWICHT).toEqual({
      willArbeiten: 100, note: 8, satz: -0.6, monatsLast: -0.02,
      zertifikatExpiriert: -30, arbzgWarnung: -20,
      wochenLastMax: -25, wochenLast: -0.3,
    });
    expect(SCHEIN_GEWICHT).toEqual({ ja: 60, unbekannt: 0, fehlt: -400, abgelaufen: -500 });
  });

  it("F5 · une contribution nulle reste présente et vaut 0", () => {
    // Bernd ne s'est pas declare disponible : sa contribution
    // « willArbeiten » vaut 0 — mais elle EXISTE. Un terme qui disparait
    // quand il ne joue pas rend le total inexplicable : le lecteur ne sait
    // plus s'il valait zero ou s'il n'a pas ete calcule.
    const b = scoreBeitraege(BERND.name, CTX, OPT);
    const will = b.beitraege.find((c) => c.code === "willArbeiten");
    expect(will, "la ligne existe").toBeTruthy();
    expect(will.punkte).toBe(0);
  });

  it("F6 · l'ordre des contributions est stable", () => {
    const a = scoreBeitraege(ANNA.name, CTX, OPT).beitraege.map((c) => c.code);
    const b = scoreBeitraege(BERND.name, CTX, OPT).beitraege.map((c) => c.code);
    expect(a, "on compare deux candidats ligne a ligne, pas en cherchant").toEqual(b);
  });
});
