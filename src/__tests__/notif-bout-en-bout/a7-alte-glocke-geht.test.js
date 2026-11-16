// notif-bout-en-bout · A7 — réattribuer une Aufgabe : le nouveau porteur est prévenu,
// l'ANCIEN perd la cloche qui ne le vise plus ; réenregistrer sans changer de porteur ne
// sonne pas deux fois ; une tâche déjà close ne sonne pas.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { aufgabeZugewiesenNotif } from "../../modules/notifications/ereignisse.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "P-AUD Chefin", rolle: "Geschäftsführung" }); });
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });
const offen = async (drole) => (await notificationsRepository.list({ art: "dispo", drole }))
  .filter((n) => n.typ === "aufgabe_zugewiesen" && /P-AUD-A7/.test(n.text || "") && !n.zurueckgezogen_am);
const neu = () => koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel: "P-AUD-A7 LN nachfassen",
  prioritaet: "wichtig", deadline: "2026-11-20T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "P-AUD Chefin" });

describe("A7 · la cloche suit le porteur", () => {
  it("l'id de la cloche est celui de la tâche et du service (stable)", () => {
    expect(aufgabeZugewiesenNotif("lnb", { titel: "x", aufgabeId: "t1" }).id).toBe("aufgabe-zugewiesen:t1:lnb");
    expect(aufgabeZugewiesenNotif("lnb", { titel: "x" }).id).toBeUndefined();
  });
  it("einsatzleiter → lnb : lnb a la cloche, einsatzleiter ne l'a plus", async () => {
    const t = await neu();
    expect((await offen("einsatzleiter")).length).toBe(1);
    await koordinationRepository.todoSpeichern({ ...t, besitzerRolle: "lnb" });
    expect((await offen("lnb")).length).toBe(1);
    expect((await offen("einsatzleiter")).length).toBe(0);
  });
  it("réenregistrer sans changer de porteur ne fait pas sonner une seconde cloche", async () => {
    const t = await neu();
    await koordinationRepository.todoSpeichern({ ...t, titel: "P-AUD-A7 LN nachfassen (präzisiert)" });
    expect((await offen("einsatzleiter")).length).toBe(1);
  });
  it("une tâche déjà erledigt réattribuée ne réclame pas d'organisation", async () => {
    const t = await neu();
    await koordinationRepository.todoSpeichern({ ...t, status: "erledigt", besitzerRolle: "lnb" });
    expect((await offen("lnb")).length).toBe(0);
  });
});
