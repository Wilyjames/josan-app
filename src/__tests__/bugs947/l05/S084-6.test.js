//  S084-6 (MEDIUM) — le repos de TOUTE la semaine, verse dans le dossier d'UNE
//  Schicht, et compte deux fois.
//
//  `arbzgMessung` mesure la SEMAINE d'une personne : tous ses creux y sont, y
//  compris ceux de ses autres vacations. Le volet les versait tous dans le
//  dossier de la Schicht ouverte — un repos trop court du jeudi s'affichait
//  sous la Schicht du mardi — et, quand deux cellules de la meme personne
//  portaient le meme `sid` (une vacation saisie dans deux blocs), la mesure
//  etait refaite et les MEMES creux pousses deux fois.
//
//  Un creux porte le jour de la vacation qui le SUIT (arbzg.js l.155). On ne
//  garde donc que les creux du jour de cette Schicht : c'est le repos qui la
//  precede, celui que la loi lui attache. Le repos qui la SUIT parait sous la
//  vacation suivante, qu'il precede — chaque creux est nomme une fois.
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../../../lib/arbzg.js";
import { verbundenFuer } from "../../../lib/smart/verbunden.js";

const MO = 0, DI = 1, MI = 2, DO = 3;
const NAME = "Adel Mansour";

const machePers = (tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  for (const d of tage) perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { perDay };
};
const macheBlock = (zeiten, sids) => {
  const b = emptyBlock();
  for (const d of Object.keys(zeiten).map(Number)) {
    b.titles[d] = "Kandel";
    b.days[d] = { ...b.days[d], uhrzeit: zeiten[d], kunde: "InfraGO", anr: "A-9001",
      ...(sids[d] ? { sid: sids[d] } : {}) };
  }
  b.pers = [machePers(Object.keys(zeiten).map(Number))];
  return b;
};

//  Une semaine inventee, et elle le dit. Le repos MO 23:00 → DI 06:00 fait
//  420 min (sous le seuil, porte par le mardi) ; MI 23:00 → DO 06:00 aussi
//  (porte par le jeudi) ; DI 14:00 → MI 07:00 fait 1020 min, la loi est tenue.
//  Le mardi est saisi DEUX FOIS, dans deux blocs, sous le meme `sid`.
const WOCHE = {
  tag: "19.10-25.10.26", monday: new Date(2026, 9, 19).toISOString(),
  blocks: [
    macheBlock({ [MO]: "07:00-23:00", [DI]: "06:00-14:00", [MI]: "07:00-23:00", [DO]: "06:00-14:00" },
      { [MO]: "s-mo", [DI]: "s-di", [DO]: "s-do" }),
    macheBlock({ [DI]: "06:00-14:00" }, { [DI]: "s-di" }),
  ],
};
const WELT = { weeks: [WOCHE] };
const ruhe = (sid) => Object.fromEntries(verbundenFuer({ art: "schicht", sid }, WELT)
  .gruppen.map((g) => [g.titel, g]))["Ruhezeit"];

describe("S084-6 — le repos de CETTE Schicht, nomme une seule fois", () => {
  it("la mesure de la maison porte bien deux creux sous le seuil, et sur deux jours", () => {
    const m = arbzgMessung(WOCHE, NAME);
    expect(m.gemessen).toBe(true);
    const kurz = m.ruheLuecken.filter((l) => l.minuten < ARBZG_MINUTEN.ruhe);
    expect(kurz.map((l) => l.tag)).toEqual([DI, DO]);
    //  Et le mardi est bien saisi deux fois sous le meme `sid`.
    expect(weekEinsaetze(WOCHE).filter((e) => e.tag === DI)).toHaveLength(2);
  });

  it("la Schicht du mardi ne porte QUE son propre repos, et une seule fois", () => {
    const g = ruhe("s-di");
    expect(g.gelesen).toBe(true);
    expect(g.eintraege, "un creux par ligne, pas quatre").toHaveLength(1);
    expect(g.eintraege[0].zahl).toBe(420);
    expect(g.eintraege[0].namen).toContain(NAME);
  });

  it("la Schicht du jeudi porte le SIEN, pas celui du mardi", () => {
    const g = ruhe("s-do");
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].zahl).toBe(420);
  });

  it("la premiere Schicht de la semaine n'a aucun repos mesure avant elle", () => {
    const g = ruhe("s-mo");
    expect(g.gelesen, "la semaine a bien ete lue").toBe(true);
    expect(g.eintraege, "et on ne lui prete pas les creux des autres jours").toEqual([]);
  });

  it("une semaine NON LUE ne se lit toujours pas « tout va bien »", () => {
    const g = Object.fromEntries(verbundenFuer({ art: "schicht", sid: "s-di" },
      { weeks: [{ tag: "x", monday: "" }] }).gruppen.map((x) => [x.titel, x]))["Ruhezeit"];
    expect(g.gelesen).toBe(false);
    expect(g.eintraege).toEqual([]);
  });
});
