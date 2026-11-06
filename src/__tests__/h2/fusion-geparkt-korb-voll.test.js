// ============================================================
//  H2 · grappe « fusion », tour 5 (storage.js:1112, ausstandMerken) — une
//  NOUVELLE saisie sur une clé dont l'entrée est GARÉE n'est jamais perdue,
//  même quand le Papierkorb (où part l'entrée garée dépassée) est plein.
//  Avant : `return false` avant tout dépôt → la nouvelle saisie n'était ni sur
//  le disque ni en mémoire, et sSet ne levait rien. Sur ca85 la nouvelle
//  saisie remplaçait toujours l'entrée : c'est le repli.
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

describe("H2 · une nouvelle saisie sur une clé garée, Papierkorb plein", () => {
  it("la nouvelle saisie entre en file (comme ca85), rien ne disparaît en silence", async () => {
    const K = "state:lnklaerung";
    W.legeAn(K, { "05.10.26": ["Nowak", "Popescu", "Yildiz"] });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { "05.10.26": ["Nowak", "Popescu", "Yildiz (krank)"] });
    W.heile();
    W.fremdSchreibt(K, { "05.10.26": ["Popescu", "Yildiz"] }, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K).geparkt, "point de départ : garée").toBeTruthy();
    P.voll("ausstand:papierkorb");
    W.wirf(NETZ());
    await S.sSet(K, { "05.10.26": ["Popescu", "Yildiz", "NOUVEAU"] }).catch(() => {});
    const file = JSON.parse(P.m.get("ausstand:schreiben") || "{}");
    expect(file[K] && file[K].json, "la nouvelle saisie est dans la file").toContain("NOUVEAU");
  });

  it("« Prüfen & senden » efface la marque geparkt : la décision n'est pas annulée par la collision suivante", async () => {
    const K = "state:lnklaerung";
    W.legeAn(K, { "05.10.26": ["Nowak", "Popescu", "Yildiz"] });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { "05.10.26": ["Nowak", "Popescu", "Yildiz (krank)"] });
    W.heile();
    W.fremdSchreibt(K, { "05.10.26": ["Popescu", "Yildiz"] }, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].geparkt, "la décision efface la marque").toBeUndefined();
  });
});
