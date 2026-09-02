// ============================================================
//  SPEICHER · LE STOCKAGE ET LA SYNCHRONISATION — banc de MESURE V10.
//
//  CE QUI L'A FAIT NAITRE. `storage.js` porte, en toutes lettres, deux
//  promesses ecrites par deux correctifs differents, et elles se croisent
//  sans jamais se rencontrer :
//    · le compare-and-swap (06.08, l.63-69, l.461-473) — « l'ecriture porte
//      la version lue, le serveur la refuse si elle a bouge » ;
//    · la file hors ligne (P8, l.303-311) — « ce qui est saisi doit survivre
//      au tunnel, au rechargement de la page et a la fermeture de l'app ».
//  Le rejeu de la file (`ausstandSenden`, l.373) passe `true` en troisieme
//  argument de `window.storage.set`. `supabase.js` l.113 exige un OBJET
//  (`erwartung.v != null && erwartung.da`) pour opposer une version : un
//  booleen ne satisfait aucune des deux conditions, et l'ecriture retombe
//  sur l'`upsert` inconditionnel de la l.139-141.
//
//  CE QUI EST MESURE ICI, jamais suppose : le VRAI `storage.js` est charge
//  contre un magasin qui applique la regle de `supabase.js` telle qu'elle
//  est ecrite (CAS quand l'attente est lisible, upsert sinon). Aucun banc ne
//  reformule la regle : elle est epinglee sur le TEXTE des deux sources.
//
//  Le meme banc mesure ce que `kanalstatus.js` dit — et ne dit pas — quand
//  Phoenix rejoue son cycle de reconnexion.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  kanalStatusLeser, kanalAbsichtlichSchliessen, kanalRegisterLeeren, kanalZustand,
} from "../lib/kanalstatus.js";

const SPEICHER_SRC = readFileSync(new URL("../lib/storage.js", import.meta.url), "utf8");
const SUPA_SRC = readFileSync(new URL("../supabase.js", import.meta.url), "utf8");

const LOHN_KEY = "state:lohnsaetze";

/** LE MAGASIN, tel que `supabase.js` le sert — la regle est recopiee de la
 *  l.113 et de la l.139, et le banc l'epingle sur le texte ci-dessous. */
