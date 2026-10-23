// ============================================================
//  BUGS-947 / L12 · L16 defaut 9 (route par la coordination, en partage
//  avec L01) — « UNE FORTBILDUNG DECOMPTAIT DES CONGES PAYES ».
//
//  Le formulaire d'absence offre QUATRE natures : « Urlaub », « Unbezahlt
//  frei », « Fortbildung », « Sonstiges ». Une seule se prend sur le solde
//  de conges PAYES. L'approbation (legacy/App.jsx:13389, moitie L01) ne
//  regardait que `typ === "urlaub"` et appelait `urlaubVerbuchen`, qui
//  N'AVAIT AUCUN PARAMETRE pour entendre la nature : trois jours de
//  formation retiraient trois jours de vacances, en silence. Un solde
//  plausible, que personne ne recompte.
//
//  LA MOITIE DE CE LOT : le parametre existe, et il tranche.
//
//      urlaubVerbuchen({ maId, antragId, von, bis, akteur, art = null })
//
//  DELIBEREMENT CONSERVATEUR (voir `istUrlaubAnrechenbar`, logic.js) :
//  nature non dite -> comportement d'hier ; nature CONNUE et non payee ->
//  jamais decomptee ; nature INCONNUE -> decomptee, parce qu'on ne cesse
//  pas de compter sur un mot qu'on ne comprend pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { istUrlaubAnrechenbar, URLAUB_ARTEN } from "../../../modules/verwaltung/logic.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const seed = async () => sSet(VERWALTUNG_KEY, {
  urlaubKonto: { m1: { anspruch: 30, genommen: 5, jahr: 2026, gebuchteAntraege: {} } },
  urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [] });
const konto = async () => (await sGet(VERWALTUNG_KEY, {})).urlaubKonto.m1;
// Trois jours ouvres : lundi 21 au mercredi 23 septembre 2026.
const buchen = (art, antragId = "a1") => verwaltungRepository.urlaubVerbuchen({
  maId: "m1", antragId, von: "2026-09-21", bis: "2026-09-23", akteur: "Vera Klein", art });

describe("defaut 9 · ① la lecture qui tranche", () => {
  it("« Urlaub » se prend sur le solde", () => {
    expect(istUrlaubAnrechenbar("Urlaub")).toBe(true);
  });
  it("les trois autres natures du formulaire, jamais", () => {
    expect(istUrlaubAnrechenbar("Unbezahlt frei")).toBe(false);
    expect(istUrlaubAnrechenbar("Fortbildung")).toBe(false);
    expect(istUrlaubAnrechenbar("Sonstiges")).toBe(false);
  });
  it("les quatre natures du formulaire sont nommees au meme endroit", () => {
    expect(URLAUB_ARTEN).toEqual(["Urlaub", "Unbezahlt frei", "Fortbildung", "Sonstiges"]);
  });
  it("la casse et les espaces ne font pas une nature differente", () => {
    expect(istUrlaubAnrechenbar("  fortbildung ")).toBe(false);
    expect(istUrlaubAnrechenbar("UNBEZAHLT FREI")).toBe(false);
  });
  it("une nature NON DITE vaut le comportement d'hier", () => {
    expect(istUrlaubAnrechenbar(null)).toBe(true);
    expect(istUrlaubAnrechenbar(undefined)).toBe(true);
    expect(istUrlaubAnrechenbar("")).toBe(true);
    expect(istUrlaubAnrechenbar("   ")).toBe(true);
  });
  it("une nature INCONNUE compte encore — on ne cesse pas sur un mot qu'on ne lit pas", () => {
    expect(istUrlaubAnrechenbar("Elternzeit")).toBe(true);
    expect(istUrlaubAnrechenbar("Fortbildunk")).toBe(true);
  });
});

describe("defaut 9 · ② la porte, sur le compte de quelqu'un", () => {
  it("un Urlaub de trois jours en retire trois", async () => {
    await seed();
    const r = await buchen("Urlaub");
    expect(r.tage).toBe(3);
    expect((await konto()).genommen).toBe(8);
  });

  it("une Fortbildung de trois jours n'en retire AUCUN", async () => {
    await seed();
    const r = await buchen("Fortbildung");
    expect(r).toMatchObject({ tage: 0, nichtAngerechnet: true, art: "Fortbildung" });
    expect((await konto()).genommen, "cinq jours pris, toujours cinq").toBe(5);
  });

  it("…« Unbezahlt frei » et « Sonstiges » non plus", async () => {
    await seed();
    await buchen("Unbezahlt frei", "a1");
    await buchen("Sonstiges", "a2");
    expect((await konto()).genommen).toBe(5);
  });

  it("l'absence non decomptee est tout de meme INSCRITE, avec sa nature", async () => {
    await seed();
    await buchen("Fortbildung");
    const e = (await konto()).gebuchteAntraege.a1;
    expect(e, "sans inscription, son storno ne saurait pas qu'il n'a rien a rendre").toBeTruthy();
    expect(e).toMatchObject({ tage: 0, art: "Fortbildung", nichtAngerechnet: true,
      von: "2026-09-21", bis: "2026-09-23" });
    expect(e.tageListe, "le registre est celui des jours PAYES : elle n'en prend aucun").toEqual([]);
  });

  it("…et un VRAI conge sur les memes jours peut encore les compter", async () => {
    await seed();
    await buchen("Fortbildung", "a1");
    const r = await buchen("Urlaub", "a2");
    expect(r.tage, "la Fortbildung n'a reserve aucun jour paye").toBe(3);
    expect((await konto()).genommen).toBe(8);
  });

  it("le journal dit qu'on a decide de NE PAS compter, et pourquoi", async () => {
    await seed();
    await buchen("Fortbildung");
    const l = (await verlaufListe("verwaltung"))
      .filter((e) => e && e.aktion === "urlaub_nicht_angerechnet");
    expect(l).toHaveLength(1);
    expect(l[0].details).toMatchObject({ art: "Fortbildung", tage: 0, antragId: "a1" });
    expect(l[0].vorher).toBe("5");
    expect(l[0].nachher).toBe("5");
  });

  it("sans `art`, la porte se comporte exactement comme avant", async () => {
    await seed();
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "a1",
      von: "2026-09-21", bis: "2026-09-23", akteur: "Vera Klein" });
    expect(r.tage).toBe(3);
    expect((await konto()).genommen).toBe(8);
  });

  it("…et la garde d'idempotence par antragId tient pour les deux natures", async () => {
    await seed();
    await buchen("Fortbildung");
    expect(await buchen("Fortbildung")).toMatchObject({ schonGebucht: true });
    await buchen("Urlaub", "a2");
    expect(await buchen("Urlaub", "a2")).toMatchObject({ schonGebucht: true });
    expect((await konto()).genommen).toBe(8);
  });
});
