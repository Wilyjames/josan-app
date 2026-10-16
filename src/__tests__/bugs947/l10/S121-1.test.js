// ============================================================
//  BUGS-947 / L10 · S121-1 — LE CONFLIT CONGE / PLAN GLISSAIT D'UN JOUR.
//
//  `absenzZeilen` croise les absences approuvees avec ce qui est planifie :
//  c'est l'ecran qui dit « cet homme est en conge ET pose sur une Schicht ».
//  Son lundi venait de `new Date(week.monday)` — minuit UTC pour une chaine
//  « 2026-08-17 » — puis les sept jours etaient construits en heure LOCALE.
//  A l'ouest de Greenwich la semaine entiere reculait d'un cran : le conflit
//  du mardi se montrait au lundi, et celui du lundi disparaissait de la
//  semaine. Un homme en conge reste alors planifie sans que rien ne le dise.
//
//  Le fuseau se change ICI : la correction doit tenir SANS Berlin autour.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
// La maison importe `process` explicitement quand un banc pilote le fuseau
// (meme forme que le banc material « die sieben Tage von Berlin »).
import process from "node:process";
import { absenzZeilen } from "../../../modules/einsatzsteuerung/absenzZeilen.js";

const TZ = process.env.TZ;
afterEach(() => { process.env.TZ = TZ; });

// Lundi 17.08.2026. L'homme est pose sur le MARDI (tag 1).
const wochen = (monday) => ([{
  tag: "2026-KW34",
  week: {
    monday,
    blocks: [{
      titles: Array(7).fill("Nordstrecke"),
      days: Array(7).fill({ uhrzeit: "07:00-16:00" }),
      pers: [{ perDay: [null, { gemeldet: "Max Beispiel" }, null, null, null, null, null] }],
    }],
  },
  // Conge approuve le mardi seulement.
  absenzen: [{ name: "Max Beispiel", von: "2026-08-18", bis: "2026-08-18" }],
}]);

const konflikt = (monday) => absenzZeilen(wochen(monday))[0].eingeplant.map((e) => e.tag);

describe("S121-1 · le lundi de la semaine ne depend pas du fuseau", () => {
  it("trouve le conflit du MARDI dans un fuseau derriere UTC", () => {
    process.env.TZ = "America/Los_Angeles";
    expect(konflikt("2026-08-17")).toEqual([1]);
  });

  it("dit la meme chose partout", () => {
    for (const z of ["Europe/Berlin", "Europe/London", "Pacific/Auckland", "America/Sao_Paulo"]) {
      process.env.TZ = z;
      expect(konflikt("2026-08-17")).toEqual([1]);
    }
  });

  it("un lundi en objet Date reste lu tel quel", () => {
    process.env.TZ = "America/Los_Angeles";
    expect(konflikt(new Date(2026, 7, 17, 0, 0, 0))).toEqual([1]);
  });

  it("sans lundi lisible, aucun conflit n'est invente", () => {
    process.env.TZ = "Europe/Berlin";
    expect(konflikt("")).toEqual([]);
    expect(konflikt("irgendwann")).toEqual([]);
  });
});
