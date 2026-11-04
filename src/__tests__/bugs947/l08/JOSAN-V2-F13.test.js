// ============================================================
//  BUGS-947 · L08 · JOSAN-V2-F13 — SOUS UN FOKUS, L'EN-TETE DU
//  WIRTSCHAFTSBUCH SE CONTREDISAIT LUI-MEME.
//
//  CONSTAT (rapport d'audit, 76b259d1c, statistik.js l.~80-83), deux moities :
//
//  ① `const entscheidungen = (welt.entscheidungen || []).filter(Boolean);`
//     — aucun fokus. Un livre tire sur UNE Baustelle portait donc les
//     « Entscheidungen offen » de toute la maison : dans sa Kennzahl, dans sa
//     liste `offen`, et dans ses `auffaelligkeiten`.
//
//  ② `const S = rent.summe || {};` — `rent.summe` est le total DE LA MAISON.
//     Erlös, Kosten, Gewinn et Marge sortaient de ce total pendant que
//     « Baustellen » et « Baustellen im Minus », juste a cote, comptaient la
//     seule Baustelle retenue. Le meme en-tete disait donc « une Baustelle »
//     et « le chiffre d'affaires de sept ».
//
//  CE BANC : deux Baustellen aux chiffres volontairement distincts, un total
//  maison qui ne vaut ni l'un ni l'autre, et des decisions sur les deux. On
//  tire le livre SANS fokus (le total maison doit rester), puis AVEC fokus sur
//  la premiere (tout doit se refaire sur elle seule).
//
//  PORTE REELLE : `wirtschaftsbuch`, fonction pure. Aucune fonction mockee.
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { periodeSpanne } from "../../../modules/dokumentation/logic.js";
import { wirtschaftsbuch } from "../../../modules/dokumentation/buecher/statistik.js";

const SPANNE = periodeSpanne({ art: "monat", datum: "2026-06-01" });
const JETZT = new Date(2026, 5, 30, 12);

const NORD = "Musterbahnhof Nord";
const SUED = "Musterstrecke Sued";

const WELT = () => ({
  rent: {
    zeilen: [
      { baustelle: NORD, kunde: "Musterkunde A", anzahl: 4, tage: 8, erloes: 10000, kosten: 6000, gewinn: 4000 },
      { baustelle: SUED, kunde: "Musterkunde B", anzahl: 2, tage: 3, erloes: 5000, kosten: 4000, gewinn: 1000 },
    ],
    // Le total de la maison porte AUSSI d'autres chantiers : il ne vaut donc
    // ni Nord, ni Sued, ni leur somme. C'est ce qui rend la mesure lisible.
    summe: { erloes: 99000, kosten: 70000, gewinn: 29000 },
  },
  regeln: {},
  entscheidungen: [
    { id: "E-1", baustelle: NORD, text: "Zweite Kolonne angefordert", status: "offen", ts: "2026-06-05T09:00:00.000Z", akteur: "Nina Kessler" },
    { id: "E-2", baustelle: SUED, text: "Nachtschicht gestrichen", status: "offen", ts: "2026-06-06T09:00:00.000Z", akteur: "Nina Kessler" },
    { id: "E-3", baustelle: SUED, text: "Geraet getauscht", status: "offen", ts: "2026-06-07T09:00:00.000Z", akteur: "Nina Kessler" },
  ],
  kostenListe: [], eigeneKosten: [], rechnungen: [], verlauf: [],
});

const kennzahl = (buch, label) => (buch.kennzahlen.find((k) => k.label === label) || {}).wert;

describe("JOSAN-V2-F13 · sans fokus, rien ne change : le total de la maison reste le total", () => {
  const { buch } = wirtschaftsbuch(WELT(), { spanne: SPANNE, jetzt: JETZT });

  it("les quatre chiffres de tete viennent de rent.summe", () => {
    expect(kennzahl(buch, "Erlös")).toBe("99.000,00 €");
    expect(kennzahl(buch, "Kosten")).toBe("70.000,00 €");
    expect(kennzahl(buch, "Gewinn")).toBe("29.000,00 €");
  });

  it("et les trois decisions sont comptees", () => {
    expect(kennzahl(buch, "Entscheidungen offen")).toBe(3);
  });
});

describe("JOSAN-V2-F13 · avec un fokus, l'en-tete parle de CE chantier et de lui seul", () => {
  const { buch, erloes, kosten, gewinn } = wirtschaftsbuch(WELT(), { spanne: SPANNE, jetzt: JETZT, fokus: NORD });

  it("premisse : le fokus ne retient bien qu'une Baustelle", () => {
    expect(kennzahl(buch, "Baustellen")).toBe(1);
    expect(buch.objekte.map((o) => o.titel)).toEqual([NORD]);
  });

  it("① les decisions sont celles de CE chantier — plus celles des autres", () => {
    expect(kennzahl(buch, "Entscheidungen offen"), "E-1 seule, pas E-2 ni E-3").toBe(1);
    const dits = buch.offen.filter((o) => /Entscheidung offen/.test(o.was)).map((o) => o.objekt);
    expect(dits).toEqual([NORD]);
  });

  it("② les chiffres de tete se refont sur les lignes retenues, pas sur le total maison", () => {
    expect(kennzahl(buch, "Erlös"), "10000 €, pas 99000 €").toBe("10.000,00 €");
    expect(kennzahl(buch, "Kosten"), "6000 €, pas 70000 €").toBe("6.000,00 €");
    expect(kennzahl(buch, "Gewinn"), "4000 €, pas 29000 €").toBe("4.000,00 €");
  });

  it("la Marge se calcule alors sur les memes deux nombres, elle ne melange plus deux perimetres", () => {
    expect(kennzahl(buch, "Marge"), "4000 / 10000").toBe("40 %");
  });

  it("et les trois nombres rendus a l'appelant suivent le meme perimetre", () => {
    expect({ erloes, kosten, gewinn }).toEqual({ erloes: 10000, kosten: 6000, gewinn: 4000 });
  });
});

describe("JOSAN-V2-F13 · un fokus sur l'autre chantier donne l'autre reponse", () => {
  const { buch } = wirtschaftsbuch(WELT(), { spanne: SPANNE, jetzt: JETZT, fokus: SUED });

  it("deux decisions, et les chiffres de Sued", () => {
    expect(kennzahl(buch, "Entscheidungen offen")).toBe(2);
    expect(kennzahl(buch, "Erlös")).toBe("5.000,00 €");
    expect(kennzahl(buch, "Gewinn")).toBe("1.000,00 €");
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
