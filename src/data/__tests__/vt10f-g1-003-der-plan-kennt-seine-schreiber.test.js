// ============================================================
//  10.09.2026 · VT10F-G1-003 — DER PLAN KENNT SEINE SCHREIBER.
//
//  BEFUND (vt10f-g1-planung-mitarbeiter.test.js, §5 du contrat) :
//  `planungRepository.writeWeek` n'avait AUCUNE garde de rôle — un
//  Mitarbeiter/Sakra pouvait réécrire le plan d'un tiers. Réparé à la
//  frontière repository (`planung.js#planRechtFehler`) sur la matrice `plan`
//  (master, chefin, teamleiter, einsatzleiter), surcharge SCHREIBRECHTE des
//  Stammdaten comprise. Sans acteur ou sans code `drole`, la porte passe
//  comme avant : le doute ne refuse jamais (cascade, rejeu, bancs anciens).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { planungRepository } from "../repositories/planung.js";

const TAG = "21.09-27.09.26";
const WOCHE = { tag: TAG, monday: "2026-09-21", blocks: [] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("① la matrice `plan` décide à la porte", () => {
  it("un Mitarbeiter ne réécrit pas le plan — refus nommé, rien n'est écrit", async () => {
    setVerlaufAkteur({ name: "T01 Adrian Kessler", drole: "mitarbeiter" });
    await expect(planungRepository.writeWeek(TAG, WOCHE)).rejects.toThrow(/Berechtigung|Rolle/);
    expect(await planungRepository.readWeek(TAG), "la semaine n'existe toujours pas").toBeNull();
  });

  it("l'Einsatzleitung écrit ; le Projektmanager, hors matrice, non", async () => {
    setVerlaufAkteur({ name: "Einsatz", drole: "einsatzleiter" });
    await planungRepository.writeWeek(TAG, WOCHE);
    expect((await planungRepository.readWeek(TAG)).tag).toBe(TAG);
    setVerlaufAkteur({ name: "PM", drole: "projektmanager" });
    await expect(planungRepository.writeWeek(TAG, WOCHE)).rejects.toThrow(/Berechtigung|Rolle/);
  });

  it("la surcharge SCHREIBRECHTE des Stammdaten ouvre au Projektmanager et ferme au Teamleiter", async () => {
    setSchreibRechteAktuell({ plan: ["projektmanager"] });
    setVerlaufAkteur({ name: "PM", drole: "projektmanager" });
    await planungRepository.writeWeek(TAG, WOCHE);
    setVerlaufAkteur({ name: "TL", drole: "teamleiter" });
    await expect(planungRepository.writeWeek(TAG, WOCHE)).rejects.toThrow(/Berechtigung|Rolle/);
    // master reste indécochable : la surcharge le garde toujours.
    setVerlaufAkteur({ name: "Admin", drole: "master" });
    await planungRepository.writeWeek(TAG, WOCHE);
  });
});

describe("② le doute ne refuse jamais", () => {
  it("sans acteur (cascade Baustelle, rejeu d'outbox, machine) la porte passe", async () => {
    setVerlaufAkteur(null);
    await planungRepository.writeWeek(TAG, WOCHE);
    expect((await planungRepository.readWeek(TAG)).tag).toBe(TAG);
  });

  it("une étiquette `rolle` sans code `drole` (bancs anciens) passe aussi", async () => {
    setVerlaufAkteur({ name: "Quelqu'un", rolle: "Einsatzplanung" });
    await planungRepository.writeWeek(TAG, WOCHE);
    expect((await planungRepository.readWeek(TAG)).tag).toBe(TAG);
  });
});
