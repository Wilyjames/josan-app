// L'ÉTAT « LU » DES NOTIFICATIONS SOUS CONCURRENCE.
//
// Née comme sonde le 05.08 (écrite pour échouer tant que le trou existait),
// elle a prouvé un vrai défaut, corrigé le 06.08 : _setStatus(),
// markGelesen(), markAlleGelesen() et erinnern() faisaient lire-modifier-
// écrire sur state:notifstatus SANS file sérielle. Deux clics rapprochés —
// ou deux onglets — et l'un des deux « lu » disparaissait : le badge de la
// cloche restait faux et une notification déjà traitée revenait hanter la
// liste. Elles passent désormais toutes par sSeriell(KV_STATUS_KEY).
// Test permanent : la garantie ne doit plus jamais se perdre.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { setDemo, sGet, sSet } from "../lib/storage.js";
import { notificationsRepository, KV_NOTIF_V2_KEY, KV_STATUS_KEY } from "../modules/notifications/repository.js";

setDemo(false);
afterAll(() => setDemo(true));

describe("l'état « lu » ne se perd pas sous concurrence (n°85)", () => {
  beforeEach(async () => {
    await sSet(KV_NOTIF_V2_KEY, []);
    await sSet(KV_STATUS_KEY, {});
  });

  it("D1 · deux « marquer comme lu » simultanés : les deux tiennent", async () => {
    await notificationsRepository.sende({ id: "n-a", an: "ma:anna", typ: "beleg_fehlt", titel: "A" });
    await notificationsRepository.sende({ id: "n-b", an: "ma:anna", typ: "beleg_fehlt", titel: "B" });
    const who = { art: "ma", id: "anna" };
    await Promise.all([
      notificationsRepository.markGelesen(who, "n-a"),
      notificationsRepository.markGelesen(who, "n-b"),
    ]);
    const eigen = (await sGet(KV_STATUS_KEY, {}))["ma:anna"] || {};
    expect(Object.keys(eigen).sort()).toEqual(["n-a", "n-b"]);
  });

  it("D2 · un accusé de réception concurrent d'un « lu » n'efface pas l'autre", async () => {
    await notificationsRepository.sende({ id: "k-1", an: "ma:anna", typ: "kritisch", titel: "K" });
    await notificationsRepository.sende({ id: "k-2", an: "ma:anna", typ: "info", titel: "I" });
    const who = { art: "ma", id: "anna" };
    await Promise.all([
      notificationsRepository.bestaetigen(who, "k-1"),
      notificationsRepository.markGelesen(who, "k-2"),
    ]);
    const eigen = (await sGet(KV_STATUS_KEY, {}))["ma:anna"] || {};
    expect(Object.keys(eigen).sort()).toEqual(["k-1", "k-2"]);
  });
});
