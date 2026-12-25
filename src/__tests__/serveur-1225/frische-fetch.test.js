// Z1, 25.12.2026 · les deux règles dans le fetch du client (lib/frische.js) : ce qui part vraiment. Données inventées, aucun réseau.
import { describe, it, expect, vi, beforeEach } from "vitest";
const K = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => K.an[k] === true }));
import { frischeFetch, frischEreignis, frischSitzungWechsel, stillQuelleSetzen } from "../../lib/frische.js";

const B = "https://x.supabase.co/rest/v1/", KOPF = B + "app_state?select=version%2Cupdated_at&key=eq.state%3Aln", V = [B + "rpc/kv_tabellen_lesen_versioniert", { method: "POST", body: '{"p_keys":["state:ln"],"p_versionen":[3]}' }];
let rufe, n, f, lebt;
beforeEach(() => { K.an = { "lesen:still_1225": true }; frischSitzungWechsel(); rufe = []; n = 0; lebt = true; stillQuelleSetzen(() => lebt); f = frischeFetch((u) => { rufe.push(u); n += 1; return Promise.resolve(new Response(JSON.stringify([n]), { status: 200 })); }); });
const lies = async (...a) => (await f(...a)).json();
describe("ce qui n'a pas bougé ne repart pas", () => {
  it("deuxième lecture de mémoire ; un signal de la clé la fait repartir, celui d'une autre non", async () => {
    expect(await lies(KOPF, {})).toEqual([1]); expect(await lies(KOPF, {})).toEqual([1]); expect(await lies(...V)).toEqual([2]); expect(await lies(...V)).toEqual([2]); expect(await lies(KOPF, {})).toEqual([1]);
    frischEreignis({ key: "state:fuelreq" }); expect(await lies(KOPF, {})).toEqual([1]); frischEreignis({ key: "state:ln" }); expect(await lies(KOPF, {})).toEqual([3]); expect(await lies(...V)).toEqual([4]);
  });
  it("après une écriture d'ici, tout repart ; un canal mort aussi", async () => {
    await lies(KOPF, {}); await lies(B + "rpc/kv_zeilen_setzen", { method: "POST", body: "{}" }); expect(await lies(KOPF, {})).toEqual([3]); lebt = false; expect(await lies(KOPF, {})).toEqual([4]); expect(await lies(KOPF, {})).toEqual([5]);
  });
  it("deux lectures en même temps : une seule demande, deux réponses lisibles", async () => { expect(await Promise.all([lies(KOPF, {}), lies(KOPF, {})])).toEqual([[1], [1]]); expect(rufe).toHaveLength(1); });
  it("compte changé : rien ne reste ; interrupteurs éteints : chaque lecture part", async () => { await lies(KOPF, {}); frischSitzungWechsel(); expect(await lies(KOPF, {})).toEqual([2]); K.an = {}; await lies(KOPF, {}); await lies(KOPF, {}); expect(rufe).toHaveLength(4); });
});