function welt({ quotaVoll = false } = {}) {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { offline: false };
  const gesehen = [];        // les `erwartung` que la couche haute a envoyees
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => {
      if (quotaVoll) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
      lager.set(k, String(v));
    },
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        if (zustand.offline) throw new Error("Failed to fetch");
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        gesehen.push({ key, erwartung });
        if (zustand.offline) throw new Error("Failed to fetch");
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {   // supabase.js l.113
          if (!r || r.version !== erwartung.v) {
            const k = new Error("Kollision: " + key); k.kollision = true; throw k;
          }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;      // supabase.js l.139 — upsert inconditionnel
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return {
    tisch, lager, zustand, gesehen,
    saeen: (key, wert, version = 1) => tisch.set(key, { value: JSON.stringify(wert), version }),
    /** ce que ferait un AUTRE navigateur, avec sa propre version lue */
    andererSchreibt: (key, wert) => {
      const r = tisch.get(key);
      tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 });
    },
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

let U;
const laden = () => import("../lib/storage.js");
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

// ------------------------------------------------------------
//  SOURCE — les deux phrases fautives, lues a la source.
// ------------------------------------------------------------
describe("SPEICHER · SOURCE — ce que les deux fichiers disent vraiment", () => {
  it("① la file rejoue avec `true` la ou `supabase.js` attend un objet", () => {
    // La phrase exacte du rejeu (storage.js, `ausstandSenden`).
    expect(SPEICHER_SRC).toMatch(/await window\.storage\.set\(key,\s*o\[key\]\.json,\s*true\)/);
    // Et la regle que ce `true` ne peut pas satisfaire (supabase.js).
    expect(SUPA_SRC).toMatch(/const kannCas\s*=\s*versionSpalteDa === true && erwartung && erwartung\.v != null && erwartung\.da/);
    // Donc : ni CAS, ni insert conditionnel — l'upsert qui n'oppose rien.
    expect(SUPA_SRC).toMatch(/\.upsert\(\{ key, value, updated_at: jetzt \}\)/);
  });

  it("② la file PROMET pourtant le tunnel, le rechargement et la fermeture de l'app", () => {
    expect(SPEICHER_SRC).toMatch(/survivre au tunnel,[\s\S]{0,20}au rechargement de la page et [aà] la fermeture de l'app/);
  });
});

// ------------------------------------------------------------
//  LOGIQUE — le vrai chemin d'ecriture, avec le vrai magasin.
// ------------------------------------------------------------
describe("SPEICHER · la file hors ligne face a ce qu'un autre a enregistre", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it.fails("③ le rejeu de la file efface, sans un mot, le taux enregistre pendant la coupure", async () => {
    const S = await laden();
    U.saeen(LOHN_KEY, { loehne: { "P-R01": 18 } }, 1);
    // 08h12 — le planificateur ouvre l'ecran des taux : version 1 lue.
    await S.sGet(LOHN_KEY, null);
    // 08h13 — le camion entre dans le tunnel.
    U.zustand.offline = true;
    await S.sSet(LOHN_KEY, { loehne: { "P-R01": 20 } });     // part dans la file
    expect(S.ausstehendeSchreibungen().map((e) => e.key), "la saisie attend")
      .toEqual([LOHN_KEY]);
    // 08h30 — au bureau, QUELQU'UN D'AUTRE regle le meme homme a 19, et le
    // serveur le lui accorde : la ligne passe en version 2.
    U.andererSchreibt(LOHN_KEY, { loehne: { "P-R01": 19 } });
    // 09h05 — le camion ressort du tunnel, la file repart toute seule.
    U.zustand.offline = false;
    const r = await S.ausstandSenden();
    expect(r.gesendet, "la file s'est videe").toBe(1);
    // Le 19 du bureau a ete accorde APRES la coupure : il ne peut pas
    // disparaitre sous une saisie plus vieille que lui, et surtout pas en
    // silence. C'est exactement ce que le compare-and-swap existe pour
    // empecher — la file ne le porte pas.
    expect(U.lies(LOHN_KEY), "④ le taux du bureau survit").toEqual({ loehne: { "P-R01": 19 } });
  });

  it.fails("⑤ le rejeu ne porte AUCUNE attente de version — il envoie un booleen", async () => {
    const S = await laden();
    U.saeen(LOHN_KEY, { loehne: { "P-R01": 18 } }, 1);
    await S.sGet(LOHN_KEY, null);
    U.zustand.offline = true;
    await S.sSet(LOHN_KEY, { loehne: { "P-R01": 20 } });
    U.zustand.offline = false;
    U.gesehen.length = 0;
    await S.ausstandSenden();
    const envoi = U.gesehen.find((g) => g.key === LOHN_KEY);
    expect(envoi, "le rejeu a bien parle au serveur").toBeTruthy();
    expect(typeof envoi.erwartung, "⑥ une attente de version est un objet, pas `true`")
      .toBe("object");
  });
});

describe("SPEICHER · une valeur REFUSEE ne doit pas devenir la verite de l'ecran", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it.fails("⑦ apres une collision, la premiere lecture tombee ressert la valeur que le serveur a rejetee", async () => {
    const S = await laden();
    U.saeen(LOHN_KEY, { loehne: { "P-R01": 18 } }, 1);
    await S.sGet(LOHN_KEY, null);                    // version 1
    U.andererSchreibt(LOHN_KEY, { loehne: { "P-R01": 19 } });  // l'autre passe a 19
    // Notre ecriture part avec la version 1 : le serveur la REFUSE.
    let refus = null;
    try { await S.sSet(LOHN_KEY, { loehne: { "P-R01": 20 } }); } catch (e) { refus = e; }
    expect(S.istKollision(refus), "le refus est bien une collision").toBe(true);
    // Le miroir, lui, n'a PAS ete touche par le refus (storage.js le fait
    // expres). Mais `MEM[key]` a ete pose AVANT le reseau (l.252) et n'a
    // jamais ete defait — et `sGet` le sert avant le miroir (l.135).
    U.zustand.offline = true;                        // le reseau tombe
    const gelesen = await S.sGet(LOHN_KEY, null);
    expect(gelesen, "⑧ l'ecran ne montre jamais un taux que le serveur a rejete")
      .toEqual({ loehne: { "P-R01": 19 } });
  });
});

