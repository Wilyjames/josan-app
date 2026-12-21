// ============================================================
//  M3 vague 4 · G1 point 2 (30.11.2026) · C43 — le client DATE la réattribution d'une Aufgabe.
//  koordination/repository.js todoSpeichern (la seule porte qui change le porteur) : quand le porteur
//  (aufgabeEskalationTraeger : besitzerRolle, sinon besitzerId) change, la tâche reçoit uebergabeAm (ISO) ; une
//  tâche neuve n'en a pas ; une édition qui garde le porteur ne le touche pas. Lu par aufgabe_eskalation_soll
//  (20261130196100) et koordination/logic.js aufgabeEskalationAb sous koordination:eskalation_ab_uebergabe_1130.
//  Rouge sur la base (m3/train56) : uebergabeAm n'est jamais posé. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../../modules/koordination/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "S. Erfunden", rolle: "teamleiter" });
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-08T08:00:00.000Z"));
});
afterEach(() => { vi.useRealTimers(); });

const holen = async (id) => (await sGet(KOORD_KEY, null)).todos.find((t) => t.id === id);

describe("G1 · 2 — uebergabeAm, la date de la réattribution", () => {
  it("neuve : pas de uebergabeAm ; même porteur (titre, Frist) : inchangé ; autre Abteilung : uebergabeAm = maintenant", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "Abrechnung (erfunden)", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    expect("uebergabeAm" in await holen(t.id)).toBe(false);
    vi.setSystemTime(new Date("2026-12-09T08:00:00.000Z"));
    await koordinationRepository.todoSpeichern({ id: t.id, titel: "Abrechnung prüfen (erfunden)", deadline: "2026-12-20" });
    expect("uebergabeAm" in await holen(t.id)).toBe(false);
    vi.setSystemTime(new Date("2026-12-10T08:00:00.000Z"));
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "material" });
    const nach = await holen(t.id);
    expect(nach.besitzerRolle).toBe("material");
    expect(nach.uebergabeAm).toBe("2026-12-10T08:00:00.000Z");
    expect(nach.createdAt).toBe("2026-12-08T08:00:00.000Z");
    vi.setSystemTime(new Date("2026-12-11T08:00:00.000Z"));
    await koordinationRepository.todoSpeichern({ id: t.id, titel: "Abrechnung prüfen, dringend (erfunden)", besitzerRolle: "material" });
    expect((await holen(t.id)).uebergabeAm, "le même porteur, renommé, ne redate pas").toBe("2026-12-10T08:00:00.000Z");
  });

  it("une tâche confiée à une PERSONNE seule : le changement de personne date aussi la réattribution", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerId: "konto-1", besitzerName: "P. Erfunden", titel: "Rückruf (erfunden)", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
    vi.setSystemTime(new Date("2026-12-09T10:00:00.000Z"));
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerId: "konto-2", besitzerName: "Q. Erfunden" });
    expect((await holen(t.id)).uebergabeAm).toBe("2026-12-09T10:00:00.000Z");
  });
});
