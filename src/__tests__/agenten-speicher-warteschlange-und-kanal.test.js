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
//
//  ------------------------------------------------------------
//  03.09.2026, agents — CE QUI A ETE REPARE, ET CE QUE LE BANC EPINGLE MAINTENANT.
//  Les sept preuves de ce banc sont retournees ; l'etat decrit plus haut est
//  celui d'AVANT, il reste ecrit parce qu'il explique les tests.
//    · le rejeu (`ausstandSenden`) ne passe plus `true` mais l'attente de
//      version que la saisie portait depuis la coupure (`o[key].erw`, pose par
//      `ausstandMerken`). Une collision au rejeu RETIENT la saisie avec son
//      motif (`grund:"kollision"`, deja dans HALTEGRUENDE depuis le n°404) au
//      lieu d'ecraser l'ecriture de l'autre : elle attend `ausstandBestaetigen`.
//    · une ecriture REFUSEE ne reste plus dans `MEM` (`memZurueck`) : la
//      lecture tombee retombe sur le miroir, jamais sur la valeur rejetee.
//    · une file que le quota a empechee d'atteindre le disque le DIT
//      (`nurImSpeicher`) et l'appelant recoit l'erreur ; en mode local, une
//      `setItem` refusee n'est plus avalee.
//    · `kanalstatus.js` ne dit plus chaque FAIT qu'une fois par trou (et non
//      plus « a chaque changement de statut », qu'un cycle rejoue sans fin), et
//      le drapeau du demontage ne vaut plus que pour le `CLOSED` qui suit.
//  ------------------------------------------------------------
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  kanalStatusLeser, kanalAbsichtlichSchliessen, kanalRegisterLeeren, kanalZustand,
} from "../lib/kanalstatus.js";

// 24.09.2026 — LE CHARGEMENT SE PAIE AVANT QUE LA MONTRE PARTE. Le cas ⒜
//  importe `../lib/backup.js` DANS l'essai, et c'est le premier essai du
//  fichier à le faire : il payait la transformation de tout l'arbre que
//  backup.js tire (verlauf, storage, les repositories qu'il photographie) dans
//  ses vingt secondes, et mourait en « Test timed out » sous charge (suite du
//  24.09 : 20 074 ms, zéro assertion fausse). Le module est chargé ici, une
//  fois, avant tout essai ; `laden()` peut ensuite réinitialiser le registre
//  des modules autant qu'il veut, la transformation reste en cache. Même
//  remède que n231 et que le banc abschluss R05 : jamais un relèvement de
//  délai, jamais un préchauffage global dans setupFiles.
await import("../lib/backup.js");

// ============================================================
//  07.10.2026 — CE BANC NE TOUCHE PAS LE RESEAU, ET IL NE LE TOUCHAIT PAS
//  EXPRES.
//
//  Le cas ⒜ appelle `dashboardsZuruecksetzen`, qui commence par
//  `tabellenFotografieren`. Celle-ci importe `../supabase.js` et lance DEUX
//  `rpc`. Le monde du banc remplace `window.storage`, pas le client
//  Supabase : ces deux appels partaient donc pour de vrai, et le cas
//  attendait le delai du reseau. Vingt secondes, puis soixante, puis plus
//  que soixante le 07.10 — et pas une seconde de cette attente ne mesurait
//  la regle. Un seuil releve a chaque fois ne dit plus de quoi il parle.
//
//  Sans client, `tabellenFotografieren` rend « kein Server » tout de suite,
//  et le cas mesure ce qu il affirme : qu un Werksreset lance hors ligne
//  avorte AVANT de vider quoi que ce soit. La case source qui lit
//  `supabase.js` le lit sur le DISQUE (`SUPA_SRC`) : elle ne passe pas par
//  ce module et ne perd rien.
// ============================================================
vi.mock("../supabase.js", () => ({ supabase: null, default: null }));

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
            // 22.10 : comme supabase.js (`kollisionsFehler`), la collision porte
            // l'état du serveur ET son heure d'écriture.
            const k = new Error("Kollision: " + key); k.kollision = true;
            if (r) k.serverStand = { value: r.value, version: r.version, updated_at: r.updated_at || null };
            throw k;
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
      // l'autre écrit APRÈS ce qui précède dans l'essai : son heure le dit
      tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1,
        updated_at: new Date(Date.now() + 1000).toISOString() });
    },
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

