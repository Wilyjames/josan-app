// SONDES D'AUDIT — 05.08.2026. Ces tests PROUVENT des trous ; ils ne corrigent rien.
// Ils sont écrits pour ÉCHOUER si le trou existe (test rouge documentaire).
import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, sGet, sSet } from "../lib/storage.js";
import { notificationsRepository, KV_NOTIF_V2_KEY } from "../modules/notifications/repository.js";

setDemo(true);

describe("SONDE A — plafond global des notifications (GE-05 : 200 Mitarbeiter)", () => {
  beforeEach(async () => { await sSet(KV_NOTIF_V2_KEY, []); });

  it("A1 · 250 notifications émises → les 50 plus anciennes NON LUES disparaissent", async () => {
    for (let i = 0; i < 250; i++) {
      await notificationsRepository.sende({
        an: "ma:ma-" + i, typ: "schicht_zuweisung", titel: "Neuer Schicht " + i,
        text: "Bitte bestätigen", prioritaet: "wichtig",
      });
    }
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    // Le premier Mitarbeiter n'a plus AUCUNE notification : la sienne a été
    // évincée par celles des autres, alors qu'il ne l'avait jamais lue.
    const fuerMa0 = liste.filter((n) => n.an === "ma:ma-0");
    expect(fuerMa0.length).toBe(1);
  });
});

describe("SONDE B — écritures concurrentes sur les notifications", () => {
  beforeEach(async () => { await sSet(KV_NOTIF_V2_KEY, []); });

  it("B1 · un snooze pendant une émission ne doit pas perdre la notification émise", async () => {
    await notificationsRepository.sende({ id: "fix-1", an: "ma:anna", typ: "beleg_fehlt", titel: "Beleg fehlt" });
    const who = { art: "ma", id: "anna" };
    // Deux actions concurrentes sur la MÊME clé state:notifv2 :
    // erinnern() lit/écrit hors de la file kvSendeKette.
    await Promise.all([
      notificationsRepository.erinnern(who, "fix-1", 3),
      notificationsRepository.sende({ an: "ma:anna", typ: "schicht_zuweisung", titel: "Neuer Schicht" }),
    ]);
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste.length).toBe(2); // le snooze ET la nouvelle notification
  });
});