describe("SPEICHER · mode LOKAL — une ecriture qui n'ecrit rien doit le dire", () => {
  beforeEach(() => {
    U = welt({ quotaVoll: true });
    vi.stubGlobal("window", { addEventListener: () => {} });   // pas de magasin d'equipe
    vi.resetModules();
  });

  it.fails("⑨ localStorage plein : `sSet` se termine sans erreur, et la saisie n'existe nulle part", async () => {
    const S = await laden();
    let gemeldet = null;
    try { await S.sSet("state:lohn", [{ id: "L1", betrag: 1234.5 }]); }
    catch (e) { gemeldet = e; }
    // Mesure du second fait, pour le proces-verbal : la relecture rend le
    // fallback — `sGet` en mode local ne consulte jamais `MEM` quand
    // `localStorage.getItem` repond (l.137).
    const gelesen = await S.sGet("state:lohn", null);
    expect(gelesen, "la relecture ne rend rien").toBeNull();
    expect(gemeldet, "⑩ l'ecriture perdue est ANNONCEE a l'appelant").toBeInstanceOf(Error);
  });
});

describe("SPEICHER · la file promise au rechargement", () => {
  beforeEach(() => { U = welt({ quotaVoll: true }); vi.resetModules(); });

  it.fails("⑪ quota plein : la file annonce « en attente » ce qu'aucun rechargement ne retrouvera", async () => {
    const S = await laden();
    U.zustand.offline = true;
    await S.sSet("state:tankbelegzuordnung", { B1: "F1" });
    const offen = S.ausstehendeSchreibungen();
    expect(offen.length, "la file annonce une saisie en attente").toBe(1);
    // Or `ausstandSchreiben` avale l'echec du quota (l.323-324) : rien n'est
    // sur le disque. Au rechargement, la saisie n'existe plus — et personne
    // ne l'a jamais dit.
    expect(U.lager.get("ausstand:schreiben"), "⑫ ce qui est annonce en attente est sur le disque")
      .toBeTruthy();
  });
});

// ------------------------------------------------------------
//  CE QUI EST SAIN — mesure aussi, et elle protege.
// ------------------------------------------------------------
describe("SPEICHER · SAIN — ce que le banc a verifie et trouve juste", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⒜ un Werksreset lance HORS LIGNE avorte AVANT de vider quoi que ce soit", async () => {
    const S = await laden();
    const B = await import("../lib/backup.js");
    U.saeen("state:antraege", [{ id: "A1" }], 1);
    await S.sGet("state:antraege", null);
    U.zustand.offline = true;
    // La photo automatique va dans `backup:` — exclue de la file et du
    // miroir : elle ne peut pas attendre, donc elle jette (l.295).
    await expect(B.dashboardsZuruecksetzen({ wer: "Admin", grund: "Jahreswechsel" }))
      .rejects.toThrow();
    U.zustand.offline = false;
    expect(U.lies("state:antraege"), "rien n'a ete detruit").toEqual([{ id: "A1" }]);
  });

  it("⒝ `beimStartSenden` tient ses bords : rien a envoyer, hors ligne, deja envoye", async () => {
    const S = await laden();
    expect(S.beimStartSenden({ team: true, online: true, offen: 0 }), "file vide").toBe(false);
    expect(S.beimStartSenden({ team: true, online: false, offen: 3 }), "hors ligne").toBe(false);
    expect(S.beimStartSenden({ team: false, online: true, offen: 3 }), "mode local").toBe(false);
    expect(S.beimStartSenden({ team: true, online: true, offen: 3, schonGesendet: true }), "deja fait").toBe(false);
    expect(S.beimStartSenden({ team: true, online: true, offen: 1 }), "une seule attend").toBe(true);
    expect(S.beimStartSenden({ team: true, online: true, offen: 9999 }), "la file enorme").toBe(true);
    expect(S.beimStartSenden(), "appel a vide : on ne reveille rien").toBe(false);
  });

  it("⒞ deux ecritures de suite dans le MEME onglet passent sans relire — et la version monte d'un pas", async () => {
    const S = await laden();
    U.saeen(LOHN_KEY, { loehne: {} }, 4);
    await S.sGet(LOHN_KEY, null);
    await S.sSet(LOHN_KEY, { loehne: { a: 1 } });
    await S.sSet(LOHN_KEY, { loehne: { a: 2 } });
    expect(U.tisch.get(LOHN_KEY).version, "4 → 5 → 6, jamais deux d'un coup").toBe(6);
    expect(U.lies(LOHN_KEY)).toEqual({ loehne: { a: 2 } });
  });
});

