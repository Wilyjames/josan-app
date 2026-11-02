// ============================================================
//  SIM5 · S010 (suite) — UNE REPONSE QUI ARRIVE APRES SA BORNE NE DOIT PAS
//  EMPORTER LA SAISIE SUIVANTE.
//
//  POURQUOI CE BANC EXISTE. La borne de la file (`mitSchreibFrist`, fin de
//  `storage.js`) rend la clef a l'application : c'est tout son objet. Mais elle
//  rend du meme coup ATTEIGNABLE une suite que personne ne pouvait atteindre
//  avant, puisque la clef etait tenue pour toujours :
//
//    t+0   la personne clique Speichern. L'hote ne repond pas.
//    t+30s la borne tombe. L'appelant recoit son 408, la clef est LIBEREE.
//          La saisie attend dans `ausstand:*` (doctrine B, depot l.711).
//    t+31s la personne resaisit et reclique. Seconde ecriture, toujours sans
//          reponse : c'est SA saisie qui attend maintenant dans `ausstand:*`
//          (une entree par clef, la derniere cause gagne).
//    t+45s l'hote repond ENFIN a la PREMIERE. Son corps reprend son cours —
//          `await window.storage.set` se tient — et termine par
//          `ausstandErledigt(key)`.
//
//  SI CE RETRAIT EST INCONDITIONNEL, il efface l'entree de la SECONDE saisie,
//  celle que personne n'a jamais envoyee. L'ecran a dit « mis en attente »,
//  la file dit « rien n'est perdu, ils sont envoyes automatiquement », et la
//  saisie n'est plus nulle part. C'est exactement ce que la campagne interdit.
//
//  LE GARDE EXISTE DEJA DANS LA MAISON : `ausstandErledigt(key,gesendetJson)`
//  (l.1186) ne retire que si la file porte encore CE QUI A ETE ENVOYE. Ce banc
//  exige qu'il soit utilise sur le chemin du succes, et il exige aussi que le
//  chemin NORMAL ne change pas d'un pouce : une ecriture qui repond retire bien
//  son depot.
//
//  AUCUN DELAI REEL N'EST ATTENDU : la montre est truquee.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const laden = () => import("../lib/storage.js");
const K = "state:verwaltung";
const AUSSTAND = "ausstand:schreiben";

/** `ausstehendeSchreibungen()` ne rend PAS le contenu d'une saisie (a dessein :
 *  le bandeau compte, il ne lit pas). Pour dire LAQUELLE des deux attend, le
 *  banc lit la case du disque, la meme que la file ecrit. */
const wasWartet = (lager, key) => {
  const o = JSON.parse(lager.get(AUSSTAND) || "{}");
  return o[key] ? JSON.parse(o[key].json) : null;
};

/** Un magasin qui repond, et un robinet qui RETIENT la reponse d'une clef sans
 *  la perdre : on garde le resolveur pour la rendre plus tard, exactement comme
 *  un hote lent qui finit par repondre bien apres sa borne. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const haengt = new Set();
  const spaeter = [];                 // les reponses retenues, dans l'ordre
  const gesehen = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
    get length() { return lager.size; },
    key: (i) => [...lager.keys()][i] ?? null,
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      set(key, value) {
        gesehen.push({ key, value });
        const legen = () => {
          const r = tisch.get(key);
          const v = (r ? r.version : 0) + 1;
          tisch.set(key, { value, version: v });
          return { version: v };
        };
        if (haengt.has(key)) {
          return new Promise((auf) => { spaeter.push(() => auf(legen())); });
        }
        return Promise.resolve(legen());
      },
      subscribe() { return () => {}; },
    },
  });
  return { tisch, lager, haengt, spaeter, gesehen };
}

let U;
beforeEach(() => { U = welt(); vi.resetModules(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("SIM5 · S010 — la reponse en retard et la saisie suivante", () => {
  it("① la reponse tardive de la PREMIERE ecriture ne retire pas la saisie de la SECONDE", async () => {
    const S = await laden();
    U.haengt.add(K);

    const erste = S.sSet(K, { dokumentTypen: [{ id: "T1" }] });
    erste.catch(() => {});
    await vi.advanceTimersByTimeAsync(31_000);          // la borne tombe
    expect(S.ausstehendeSchreibungen().map((e) => e.key), "la premiere saisie attend").toContain(K);

    const zweite = S.sSet(K, { dokumentTypen: [{ id: "T1" }, { id: "T2" }] });
    zweite.catch(() => {});
    await vi.advanceTimersByTimeAsync(0);
    const vorher = wasWartet(U.lager, K);
    expect(vorher, "la seconde saisie a pris sa place dans la file").toBeTruthy();
    expect(vorher.dokumentTypen, "et c'est bien la seconde").toHaveLength(2);

    // L'hote repond ENFIN a la premiere, bien apres sa borne.
    U.spaeter[0]();
    await vi.advanceTimersByTimeAsync(0);

    const nachher = wasWartet(U.lager, K);
    expect(nachher, "la saisie que personne n'a envoyee attend TOUJOURS").toBeTruthy();
    expect(nachher.dokumentTypen, "intacte, et c'est la seconde").toHaveLength(2);
  });

  it("② TEMOIN — le chemin normal ne change pas : une ecriture qui repond retire son depot", async () => {
    const S = await laden();
    const p = S.sSet(K, { a: 1 });
    await vi.advanceTimersByTimeAsync(0);
    await expect(p).resolves.toBeUndefined();
    expect(S.ausstehendeSchreibungen(), "rien ne reste en file").toEqual([]);
    expect(U.gesehen.map((g) => g.key), "une seule requete, comme avant").toEqual([K]);
  });
});
