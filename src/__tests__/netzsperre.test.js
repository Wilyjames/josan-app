// ============================================================
//  LA SERRURE DU RESEAU — AUCUN BANC DE CETTE MAISON NE SORT SUR UN HOTE
//  QUI N'EST PAS LE SIEN.
//
//  POURQUOI ELLE EXISTE (22.10.2026 · SIM5, lot A). Le banc R26 ⒣ etait
//  rapporte « instable sous charge » : 30 a 90 s par fichier, et des morts
//  « a 20 s pile » — le `testTimeout` de `vite.config.js` — sur une victime
//  tiree au sort. La cause n'etait ni une horloge non feinte ni la logique du
//  banc : UNE PASSE DE CE SEUL BANC EMETTAIT SEIZE REQUETES HTTP REELLES vers
//  l'hote que `src/supabase.js` l.40 nomme PRODUKTION.
//
//  LE MECANISME, et il vaut pour toute la maison : un banc qui bouchonne
//  `window.storage` intercepte le KV, mais PAS l'etage des tables, que les
//  repositories appellent par `sb()` — un `import()` du client Supabase, puis
//  un vrai socket. Mesure, en ne faisant varier que la latence : echec
//  immediat -> 0,62 s de corps de tests ; 800 ms/requete -> 6,15 s ; et une
//  requete qui PEND (hote joignable mais muet) -> « Test timed out in
//  20000ms » sur LES CINQ tests, fichier a 104,96 s. « A 20 s pile » et
//  « victime tiree au sort » sont la signature d'une attente NON BORNEE.
//
//  ET C'EST DEUX FOIS GRAVE. Un banc qui sort est tributaire d'un reseau,
//  donc faussement rouge ou faussement vert selon la machine. Mais il ENVOIE
//  AUSSI — des `rpc/sicherung_ablegen` et des `rpc/divergenz_setzen` a l'URL
//  de production, a chaque passe de la suite. Sur une machine dont la sortie
//  est ouverte, une suite de bancs atteint la production.
//
//  CE QUE LA SERRURE FAIT, et ce qu'elle ne fait pas. Elle rend a tout chemin
//  de sortie vers un hote non local exactement ce que rendait la machine ou
//  ces bancs paraissaient sains : un echec IMMEDIAT, `TypeError: fetch
//  failed`. Elle ne touche NI localhost NI 127.0.0.1 — un banc qui parle a un
//  serveur local garde sa route. Et elle s'efface devant les bancs qui
//  VEULENT simuler le reseau : la serrure est posee par le setup, donc AVANT
//  le fichier de banc ; un banc qui pose son propre bouchon le pose APRES, et
//  c'est le sien qui sert.
//
//  CE BANC-CI EST SA SENTINELLE. Une serrure dont personne ne verifie qu'elle
//  est fermee n'est pas une serrure. Retirez `setup-netzsperre.mjs` de
//  `vite.config.js` et ces cas rougissent — c'est la preuve, pas une promesse.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";

const S = () => globalThis.__netzsperre;
const HOTE_LOINTAIN = "https://uvtruhrykxkvjutbzkup.supabase.co/rest/v1/app_config";

afterEach(() => { if (S()) S().versuche.length = 0; });

describe("LA SERRURE DU RESEAU · aucun banc ne sort sur un hote lointain", () => {
  it("① LA SERRURE EST POSEE, et elle se nomme", () => {
    expect(S(), "`globalThis.__netzsperre` : la serrure s'annonce, sinon rien ne la verifie").toBeTruthy();
    expect(S().installiert, "elle est armee").toBe(true);
  });

  it("② TOUS LES CHEMINS DE SORTIE SONT TENUS — pas seulement `fetch`", () => {
    // Un banc qui sortirait par une porte que la serrure ne regarde pas
    // sortirait quand meme. On exige donc la liste, nommee.
    expect(S().chemine.sort(), "fetch, le socket (donc http/https/undici/XHR/WebSocket) et le compteur")
      .toEqual(["fetch", "socket"].sort());
  });

  it("③ UNE SORTIE VERS UN HOTE LOINTAIN ECHOUE IMMEDIATEMENT, et elle est COMPTEE", async () => {
    const avant = Date.now();
    await expect(fetch(HOTE_LOINTAIN), "l'echec est celui d'un pare-feu, mot pour mot")
      .rejects.toThrow(/fetch failed/);
    expect(Date.now() - avant, "IMMEDIATEMENT : aucune attente, donc aucune mort a 20 s pile").toBeLessThan(500);
    expect(S().versuche.map((v) => v.cible).join(" "),
      "et la tentative est comptee, pour qu'une sortie ne soit jamais muette").toContain("supabase.co");
  });

  it("④ LOCALHOST N'EST PAS TENU — un banc qui parle a un serveur local garde sa route", () => {
    for (const h of ["localhost", "127.0.0.1", "::1", "0.0.0.0"])
      expect(S().lointain(h), `${h} est chez nous`).toBe(false);
    for (const h of ["uvtruhrykxkvjutbzkup.supabase.co", "example.com", "8.8.8.8"])
      expect(S().lointain(h), `${h} est au loin`).toBe(true);
  });

  it("⑤ LA SERRURE S'EFFACE DEVANT LE BOUCHON D'UN BANC — simuler le reseau reste permis", async () => {
    const serrure = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ a: 1 }) });
    try {
      const r = await fetch(HOTE_LOINTAIN);
      expect(r.status, "c'est le bouchon du banc qui a repondu, pas la serrure").toBe(200);
      expect(S().versuche, "et la serrure n'a rien compte : elle n'etait plus sur le chemin").toEqual([]);
    } finally { globalThis.fetch = serrure; }
  });
});
