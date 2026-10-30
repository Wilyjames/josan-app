// Tests du repository Todo (backend kv partagé avec koordination) : le coin
// d'un profil lit les MÊMES todos, l'übernehmen d'un Vorschlag auto est
// idempotent (vorschlagKey), et le fil de messages fonctionne des deux côtés.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository, seedeDemoKoordination } from "../../koordination/repository.js";
import { todoRepository } from "../repository.js";
import { meineTodos, autoTodos } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("store partagé avec koordination", () => {
  it("le coin lit les todos écrits côté koordination", async () => {
    // 30.10.2026 · QCM K23.9 — Termin Pflicht pour une tâche confiée ailleurs.
    await koordinationRepository.todoSpeichern({ besitzerRolle: "lnb", titel: "LN prüfen", quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-11-20T00:00:00.000Z" });
    const { todos } = await todoRepository.uebersicht();
    expect(meineTodos(todos, { rolle: "lnb" })).toHaveLength(1);
  });
});

describe("vorschlagUebernehmen — idempotence", () => {
  const draft = autoTodos({ schichtUnbestaetigt: 2 })[0];

  it("crée une tâche auto_vorschlag portant la vorschlagKey", async () => {
    const t = await todoRepository.vorschlagUebernehmen(draft);
    expect(t).toBeTruthy();
    expect(t.quelle).toBe("auto_vorschlag");
    expect(t.vorschlagKey).toBe("auto:unbest");
    expect(t.besitzerRolle).toBe("einsatzleiter");
  });

  it("un deuxième übernehmen du même Vorschlag est un no-op", async () => {
    await todoRepository.vorschlagUebernehmen(draft);
    const zweite = await todoRepository.vorschlagUebernehmen(draft);
    expect(zweite).toBeNull();
    const { todos } = await todoRepository.uebersicht();
    expect(todos.filter((t) => t.vorschlagKey === "auto:unbest")).toHaveLength(1);
  });
});

describe("fil de messages (todoNachricht)", () => {
  it("ajoute des messages des deux côtés dans l'ordre", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Sprinter holen", quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-11-20T00:00:00.000Z" });
    await todoRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "Bis wann schaffst du das?" });
    const nach = await todoRepository.todoNachricht({ id: t.id, von: "fuhrpark", text: "Morgen früh." });
    expect(nach.nachrichten).toHaveLength(2);
    expect(nach.nachrichten[0].von).toBe("teamleiter");
    expect(nach.nachrichten[1].text).toBe("Morgen früh.");
  });
  it("refuse un message vide", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "X", quelle: "selbst" });
    await expect(todoRepository.todoNachricht({ id: t.id, von: "lohn", text: "   " })).rejects.toThrow(/leer/);
  });
});

describe("cohérence avec le seed démo (3 sources dans les coins)", () => {
  beforeEach(() => seedeDemoKoordination(new Date("2026-07-18T09:00:00")));

  it("le coin verwaltung voit sa tâche auto (Dokument abgelaufen)", async () => {
    const { todos } = await todoRepository.uebersicht();
    const vw = meineTodos(todos, { rolle: "verwaltung" });
    expect(vw.some((t) => t.quelle === "auto_vorschlag")).toBe(true);
  });
  it("le coin fuhrpark voit une tâche assignée avec organisation proposée", async () => {
    const { todos } = await todoRepository.uebersicht();
    const fp = meineTodos(todos, { rolle: "fuhrpark" });
    const zu = fp.find((t) => t.quelle === "zugewiesen");
    expect(zu).toBeTruthy();
    expect(zu.organisationStatus).toBe("vorgeschlagen");
  });
  it("le coin material voit sa tâche selbst", async () => {
    const { todos } = await todoRepository.uebersicht();
    expect(meineTodos(todos, { rolle: "material" }).some((t) => t.quelle === "selbst")).toBe(true);
  });
});