let U;
const laden = () => import("../lib/storage.js");
// 23.12.2026 : storage.js demande des modules à la volée ; vider le registre pendant qu'un tel import court laissait le chargement suivant sans fin (⑪, 20 s puis
// 120 s, jamais seul). On attend donc les imports en route ; aucune règle ne change.
afterEach(async () => { await vi.dynamicImportSettled(); vi.unstubAllGlobals(); vi.resetModules(); });

// ------------------------------------------------------------
//  SOURCE — les deux phrases fautives, lues a la source.
// ------------------------------------------------------------
describe("SPEICHER · SOURCE — ce que les deux fichiers disent vraiment", () => {
  // 03.09.2026 — REPARE. Le rejeu ne passe plus `true` : il passe l'attente de
  // version que la saisie portait depuis la coupure (`o[key].erw`). La regle de
  // `supabase.js`, elle, n'a pas bouge d'une lettre — c'est l'appelant qui la
  // satisfait desormais.
  it("① REPARE — le rejeu porte l'attente de version que `supabase.js` exige", () => {
    // La phrase exacte du rejeu (storage.js, `ausstandSenden`).
    expect(SPEICHER_SRC).toMatch(/await window\.storage\.set\(key,\s*o\[key\]\.json,\s*o\[key\]\.erw\)/);
    expect(SPEICHER_SRC, "et le `true` qui n'opposait rien a disparu")
      .not.toMatch(/await window\.storage\.set\(key,\s*o\[key\]\.json,\s*true\)/);
    // La regle, inchangee (supabase.js) : un objet, jamais un booleen.
    expect(SUPA_SRC).toMatch(/const kannCas\s*=\s*versionSpalteDa === true && erwartung && erwartung\.v != null && erwartung\.da/);
    // L'upsert inconditionnel existe toujours — il ne sert plus qu'aux entrees
    // sans version lue (cle neuve, ou file d'avant le 03.09).
    expect(SUPA_SRC).toMatch(/\.upsert\(\{ key, value, updated_at: jetzt \}\)/);
    // Et la version lue voyage bien AVEC la saisie mise en attente.
    expect(SPEICHER_SRC).toMatch(/erw:\{da:!!erwartung\.da,v:erwartung\.v==null\?null:erwartung\.v\}/);
    // 05.09.2026 · S50 — LA CLAUSE SE RESSERRE, ELLE NE SE DESARME PAS.
    // « Posee au moment de la mise en file, jamais relue apres » reste le mot
    // exact : `versionen.get(key)` est toujours la premiere source, et rien
    // n'est relu plus tard. Ce qui s'ajoute est un DEUXIEME souvenir pour le
    // cas que la garde du 03.09 ne couvrait pas — le demarrage a froid sans
    // reseau, ou aucune lecture n'a jamais rempli `versionen` : la version qui
    // DATE LE MIROIR sur lequel la saisie a ete composee. Sans elle, l'entree
    // de file partait sans attente, donc en upsert inconditionnel, et le rejeu
    // ecrasait le travail du bureau (mesure au tunnel de 5 h).
    expect(SPEICHER_SRC, "posee au moment de la mise en file, jamais relue apres")
      .toMatch(/const gemerkt=ausstandErwartungMerken\(key,versionen\.get\(key\)\|\|spiegelStandLesen\(key\)\)/);
    expect(SPEICHER_SRC, "et le souvenir du miroir n'est pose que par une lecture ou une ecriture ABOUTIE")
      .toMatch(/spiegelStandMerken\(key,versionen\.get\(key\)\)/);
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

  it("③ REPARE — le rejeu n'efface plus le taux enregistre pendant la coupure : il s'arrete et le dit", async () => {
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
    // Le 19 du bureau a ete accorde APRES la coupure : il ne peut pas
    // disparaitre sous une saisie plus vieille que lui, et surtout pas en
    // silence. C'est exactement ce que le compare-and-swap existe pour
    // empecher — la file le porte desormais (03.09 : `o[key].erw`).
    // 22.10.2026 (Proprietaire : « tout automatiquement, sans OK ») : la collision
    // ne RETIENT plus la saisie derrière un geste, elle se RÈGLE — et la règle
    // garde le principe de cet essai : la décision la plus RÉCENTE gagne. Le
    // 19 du bureau (08h30) est postérieur au 20 du tunnel (08h13) : il reste.
    expect(r.gesendet, "réglée sans geste").toBe(1);
    expect(r.zurueckgehalten, "plus rien n'est retenu").toBe(0);
    expect(S.ausstehendeSchreibungen(), "plus rien n'attend").toHaveLength(0);
    expect(U.lies(LOHN_KEY), "④ le taux du bureau survit").toEqual({ loehne: { "P-R01": 19 } });
    // Et la saisie du tunnel n'est pas jetée en silence : elle est gardée sur
    // l'appareil, nommée, et dite au Verlauf (storage.js, fin du fichier).
    const garde = S.ueberschriebeneWerte()[LOHN_KEY].at(-1);
    expect(garde.seite, "c'est TA saisie qui a cédé").toBe("meins");
    expect(JSON.parse(garde.json), "et elle est là, entière").toEqual({ loehne: { "P-R01": 20 } });
  });

  it("⑤ REPARE — le rejeu porte l'attente de version lue avant la coupure", async () => {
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
    // Et c'est bien la version LUE a 08h12, celle d'avant le tunnel.
    expect(envoi.erwartung, "la version d'avant la coupure, pas une fraiche")
      .toEqual({ da: true, v: 1 });
    // Personne n'a rien ecrit entre-temps : le CAS passe, la version monte d'un pas.
    expect(U.tisch.get(LOHN_KEY).version, "1 → 2").toBe(2);
    expect(U.lies(LOHN_KEY)).toEqual({ loehne: { "P-R01": 20 } });
  });
});

describe("SPEICHER · une valeur REFUSEE ne doit pas devenir la verite de l'ecran", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⑦ REPARE — apres une collision, la lecture tombee ne ressert plus la valeur rejetee", async () => {
    const S = await laden();
    U.saeen(LOHN_KEY, { loehne: { "P-R01": 18 } }, 1);
    await S.sGet(LOHN_KEY, null);                    // version 1
    U.andererSchreibt(LOHN_KEY, { loehne: { "P-R01": 19 } });  // l'autre passe a 19
    // Notre ecriture part avec la version 1 : le serveur la REFUSE.
    let refus = null;
    try { await S.sSet(LOHN_KEY, { loehne: { "P-R01": 20 } }); } catch (e) { refus = e; }
    expect(S.istKollision(refus), "le refus est bien une collision").toBe(true);
    // Le miroir, lui, n'a PAS ete touche par le refus (storage.js le fait
    // expres). Mais `MEM[key]` etait pose AVANT le reseau et n'etait jamais
    // defait — et `sGet` sert `MEM` avant le miroir des que la lecture tombe.
    // 03.09 : le refus REND `MEM` a ce qu'il etait (`memZurueck`), et la
    // lecture tombee retombe sur le miroir — le dernier etat que le SERVEUR
    // nous a servi, 18. Le 19 du bureau n'est lisible qu'a la premiere lecture
    // qui repasse : hors ligne, personne au monde ne peut le connaitre, et le
    // banc ne demande pas a l'app de le deviner.
    U.zustand.offline = true;                        // le reseau tombe
    const gelesen = await S.sGet(LOHN_KEY, null);
    expect(gelesen, "⑧ l'ecran ne montre jamais un taux que le serveur a rejete")
      .not.toEqual({ loehne: { "P-R01": 20 } });
    expect(gelesen, "il montre le dernier taux que le serveur lui a servi")
      .toEqual({ loehne: { "P-R01": 18 } });
  });
});

