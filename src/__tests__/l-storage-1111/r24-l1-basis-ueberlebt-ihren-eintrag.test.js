// ============================================================
//  M1.r24 · lot 1 (storage.js:888 / :2119) — LA LECTURE DE DÉPART (`ausstand:basis`)
//  SURVIT À LA SAISIE QU'ELLE DATAIT, ET SERT DE BASE À LA SAISIE SUIVANTE.
//
//  `warSchonNetz=ausstandHat(key)` (storage.js:888) est lu APRÈS le dépôt préventif de la
//  l.819 : il est donc TOUJOURS vrai, et `ausstandBasisMerken` garde toute base déjà
//  présente pour la clé — même celle d'une saisie qui a quitté la file sans elle
//  (ausstandVerwerfen, saisie garée remplacée, saisie d'un AUTRE compte garée dans
//  `ausstand:fremd`). La fusion à trois voies part alors d'une base périmée : un champ
//  que la personne n'a JAMAIS touché passe pour « changé des deux côtés », et sa copie
//  d'écran périmée recouvre ce que le collègue vient d'enregistrer.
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

const K = "state:werkzeugliste";
const kurzWarten = () => new Promise((r) => setTimeout(r, 8));

describe("lot 1 · la base d'une saisie sortie de la file ne sert pas à la suivante", () => {
  it("après « Verwerfen », la saisie hors ligne suivante ne recouvre pas un champ qu'elle n'a pas touché", async () => {
    // ① une première saisie hors ligne, garée (liste sans id), puis ABANDONNÉE par la personne
    W.legeAn(K, { liste: [1, 2], x: 1, y: "A" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { liste: [1, 2, 3], x: 1, y: "A" });
    W.heile();
    W.fremdSchreibt(K, { liste: [1, 2, 4], x: 1, y: "B" });
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((e) => e.key === K).geparkt, "point de départ : garée").toBeTruthy();
    expect((await S.ausstandVerwerfen(K, "Version des Kollegen behalten", "Person A")).ok).toBe(true);
    expect(S.ausstehendeSchreibungen().find((e) => e.key === K), "la file ne porte plus rien pour la clé").toBeUndefined();

    // ② la personne relit (y = « B »), un collègue enregistre y = « C », puis elle saisit x = 2 hors ligne
    expect(await S.sGet(K, null)).toEqual({ liste: [1, 2, 4], x: 1, y: "B" });
    W.fremdSchreibt(K, { liste: [1, 2, 4], x: 1, y: "C" });
    await kurzWarten();
    W.wirf(NETZ());
    await S.sSet(K, { liste: [1, 2, 4], x: 2, y: "B" });   // seul x change
    W.heile();
    await S.ausstandSenden();

    expect(W.wert(K).x, "ma saisie est arrivée").toBe(2);
    expect(W.wert(K).y, "le champ du collègue, que je n'ai pas touché, reste").toBe("C");
  });

  it("téléphone qui change de main : la base du compte A ne sert pas à la saisie du compte B", async () => {
    let konto = "u-konto-a";
    W.teamSpeicher.kontoId = () => konto;
    W.legeAn(K, { x: 1, y: "A" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { x: 9, y: "A" });                      // saisie hors ligne de A, jamais partie
    W.heile();

    konto = "u-konto-b";                                    // B prend le téléphone
    W.fremdSchreibt(K, { x: 1, y: "B" });
    expect(await S.sGet(K, null), "B voit le serveur, pas la saisie de A").toEqual({ x: 1, y: "B" });
    W.fremdSchreibt(K, { x: 1, y: "C" });
    await kurzWarten();
    W.wirf(NETZ());
    await S.sSet(K, { x: 2, y: "B" });                      // B ne change que x
    W.heile();
    await S.ausstandSenden();

    expect(W.wert(K).x, "la saisie de B est arrivée").toBe(2);
    expect(W.wert(K).y, "le champ du collègue, que B n'a pas touché, reste").toBe("C");
  });
});
