// ============================================================
//  n°217 — UN JOUR NE COMPTE JAMAIS DEUX FOIS.
//
//  RÉFÉRENCE — la spec de campagne, TEST 37, clause finale : « un jour ne
//  compte jamais deux fois » ; et le registre du Wortlaut (3099) qui nomme
//  « une donnée comptée deux fois » parmi les défauts à traquer.
//
//  MESURÉ EN PRODUCTION le 17.08.2026, profil Administrator :
//    T14-MA-B · Urlaub 24–28.08 GENEHMIGT  → Genommen 5
//    second Antrag 27–28.08 GENEHMIGT      → Genommen 7
//  Sept jours décomptés pour CINQ jours ouvrés de congé réels : les 27 et
//  28.08 figuraient dans les DEUX entrées du registre `gebuchteAntraege`.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : le registre stockait
//  von/bis de chaque décompte précisément pour connaître l'histoire, et
//  `urlaubVerbuchen` ne relisait jamais ces périodes au moment de compter.
//  La garde n'existait que par antragId — jamais par jour.
//
//  ET LE MIROIR : sans transfert au storno, annuler le PREMIER congé
//  libérerait des jours que le second couvre encore — un jour pris qui ne
//  compte plus nulle part. Les deux sens sont gelés ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import {
  urlaubstageListe, wirksameUrlaubstage, neueUrlaubstage, urlaubStornoPlan,
  urlaubRest,
} from "../logic.js";