describe("SPEICHER · mode LOKAL — une ecriture qui n'ecrit rien doit le dire", () => {
  beforeEach(() => {
    U = welt({ quotaVoll: true });
    vi.stubGlobal("window", { addEventListener: () => {} });   // pas de magasin d'equipe
    vi.resetModules();
  });

  it("⑨ REPARE — localStorage plein : `sSet` l'ANNONCE, au lieu de se terminer comme si de rien n'etait", async () => {
    const S = await laden();
    let gemeldet = null;
    try { await S.sSet("state:lohn", [{ id: "L1", betrag: 1234.5 }]); }
    catch (e) { gemeldet = e; }
    // Mesure du second fait, pour le proces-verbal, INCHANGEE au 03.09 : la
    // relecture rend le fallback — `sGet` en mode local ne consulte jamais
    // `MEM` quand `localStorage.getItem` repond. C'est la verite du disque, et
    // c'est justement pourquoi l'ecriture doit se plaindre : personne d'autre
    // ne le dira. (Servir `MEM` ici afficherait un chiffre qui n'existe nulle
    // part — le mensonge que ce fichier combat depuis le P8.)
    const gelesen = await S.sGet("state:lohn", null);
    expect(gelesen, "la relecture ne rend rien").toBeNull();
    expect(gemeldet, "⑩ l'ecriture perdue est ANNONCEE a l'appelant").toBeInstanceOf(Error);
  });
});

