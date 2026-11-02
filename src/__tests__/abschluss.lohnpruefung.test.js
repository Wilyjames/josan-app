// ============================================================
//  LE SIXIÈME POINT — le contrôle de clôture entend enfin le Prüfassistent.
//
//  CONSTAT (08.08, chasse aux erreurs de logique). Le Prüfassistent repérait
//  déjà les vacations payées ZÉRO euro, les journées à quinze heures payées,
//  les heures posées pendant une absence. Mais il ne parlait qu'à son propre
//  panneau : `grep pruefassistent` ne trouvait que LohnBereich et son panneau.
//  Le module Abschluss n'en avait AUCUNE trace.
//
//  Conséquence mesurée : deux personnes travaillent les mêmes heures ; l'une
//  est dans les Stammdaten et touche son salaire, l'autre — un nom mal
//  orthographié — touche 0 €. Le mois se déclarait « bereit », se fermait, et
//  la photo figeait le zéro.
//
//  Un garde-fou qui existe et ne se trouve pas sur le chemin ne garde rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { abschlussPruefung } from "../modules/abschluss/logic.js";
import { lohnBlocker, lohnAnomalien, lohnZeilenAus, lohnSimulation } from "../modules/lohn/pruefassistent.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { weekEinsaetze } from "../lib/woche.js";

const MONTAG = "2026-08-10";
const mois = (p) => abschlussPruefung({ monat: "2026-07", einsaetze: [], ...p });

describe("le point existe et se comporte", () => {
  it("il est le sixième, avec son libellé et son explication", () => {
    const p = mois({});
    // n°236 : « klaerung » ferme la marche depuis le 18.08 — le Prüfassistent
    // reste le sixième, à sa place.
    expect(p.punkte.map((x) => x.id))
      .toEqual(["bestaetigt", "ist", "belege", "ln", "kosten", "lohnpruefung", "klaerung"]);
    const pt = p.punkte.find((x) => x.id === "lohnpruefung");
    expect(pt.label).toBeTruthy();
    expect(pt.hinweis, "il dit CE QUI ARRIVE si on ignore").toBeTruthy();
  });

  it("rien à signaler : le mois reste prêt", () => {
    const p = mois({ lohnBlocker: 0 });
    expect(p.bereit).toBe(true);
    expect(p.offenGesamt).toBe(0);
  });

  it("une seule anomalie grave EMPÊCHE la clôture", () => {
    const p = mois({ lohnBlocker: 1 });
    expect(p.bereit, "on ne ferme plus un mois dont la paie est fausse").toBe(false);
    expect(p.punkte.find((x) => x.id === "lohnpruefung").offen).toBe(1);
    expect(p.offenGesamt).toBe(1);
  });

  it("le compteur s'additionne aux autres points, il ne les remplace pas", () => {
    const p = mois({ lohnBlocker: 2, offeneBelege: 3 });
    expect(p.offenGesamt).toBe(5);
  });

  it("une valeur absente ou absurde ne bloque rien par accident", () => {
    expect(mois({}).bereit).toBe(true);
    expect(mois({ lohnBlocker: null }).bereit).toBe(true);
    expect(mois({ lohnBlocker: "trois" }).bereit).toBe(true);
  });
});

