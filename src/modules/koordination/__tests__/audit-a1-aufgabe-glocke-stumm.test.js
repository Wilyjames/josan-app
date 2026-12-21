// AUDIT A1 (30.11.2026) — BANC ROUGE : « Aufgabe zuweisen » (GfCockpit.jsx:378-386, TeamleiterBereich) dit
// « ✓ Aufgabe zugewiesen » même quand la cloche « Aufgabe zugewiesen » n'est jamais partie chez l'Abteilung :
// koordination/repository.js:120-122 `melde` avale l'échec (catch vide, pas même un console.warn) et
// todoSpeichern rend la tâche sans rien dire. Planung (planAnAlleSenden) dit pourtant « Benachrichtigung
// in der App nicht zugestellt » dans le même cas. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  const kaputt = () => { globalThis.__a1Versuche = (globalThis.__a1Versuche || 0) + 1; return Promise.reject(new Error("Failed to fetch")); };
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: kaputt, sendeAlle: kaputt } };
});
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { KOORD_KEY, koordinationRepository } = await import("../repository.js");

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("AUDIT A1 · Aufgabe zugewiesen : la cloche tombée se tait", () => {
  it("la tâche est écrite, mais le geste doit savoir que l'Abteilung n'a pas été prévenue", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await koordinationRepository.todoSpeichern({ clientRequestId: "r-erfunden-1", besitzerRolle: "lohn",
      titel: "Belege prüfen (erfunden)", prioritaet: "wichtig", deadline: null, quelle: "zugewiesen", zugewiesenVon: "GF (erfunden)" });
    expect(globalThis.__a1Versuche).toBeGreaterThan(0);   // la cloche a bien été tentée
    expect(((MEM[KOORD_KEY] || {}).todos || []).some((t) => t.id === r.id)).toBe(true);   // la tâche existe
    const gesagt = !!(r && (r.glockeFehler || r.glocke === false)) || warn.mock.calls.length > 0;
    warn.mockRestore();
    expect(gesagt).toBe(true);   // ROUGE : ni drapeau, ni avertissement — l'écran dira « ✓ Aufgabe zugewiesen »
  });
});
