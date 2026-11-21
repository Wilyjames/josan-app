// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, recalage v8f) — bettGlocke.js porte DEUX clés AUS indépendantes :
//  unterkunft:bett_glocke_ein_traeger_1121 (n°232, une cloche par conflit) et glocke:retrait_attend_envoi_1121
//  (suite n°15 → uk n°212, le retrait attend l'envoi en route). Les deux éteintes : l'app d'hier (deux jumelles) ;
//  les deux allumées : une seule cloche, et la levée du conflit la retire. Monde inventé, backend démo.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
const { MEM, setDemo } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { unterkunftRepository: U, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } = await import("../../modules/unterkunft/repository.js");

const A = "V8F-Banc";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
afterEach(() => { _readFromFuerBank(null); });
const ruhe = async () => { await _ukGlockenRuhe(); await new Promise((r) => { setTimeout(r, 50); }); await _ukGlockenRuhe(); };
async function bett() {
  const out = new Map();
  for (const drole of new Set(["unterkunft", ...UNTERKUNFT_BELEGUNG_EMPFAENGER]))
    for (const n of await notificationsRepository.list({ art: "dispo", drole })) if (n && n.typ === "unterkunft_bett_doppelt") out.set(n.id, n);
  return [...out.keys()].sort();
}
async function szenario() {
  const u = await U.anlegen({ name: "Haus Zwei Schlüssel", adresse: "Weg 8", plaetze: 2 }, A); await ruhe();
  const eins = await U.belegen(u.id, { name: "Gast Eins", von: "2099-05-01", bis: "2099-05-10", bett: "B1" }, A); await ruhe();
  const zwei = await U.belegen(u.id, { name: "Gast Zwei", von: "2099-05-03", bis: "2099-05-08", bett: "B1" }, A); await ruhe();
  await U.belegungAendern(u.id, eins.id, { bis: "2099-05-05" }, A); await ruhe();
  return { u, eins, zwei };
}

describe("recalage v8f · bettGlocke.js — deux clés AUS qui coexistent", () => {
  it("les deux éteintes : l'app d'hier — les deux jumelles sonnent", async () => {
    _readFromFuerBank({});
    const { u, eins, zwei } = await szenario();
    expect(await bett()).toEqual([`uk-bett-doppelt:${u.id}:${eins.id}`, `uk-bett-doppelt:${u.id}:${zwei.id}`].sort());
  });
  it("les deux « an » : une seule cloche ; lever le conflit la retire (le retrait passe par la file qui attend l'envoi)", async () => {
    _readFromFuerBank({ "unterkunft:bett_glocke_ein_traeger_1121": "an", "glocke:retrait_attend_envoi_1121": "an" });
    const { u, eins, zwei } = await szenario();
    expect(await bett()).toEqual([`uk-bett-doppelt:${u.id}:${zwei.id}`]);
    await U.belegungAendern(u.id, eins.id, { bis: "2099-05-02" }, A); await ruhe();
    expect(await bett()).toEqual([]);
  });
  it("« retrait attend l'envoi » seule : les jumelles restent deux (n°232 éteint), le retrait les retire toutes deux", async () => {
    _readFromFuerBank({ "glocke:retrait_attend_envoi_1121": "an" });
    const { u, eins, zwei } = await szenario();
    expect((await bett()).length).toBe(2);
    await U.belegungAendern(u.id, eins.id, { bis: "2099-05-02" }, A); await ruhe();
    expect(await bett()).toEqual([]);
    expect(zwei.id && u.id).toBeTruthy();
  });
});
