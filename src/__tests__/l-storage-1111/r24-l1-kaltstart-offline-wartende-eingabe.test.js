// ============================================================
//  M1.r24 · lot 1 (storage.js:487-501, le `catch` de sGet) — HORS LIGNE, LA SAISIE QUI
//  ATTEND EN FILE N'EST PAS SERVIE : L'ÉCRAN MONTRE L'ÉTAT D'AVANT.
//
//  S10 (storage.js:337-362, :476-484) : « ce qui attend encore de partir est ce que la
//  personne doit revoir ». `sGet` ne consulte la file (`ausstandWert`) que sur une lecture
//  RÉUSSIE. Sur une lecture tombée, il sert MEM puis le miroir — or le dépôt pré-réseau de
//  `sSet` (l.819) entre dans la file SANS toucher le miroir (il n'est recopié qu'au succès
//  ou dans le `catch` du réseau). Une page fermée pendant la requête (ou la borne des 30 s)
//  laisse donc la saisie en file et le miroir à l'état d'avant : rouverte dans le tunnel,
//  l'app annonce « 1 Änderung wartet » et montre l'écran SANS cette saisie. La personne
//  la refait sur l'état d'avant — et la file (une entrée par clé) remplace la première.
//
//  Ce banc affirme le comportement JUSTE : il est ROUGE aujourd'hui.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "../h2/_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const K = "state:tankbelege";

describe("lot 1 · démarrage à froid hors ligne : la saisie en file est à l'écran", () => {
  it("page fermée pendant l'écriture, rouverte sans réseau : la saisie qui attend est servie", async () => {
    W.legeAn(K, { belege: [{ id: "b1", liter: 40 }] });
    await S.sGet(K, null);
    const meins = { belege: [{ id: "b1", liter: 40 }, { id: "b2", liter: 55 }] };
    W.haenge();                                             // la requête part, la page meurt avant la réponse
    void S.sSet(K, meins).catch(() => {});
    await Promise.resolve();

    const S2 = await ladeStorage(W, P);                     // l'app est rouverte, même appareil…
    W.heile(); W.wirf(NETZ());                              // …dans le tunnel
    const wartet = S2.ausstehendeSchreibungen().find((e) => e.key === K);
    expect(wartet, "la saisie attend bien en file").toBeTruthy();
    expect(wartet.wartetAufBestaetigung, "elle n'est pas retenue : elle repartira seule").toBe(false);
    expect(await S2.sGet(K, null), "l'écran montre la saisie qui attend").toEqual(meins);
  });
});
