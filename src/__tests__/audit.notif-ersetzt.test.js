// ============================================================
//  Test final 10.08 · S-085 — UN MESSAGE REMPLACÉ N'EST PAS UN MESSAGE LU.
//
//  Le statut lu/accusé vit dans un sidecar INDEXÉ PAR ID
//  (`state:notifstatus`). Les ids déterministes — voulus, pour que ré-émettre
//  remplace au lieu d'empiler — font alors hériter la nouvelle consigne du
//  « déjà lu » de l'ancienne.
//
//  Mesuré en production : le LN-Management ouvre « Leistungsnachweis
//  eingereicht », le Sakra corrige, et la relecture — « korrigiert —
//  2. Prüfung », même id — arrive dans **INFOS**, déjà marquée lue, au lieu
//  de **ZU ERLEDIGEN**. Le deuxième contrôle que le Wortlaut réclame pouvait
//  ne jamais avoir lieu.
//
//  Le banc joue le backend KV : c'est celui qui tourne en production.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { _kvBackend as kv, KV_NOTIF_V2_KEY, KV_STATUS_KEY } from "../modules/notifications/repository.js";
import { istOffen } from "../modules/notifications/logic.js";

const WHO = { art: "dispo", drole: "lnb" };
const ID = "ln-eingereicht:10.08-16.08.26|0|0";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const senden = (over) => kv.sende({
  id: ID, an: "dispo:lnb", typ: "ln_eingereicht", prioritaet: "wichtig",
  titel: "Leistungsnachweis eingereicht", text: "FINALTEST-BAU-001 · 10.08.26",
  ziel: { view: "ln" }, ...over,
});
const meine = async () => (await kv.list(WHO)).filter((n) => n.id === ID);

describe("S-085 · l'accusé de lecture ne se transmet pas au message suivant", () => {
  it("① le premier message arrive à traiter", async () => {
    await senden();
    const [n] = await meine();
    expect(istOffen(n), "wichtig et non lue").toBe(true);
  });

  it("② une fois lu, il quitte « à traiter »", async () => {
    await senden();
    await kv.markGelesen(WHO, ID);
    const [n] = await meine();
    expect(istOffen(n)).toBe(false);
  });

  it("③ le message CORRIGÉ, même id, redevient à traiter", async () => {
    await senden();
    await kv.markGelesen(WHO, ID);
    await senden({ typ: "ln_korrigiert", titel: "Leistungsnachweis korrigiert — 2. Prüfung" });
    const [n] = await meine();
    expect(n.titel).toMatch(/2\. Prüfung/);
    expect(istOffen(n), "c'est un autre travail : il doit se voir").toBe(true);
  });

  it("④ …et le sidecar de statut ne garde pas l'ancien accusé", async () => {
    await senden();
    await kv.markGelesen(WHO, ID);
    await senden({ titel: "autre chose" });
    const raw = await sGet(KV_STATUS_KEY, {});
    for (const v of Object.values(raw || {}))
      if (v && typeof v === "object") expect(v[ID]).toBeUndefined();
  });

  it("⑤ une réémission À L'IDENTIQUE ne réveille rien — c'est le cas des sentinelles", async () => {
    await senden();
    await kv.markGelesen(WHO, ID);
    await senden(); // exactement le même contenu
    const [n] = await meine();
    expect(istOffen(n), "rien n'a changé : rien ne se rallume").toBe(false);
  });

  it("⑥ un accusé « kritisch » se remet aussi à zéro quand la consigne change", async () => {
    await kv.sende({ id: ID, an: "dispo:lnb", typ: "x", prioritaet: "kritisch", titel: "A", text: "a" });
    await kv.bestaetigen(WHO, ID);
    expect(istOffen((await meine())[0]), "pris connaissance").toBe(false);
    await kv.sende({ id: ID, an: "dispo:lnb", typ: "x", prioritaet: "kritisch", titel: "B", text: "b" });
    expect(istOffen((await meine())[0]), "nouvelle consigne, nouvel accusé").toBe(true);
  });

  it("⑦ le statut d'une AUTRE notification n'est pas touché", async () => {
    await senden();
    await kv.sende({ id: "autre", an: "dispo:lnb", typ: "y", prioritaet: "wichtig", titel: "Y", text: "y" });
    await kv.markGelesen(WHO, ID);
    await kv.markGelesen(WHO, "autre");
    await senden({ titel: "change" });
    const alle = await kv.list(WHO);
    expect(istOffen(alle.find((n) => n.id === ID))).toBe(true);
    expect(istOffen(alle.find((n) => n.id === "autre")), "la voisine garde son accusé").toBe(false);
  });

  it("⑧ une notification neuve n'écrit rien dans le sidecar", async () => {
    await senden();
    const raw = await sGet(KV_STATUS_KEY, {});
    expect(Object.keys(raw || {})).toHaveLength(0);
    expect((await sGet(KV_NOTIF_V2_KEY, [])).length).toBe(1);
  });
});
