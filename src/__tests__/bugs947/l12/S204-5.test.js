// ============================================================
//  BUGS-947 / L12 · S204-5 (MEDIUM) — avec R1-23 (annexe B), B-002 et B-006.
//  « UN CONGE S'ANNULAIT DANS UN MOIS DEJA FERME, SANS UN MOT A L'HOMME
//    NI UN MOTIF AU JOURNAL ».
//
//  `urlaubStornieren` ECRIT : les jours reviennent au compte (`genommen`
//  baisse), la demande de liberation passe a « hinfaellig », le Verlauf
//  s'inscrit. Dans tout le reste de ce depot, une ecriture datee passe par
//  `monatsWache` — `kostenSpeichern`, `schulungSpeichern`,
//  `psaBestellungSpeichern` le font tous. Cette porte-ci ne le faisait
//  NULLE PART dans son corps : le compte de conges d'un mois arrete — un
//  mois compte, parti au Steuerberater — bougeait apres coup.
//
//  Deux manques de l'annexe B tombent au meme endroit :
//   · B-002 — la cloche au salarie n'existait que sur la branche ORPHELINE
//     (le conge sans entree au registre). Le chemin NORMAL, celui qui rend
//     vraiment les jours et remet l'homme dans ses Schichten, ne lui disait
//     rien : il l'apprenait en retrouvant des Schichten au plan.
//   · B-006 — `grund` est OBLIGATOIRE a l'entree de cette porte et
//     n'arrivait nulle part : le journal portait un compteur qui bouge sans
//     son motif, c'est-a-dire la moitie d'une trace.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

/** Anna a pose 3 jours en septembre, comptes au registre. */
const seed = async () => {
  await sSet(VERWALTUNG_KEY, {
    urlaubKonto: { m1: { anspruch: 30, genommen: 3, jahr: 2026,
      gebuchteAntraege: { a1: { von: "2026-09-21", bis: "2026-09-23", tage: 3,
        tageListe: ["2026-09-21", "2026-09-22", "2026-09-23"] } } } },
    urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [],
  });
};

/** Ferme un mois SANS passer par `schliessen` : ce banc n'eprouve pas la
 *  cloture (elle a le sien), il eprouve ce qu'elle INTERDIT. */
const monatSchliessen = async (monat) => {
  await sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "le propriétaire", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
};

const storno = () => verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "a1",
  akteur: "Vera Klein", grund: "Krankenhaus — der Urlaub wird verschoben" });

describe("S204-5 / R1-23 · la garde du mois clos", () => {
  it("septembre ferme : le storno est refuse, et il NOMME le mois", async () => {
    await seed();
    await monatSchliessen("2026-09");
    await expect(storno()).rejects.toThrow(/2026-09 ist abgeschlossen/);
  });

  it("…et le compte de conges n'a pas bouge d'un jour", async () => {
    await seed();
    await monatSchliessen("2026-09");
    await expect(storno()).rejects.toThrow();
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.urlaubKonto.m1.genommen, "trois jours restent pris").toBe(3);
    expect(Object.keys(S.urlaubKonto.m1.gebuchteAntraege)).toEqual(["a1"]);
  });

  it("un autre mois ferme ne retient rien : la garde juge LE mois du conge", async () => {
    await seed();
    await monatSchliessen("2026-07");
    const r = await storno();
    expect(r.tage).toBe(3);
  });

  it("un conge a cheval : le mois de FIN ferme retient aussi", async () => {
    await sSet(VERWALTUNG_KEY, {
      urlaubKonto: { m1: { anspruch: 30, genommen: 2, jahr: 2026,
        gebuchteAntraege: { a2: { von: "2026-09-30", bis: "2026-10-01", tage: 2,
          tageListe: ["2026-09-30", "2026-10-01"] } } } },
      urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [],
    });
    await monatSchliessen("2026-10");
    await expect(verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "a2",
      akteur: "Vera", grund: "x" })).rejects.toThrow(/2026-10 ist abgeschlossen/);
  });

  it("une demande de liberation ORPHELINE dans un mois clos est gardee aussi", async () => {
    await sSet(VERWALTUNG_KEY, {
      urlaubKonto: {}, urlaubFreigaben: { a3: { antragId: "a3", status: "offen",
        von: "2026-09-26", bis: "2026-09-27" } },
      maFunktionen: {}, medizinischZugriffe: [],
    });
    await monatSchliessen("2026-09");
    await expect(verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "a3",
      akteur: "Vera", grund: "x" })).rejects.toThrow(/2026-09 ist abgeschlossen/);
  });

  it("rien a defaire reste rien a defaire — meme dans un mois clos, aucun refus inutile", async () => {
    await sSet(VERWALTUNG_KEY, { urlaubKonto: {}, urlaubFreigaben: {},
      maFunktionen: {}, medizinischZugriffe: [] });
    await monatSchliessen("2026-09");
    const r = await verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "a1",
      akteur: "Vera", grund: "x" });
    expect(r, "une porte qui n'ecrit rien n'a rien a garder").toMatchObject({ tage: 0, schon: true });
  });
});

describe("B-002 · la cloche au salarie sur le chemin NORMAL", () => {
  it("l'homme apprend que son conge est annule, avec le motif", async () => {
    await seed();
    await storno();
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    const m = n.find((x) => x && x.typ === "urlaub_storniert");
    expect(m, "sans ce mot il l'apprend en retrouvant des Schichten au plan").toBeTruthy();
    expect(m.text).toMatch(/Krankenhaus/);
    expect(m.id, "une seule cloche par Antrag, qui remplace la precedente")
      .toBe("urlaub-storno:a1");
  });
});

describe("B-006 · le motif du storno entre au journal", () => {
  it("la ligne du Verlauf porte le mot que la porte a exige", async () => {
    await seed();
    await storno();
    const l = (await verlaufListe("verwaltung")).filter((e) => e && e.aktion === "urlaub_storniert");
    expect(l).toHaveLength(1);
    expect(l[0].grund, "un compteur qui bouge sans son motif est la moitie d'une trace")
      .toBe("Krankenhaus — der Urlaub wird verschoben");
    expect(l[0].vorher).toBe("3");
    expect(l[0].nachher).toBe("0");
  });
});
