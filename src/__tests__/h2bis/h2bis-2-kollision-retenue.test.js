// ============================================================
//  H2-bis · point 2 — COLLISION SUR UNE CLÉ QUI A DÉJÀ UNE ENTRÉE RETENUE.
//
//  R est retenue sur K (« kollision », en attente d'un geste). Une nouvelle
//  saisie S arrive sur K : le dépôt pré-réseau (storage.js:819) remplace R
//  par S (une entrée par clé, n°404), puis le serveur répond COLLISION et
//  la sortie de la vraie collision (storage.js:844, `ausstandErledigt`)
//  retire S. Ni R ni S ne restaient en file. Attendu : l'une des deux reste.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

let W, P, S;
const K = "state:h2bis_k";
const R = JSON.stringify({ w: "R, retenue" });
beforeEach(async () => {
  W = welt(); P = platte();
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: R, ts: 1, grund: "kollision" } }));
  S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2-bis · 2 — R retenue, S nouvelle, collision", () => {
  it("R ou S reste en file, jamais ni l'une ni l'autre", async () => {
    W.legeAn(K, { w: "serveur v1" });
    await S.sGet(K, null);                       // version connue (v1)
    W.fremdSchreibt(K, { w: "un collègue, v2" });  // le serveur passe à v2
    let fehler = null;
    await S.sSet(K, { w: "S, nouvelle" }).catch((e) => { fehler = e; });
    expect(fehler && fehler.kollision, "le serveur a bien refusé (collision)").toBeTruthy();
    const file = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
    const korb = S.papierkorbListen()[K] || [];
    expect(file[K], "une entrée reste en file pour K").toBeTruthy();
    expect([R, JSON.stringify({ w: "S, nouvelle" })], "c'est R ou S").toContain(file[K].json);
    expect(korb.map((e) => e.json), "R n'est pas au Papierkorb si elle est en file").not.toContain(file[K].json);
  });

  it("R garée (le dépôt l'avait mise au Papierkorb) : elle revient en file, une seule fois", async () => {
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: R, ts: 1, grund: "kollision", geparkt: true } }));
    W.legeAn(K, { w: "serveur v1" });
    await S.sGet(K, null);
    W.fremdSchreibt(K, { w: "un collègue, v2" });
    await S.sSet(K, { w: "S, nouvelle" }).catch(() => {});
    const file = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
    expect(file[K] && file[K].json, "R est en file").toBe(R);
    expect((S.papierkorbListen()[K] || []).map((e) => e.json), "et pas en double au Papierkorb").not.toContain(R);
  });

  it("relecture : une écriture SANS GESTE (dépôt d'ouverture) qui tombe au réseau ne fait pas disparaître R", async () => {
    W.legeAn(K, { w: "serveur v1" });
    await S.sGet(K, null);
    W.wirf(new TypeError("Failed to fetch"));
    await S.sSet(K, { w: "calcul d'ouverture" }, { ohneGeste: true }).catch(() => {});
    const file = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
    expect(file[K] && file[K].json, "R est toujours en file").toBe(R);
  });
});
