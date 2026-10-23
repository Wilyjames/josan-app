//  S051-7 (MEDIUM) — un jour nu n'est pas son PREMIER instant.
//
//  `fuerObjekt` acceptait un `stichtag` et lisait `new Date(stichtag)`. Un jour
//  ecrit en clair (« 2026-10-05 ») vaut MINUIT UTC, soit 01:00 ou 02:00 a
//  Berlin. Un Zeiger pose a 08:00 ce meme jour tombait donc APRES la limite, et
//  la piece sortait de la vue de SON PROPRE jour : l'ecran du 5 octobre ne
//  montrait pas ce qui avait ete rattache le 5 octobre.
//
//  Un `stichtag` ecrit en jour veut dire « a la fin de ce jour-la », a Berlin —
//  l'etalon n 252 de la maison. Un instant complet reste l'instant donne.
import { describe, it, expect } from "vitest";
import { fuerObjekt } from "../../../lib/dokument/leser.js";

const ZIEL = { art: "person", id: "m1" };
const eintrag = (wurzel, gesetztAm, eingangAm) => ({
  wurzel, geloescht: false, eingangAm, leistung: null,
  zeiger: [{ id: `${wurzel}>z`, wurzel, ziel: ZIEL, rolle: "betrifft",
    bestaetigt: true, geschlossenAm: null, gesetztAm }],
});

const wurzeln = (eintraege, stichtag) => fuerObjekt(eintraege, ZIEL, { stichtag }).map((e) => e.wurzel);

describe("S051-7 — « au 5 octobre » veut dire a la fin du 5 octobre, a Berlin", () => {
  it("un lien pose a 08:00 le jour meme est dans la vue de ce jour", () => {
    const e = eintrag("p1", "2026-10-05T08:00:00Z", "2026-10-05T07:00:00Z");
    expect(wurzeln([e], "2026-10-05")).toEqual(["p1"]);
  });

  it("un lien pose a 23:30 heure de Berlin le jour meme y est aussi", () => {
    //  2026-10-05T21:30Z vaut 23:30 a Berlin (heure d'ete).
    const e = eintrag("p1", "2026-10-05T21:30:00Z", "2026-10-05T07:00:00Z");
    expect(wurzeln([e], "2026-10-05")).toEqual(["p1"]);
  });

  it("un lien pose le LENDEMAIN a Berlin n'y est pas", () => {
    //  2026-10-05T22:30Z vaut 00:30 le 6 a Berlin.
    const e = eintrag("p1", "2026-10-05T22:30:00Z", "2026-10-05T07:00:00Z");
    expect(wurzeln([e], "2026-10-05")).toEqual([]);
  });

  it("en hiver aussi, ou le decalage vaut une heure", () => {
    const dedans = eintrag("p1", "2026-01-05T22:30:00Z", "2026-01-05T07:00:00Z");
    const dehors = eintrag("p2", "2026-01-05T23:30:00Z", "2026-01-05T07:00:00Z");
    expect(wurzeln([dedans, dehors], "2026-01-05")).toEqual(["p1"]);
  });

  it("une reception du jour meme ne fait plus sortir la piece", () => {
    const e = eintrag("p1", "2026-10-01T08:00:00Z", "2026-10-05T10:00:00Z");
    expect(wurzeln([e], "2026-10-05")).toEqual(["p1"]);
  });

  it("un instant complet reste l'instant donne", () => {
    const e = eintrag("p1", "2026-10-05T12:00:00Z", "2026-10-05T07:00:00Z");
    expect(wurzeln([e], "2026-10-05T10:00:00Z")).toEqual([]);
    expect(wurzeln([e], "2026-10-05T13:00:00Z")).toEqual(["p1"]);
  });

  it("sans stichtag, rien ne filtre", () => {
    const e = eintrag("p1", "2027-01-01T00:00:00Z", "2027-01-01T00:00:00Z");
    expect(wurzeln([e], null)).toEqual(["p1"]);
  });
});