describe("SPEICHER · la file promise au rechargement", () => {
  beforeEach(() => { U = welt({ quotaVoll: true }); vi.resetModules(); });

  it("⑪ REPARE — quota plein : ce qu'aucun rechargement ne retrouvera est DIT, a la file comme a l'appelant", async () => {
    const S = await laden();
    U.zustand.offline = true;
    let gemeldet = null;
    try { await S.sSet("state:tankbelegzuordnung", { B1: "F1" }); } catch (e) { gemeldet = e; }
    const offen = S.ausstehendeSchreibungen();
    expect(offen.length, "la file annonce une saisie en attente").toBe(1);
    // `ausstandSchreiben` avalait l'echec du quota : rien sur le disque, et le
    // bandeau comptait quand meme. Le disque, lui, reste plein — aucun code ne
    // peut y ecrire (chaque `setItem` jette ici) ; ce qui change au 03.09,
    // c'est que plus personne ne fait semblant.
    expect(U.lager.get("ausstand:schreiben"), "le disque n'a rien pris, et n'a rien a prendre")
      .toBeFalsy();
    expect(offen[0].nurImSpeicher, "⑫ la file dit qu'aucun rechargement ne la retrouvera").toBe(true);
    expect(gemeldet, "et l'appelant l'apprend, comme pour un binaire (n°416)").toBeInstanceOf(Error);
  });
});

