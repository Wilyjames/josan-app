// ============================================================
//  H2 · grappe « fusion » (suite de storage.js:2205) — une saisie GARÉE n'est
//  jamais perdue. La file tient UNE entrée par clé (n°404) : une nouvelle
//  saisie sur la même clé remplaçait l'entrée garée, alors que l'écran (qui ne
//  sert pas une entrée retenue) ne la montrait plus. Attendu : l'entrée garée
//  part au Papierkorb de la file, conservée, visible, récupérable.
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

describe("H2 · une saisie garée survit à la saisie suivante", () => {
  it("nouvelle saisie sur une clé garée : l'entrée garée va au Papierkorb, entière", async () => {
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
    await S.sGet(K, null);                                     // l'écran relit le serveur
    const neu = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok4", "b4:t1:p0": "neu" } } };
    await S.sSet(K, neu).catch(() => {});
    const korb = S.papierkorbListen()[K] || [];
    expect(korb.map((e) => e.json), "la saisie garée est conservée au Papierkorb").toContain(JSON.stringify(meins));
  });
});