describe("ce qui remplit le compteur", () => {
  const res = { rows: [
    { name: "Anna", maId: "m1", netMin: 450, brutto: 150, zuschlagSum: 0, ohneSatz: 0, rows: [] },
    { name: "Anna Müller", maId: null, netMin: 450, brutto: 0, zuschlagSum: 0, ohneSatz: 1, rows: [] },
  ] };

  it("une vacation payée zéro euro compte comme un blocage", () => {
    const b = lohnBlocker(res, []);
    expect(b.ohneSatz).toBe(1);
    expect(b.gesamt).toBe(1);
    expect(b.namen, "et on sait DE QUI il s'agit").toContain("Anna Müller");
  });

  it("les anomalies GRAVES comptent, les autres informent seulement", () => {
    const b = lohnBlocker({ rows: [] }, [
      { name: "Bertil", schwere: "hoch", typ: "doppelte_stunden" },
      { name: "Carlos", schwere: "mittel", typ: "azk_abweichung" },
      { name: "Dina", schwere: "hoch", typ: "abwesend_mit_stunden" },
    ]);
    expect(b.anomalienHoch).toBe(2);
    expect(b.gesamt).toBe(2);
    expect(b.namen.sort()).toEqual(["Bertil", "Dina"]);
  });

  it("les deux sources s'additionnent", () => {
    const b = lohnBlocker(res, [{ name: "Bertil", schwere: "hoch", typ: "doppelte_stunden" }]);
    expect(b.gesamt).toBe(2);
  });

  it("un mois sain rend zéro", () => {
    expect(lohnBlocker({ rows: [{ name: "Anna", ohneSatz: 0 }] }, []).gesamt).toBe(0);
    expect(lohnBlocker(undefined, undefined).gesamt).toBe(0);
  });
});

describe("la chaîne complète — du nom mal orthographié au mois qui refuse de fermer", () => {
  const SD = { mitarbeiter: [{ id: "m1", name: "Anna", stundenlohn: 20 }],
    loehne: { m1: { std: 20 } } };
  const w = { tag: "KW33", monday: MONTAG, blocks: [
    { titles: ["Kaiserslautern Hbf", "", "", "", "", "", ""], rechnr: "",
      days: [{ uhrzeit: "06:00-14:15", anr: "A-2270", kunde: "InfraGo" }, {}, {}, {}, {}, {}, {}],
      pers: [
        { perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] },
        { perDay: [{ funktion: "150 SA", gemeldet: "Anna Müller" }, {}, {}, {}, {}, {}, {}] },
      ] },
  ] };
  const E = weekEinsaetze(w).map((e) => ({ ...e, date: new Date("2026-08-10T06:00:00") }));
  const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: "2026-08" });

  it("les deux travaillent pareil, une seule est payée", () => {
    expect(res.rows.find((r) => r.name === "Anna").brutto).toBeGreaterThan(0);
    expect(res.rows.find((r) => r.name === "Anna Müller").brutto).toBe(0);
  });

  it("le blocage se lève tout seul, et NOMME la personne", () => {
    const b = lohnBlocker(res, lohnAnomalien(lohnZeilenAus({ res, sd: SD })));
    expect(b.gesamt).toBeGreaterThanOrEqual(1);
    expect(b.namen).toContain("Anna Müller");
  });

  it("et le mois REFUSE désormais de se déclarer prêt", () => {
    const b = lohnBlocker(res, lohnAnomalien(lohnZeilenAus({ res, sd: SD })));
    const p = abschlussPruefung({
      einsaetze: E,
      statusMap: new Map(E.map((e) => [e.id, { st: "bestaetigt" }])),
      lnState: Object.fromEntries(E.map((e) => [`${e.weekTag}|${e.block}|${e.tag}`, { st: "geprueft" }])),
      monat: "2026-08", lohnBlocker: b.gesamt,
    });
    expect(p.bereit, "avant la correction, il disait « bereit »").toBe(false);
    expect(p.punkte.find((x) => x.id === "lohnpruefung").offen).toBeGreaterThanOrEqual(1);
  });

  it("corrigez le nom, et le mois se rouvre à la clôture", () => {
    const SD2 = { mitarbeiter: [
        { id: "m1", name: "Anna", stundenlohn: 20 },
        { id: "m2", name: "Anna Müller", stundenlohn: 20 }],
      loehne: { m1: { std: 20 }, m2: { std: 20 } } };
    const res2 = berechneLohnMonat({ einsaetze: E, sd: SD2, konfig: {}, monat: "2026-08" });
    const b = lohnBlocker(res2, lohnAnomalien(lohnZeilenAus({ res: res2, sd: SD2 })));
    expect(b.ohneSatz).toBe(0);
    expect(res2.rows.every((r) => r.brutto > 0), "les deux sont payées").toBe(true);
  });
});

