// ============================================================
//  BUGS-947 / L10 · S126-2 — UN LUNDI ECRIT EN ISO N'EST PAS MINUIT UTC.
//
//  `dayDateVon(monday, tag)` (logic.js) passait la chaine « 2026-08-17 » a
//  `new Date()`, ce qui vaut minuit UTC, puis avancait le jour avec
//  `setDate/getDate`, qui travaillent en heure LOCALE. A l'ouest de
//  Greenwich, le lundi lu est donc le DIMANCHE, et toute la semaine glisse
//  d'un cran. `austrittSchichten` en fait une date ISO : une Schicht du mardi
//  se rangeait dans « behalten » (« il l'a travaillee ») au lieu de partir
//  avec le depart — une case qui reste au nom de quelqu'un qui n'est plus la.
//
//  Le fuseau se change ICI, dans le test, parce que la correction doit tenir
//  SANS Berlin autour : une correction qui n'est juste qu'en Europe/Berlin
//  n'est pas une correction.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
// La maison importe `process` explicitement quand un banc pilote le fuseau
// (meme forme que le banc material « die sieben Tage von Berlin »).
import process from "node:process";
import { austrittSchichten } from "../../../modules/einsatzsteuerung/logic.js";

const TZ = process.env.TZ;
afterEach(() => { process.env.TZ = TZ; });

// Lundi 17.08.2026, ecrit comme le planning l'ecrit : une chaine ISO.
const woche = () => ({
  tag: "2026-KW34", monday: "2026-08-17",
  blocks: [{
    addr: "", titles: Array(7).fill("Nordstrecke"), days: [],
    pers: [{ perDay: [null, { gemeldet: "Max Beispiel", maId: "m1" }] }],
  }],
});

const lauf = () => austrittSchichten([woche()], {
  name: "Max Beispiel", maId: "m1", stichtag: "2026-08-17",
});

describe("S126-2 · le jour d'une cellule ne depend pas du fuseau de l'appareil", () => {
  it("nomme le MARDI 18.08 dans un fuseau derriere UTC (Los Angeles)", () => {
    process.env.TZ = "America/Los_Angeles";
    const r = lauf();
    // Le mardi est APRES le Stichtag : il part.
    expect(r.entfernen.map((e) => e.datum)).toEqual(["2026-08-18"]);
    expect(r.behalten).toEqual([]);
  });

  it("dit la meme chose a Berlin, a Londres et a Auckland", () => {
    for (const z of ["Europe/Berlin", "Europe/London", "Pacific/Auckland", "America/Sao_Paulo"]) {
      process.env.TZ = z;
      expect(lauf().entfernen.map((e) => e.datum)).toEqual(["2026-08-18"]);
    }
  });

  it("un Date reste un Date : le lundi passe en objet donne le meme mardi", () => {
    process.env.TZ = "America/Los_Angeles";
    const w = woche();
    w.monday = new Date(2026, 7, 17, 0, 0, 0);
    const r = austrittSchichten([w], { name: "Max Beispiel", maId: "m1", stichtag: "2026-08-17" });
    expect(r.entfernen.map((e) => e.datum)).toEqual(["2026-08-18"]);
  });
});
