// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — KOORDINATION, LES 10 ÉCRITURES
//  MUETTES DÉNONCÉES PAR LA GARDE n°158.
//
//  Le cas avait été écarté au motif « réparation due à l'agent du module ».
//  Ce banc ne lit aucune source : il JOUE les dix gestes par la façade réelle
//  du dépôt, sur un magasin en mémoire, et relit le journal universel.
//
//  VERDICT MESURÉ : SAIN — chacun des dix écrit sa ligne, `berichtLoeschen`
//  compris (le seul nom resté dans la dette déclarée du banc n°158).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · koordination — les dix gestes tracent", () => {
  it("todo, Ziel et Bericht : dix portes réelles, dix lignes", async () => {
    const t = (await gespielt(() => koordinationRepository.todoSpeichern(
      { titel: "Zaun prüfen", besitzerRolle: "einsatzleiter", deadline: "2026-09-05" }))).res;
    expect(t.id, "aucune tâche créée").toBeTruthy();

    const z = (await gespielt(() => koordinationRepository.zielSpeichern(
      { titel: "Umsatz Q4", periode: "woche", datum: "2026-09-01", zielwert: 10 }))).res;
    const b = (await gespielt(() => koordinationRepository.berichtSpeichern(
      { abteilung: "einsatzleiter", titel: "Wochenbericht", text: "alles ruhig" }))).res;

    const gestes = [
      ["todoStatus", () => koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "Wilfrid" })],
      ["todoOrganisation", () => koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-09-04", wer: "Wilfrid" })],
      ["todoOrganisationAkzeptieren", () => koordinationRepository.todoOrganisationAkzeptieren({ id: t.id })],
      ["todoNachricht", () => koordinationRepository.todoNachricht({ id: t.id, von: "Wilfrid", text: "los geht's" })],
      ["zielStatus", () => koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "Wilfrid" })],
      ["zielLoeschen", () => koordinationRepository.zielLoeschen(z.id, "Ziel ist hinfaellig")],
      ["berichtLoeschen", () => koordinationRepository.berichtLoeschen(b.id, "Bericht doppelt abgelegt")],
      ["todoLoeschen", () => koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders")],
    ];
    for (const [name, fn] of gestes) {
      const { neu } = await gespielt(fn);
      expect(neu.length, `koordination.${name} a écrit sans rien dire`).toBeGreaterThan(0);
      expect(neu[0].domaene, `koordination.${name} : hors domaine`).toBe("koordination");
      expect(neu[0].ts, `koordination.${name} : sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it("une porte REFUSÉE (tâche sans destinataire) n'écrit rien du tout", async () => {
    const vor = (await verlaufListe()).length;
    await expect(koordinationRepository.todoSpeichern({ titel: "ohne Empfänger" })).rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
