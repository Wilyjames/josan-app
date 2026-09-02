// ============================================================
//  R14 · FAHRGEMEINSCHAFT — LA TRACE ET LA RÉPÉTITION
//  (dossier R14, A6 « la répétition », A13 « la trace », A11 « aucun coût
//  fantôme pour un trajet annulé »).
//
//  CE QUI A FAIT NAÎTRE CE FICHIER. Le repository refuse le doublon à la
//  MONTÉE et l'écrit noir sur blanc (repository.js l.113-118, verbatim) :
//
//    « "déjà assis" se juge AVANT "complet" : remonter dans sa propre
//      voiture n'est pas un problème de place, c'est un doublon. »
//    → `if (schon) throw new Error("Sitzt schon in diesem Auto.")`
//
//  La DESCENTE (`aussteigen`, l.128-141) n'a pas de symétrique : elle
//  filtre la liste, réécrit l'état et journalise « ausgestiegen · wer: … »
//  même quand personne de ce nom n'était dans la voiture. Un geste qui ne
//  fait rien laisse quand même une ligne au Verlauf qui affirme qu'il a
//  été fait — et le §1 du cahier veut un journal qui dit ce qui s'est
//  passé, pas ce qu'on a cliqué.
//
//  CE QUI EST MESURÉ : le repository au banc (stockage mémoire), et le
//  Verlauf relu après coup. Rien n'est supposé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../repository.js";
import { fgStatistik } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-09-07";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const eineFahrt = () => fahrgemeinschaftRepository.anlegen(
  { datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 2 }, "EL");

describe("R14 · A13/A6 — descendre de la voiture où l'on n'est jamais monté", () => {
  it("la montée, elle, refuse le doublon et le dit (la règle existe)", async () => {
    const f = await eineFahrt();
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL"))
      .rejects.toThrow(/schon/i);
  });

  // MESURE : une Fahrt avec Bernd à bord. On fait descendre « Fantomas », qui
  // n'a jamais été dans cette voiture (ni maId, ni nom) — F5 sur une vue
  // périmée, un clic sur la mauvaise ligne, une reprise hors ligne : le geste
  // est plausible. ATTENDU : refus, comme la montée refuse le doublon.
  // OBSERVÉ : l'appel réussit, la liste des passagers est inchangée.
  it.fails("A13 · faire descendre quelqu'un qui n'est pas à bord ne provoque aucun refus", async () => {
    const f = await eineFahrt();
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await expect(fahrgemeinschaftRepository.aussteigen(f.id, "Fantomas", "EL"),
      "un geste qui ne change rien doit le DIRE, comme la montée dit « Sitzt schon »")
      .rejects.toThrow(/nicht|kein/i);
  });

  // MESURE (suite) : et la trace, elle, affirme le contraire de la réalité.
  // Après l'appel ci-dessus, le Verlauf porte une ligne `ausgestiegen` dont
  // `details.wer` vaut « Fantomas ». Relue trois mois plus tard, elle dit que
  // Fantomas est descendu de cette voiture. Il n'y est jamais monté.
  it.fails("A13 · le Verlauf enregistre une descente qui n'a pas eu lieu", async () => {
    const f = await eineFahrt();
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await fahrgemeinschaftRepository.aussteigen(f.id, "Fantomas", "EL").catch(() => {});
    const v = await verlaufListe("fahrgemeinschaft");
    const faux = v.filter((x) => x.aktion === "ausgestiegen"
      && x.details && x.details.wer === "Fantomas");
    expect(faux, "aucune ligne « ausgestiegen » ne doit nommer quelqu'un qui n'était pas à bord")
      .toHaveLength(0);
  });

  // MESURE : le même geste répété. Bernd descend une fois (vrai), puis une
  // seconde fois (F5 / double clic). Le deuxième appel réécrit l'état et pose
  // une DEUXIÈME ligne « ausgestiegen » pour le même homme et la même Fahrt.
  // La répétition d'un geste ne doit pas se répéter dans le journal.
  it.fails("A6 · le double clic sur « aussteigen » double la ligne du Verlauf", async () => {
    const f = await eineFahrt();
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await fahrgemeinschaftRepository.aussteigen(f.id, "Bernd", "EL");
    await fahrgemeinschaftRepository.aussteigen(f.id, "Bernd", "EL").catch(() => {});
    const v = await verlaufListe("fahrgemeinschaft");
    expect(v.filter((x) => x.aktion === "ausgestiegen"),
      "un seul homme descendu une seule fois : une seule ligne").toHaveLength(1);
  });

  // MESURE : la suppression est la seule action du module dont la trace ne
  // porte pas `ref` (repository.js l.101-102 : ni `ref: id`, ni `ref: f.id`,
  // là où `fahrt_angelegt`, `fahrt_geaendert`, `eingestiegen` et
  // `ausgestiegen` le portent tous). Le journal ne peut donc pas rattacher la
  // ligne « fahrt_geloescht » à la Fahrt supprimée.
  it.fails("A13 · la trace de la suppression n'ancre aucune Fahrt (`ref` absent)", async () => {
    const f = await eineFahrt();
    await fahrgemeinschaftRepository.loeschen(f.id, "EL", "Einsatz abgesagt");
    const v = await verlaufListe("fahrgemeinschaft");
    const zeile = v.find((x) => x.aktion === "fahrt_geloescht");
    expect(zeile, "la ligne existe bien").toBeTruthy();
    expect(zeile.grund).toBe("Einsatz abgesagt");
    expect(zeile.ref, "comme toutes ses sœurs, la suppression doit nommer sa Fahrt").toBe(f.id);
  });
});

