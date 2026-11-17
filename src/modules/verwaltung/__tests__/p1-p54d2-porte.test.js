// ============================================================
//  P1 P54 (d2) · 2/3 — LA PORTE DE RÉSERVATION SUIT LA PERSONNE.
//
//  `urlaubVerbuchen` refuse tout net quand `urlaubstage(von, bis) <= 0`
//  (repository.js, première ligne utile). Tant que cette porte compte lun–ven,
//  une personne qui travaille le SAMEDI ne peut pas poser son samedi : la
//  demande est rejetée AVANT d'atteindre la liste des jours, et le défaut ne
//  se voit nulle part — ni au compte, ni à l'écran.
//
//  C'est pour cela que `urlaubstage` et `urlaubstageListe` suivent la personne
//  ENSEMBLE, sous la même clé.
//
//  Données FICTIVES (« MA-Test »). Aucun nom de personne, aucune donnée de paie.
//  ROUGE ATTENDU sur 8b2c35a640 : la porte y refuse le samedi.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { URLAUB_REGEL_SCHALTER } from "../../../lib/urlaubRegel.js";
import { URLAUB_REGEL_TAGE_SCHALTER } from "../../../lib/arbeitstage.js";
import { verwaltungRepository } from "../repository.js";

const LOHN = { name: "Lohn-Test", rolle: "Lohnbuchhaltung", drole: "lohn" };
//  Mardi et samedi — le samedi est un vrai jour de travail pour cette personne.
const MA = { id: "ma-test", name: "MA-Test", vertrag: "teilzeit_80", arbeitstage: [2, 6] };
const SA = "2026-11-21";   // samedi
const LES_DEUX = () => schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an", [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); setVerlaufAkteur(LOHN);
});
afterEach(() => { schalterLeserSetzen(null); });

describe("P1 P54 (d2) · la porte de réservation", () => {
  it("ÉTEINT : un samedi est refusé à la porte, comme aujourd'hui", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage).toBe(0);
    expect(r.konto).toBe(null);
  });
  it("ALLUMÉ : le samedi de qui travaille le samedi PASSE la porte et coûte un jour", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage, "la porte ne refuse plus").toBe(1);
    expect(r.konto.gebuchteAntraege["a-1"].tageListe, "et la liste gelée porte bien ce samedi").toEqual([SA]);
  });
  it("ALLUMÉ sans `ma` : la porte reste celle d'aujourd'hui", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage, "aucune fiche passée : lun–ven, à l'octet").toBe(0);
  });
  it("ALLUMÉ : une semaine entière ne coûte que les jours travaillés", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-2", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    expect(r.tage, "mardi et samedi").toBe(2);
    expect(r.konto.gebuchteAntraege["a-2"].tageListe).toEqual(["2026-11-17", SA]);
  });
  it("ÉTEINT, la même semaine coûte les cinq jours lun–ven", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-2", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    expect(r.tage).toBe(5);
  });
  it("le STORNO rend exactement ce qui avait été pris", async () => {
    LES_DEUX();
    await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-3", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    const s = await verwaltungRepository.urlaubStornieren({ ma: MA, maId: MA.id, antragId: "a-3", akteur: LOHN, grund: "Banc : Storno" });
    expect(s.konto.genommen, "le compte revient à zéro").toBe(0);
    expect(s.konto.gebuchteAntraege["a-3"], "et l'entrée disparaît du registre").toBeUndefined();
  });
});