// ------------------------------------------------------------
//  LE CANAL — ce que `kanalstatus.js` dit, et ce qu'il tait.
// ------------------------------------------------------------
describe("SPEICHER · le canal temps reel, dans le cycle reel de Phoenix", () => {
  let zeilen;
  const melder = (stufe, text, detail) => zeilen.push({ stufe, text, detail });
  beforeEach(() => { zeilen = []; kanalRegisterLeeren(); });

  it.fails("⑬ « dit une fois » ne tient pas : un cycle de reconnexion parle a chaque tour", () => {
    const lesen = kanalStatusLeser("app_state_rt", melder);
    lesen("SUBSCRIBED");
    // Phoenix rejoue son join toutes les dix a vingt secondes ; le serveur le
    // refuse, le socket se ferme, il recommence. Trois tours, comme les trois
    // `phx_reply {"status":"error"}` releves le 26.08.
    for (let i = 0; i < 3; i++) { lesen("CHANNEL_ERROR"); lesen("CLOSED"); }
    expect(kanalZustand("app_state_rt").status, "l'etat est bien suivi").toBe("CLOSED");
    // La regle ecrite l.116-121 : « une ligne par tour noierait la console —
    // le meme defaut que les 232 deconnexions du n°339 ».
    expect(zeilen.length, "⑭ un seul fait, une seule ligne").toBeLessThanOrEqual(2);
  });

  it.fails("⑮ un demontage suivi d'un refus rend MUETTE la fermeture qui suit, meme non voulue", () => {
    const lesen = kanalStatusLeser("app_state_rt", melder);
    lesen("SUBSCRIBED");
    kanalAbsichtlichSchliessen("app_state_rt");   // demontage React : le CLOSED attendu
    lesen("CHANNEL_ERROR");                       // ...mais c'est un REFUS qui arrive d'abord
    zeilen.length = 0;
    lesen("CLOSED");                              // fermeture reelle, que personne n'a demandee
    expect(zeilen.length, "⑯ une fermeture non voulue se dit toujours").toBe(1);
  });

  it("⒟ SAIN — hors de ce croisement, une fermeture voulue est muette et la suivante parle", () => {
    const lesen = kanalStatusLeser("broadcast:test", melder);
    lesen("SUBSCRIBED");
    kanalAbsichtlichSchliessen("broadcast:test");
    lesen("CLOSED");
    expect(zeilen.length, "la fermeture voulue ne dit rien").toBe(0);
    lesen("SUBSCRIBED");                 // le retour se dit (info), c'est la fin d'un trou
    zeilen.length = 0;
    lesen("CLOSED");
    expect(zeilen.map((z) => z.stufe), "la suivante, non voulue, parle").toEqual(["warnung"]);
  });
});
