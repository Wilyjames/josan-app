// ============================================================
//  H2 · storage.js:2374 — sans lecture de départ (base au-delà de
//  BASIS_GRENZE, quota plein, miroir absent), la fusion faisait l'UNION de
//  deux listes d'id : toute ligne qu'un collègue avait SUPPRIMÉE revenait,
//  recréée depuis la copie périmée de l'appareil, sans trace.
//  L'union n'est juste que pour les clés À LIGNES AJOUTÉES (state:eventlog,
//  ses tranches, ses archives — son motif d'origine, essai réel ② du 22.10).
//  Attendu ailleurs : rien n'est écrit, l'entrée est GARÉE.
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

describe("H2 · storage.js:2374 · sans état de départ, pas d'union des listes d'id", () => {
  it("une ligne supprimée par le bureau ne ressuscite pas : garée", async () => {
    const K = "state:fuelreq";
    const avant = [{ id: "a", liter: 40 }, { id: "b", liter: 30 }, { id: "c", liter: 20 }];
    const meins = [{ id: "a", liter: 45 }, { id: "b", liter: 30 }, { id: "c", liter: 20 }];
    const server = [{ id: "a", liter: 40 }, { id: "b", liter: 30 }];          // le bureau a supprimé c
    W.legeAn(K, avant);
    await S.sGet(K, null);
    P.voll("ausstand:basis");                                // la lecture de départ ne tient pas sur le disque
    W.wirf(NETZ());
    await S.sSet(K, meins);
    W.heile();
    S = await ladeStorage(W, P);                             // rechargement : la base n'a vécu qu'en mémoire
    expect(P.m.has("ausstand:basis") && JSON.parse(P.m.get("ausstand:basis"))[K], "point de départ : aucune base").toBeFalsy();
    W.fremdSchreibt(K, server, Date.now() - 60_000);
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien n'est parti").toBe(0);
    expect(W.wert(K), "c n'est pas recréé").toEqual(server);
    const e = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(e && e.grund).toBe("kollision");
    expect(e.geparkt, "garée").toBeTruthy();
    expect(e.wartetAufBestaetigung, "visible").toBe(true);
    expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].json, "conservée entière").toBe(JSON.stringify(meins));
  });
});