// ============================================================
//  Test final 09.08 — UN MOIS NE SE CLÔT PAS SUR DES SCHICHTEN À VENIR.
//
//  Mesuré sur la production le 09.08 : le mois d'août comptait 21,5 h et se
//  déclarait « abschlussbereit ». Les trois Schichten comptées étaient les
//  10 et 11 août. La règle ① était censée l'empêcher — elle teste
//  `durchgefuehrt === false`, or `lohnZeilenAus` ne pose JAMAIS ce champ :
//  elle ne pouvait pas se déclencher. Une règle écrite qui n'a aucun moyen
//  de s'exécuter n'est pas une règle.
// ============================================================
describe("une Schicht qui n'a pas encore eu lieu compte déjà des heures", () => {
  const zeile = (datum) => ({ maId: "m1", name: "Anna", stunden: 8, brutto: 160,
    schichten: [{ datum, baustelle: "FINALTEST-BAU-001", stunden: 8 }] });

  it("le 09.08, une Schicht du 10.08 est une anomalie GRAVE", () => {
    const a = lohnAnomalien([zeile("2026-08-10")], null, "2026-08-09");
    const z = a.find((x) => x.typ === "zukunft_gezaehlt");
    expect(z, "elle doit être nommée").toBeTruthy();
    expect(z.schwere, "et bloquer la clôture").toBe("hoch");
    expect(z.text).toContain("Zukunft");
  });

  it("le lendemain, la même Schicht ne bloque plus rien", () => {
    // le 10.08 elle a lieu : la question n'est plus le calendrier mais le
    // constat de Durchführung, qui est une autre règle.
    expect(lohnAnomalien([zeile("2026-08-10")], null, "2026-08-10")
      .some((x) => x.typ === "zukunft_gezaehlt")).toBe(false);
  });

  it("le passé n'est jamais suspecté par cette règle-ci", () => {
    expect(lohnAnomalien([zeile("2026-07-15")], null, "2026-08-09")
      .some((x) => x.typ === "zukunft_gezaehlt")).toBe(false);
  });

  it("une Schicht future SANS heures ne bloque pas — on ne juge que ce qui est compté", () => {
    const vide = { maId: "m1", name: "Anna", stunden: 0, brutto: 0,
      schichten: [{ datum: "2026-08-10", baustelle: "X", stunden: 0 }] };
    expect(lohnAnomalien([vide], null, "2026-08-09")
      .some((x) => x.typ === "zukunft_gezaehlt")).toBe(false);
  });

  it("et le mois cesse d'être « abschlussbereit »", () => {
    const a = lohnAnomalien([zeile("2026-08-10")], null, "2026-08-09");
    expect(lohnSimulation({ zeilen: [zeile("2026-08-10")], anomalien: a }).abschlussBereit)
      .toBe(false);
  });
});

// Test final 09.08 — LA DATE ÉTAIT FAUSSE D'UN JOUR, EN ALLEMAGNE TOUJOURS.
// `toISOString()` rend la date UTC : une Schicht du 10.08 qui commence à
// minuit heure locale (UTC+2) devient « 2026-08-09 ». Trouvé parce que la
// règle ⓪ signalait la Schicht du mardi et pas celles du lundi.
describe("la date d'une Schicht est celle du calendrier local", () => {
  it("minuit local un 10.08 reste le 10.08, pas le 09.08", () => {
    const res = { rows: [{ maId: "m1", name: "Anna", netMin: 480, brutto: 160, zuschlagSum: 0,
      rows: [{ id: "e1", date: new Date(2026, 7, 10, 0, 0, 0), baustelle: "KL", L: { netMin: 480 } }] }] };
    expect(lohnZeilenAus({ res }).at(0).schichten.at(0).datum).toBe("2026-08-10");
  });
});