describe("R14 · SAIN — la cascade d'annulation, jouée deux fois", () => {
  it("A6/A11 · rejouer la cascade ne rechange rien, et le coût du trajet annulé disparaît", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({
      datum: TAG, baustelle: "Worms Hbf", uhrzeit: "06:00", plaetze: 3,
      fahrer: { maId: "ma-anna", name: "Anna" },
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }],
      kmErsparnis: 100, liter: 8.5, betrag: 15.3 }, "EL");

    const storniert = [
      { name: "Anna", baustelle: "Worms Hbf", status: "Storniert" },
      { name: "Bernd", baustelle: "Worms Hbf", status: "Storniert" },
    ];
    const eins = await fahrgemeinschaftenRepository.stornoKaskade(
      { datum: TAG, baustelle: "Worms Hbf", eintraege: storniert }, "EL");
    expect(eins, "plus personne n'y va → la FG est dissoute")
      .toEqual([{ id: fg.id, wirkung: "aufloesen" }]);

    const zwei = await fahrgemeinschaftenRepository.stornoKaskade(
      { datum: TAG, baustelle: "Worms Hbf", eintraege: storniert }, "EL");
    expect(zwei, "rejouée, la cascade ne retouche rien").toEqual([]);

    const liste = await fahrgemeinschaftenRepository.liste();
    expect(liste).toHaveLength(1);
    expect(liste[0].status).toBe("Beendet");
    const st = fgStatistik(liste);
    expect(st.beendet).toBe(1);
    expect(st.bestaetigt).toBe(0);
    expect(st.geschaetzt, "aucun coût fantôme pour un trajet qui n'a pas eu lieu")
      .toEqual({ km: 0, liter: 0, betrag: 0 });
  });

  it("A10 · annuler le lundi ne touche pas au mardi ni au chantier voisin", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({
      datum: TAG, baustelle: "Worms Hbf", plaetze: 3,
      fahrer: { maId: "ma-anna", name: "Anna" },
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }] }, "EL");
    const r = await fahrgemeinschaftenRepository.stornoKaskade(
      { datum: "2026-09-08", baustelle: "Worms Hbf",
        eintraege: [{ name: "Anna", baustelle: "Worms Hbf", status: "Storniert" }] }, "EL");
    expect(r).toEqual([]);
    const liste = await fahrgemeinschaftenRepository.liste();
    expect(liste.find((x) => x.id === fg.id).status).toBe("Bestätigt");
  });
});
