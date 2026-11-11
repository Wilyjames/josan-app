// REV-TODO 1111 — bancs de comportement de la revue du domaine « todo ».
import { describe, it, expect } from "vitest";
import { autoTodos } from "../logic.js";

const NOW = new Date("2026-11-11T10:00:00Z");
const dok = (tage) => autoTodos({ dokAblauf: [{ refId: "d" + tage, maName: "Muster", typ: "G25", tage, ablauf: "2026-11-20" }] }, NOW)[0].beschreibung;

describe("REV-TODO 1 · « Dokument läuft ab » — le nombre de jours se lit en allemand juste", () => {
  it("1 jour : « läuft morgen ab » (comme App.jsx, revue fuhrpark H1/H2), pas « in 1 Tagen »", () => {
    expect(dok(1)).toBe("G25 läuft morgen ab. Verlängerung anfordern.");
  });
  it("0 jour : « läuft heute ab », pas « in 0 Tagen »", () => {
    expect(dok(0)).toBe("G25 läuft heute ab. Verlängerung anfordern.");
  });
  it("plusieurs jours, et jour inconnu : inchangés", () => {
    expect(dok(5)).toBe("G25 läuft in 5 Tagen ab. Verlängerung anfordern.");
    expect(dok(undefined)).toBe("G25 läuft in ? Tagen ab. Verlängerung anfordern.");
    expect(dok(null)).toBe("G25 läuft in ? Tagen ab. Verlängerung anfordern.");
  });
});

import { aufgabenZonen } from "../logic.js";
describe("REV-TODO 2 · zones de « Meine Aufgaben » — une tâche ancienne sans statut ne disparaît pas", () => {
  it("statut absent ou inconnu : rangée comme avant (zones ouvertes), pas perdue", () => {
    const z = aufgabenZonen([
      { id: "a", titel: "alt", deadline: "2026-11-10" },
      { id: "b", titel: "fremd", status: "entwurf" },
      { id: "c", status: "geprueft", deadline: "2026-11-01" },
      { id: "d", status: "verworfen" },
    ], "2026-11-11");
    expect(z.heute.map((t) => t.id)).toEqual(["a"]);
    expect(z.ohneFrist.map((t) => t.id)).toEqual(["b"]);
    expect(z.erledigt.map((t) => t.id)).toEqual(["c"]);
    expect(z.abgebrochen.map((t) => t.id)).toEqual(["d"]);
    const alle = [...z.heute, ...z.mitFrist, ...z.ohneFrist, ...z.erledigt, ...z.abgebrochen];
    expect(alle).toHaveLength(4);
  });
});

import { beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { todoRepository } from "../repository.js";
describe("REV-TODO 3 · « Übernehmen » d'une proposition — un double tap ne crée qu'UNE tâche", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("deux appels simultanés : une tâche, le second rend null", async () => {
    const [draft] = autoTodos({ belegeFehlen: [{ id: "kf-1", mitarbeiter: "Muster", datum: "2026-11-10" }] }, NOW);
    const [a, b] = await Promise.all([todoRepository.vorschlagUebernehmen(draft), todoRepository.vorschlagUebernehmen(draft)]);
    const { todos } = await todoRepository.uebersicht();
    expect(todos.filter((t) => t.vorschlagKey === draft.vorschlagKey)).toHaveLength(1);
    expect([a, b].filter(Boolean)).toHaveLength(1);
  });
});

import { teamAufgabeAusNachricht, maKarte } from "../teamAufgabe.js";
import { aufgabePoseur } from "../../koordination/logic.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
describe("REV-TODO 5 · Aufgabe née dans Team — le poseur est un PROFIL, pas un nom", () => {
  const m = { id: "tm-9", art: "aufgabe", titel: "Schilder prüfen", text: "bis Freitag", faellig: "2026-11-13T15:00:00.000Z" };
  const { todo } = teamAufgabeAusNachricht(m, { an: { abteilung: "lohn" }, ansichten: DISPO_ALLOW.teamleiter,
    vonDrole: "teamleiter", vonName: "Erna Beispiel", kanalName: "Dispo" });
  it("aufgabePoseur rend le profil : la cloche « erledigt » va à dispo:teamleiter, pas à dispo:Erna Beispiel", () => {
    expect(aufgabePoseur(todo)).toBe("teamleiter");
    expect(todo.gesetztVon).toBe("teamleiter");
  });
  it("le nom de l'expéditeur reste lisible (description) ; la carte MA nomme le profil en clair", () => {
    expect(todo.beschreibung).toContain("Aus Team · Dispo · von Erna Beispiel");
    expect(maKarte(todo, { kanalName: "Dispo" }).von).toBe("Von Teamleiter · Dispo");
  });
});
