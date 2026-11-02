// ============================================================
//  E1 · U1.2 — LE CONTEXTE SE CHARGE UNE FOIS. ZÉRO E/S PENDANT LE GESTE.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §8, risque n°11 —
//
//      « Le glisser-déposer rame et la saisie s'efface → fonction pure,
//        contexte en mémoire, zéro E/S pendant le geste ; budget < 50 ms
//        pour une semaine, sinon on ne recalcule que la Schicht ouverte. »
//
//  Et le mot que le concept ajoute, qui est le vrai motif :
//
//      « La garde anti-écho de `storage.js` existe parce que des relectures
//        pendant la frappe EFFAÇAIENT LES CARACTÈRES QUE LES GENS TAPAIENT.
//        Un cockpit qui recalcule en permanence est, par nature, une machine
//        à relire. »
//
//  C'est la garde **G11**. Elle ne se voit pas au banc — un banc ne rame
//  jamais. Ce que le banc PEUT verrouiller, c'est ce qui rend le budget
//  atteignable : la pureté, l'absence d'E/S, et le fait que l'index ne
//  puisse pas diverger du balayage qu'il remplace.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  le contexte est une VALEUR : deux constructions sur les mêmes
//       données donnent le même contenu, et il est gelé.
//   F2  il ne contient QUE des données — aucune fonction, aucune promesse,
//       rien qui puisse partir lire quelque chose plus tard.
//   F3  L'INDEX ET LE BALAYAGE DISENT LA MÊME CHOSE. C'est la garde
//       anti-divergence : un index est une optimisation, jamais une
//       deuxième règle.
//   F4  `befund` est pur : deux appels sur le même contexte rendent le même
//       résultat, et n'altèrent ni le contexte ni le brouillon.
//   F5  le Befund d'une semaine entière se calcule à partir du contexte
//       SEUL — il ne le reconstruit pas au passage.
//
//  Le budget des 50 ms se mesure AU NAVIGATEUR (g7), pas ici : un banc ne
//  prouve pas une fluidité.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planungsKontext, wochenBefund, befund, abwesenheitAm, schulungAm,
} from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "Musterweg 5, Mainz" };
const SD = { mitarbeiter: [ANNA, BERND] };

const ANTRAEGE = [
  { typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id, name: ANNA.name,
    von: "2026-08-19", bis: "2026-08-21", art: "Urlaub" },
  { typ: "krank", status: "genehmigt", name: BERND.name, von: "2026-08-17", bis: "2026-08-17" },
  { typ: "urlaub", status: "offen", mitarbeiterId: BERND.id, name: BERND.name,
    von: "2026-08-19", bis: "2026-08-19" },          // pas approuvé : ne bloque pas
];
const SCHULUNGEN = [{ mitarbeiterId: BERND.id, von: "2026-08-20", bis: "2026-08-20", thema: "BÜP" }];

const ROH = {
  stammdaten: SD, antraege: ANTRAEGE, schulungen: SCHULUNGEN,
  maDokumente: [], dokumentTypen: [], maFunktionen: [], verfuegbarkeit: {},
  qualis: [], arbzg: {}, unterkuenfte: [],
};

const woche = () => ({
  tag: "KW34", monday: new Date(2026, 7, 17).toISOString(),
  blocks: [{
    addr: "", rechnr: "", titles: Array(7).fill("Frankfurt"),
    days: Array(7).fill(null).map(() => ({ uhrzeit: "07:00 - 15:00", kunde: "", anr: "" })),
    pers: [
      { perDay: Array(7).fill(null).map(() => ({ funktion: "100 SI", gemeldet: ANNA.name, maId: ANNA.id, abgerechnet: "", auto: "" })) },
      { perDay: Array(7).fill(null).map(() => ({ funktion: "100 SI", gemeldet: BERND.name, maId: BERND.id, abgerechnet: "", auto: "" })) },
    ],
    mat: [],
  }],
});

describe("U1.2 — le contexte se charge une fois", () => {
  it("F1 · le contexte est une valeur : reproductible et gelé", () => {
    const a = planungsKontext(ROH);
    const b = planungsKontext(ROH);
    expect(a.stammdaten).toBe(b.stammdaten);
    expect(Object.isFrozen(a), "un contexte modifiable serait un contexte relu").toBe(true);
    // deux constructions voient la même chose
    expect(abwesenheitAm(a, ANNA, "2026-08-20")).toEqual(abwesenheitAm(b, ANNA, "2026-08-20"));
  });

  it("F2 · il ne contient QUE des données — rien qui puisse aller lire plus tard", () => {
    const k = planungsKontext(ROH);
    for (const [nom, v] of Object.entries(k)) {
      expect(typeof v, `${nom} : une fonction dans le contexte peut relire le reseau`)
        .not.toBe("function");
      expect(v instanceof Promise, `${nom} : une promesse est une E/S qui s'ignore`).toBe(false);
    }
  });

  it("F3 · l'index et le balayage disent la MÊME chose", () => {
    // L'index est une optimisation. S'il peut dire autre chose que le
    // balayage qu'il remplace, ce n'est plus une optimisation : c'est une
    // deuxième règle, et les deux règles finiront par diverger.
    const k = planungsKontext(ROH);
    const roh = { ...ROH };                    // sans index : balayage linéaire
    for (const ma of [ANNA, BERND]) {
      for (const iso of ["2026-08-17", "2026-08-18", "2026-08-19", "2026-08-20", "2026-08-21"]) {
        expect(abwesenheitAm(k, ma, iso), `abwesenheit ${ma.name} ${iso}`)
          .toEqual(abwesenheitAm(roh, ma, iso));
        expect(schulungAm(k, ma, iso), `schulung ${ma.name} ${iso}`)
          .toEqual(schulungAm(roh, ma, iso));
      }
    }
  });

  it("F4 · befund est pur : il ne touche ni le contexte ni le brouillon", () => {
    const k = planungsKontext(ROH);
    const entwurf = { datum: new Date(2026, 7, 20), tag: 3, baustelle: "Frankfurt",
      posten: [{ ma: ANNA, funktion: "100 SI" }, { ma: BERND, funktion: "100 SI" }] };
    const avant = JSON.stringify(entwurf);
    const r1 = befund(k, entwurf);
    const r2 = befund(k, entwurf);
    expect(r1).toEqual(r2);
    expect(JSON.stringify(entwurf), "le brouillon ressort intact").toBe(avant);
  });

  it("F5 · le Befund d'une semaine se calcule à partir du contexte SEUL", () => {
    const k = planungsKontext(ROH);
    const w = wochenBefund(k, woche());
    // sept jours, deux personnes
    expect(w.schichten.length).toBeGreaterThan(0);
    // Anna est en congé du 19 au 21 : trois jours interdits pour elle
    const annaVerboten = w.schichten.flatMap((s) => s.a).filter((x) => x.wer === ANNA.name);
    expect(annaVerboten.length).toBe(3);
    // Bernd : malade le 17, en formation le 20 -> deux jours
    const berndVerboten = w.schichten.flatMap((s) => s.a).filter((x) => x.wer === BERND.name);
    expect(berndVerboten.length).toBe(2);
    // le total compte en nombres, jamais en pourcentages
    expect(w.zahlen.a).toBe(5);
    expect(Number.isInteger(w.zahlen.d)).toBe(true);
  });
});
