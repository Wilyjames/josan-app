// RELECTURE t25b — côté client : p1 vert, p2 ROUGE (la garde ne compare que besitzerRolle). À copier dans src/modules/koordination/__tests__/.
import { it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));
it("client p1 · qm confie une tâche NEUVE à une personne (besitzerId seul) → refusé", async () => {
  setVerlaufAkteur({ drole: "qm", name: "Q (erfunden)" });
  await expect(koordinationRepository.todoSpeichern({ titel: "Ordre nominatif (erfunden)", besitzerId: "ma-el-1", besitzerName: "Erik EL (erfunden)", quelle: "selbst" })).rejects.toThrow();
});
it("client p2 · qm ajoute un besitzerId à une tâche sans porteur → refusé", async () => {
  await sSet(KOORD_KEY, { todos: [{ id: "p2", titel: "R3.1 (erfunden)", status: "offen", quelle: "selbst" }], ziele: [], berichte: [] });
  setVerlaufAkteur({ drole: "qm", name: "Q (erfunden)" });
  try { await koordinationRepository.todoSpeichern({ id: "p2", titel: "R3.1 (erfunden)", besitzerId: "ma-el-1", besitzerName: "Erik EL (erfunden)" }); } catch { /* refus = bon */ }
  expect(((await sGet(KOORD_KEY, null)).todos.find((t) => t.id === "p2") || {}).besitzerId || null).toBeNull();
});
