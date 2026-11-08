// FN-RAPPELS — die Tür war nicht serialisiert : zwei gleichzeitige Aufrufe
// lasen dasselbe leere Register und läuteten doppelt (neu=2 und neu=2).
// Ein Schloss pro Prozess : der zweite liest das Register des ersten.
import { describe, it, expect, vi, beforeEach } from "vitest";

const store = new Map();
const sende = vi.fn(async () => { await new Promise((r) => setTimeout(r, 5)); });
vi.mock("../../../lib/storage.js", async (orig) => ({
  ...(await orig()),
  sGet: async (k, d) => { await new Promise((r) => setTimeout(r, 3)); return store.has(k) ? JSON.parse(store.get(k)) : d; },
  sSet: async (k, v) => { await new Promise((r) => setTimeout(r, 3)); store.set(k, JSON.stringify(v)); return true; },
}));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { sende: (...a) => sende(...a) } }));

const { todoRepository } = await import("../repository.js");
const { KOORD_KEY } = await import("../../koordination/repository.js");
const HEUTE = new Date("2026-11-06T10:00:00Z");

beforeEach(() => {
  store.clear(); sende.mockClear();
  store.set(KOORD_KEY, JSON.stringify({ todos: [
    { id: "a1", titel: "A", status: "offen", besitzerRolle: "lnb", deadline: "2026-11-05" },
    { id: "a2", titel: "B", status: "offen", besitzerRolle: "lnb", deadline: "2026-11-06" },
  ] }));
});

describe("fn-rappels — Gleichzeitigkeit", () => {
  it("zwei Aufrufe parallel : eine Glocke je Aufgabe", async () => {
    const [x, y] = await Promise.all([
      todoRepository.aufgabeErinnerungenSenden({ now: HEUTE }),
      todoRepository.aufgabeErinnerungenSenden({ now: HEUTE }),
    ]);
    expect(sende).toHaveBeenCalledTimes(2);
    expect(x.neu + y.neu).toBe(2);
  });
  it("Vorschau zählt nur, was wirklich ginge, und schreibt nichts", async () => {
    expect((await todoRepository.aufgabeErinnerungenVorschau({ now: HEUTE })).neu).toBe(2);
    expect(sende).not.toHaveBeenCalled();
    await todoRepository.aufgabeErinnerungenSenden({ now: HEUTE });
    expect(await todoRepository.aufgabeErinnerungenVorschau({ now: HEUTE })).toMatchObject({ faellig: 2, neu: 0 });
  });
  it("ein Fehler im ersten Aufruf blockiert die Schlange nicht", async () => {
    sende.mockRejectedValueOnce(new Error("x")).mockRejectedValueOnce(new Error("y"));
    await todoRepository.aufgabeErinnerungenSenden({ now: HEUTE });
    const r = await todoRepository.aufgabeErinnerungenSenden({ now: HEUTE });
    expect(r.neu).toBe(2);
  });
});
