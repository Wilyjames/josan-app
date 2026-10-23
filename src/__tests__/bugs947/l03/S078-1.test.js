// BUGS-947 / L03 — S078-1 (planungsAssistent.js)
//
// LA CLE DU NOM SE NORMALISE DES DEUX COTES, ICI AUSSI.
// `busy` se remplissait du nom BRUT de la cellule du plan (`eff.name`,
// woche.js) et se lisait avec le nom des STAMMDATEN, sans normalisation.
// « Hans Müller » dans la cellule et « hans müller » (ou « Hans Müller  »)
// dans l effectif ne se reconnaissaient pas : une personne qui travaille
// DEJA ce jour-la ressortait comme LIBRE, donc proposee pour une seconde
// Schicht. C est la meme faute que les n°321 et n°393, soignee pour la cle
// `nom|jour` juste au-dessus et oubliee pour celle-ci.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { tuerLage } from "../../../lib/planungsAssistent.js";
import { namensSchluessel } from "../../../lib/format.js";

const MO = 0;
const IM_PLAN = "Hans Müller";          // la graphie de la cellule du plan
const IN_STAMMDATEN = "hans müller ";   // celle de l effectif, avec sa casse

function woche(nameInDerZelle) {
  const b = emptyBlock();
  b.titles[MO] = "P-S078-MUSTERSTADT";
  b.days[MO] = { ...b.days[MO], uhrzeit: "07:00-15:30", status: "Erfolgreich" };
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion: "100 SI", gemeldet: nameInDerZelle, abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}

const lage = (zelle, namen) => tuerLage(woche(zelle), MO, { sd: { mitarbeiter: [] }, namen });

describe("S078-1 — deux graphies du meme nom sont la meme personne", () => {
  it("les deux graphies donnent bien la MEME cle de la maison", () => {
    expect(namensSchluessel(IM_PLAN)).toBe(namensSchluessel(IN_STAMMDATEN));
  });

  it("une personne deja planifiee n est plus proposee sous une autre casse", () => {
    const r = lage(IM_PLAN, [IN_STAMMDATEN, "P-Freie Person"]);
    expect(r.frei).toEqual(["P-Freie Person"]);
  });

  it("la graphie IDENTIQUE l ecartait deja, et l ecarte toujours", () => {
    const r = lage(IM_PLAN, [IM_PLAN, "P-Freie Person"]);
    expect(r.frei).toEqual(["P-Freie Person"]);
  });

  it("l inverse marche aussi : la cellule en minuscules, l effectif en capitales", () => {
    const r = lage("hans müller", ["HANS MÜLLER", "P-Freie Person"]);
    expect(r.frei).toEqual(["P-Freie Person"]);
  });

  it("une personne qui ne travaille pas ce jour-la reste libre", () => {
    const r = lage("P-Andere Person", [IN_STAMMDATEN, "P-Freie Person"]);
    expect(r.frei.sort()).toEqual([IN_STAMMDATEN, "P-Freie Person"].sort());
  });

  it("un « deja planifie » n est pas un refus de la porte : il ne porte pas de motif", () => {
    const r = lage(IM_PLAN, [IN_STAMMDATEN]);
    expect(r.frei).toEqual([]);
    expect(r.abgewiesen).toEqual([]);
  });
});
