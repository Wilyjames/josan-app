// ============================================================
//  H2 · grappe « fusion », tour 2 (storage.js:1107, ausstandMerken) — une
//  entrée GARÉE ne redevient pas une entrée ordinaire quand la MÊME saisie est
//  redéposée (pagehide qui redépose le même contenu, sSet hors ligne de la même
//  valeur). Avant : `geparkt` n'était pas reporté et `grund` repassait à
//  « netz » → le rejeu suivant écrivait la clé ENTIÈRE par-dessus le serveur,
//  sans décision. Attendu : l'entrée reste garée, le serveur reste intact.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "./_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2 · une saisie garée reste garée quand on la redépose telle quelle", () => {
  it("relecture d'écran, puis la MÊME saisie redéposée hors ligne : rien ne part sans décision", async () => {
    const K = "state:conf2";
    const avant = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok3", "b4:t1:p0": "ok4" } } };
    const meins = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok3", "b4:t1:p0": "nein" } } };
    const server = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok4" } } };
    W.legeAn(K, avant);
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, meins);
    W.heile();
    W.fremdSchreibt(K, server, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K).geparkt, "point de départ : garée").toBeTruthy();
    await S.sGet(K, null);                                     // l'écran relit (rafraîchit la version)
    W.wirf(NETZ());
    await S.sSet(K, meins).catch(() => {});                    // la MÊME saisie, redéposée
    W.heile();
    await S.ausstandSenden();
    const e = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(e && e.wartetAufBestaetigung, "toujours garée, toujours en attente d'une décision").toBe(true);
    expect(W.wert(K), "le serveur n'est pas écrasé").toEqual(server);
  });
});