const MA = { id: "ma-t14b", name: "T14-MA-B" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle pure, jour par jour.
// ---------------------------------------------------------------
describe("n217 · UNIT — la réservation ne compte que les jours neufs", () => {

  it("la liste des jours ouvrés suit la même règle que le compteur", () => {
    // Lundi 24.08 → vendredi 28.08 : cinq jours, nommés.
    expect(urlaubstageListe("2026-08-24", "2026-08-28"))
      .toEqual(["2026-08-24", "2026-08-25", "2026-08-26", "2026-08-27", "2026-08-28"]);
    expect(urlaubstageListe("2026-08-29", "2026-08-30"), "un week-end ne liste rien").toEqual([]);
    expect(urlaubstageListe(null), "pas de date, pas de jours").toEqual([]);
  });

  it("le cas mesuré : 27–28 sur un 24–28 déjà compté → ZÉRO jour neuf", () => {
    const gebucht = { a: { tage: 5, von: "2026-08-24", bis: "2026-08-28" } };
    expect(neueUrlaubstage(gebucht, "2026-08-27", "2026-08-28")).toEqual([]);
  });

  it("un chevauchement PARTIEL ne compte que le morceau qui dépasse", () => {
    const gebucht = { a: { tage: 5, von: "2026-08-24", bis: "2026-08-28" } };
    // 27.08 → 01.09 : 27+28 déjà pris, 29+30 = week-end, restent 31.08 et 01.09.
    expect(neueUrlaubstage(gebucht, "2026-08-27", "2026-09-01"))
      .toEqual(["2026-08-31", "2026-09-01"]);
  });

  it("une entrée d'AVANT le correctif (sans tageListe) compte sa période entière", () => {
    expect(wirksameUrlaubstage({ tage: 2, von: "2026-08-27", bis: "2026-08-28" }))
      .toEqual(["2026-08-27", "2026-08-28"]);
    expect(wirksameUrlaubstage({ tage: 0, tageListe: [], von: "2026-08-27", bis: "2026-08-28" }),
      "une liste vide est une liste, pas une absence").toEqual([]);
  });

  it("storno du SECOND congé (double historique) : ses jours se rendent, rien ne se transfère", () => {
    // L'état de production tel quel — les deux entrées comptent 27+28.
    const gebucht = {
      a: { tage: 5, von: "2026-08-24", bis: "2026-08-28" },
      b: { tage: 2, von: "2026-08-27", bis: "2026-08-28" },
    };
    expect(urlaubStornoPlan(gebucht, "b")).toEqual({ zurueck: 2, umbuchung: {} });
  });

  it("storno du PREMIER congé : les jours encore couverts se TRANSFÈRENT au second", () => {
    // Post-correctif : b n'avait rien pu compter (tage 0, liste vide).
    const gebucht = {
      a: { tage: 5, tageListe: urlaubstageListe("2026-08-24", "2026-08-28"), von: "2026-08-24", bis: "2026-08-28" },
      b: { tage: 0, tageListe: [], von: "2026-08-27", bis: "2026-08-28" },
    };
    const plan = urlaubStornoPlan(gebucht, "a");
    expect(plan.zurueck, "24+25+26 se libèrent — 27+28 restent pris").toBe(3);
    expect(plan.umbuchung).toEqual({ b: ["2026-08-27", "2026-08-28"] });
  });

  it("sans chevauchement, le storno rend tout — la règle d'avant tient toujours", () => {
    const gebucht = { a: { tage: 2, tageListe: ["2026-07-20", "2026-07-21"], von: "2026-07-20", bis: "2026-07-21" } };
    expect(urlaubStornoPlan(gebucht, "a")).toEqual({ zurueck: 2, umbuchung: {} });
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la porte que l'écran emprunte (repository, appelée
//  par `urlaubGenehmigtWirkung` d'App.jsx à CHAQUE approbation, décision
//  normale comme saisie téléphonique) jusqu'au solde que l'écran affiche
//  (urlaubRest — Urlaub-Verwaltung, fiche, écran du Mitarbeiter).
// ---------------------------------------------------------------
describe("n217 · KETTE — approbation → compte → solde, aller et retour", () => {

  beforeEach(async () => {
    await verwaltungRepository.urlaubSpeichern(MA.id,
      { anspruch: 12, genommen: 0, uebertrag: 0, jahr: 2026 });
  });

  it("le scénario de production, rejoué : le second Antrag n'ajoute RIEN", async () => {
    const a = await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "a", von: "2026-08-24", bis: "2026-08-28", akteur: "V" });
    expect(a.tage, "① le premier compte ses cinq jours").toBe(5);
    const b = await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "b", von: "2026-08-27", bis: "2026-08-28", akteur: "V" });
    expect(b.tage, "② le second n'a aucun jour neuf").toBe(0);
    expect(b.schonGedeckt, "③ et il le DIT — l'écran a besoin de ce mot").toBe(true);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[MA.id].genommen, "④ genommen reste 5 — pas 7").toBe(5);
    // ⑤ et le SOLDE que tous les écrans lisent suit : 12 − 5, pas 12 − 7.
    expect(urlaubRest(u.urlaubKonto[MA.id], new Date("2026-08-17"))).toBe(7);
  });

  it("storno du premier : les jours du second restent pris — le miroir ne s'ouvre pas", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "a", von: "2026-08-24", bis: "2026-08-28" });
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA.id, antragId: "b", von: "2026-08-27", bis: "2026-08-28" });
    const r = await verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "a", akteur: "V", grund: "Banc: geprüfte Löschung" });
    expect(r.tage, "① trois jours rendus — 27+28 transférés, pas libérés").toBe(3);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[MA.id].genommen, "② le compte garde les deux jours du second").toBe(2);
    expect(u.urlaubKonto[MA.id].gebuchteAntraege.b.tage, "③ portés par le second désormais").toBe(2);
    // ④ storno du second ensuite : tout revient, le registre est vide.
    await verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "b", akteur: "V", grund: "Banc: geprüfte Löschung" });
    const u2 = await verwaltungRepository.uebersicht();
    expect(u2.urlaubKonto[MA.id].genommen).toBe(0);
    expect(Object.keys(u2.urlaubKonto[MA.id].gebuchteAntraege)).toEqual([]);
  });

  it("l'aller-retour du double historique : storno du second rend ses deux jours", async () => {
    // L'état d'AVANT le correctif, tel qu'il dort en production : deux
    // entrées sans tageListe, genommen déjà gonflé à 7.
    const S = MEM["state:verwaltung"] || {};
    S.urlaubKonto = { [MA.id]: { anspruch: 12, genommen: 7, uebertrag: 0, jahr: 2026,
      gebuchteAntraege: {
        a: { tage: 5, am: "2026-08-14T01:02:28.427Z", von: "2026-08-24", bis: "2026-08-28" },
        b: { tage: 2, am: "2026-08-17T12:00:00.000Z", von: "2026-08-27", bis: "2026-08-28" },
      } } };
    MEM["state:verwaltung"] = S;
    await verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "b", akteur: "V", grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[MA.id].genommen, "7 − 2 : le double se dégonfle").toBe(5);
  });

  it("la garde par antragId n'a pas bougé — re-approuver ne recompte pas", async () => {
    const args = { maId: MA.id, antragId: "a", von: "2026-08-24", bis: "2026-08-28" };
    await verwaltungRepository.urlaubVerbuchen(args);
    const zweite = await verwaltungRepository.urlaubVerbuchen(args);
    expect(zweite.schonGebucht).toBe(true);
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[MA.id].genommen).toBe(5);
  });

  it("l'ÉCRAN parle quand zéro jour s'ajoute — le silence était le défaut", () => {
    const src = readFileSync("src/modules/abwesenheit/wirkung.js", "utf8")   // 27.10.2026 : la réservation a quitté App.jsx (wirkung.js), au mot près
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const i = src.indexOf("urlaubVerbuchen({ maId: m.id");
    expect(i, "la porte d'approbation existe").toBeGreaterThan(0);
    // La chaine .then/.catch porte les claims APRES l objet d arguments :
    // la fenetre court jusqu a la fermeture du gestionnaire.
    const bloc = src.slice(i, src.indexOf("\n}\n", i) + 2);
    expect(bloc, "le cas zéro-jour est distingué").toMatch(/schonGedeckt/);
    expect(bloc, "et il se dit à l'écran, dans la langue du profil")
      .toMatch(/Tage schon durch anderen Urlaub gezählt — 0 abgezogen/);
  });
});
