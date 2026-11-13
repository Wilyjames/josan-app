// AUDIT2-1113 · A2-gestes-09 (moyenne) — « Zuweisen » vers une autre Abteilung.
// La nouvelle Abteilung n'hérite pas de l'organisation « akzeptiert » (Frist promise par l'ancienne) :
// elle peut proposer la sienne, et la Frist opposable redevient la deadline du poseur.
import { it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { massgeblicheFrist } from "../../../modules/koordination/logic.js";
import { zuweisungsNutzlast } from "../../../modules/todo/aufgabe.js";
import { organisationMoeglich } from "../../../modules/todo/logic.js";

const holen = async (id) => (await koordinationRepository.uebersicht()).todos.find((t) => t.id === id);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));

it("A2-gestes-09 · l'organisation acceptée ne suit pas la tâche dans une autre Abteilung", async () => {
  setVerlaufAkteur({ name: "TL", drole: "teamleiter" });
  const t = await koordinationRepository.todoSpeichern({ titel: "Kabel", besitzerRolle: "material", quelle: "zugewiesen",
    zugewiesenVon: "teamleiter", gesetztVon: "teamleiter", deadline: "2026-11-30T00:00:00.000Z", prioritaet: "wichtig" });
  setVerlaufAkteur({ name: "MAT", drole: "material" });
  await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-11-20T00:00:00.000Z", rolle: "material" });
  setVerlaufAkteur({ name: "TL", drole: "teamleiter" });
  await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id, rolle: "teamleiter", wer: "TL" });
  const vor = await holen(t.id);
  expect(vor.organisationStatus).toBe("akzeptiert");
  await koordinationRepository.todoSpeichern(zuweisungsNutzlast(vor, "fuhrpark", "teamleiter"));
  const n = await holen(t.id);
  expect(n.besitzerRolle).toBe("fuhrpark");
  expect(n.organisationStatus || null).toBe(null);
  expect(organisationMoeglich(n)).toBe(true);
  expect(String(massgeblicheFrist(n) || "")).not.toMatch(/2026-11-20/);
});
