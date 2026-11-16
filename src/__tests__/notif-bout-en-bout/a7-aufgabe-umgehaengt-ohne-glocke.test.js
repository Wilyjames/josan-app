// AUDIT-NOTIFICATIONS · A7 — une Aufgabe RÉATTRIBUÉE à une autre Abteilung
// (todoSpeichern d'une tâche existante, besitzerRolle changé) ne sonne pas
// chez le nouveau porteur : koordination/repository.js:387 n'émet que
// `if (!alt && …)`. Wortlaut 12 : « le dit profil doit pouvoir y répondre et
// s'organiser par rapport à la deadline ». ROUGE attendu sur a1f95e4a4.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "P-AUD Chefin", rolle: "Geschäftsführung" });
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

const glocke = (drole) => notificationsRepository.list({ art: "dispo", drole });

describe("A7 · réattribuer une Aufgabe prévient le nouveau porteur", () => {
  it("einsatzleiter → lnb : la cloche « Neue Aufgabe zugewiesen » arrive chez lnb", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel: "P-AUD-A7 LN nachfassen",
      prioritaet: "wichtig", deadline: "2026-11-20T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "P-AUD Chefin" });
    const temoin = (await glocke("einsatzleiter")).filter((n) => n.typ === "aufgabe_zugewiesen").length;
    expect(temoin, "témoin : la 1re attribution sonne").toBe(1);
    const vorher = (await glocke("lnb")).filter((n) => n.typ === "aufgabe_zugewiesen").length;
    await koordinationRepository.todoSpeichern({ ...t, besitzerRolle: "lnb" });
    const nachher = (await glocke("lnb")).filter((n) => n.typ === "aufgabe_zugewiesen" && /P-AUD-A7/.test(n.text || "")).length;
    expect({ vorher, nachher }).toEqual({ vorher: 0, nachher: 1 });
  });
});
