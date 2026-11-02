// ============================================================
//  NOTIFICATIONS SOUS CHARGE RÉELLE — le chemin KV (exploitation).
//
//  Ces tests sont nés comme SONDES le 05.08 : écrits pour échouer tant que
//  le trou existait. La sonde A a bel et bien trouvé un défaut grave, corrigé
//  le 06.08 :
//    · le sidecar plafonnait à 200 notifications POUR TOUTE L'ENTREPRISE
//      (`.slice(-200)`). Avec 200 Mitarbeiter — l'exigence GE-05 « le systeme
//      doit s optimiser pour recevoir au moins 200 mitarbeiter » —, assigner
//      une Schicht à chacun effaçait la notification du PREMIER, jamais lue :
//      quelqu'un n'était jamais prévenu, sans le moindre signe.
//    · `erinnern()` écrivait le même magasin HORS de la file sérielle des
//      émissions : un snooze et une émission simultanés se perdaient.
//  Ils restent ici comme garde permanente.
//
//  IMPORTANT : setDemo(false) — le backend « demo » garde les notifications
//  en mémoire vive et ne touche jamais state:notifv2. C'est le chemin RÉEL
//  (kv), celui de l'exploitation, qu'on éprouve ici.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { setDemo, sGet, sSet } from "../lib/storage.js";
import {
  notificationsRepository, KV_NOTIF_V2_KEY, KV_STATUS_KEY,
} from "../modules/notifications/repository.js";

setDemo(false);
// L'état DEMO est global au module : on le rend tel qu'il était pour les
// autres fichiers de la suite (ils s'attendent au banc mémoire).
afterAll(() => setDemo(true));

describe("le plafond ne sacrifie JAMAIS une notification non lue (GE-05 : 200 Mitarbeiter)", () => {
  beforeEach(async () => {
    await sSet(KV_NOTIF_V2_KEY, []);
    await sSet(KV_STATUS_KEY, {});
  });

  it("A1 · 250 Schichten assignées : le PREMIER Mitarbeiter a toujours la sienne", async () => {
    for (let i = 0; i < 250; i++) {
      await notificationsRepository.sende({
        an: "ma:ma-" + i, typ: "schicht_zuweisung", titel: "Neue Schicht " + i,
        text: "Bitte bestätigen", prioritaet: "wichtig",
      });
    }
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste.filter((n) => n.an === "ma:ma-0"), "le premier ne doit pas être effacé").toHaveLength(1);
    expect(liste, "et personne d'autre non plus").toHaveLength(250);
  });

  it("A2 · 200 Mitarbeiter × 3 notifications : chacun garde ses trois", async () => {
    for (let i = 0; i < 200; i++)
      for (const typ of ["schicht_zuweisung", "beleg_fehlt", "ln_abgelehnt"])
        await notificationsRepository.sende({ an: "ma:m" + i, typ, titel: typ, prioritaet: "wichtig" });
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    for (const i of [0, 99, 199])
      expect(liste.filter((n) => n.an === "ma:m" + i), "Mitarbeiter " + i).toHaveLength(3);
  });

  it("A3 · au-delà du seuil, seules les notifications DÉJÀ TRAITÉES sont rognées", async () => {
    // 2 000 notifications lues (traitées) …
    const gelesen = {};
    const basis = [];
    for (let i = 0; i < 2000; i++) {
      basis.push({ id: "alt-" + i, an: "ma:alt", typ: "info", titel: "alt " + i, created_at: "2026-01-01T00:00:00.000Z" });
      gelesen["alt-" + i] = { g: "2026-01-02T00:00:00.000Z" };
    }
    await sSet(KV_NOTIF_V2_KEY, basis);
    await sSet(KV_STATUS_KEY, { "ma:alt": gelesen });
    // … puis une neuve, non lue
    await notificationsRepository.sende({ an: "ma:neu", typ: "schicht_zuweisung", titel: "Neu", prioritaet: "wichtig" });
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste.some((n) => n.an === "ma:neu"), "la neuve est là").toBe(true);
    expect(liste.length, "le seuil tient — c'est du traité qui est parti").toBeLessThanOrEqual(2000);
    expect(liste[0].id, "les plus anciennes traitées partent d'abord").not.toBe("alt-0");
  });
});

describe("écritures concurrentes sur state:notifv2 (n°85)", () => {
  beforeEach(async () => {
    await sSet(KV_NOTIF_V2_KEY, []);
    await sSet(KV_STATUS_KEY, {});
  });

  it("B1 · un snooze pendant une émission ne perd ni l'un ni l'autre", async () => {
    await notificationsRepository.sende({ id: "fix-1", an: "ma:anna", typ: "beleg_fehlt", titel: "Beleg fehlt" });
    const who = { art: "ma", id: "anna" };
    await Promise.all([
      notificationsRepository.erinnern(who, "fix-1", 3),
      notificationsRepository.sende({ an: "ma:anna", typ: "schicht_zuweisung", titel: "Neue Schicht" }),
    ]);
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste, "le snooze ET la nouvelle notification").toHaveLength(2);
    expect(liste.find((n) => n.id === "fix-1").deadline, "le report a bien été écrit").toBeTruthy();
  });

  it("B2 · dix émissions en parallèle : les dix arrivent", async () => {
    await Promise.all(Array.from({ length: 10 }, (_, i) =>
      notificationsRepository.sende({ an: "ma:p" + i, typ: "schicht_zuweisung", titel: "P" + i })));
    expect(await sGet(KV_NOTIF_V2_KEY, [])).toHaveLength(10);
  });
});
