// ============================================================
//  H2 · storage.js:2353 — la fusion automatique ne voyait jamais l'heure du
//  serveur : `serverStandHolen` lisait `g.updated_at`, or `get()` rend `am`
//  (supabase.js:232). `serverZeit` valait NaN, « la décision la plus récente
//  gagne » devenait « la mienne gagne », et la copie périmée de la file
//  écrasait la décision PLUS RÉCENTE d'un collègue.
//  Déclencheur : une entrée garée « kollision » SANS `erw` (sSet, garde n°428),
//  donc réglée par la simple lecture `window.storage.get`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "./_fusion-welt.js";

const K = "state:fahrzeugliste";
let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2 · storage.js:2353 · l'heure du serveur vient de `am`", () => {
  it("le collègue a décidé APRÈS ma saisie : sa valeur reste, la mienne est gardée de côté", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss" });
    await S.sGet(K, null);                                         // l'écran lit v1
    W.fremdSchreibt(K, { km: 1050, farbe: "weiss" });               // v2 pendant que je tape
    await expect(S.sSet(K, { km: 1250, farbe: "weiss" })).rejects.toMatchObject({ kollision: true });
    await expect(S.sSet(K, { km: 1250, farbe: "weiss" })).rejects.toMatchObject({ kollision: true });   // n°428 : garée « kollision », sans erw
    const [e] = S.ausstehendeSchreibungen();
    expect(e.grund, "point de départ : entrée retenue").toBe("kollision");
    W.fremdSchreibt(K, { km: 1100, farbe: "weiss" }, Date.now() + 60_000);   // v3, une minute PLUS TARD
    await S.ausstandSenden();
    expect(W.wert(K).km, "la décision la plus récente (celle du collègue) tient le champ").toBe(1100);
    const u = (S.ueberschriebeneWerte()[K] || []).at(-1);
    expect(u && u.seite, "c'est MA saisie qui est gardée de côté").toBe("meins");
    expect(JSON.parse(u.json).km).toBe(1250);
  });
});
