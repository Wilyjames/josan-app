// ============================================================
//  M1.r24 · lot 1 (storage.js:402 / :469-485, n°460 ②) — UNE LECTURE PARTIE AVANT NOTRE
//  ÉCRITURE ET REVENUE APRÈS REND LA VALEUR D'AVANT… SOUS LA VERSION D'APRÈS.
//
//  `versionAusLesung` reconnaît l'écho (`neu.v<alt.v`) et garde la version connue — juste.
//  Mais `sGet` REND quand même la valeur périmée à l'appelant et la RECOPIE au miroir
//  (`spiegelGelesen`, sans regarder `frisch`). Deux suites :
//   ① un lire-modifier-écrire (sSeriell) compose sur la valeur d'AVANT et passe le CAS avec
//     la version d'APRÈS : l'écriture intercalée est effacée, sans collision, sans un mot ;
//   ② le miroir porte la valeur d'avant, daté de la version d'après : au démarrage à froid
//     hors ligne, l'écran ne montre plus le dernier enregistrement.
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

/** La PROCHAINE lecture de K prend son cliché au serveur tout de suite, mais sa réponse
 *  n'arrive au client que lorsque `frei()` est appelé (une grosse valeur sur un réseau lent). */
function langsameLesung() {
  const echt = W.teamSpeicher.get; let frei, einmal = true, gelesen;
  const tor = new Promise((r) => { frei = r; });
  const cliche = new Promise((r) => { gelesen = r; });
  W.teamSpeicher.get = async (k, ...rest) => {
    const antwort = await echt(k, ...rest);
    if (k === K && einmal) { einmal = false; gelesen(); await tor; }
    return antwort;
  };
  return { frei, cliche };
}

describe("lot 1 · une lecture périmée ne sert ni au geste suivant ni au miroir", () => {
  it("① lire-modifier-écrire : l'écriture intercalée du même onglet n'est pas effacée", async () => {
    W.legeAn(K, { a: 1 });
    await S.sGet(K, null);
    const { frei, cliche } = langsameLesung();
    // un geste de repository : lit, ajoute c, écrit
    const geste = S.sSeriell(K, async () => { const s = await S.sGet(K, {}); await S.sSet(K, { ...s, c: 3 }); });
    await cliche;                                           // sa lecture a pris le cliché { a: 1 }, version 1
    await S.sSet(K, { a: 1, b: 2 });                        // un autre écrivain de l'onglet (hors sSeriell) enregistre b
    expect(W.wert(K)).toEqual({ a: 1, b: 2 });
    frei();                                                 // la réponse de la lecture arrive enfin
    await geste.catch(() => {});
    expect(W.wert(K).c, "le geste a abouti").toBe(3);
    expect(W.wert(K).b, "ce qui a été enregistré entre-temps reste").toBe(2);
  });

  it("② miroir : après rechargement hors ligne, l'écran montre le dernier enregistrement", async () => {
    W.legeAn(K, { a: 1 });
    await S.sGet(K, null);
    const { frei, cliche } = langsameLesung();
    const lesung = S.sGet(K, null);                         // le cycle temps réel relit
    await cliche;
    await S.sSet(K, { a: 1, b: 2 });                        // la personne enregistre ; le serveur a répondu
    frei();
    await lesung;
    // rechargement de la page dans le tunnel : même disque, plus de réseau
    const S2 = await ladeStorage(W, P);
    W.wirf(NETZ());
    expect(await S2.sGet(K, null), "le miroir porte ce qui a été enregistré en dernier").toEqual({ a: 1, b: 2 });
  });
});