// ------------------------------------------------------------
//  CE QUI EST SAIN — mesure aussi, et elle protege.
// ------------------------------------------------------------
describe("SPEICHER · SAIN — ce que le banc a verifie et trouve juste", () => {
  // ============================================================
  //  07.10.2026 — LE CHARGEMENT SE PAIE AVANT LA MONTRE.
  //
  //  `vi.resetModules()` fait recharger A FROID tout le graphe de
  //  `backup.js`. Tant que ce chargement vivait DANS le cas, la montre
  //  comptait l import et pas la regle : la limite est passee de 5 a 20,
  //  puis a 60 secondes, et au 07.10 elle a saute encore. Un seuil qu on
  //  releve a chaque fois finit par ne plus rien interdire, et il ne dit
  //  meme plus de quoi il parle : du chargement, ou de la regle.
  //
  //  Les deux chargements se font donc ICI, dans le crochet, qui tient sa
  //  propre montre. Le cas ne mesure plus que ce qu il affirme : qu un
  //  Werksreset lance hors ligne avorte AVANT de vider quoi que ce soit.
  // ============================================================
  let S = null;
  let B = null;
  beforeEach(async () => {
    U = welt(); vi.resetModules();
    S = await laden();
    B = await import("../lib/backup.js");
  }, 120000);

  it("⒜ un Werksreset lance HORS LIGNE avorte AVANT de vider quoi que ce soit", async () => {
    U.saeen("state:antraege", [{ id: "A1" }], 1);
    await S.sGet("state:antraege", null);
    U.zustand.offline = true;
    // La photo automatique va dans `backup:` — exclue de la file et du
    // miroir : elle ne peut pas attendre, donc elle jette (l.295).
    await expect(B.dashboardsZuruecksetzen({ rolle: "master",  wer: "Admin", grund: "Jahreswechsel" }))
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

  it("⑬ REPARE — « dit une fois » tient : un cycle de reconnexion ne parle plus a chaque tour", () => {
    const lesen = kanalStatusLeser("app_state_rt", melder);
    lesen("SUBSCRIBED");
    // Phoenix rejoue son join toutes les dix a vingt secondes ; le serveur le
    // refuse, le socket se ferme, il recommence. Trois tours, comme les trois
    // `phx_reply {"status":"error"}` releves le 26.08.
    for (let i = 0; i < 3; i++) { lesen("CHANNEL_ERROR"); lesen("CLOSED"); }
    expect(kanalZustand("app_state_rt").status, "l'etat est bien suivi").toBe("CLOSED");
    // La regle ecrite l.116-121 : « une ligne par tour noierait la console —
    // le meme defaut que les 232 deconnexions du n°339 ». Mesure d'origine :
    // trois tours = six lignes. 03.09 : le refus se dit une fois, la fermeture
    // une fois, les tours suivants se comptent sans parler.
    expect(zeilen.length, "⑭ un seul fait, une seule ligne").toBeLessThanOrEqual(2);
    expect(zeilen.map((z) => z.stufe), "le refus d'abord, la fermeture ensuite")
      .toEqual(["fehler", "warnung"]);
    // Et le trou refermé rouvre le carnet : le tour suivant se redit.
    lesen("SUBSCRIBED");
    zeilen.length = 0;
    lesen("CHANNEL_ERROR");
    expect(zeilen.length, "un NOUVEAU trou se dit, lui").toBe(1);
  });

  it("⑮ REPARE — un demontage suivi d'un refus ne rend plus muette la fermeture qui suit", () => {
    const lesen = kanalStatusLeser("app_state_rt", melder);
    lesen("SUBSCRIBED");
    kanalAbsichtlichSchliessen("app_state_rt");   // demontage React : le CLOSED attendu
    lesen("CHANNEL_ERROR");                       // ...mais c'est un REFUS qui arrive d'abord
    // 03.09 : ce qu'on avait demande, c'est une FERMETURE. Tout autre fait
    // annule l'attente — le drapeau ne se reporte plus sur le tour d'apres.
    expect(kanalZustand("app_state_rt").absichtlich, "le refus consomme l'attente").toBe(false);
    zeilen.length = 0;
    lesen("CLOSED");                              // fermeture reelle, que personne n'a demandee
    expect(zeilen.length, "⑯ une fermeture non voulue se dit toujours").toBe(1);
    expect(zeilen[0].stufe).toBe("warnung");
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
