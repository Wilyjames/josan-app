// AUDIT2-1113 · A2-gestes-14 — décision du propriétaire (13.11 05:00Z, choix a), sous interrupteur AUS
// `todo:team_person_allein` : la tâche Team donnée à UNE personne n'est que chez elle (Meine, TodoEcke) et elle seule la ferme.
import { it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { meineTodos, TEAM_PERSON_ALLEIN_SCHALTER } from "../../../modules/todo/logic.js";
import { aufgabeStatusFehler, aufgabenFiltern } from "../../../modules/todo/aufgabe.js";
import { teamAufgabeAusNachricht } from "../../../modules/todo/teamAufgabe.js";

const { todo } = teamAufgabeAusNachricht({ id: "n1", titel: "Bitte prüfen", text: "Bitte prüfen" },
  { an: { person: { kontoId: "k-anna", drole: "lohn", name: "P A" } }, ansichten: ["todosall"], vonDrole: "teamleiter" });
const t = { ...todo, id: "t1" };
afterEach(() => _readFromFuerBank(null));

it("le décor : une tâche Team d'une personne porte aussi son rôle", () => {
  expect(t.besitzerId).toBe("k-anna");
  expect(t.besitzerRolle).toBe("lohn");
});
it("AUS : tout le rôle la voit et un collègue peut la fermer (aujourd'hui)", () => {
  expect(meineTodos([t], { rolle: "lohn", id: "k-bert" }).length).toBe(1);
  expect(aufgabenFiltern([t], { meine: true }, { rolle: "lohn", id: "k-bert" }).length).toBe(1);
  expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "lohn", konto: "k-bert" })).toBeNull();
});
it("EIN : seule la personne nommée la voit dans « Meine » et la ferme", () => {
  _readFromFuerBank({ [TEAM_PERSON_ALLEIN_SCHALTER]: "an" });
  expect(meineTodos([t], { rolle: "lohn", id: "k-bert" }).length).toBe(0);
  expect(meineTodos([t], { rolle: "lohn", id: "k-anna" }).length).toBe(1);
  expect(aufgabenFiltern([t], { meine: true }, { rolle: "lohn", id: "k-bert" }).length).toBe(0);
  expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "lohn", konto: "k-bert" })).toMatch(/genannte Person/);
  expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "lohn", konto: "k-anna" })).toBeNull();
  // une tâche d'Abteilung (sans personne) reste celle de tout le rôle
  const abt = { ...t, besitzerId: undefined, besitzerName: undefined };
  expect(meineTodos([abt], { rolle: "lohn", id: "k-bert" }).length).toBe(1);
});
