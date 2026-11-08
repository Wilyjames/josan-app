// RELECTURE delta GF-03 (a5248df63) — d1/d2 côté client. À copier dans src/modules/koordination/__tests__/. 2 ROUGES sur prod+a5248df63.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));
const liste = async () => ((await sGet(KOORD_KEY, null)) || {}).todos || [];
describe("delta GF-03", () => {
  it("d1 : session qm, quelle selbst, besitzerRolle einsatzleiter → la tâche n'arrive pas chez l'EL", async () => {
    setVerlaufAkteur({ drole: "qm", name: "Q (erfunden)" });
    try { await koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel: "Ordre déguisé (erfunden)", quelle: "selbst" }); } catch { /* refus = bon */ }
    expect((await liste()).filter((t) => t.besitzerRolle === "einsatzleiter" && /déguisé/.test(t.titel))).toEqual([]);
  });
  it("d2 : session qm reprend un fait de SA file puis le réattribue à l'EL (id seul + besitzerRolle) → refusé", async () => {
    setVerlaufAkteur({ drole: "qm", name: "Q (erfunden)" });
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "qm", titel: "Fait QM (erfunden)", quelle: "zugewiesen", zugewiesenVon: "Q (erfunden)" });
    const id = (t && t.id) || (await liste())[0].id;
    try { await koordinationRepository.todoSpeichern({ id, besitzerRolle: "einsatzleiter", titel: "Fait QM (erfunden)" }); } catch { /* refus = bon */ }
    expect((await liste()).find((x) => x.id === id).besitzerRolle).toBe("qm");
  });
});
