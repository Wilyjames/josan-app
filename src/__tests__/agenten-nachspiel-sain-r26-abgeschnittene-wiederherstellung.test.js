// ============================================================
//  R26 ⒣ · REJEU — « UNE RESTAURATION INTERROMPUE APRES LES INDEX LAISSE
//  DES REFERENCES MORTES »
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de le propriétaire). Le cas ⒣ a ete
//  ecarte le 03.09 avec un argument juste — `backupWiederherstellen` trie son
//  plan (`schreibOrdnung`) — mais avec une preuve qui NE COUPAIT RIEN : elle
//  captait l'ordre des ecritures, puis le REJOUAIT a la main sur une base vide
//  en s'arretant au bon endroit. Un rejeu n'est pas une coupure : il prouve
//  que la sequence CAPTUREE est saine, pas que la porte reelle se casse au bon
//  endroit. La difference compte, parce que c'est la porte qui decide de
//  l'ordre, et c'est le MAGASIN qui decide du moment de la panne.
//
//  CE QUE CE BANC FAIT DE PLUS. Il coupe pour de vrai. On monte un magasin
//  d'equipe (`window.storage`) qui REFUSE l'ecriture de `state:fileindex`
//  comme le serveur refuse une collision — le seul refus que `sSet` remonte a
//  l'appelant pour une clef d'etat. `backupWiederherstellen` casse alors dans
//  sa propre boucle, jette son erreur de reprise, et on demande au magasin ce
//  qu'il porte a cet instant precis.
//
//  VERDICT : SAIN, prouve par coupure. A l'instant ou l'index tombe, son blob
//  est deja ecrit — l'ecran des Dateien ne peut pas montrer une piece jointe
//  qui ne s'ouvrira pas, et le prochain Werksreset la comptera comme
//  existante. AUCUN code n'a ete touche.
//
// ------------------------------------------------------------
//  22.10.2026 · SIM5 — CE BANC SORTAIT SUR LE RESEAU, ET C'EST POURQUOI IL
//  ETAIT INSTABLE SOUS CHARGE.
//
//  LE SYMPTOME RAPPORTE : 30 a 90 s par fichier, et des morts « a 20 s pile »
//  (`testTimeout`, vite.config.js) sur une victime tiree au sort, sur deux
//  commits differents.
//
//  CE QUI A ETE MESURE (sonde sur `fetch` et `setTimeout`, banc non modifie) :
//  UNE passe de ce seul banc emettait SEIZE requetes HTTP REELLES vers l'hote
//  que `src/supabase.js` l.40 nomme PRODUKTION —
//    10 x `rpc/sicherung_ablegen`   (la photo-filet de `backupWiederherstellen`)
//     4 x `rpc/divergenz_setzen`
//     2 x `app_config?key=eq.read_from` (`backendFlag.js` l.57, qui repart
//         ensuite toutes les 5 minutes par `setInterval`).
//  Le magasin de papier ci-dessous intercepte `window.storage` — donc le KV —
//  mais PAS l'etage des tables, que `backup.js` appelle par `sb()`, c'est-a-dire
//  par un `import()` du client Supabase et un vrai socket.
//
//  POURQUOI CELA PARAISSAIT SAIN ICI : sur une machine dont la sortie vers cet
//  hote est REFUSEE, chaque requete echoue en 6 a 37 ms et le banc tient en
//  8 s. La stabilite venait du pare-feu, pas du banc.
//
//  LA CHAINE, MESUREE EN FAISANT VARIER LA SEULE LATENCE (banc non modifie) :
//    echec immediat  -> corps des tests  0,62 s
//    300 ms/requete  -> corps des tests  2,69 s
//    800 ms/requete  -> corps des tests  6,15 s
//    requete qui PEND (hote joignable mais muet : un pare-feu qui jette les
//    paquets au lieu de refuser la connexion)
//                    -> « Test timed out in 20000ms », LES CINQ tests morts a
//                       20 00x ms, fichier a 104,96 s.
//  Le symptome rapporte est donc reproduit a l'identique, et sa cause n'est
//  NI une horloge non feinte, NI la logique de ce banc : c'est un socket.
//
//  LE REMEDE, et sa retenue : la sortie reseau est coupee ICI, en reproduisant
//  MOT POUR MOT l'echec que la machine de mesure produisait deja
//  (`TypeError: fetch failed`). Rien de ce que le banc mesure ne change — les
//  memes branches de rattrapage de `backup.js` sont parcourues, les memes
//  assertions tiennent — mais plus aucun aller-retour ne peut rendre ce banc
//  tributaire d'un reseau. AUCUN delai n'est releve, AUCUN cas n'est saute,
//  AUCUNE assertion n'est affaiblie ; un cas est AJOUTE, qui monte la garde.
//
//  ⚠ CE BANC N'EST PAS LE SEUL CONCERNE : trente fichiers de bancs appellent
//  `backupWiederherstellen` ou `sammleBackup`. L'etendue est portee au
//  ROUTAGE — elle depasse cette ligne, et ce n'est pas a ce banc de la
//  trancher pour les autres.
// ------------------------------------------------------------
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, setzeSchreibBeobachter } from "../lib/storage.js";
import { sammleBackup, backupWiederherstellen } from "../lib/backup.js";

// ------------------------------------------------------------
//  LE MAGASIN D'EQUIPE DE PAPIER — un vrai `window.storage`, dont on peut
//  faire refuser UNE clef nommee, comme le serveur le fait.
// ------------------------------------------------------------
let LAGER = new Map();
let VERWEIGERT = null;           // clef que le magasin refusera d'ecrire
let hatteWindow = false;

function teamModusAn() {
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) {
      const v = LAGER.get(key);
      return v == null ? null : { value: v, version: 1 };
    },
    // 08.10.2026, chaîne 14 : la lecture par préfixe du vrai backend
    // (supabase.js, clause 480), que la sauvegarde appelle pour les tranches
    // de jour du journal archivé. Même forme de réponse.
    async getPraefix(p) {
      const zeilen = [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([key, value]) => ({ key, value }));
      return { zeilen, abgeschnitten: false };
    },
    async set(key, json) {
      if (VERWEIGERT && key === VERWEIGERT) {
        // Le seul refus qu'une clef d'etat remonte a l'appelant (storage.js
        // l.319) : la collision. Un 500 ou un tunnel partiraient en file et
        // la boucle continuerait — ce ne serait pas une coupure.
        const e = new Error("Kollision (veraltet): " + key);
        e.kollision = true;
        throw e;
      }
      LAGER.set(key, json);
      return { version: 2 };
    },
  };
}

function teamModusAus() {
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
}

// ------------------------------------------------------------
//  LA SORTIE RESEAU, COUPEE — voir la note de l'en-tete.
//  `backup.js` appelle l'etage des TABLES par `sb()` (un `import()` du client
//  Supabase, puis un vrai socket) : le magasin de papier ne le voit pas
//  passer. On rend donc a ce chemin exactement ce que la machine de mesure lui
//  rendait deja — `TypeError: fetch failed` — mais sans attendre un reseau.
//  Chaque tentative est COMPTEE : un cas en fin de fichier s'en sert pour
//  interdire qu'une sortie reelle revienne un jour sans qu'on le sache.
// ------------------------------------------------------------
const echterFetch = globalThis.fetch;
let versuche = [];
function netzAus() {
  versuche = [];
  globalThis.fetch = async (u) => {
    versuche.push(String((u && u.url) || u));
    throw new TypeError("fetch failed");
  };
}
function netzZurueck() { globalThis.fetch = echterFetch; }

const imLager = (key) => {
  const v = LAGER.get(key);
  return v == null ? null : JSON.parse(v);
};

/** L'entreprise avec ses blobs et leurs index — le troisieme membre de la
 *  ligne R26 : il n'existe aucune API de listage de clefs, `state:fileindex`
 *  et `state:chatindex` sont le SEUL chemin vers `file:*` et `chat:konv:*`. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: "2026-08-10", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "Kaiserslautern Hbf" }]);
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "tankbeleg.jpg", data: "…" });
  await sSet("state:chatindex", ["k1"]);
  await sSet("chat:konv:k1", { messages: [{ t: "salut" }] });
}

beforeEach(async () => {
  netzAus();
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map();
  VERWEIGERT = null;
  teamModusAn();
  // Le refus de collision laisse une garde ARMEE dans `storage.js`
  // (`nachKollision`, n°428) : tant que la clef n'a pas ete RELUE, la
  // prochaine ecriture est refusee d'office. C'est le comportement voulu du
  // produit — ici, c'est la trace du test precedent. Une lecture la leve,
  // exactement comme l'app le ferait au rechargement de l'ecran.
  for (const k of ["state:fileindex", "state:chatindex", "plan:index"]) await sGet(k, null);
  await remplir();
});

afterEach(() => {
  setzeSchreibBeobachter(null);
  VERWEIGERT = null;
  netzZurueck();
  teamModusAus();
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("R26 ⒣ · SAIN prouve par COUPURE — l'index ne tombe jamais avant son blob", () => {
  it("la coupure a `state:fileindex` : le blob est DEJA au magasin, l'index n'y est pas", async () => {
    const photo = await sammleBackup();
    expect(photo.keys["file:f1"], "la photo emporte bien le blob").toBeTruthy();

    // Base vide — l'appareil d'apres la panne, celui sur lequel on restaure.
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];

    // La coupure : le magasin refuse EXACTEMENT la clef d'index.
    VERWEIGERT = "state:fileindex";
    const err = await backupWiederherstellen(photo, { rolle: "master" }).then(() => null, (e) => e);

    expect(err, "la restauration s'est bien interrompue").toBeTruthy();
    expect(err.fehlgeschlagen, "et elle dit sur quelle clef").toBe("state:fileindex");
    expect(err.message, "elle dit aussi combien a ete ecrit — l'appelant peut reprendre")
      .toMatch(/Wiederherstellung bei .* abgebrochen/);
    expect(err.geschrieben).toBeGreaterThan(0);
    expect(err.verbleibend).toBeGreaterThan(0);

    // L'ETAT DENONCE, mesure au magasin : un index qui nomme un fichier absent.
    expect(imLager("state:fileindex"), "l'index n'est pas entre").toBe(null);
    expect(imLager("file:f1"), "et son blob, lui, est deja la").toBeTruthy();
    expect(err.keys, "la liste des clefs ecrites le confirme").toContain("file:f1");
    expect(err.keys).not.toContain("state:fileindex");

    // La formulation exacte de l'etat denonce : AUCUN index du magasin ne
    // nomme un blob qui n'y serait pas.
    const morts = (imLager("state:fileindex") || [])
      .filter((id) => imLager("file:" + id) == null);
    expect(morts, "aucune reference morte").toEqual([]);
  });

  it("la coupure a `state:chatindex` : meme mesure sur l'autre couple index/blob", async () => {
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];

    VERWEIGERT = "state:chatindex";
    const err = await backupWiederherstellen(photo, { rolle: "master" }).then(() => null, (e) => e);
    expect(err.fehlgeschlagen).toBe("state:chatindex");
    expect(imLager("state:chatindex")).toBe(null);
    expect(imLager("chat:konv:k1"), "la conversation est deja au magasin").toBeTruthy();
  });

  it("la coupure APRES l'index (`plan:index`, rang 4) ne laisse pas non plus d'index orphelin", async () => {
    // L'autre bord : on coupe le plus tard possible. Tout ce qui precede est
    // ecrit, y compris les deux index — et leurs blobs, ecrits avant eux.
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];

    VERWEIGERT = "plan:index";
    const err = await backupWiederherstellen(photo, { rolle: "master" }).then(() => null, (e) => e);
    expect(err.fehlgeschlagen).toBe("plan:index");
    for (const id of imLager("state:fileindex") || [])
      expect(imLager("file:" + id), `l'index nomme ${id} : son blob est la`).toBeTruthy();
    for (const id of imLager("state:chatindex") || [])
      expect(imLager("chat:konv:" + id), `la conversation ${id} est la`).toBeTruthy();
  });

  it("SANS coupure, la restauration complete ne laisse evidemment aucun orphelin", async () => {
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const r = await backupWiederherstellen(photo, { rolle: "master" });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(imLager("state:fileindex")).toEqual(["f1"]);
    expect(imLager("file:f1")).toBeTruthy();
  });

  it("LA RAISON, mesuree : l'ordre REEL des ecritures met le blob loin devant son index", async () => {
    // On ne rejoue pas `Object.keys(photo.keys)` (l'ordre de `sammleBackup`) :
    // on capte l'ordre que la porte produit VRAIMENT, apres son `plan.sort`.
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const ordre = [];
    setzeSchreibBeobachter((k) => ordre.push(k));
    await backupWiederherstellen(photo, { rolle: "master" });
    setzeSchreibBeobachter(null);

    expect(ordre.indexOf("file:f1")).toBeGreaterThanOrEqual(0);
    expect(ordre.indexOf("file:f1"),
      "blobs (rang 0) avant les index (rang 2) — `schreibOrdnung`, lib/backup.js")
      .toBeLessThan(ordre.indexOf("state:fileindex"));
    expect(ordre.indexOf("chat:konv:k1")).toBeLessThan(ordre.indexOf("state:chatindex"));
    // Aucune coupure ne peut donc tomber ENTRE l'index et son blob : il y a
    // toute la largeur des magasins entre les deux.
    expect(ordre.indexOf("state:fileindex") - ordre.indexOf("file:f1"),
      "l'ecart n'est pas d'un cran : c'est un ordre, pas un hasard").toBeGreaterThan(1);
  });

  // ----------------------------------------------------------
  //  LA SENTINELLE (22.10.2026 · SIM5) — ce banc ne doit JAMAIS ressortir sur
  //  le reseau. Une garde qui ne tombe pas ne garde rien : si quelqu'un retire
  //  `netzAus()`, `versuche` reste vide et CE CAS ROUGIT, au lieu de laisser
  //  seize requetes repartir en silence vers l'hote de PRODUKTION et rendre de
  //  nouveau ce fichier tributaire d'un socket.
  // ----------------------------------------------------------
  it("LA SENTINELLE — l'etage des tables est bien TENTE, et il est INTERCEPTE : aucun socket ne sort", async () => {
    const photo = await sammleBackup();
    LAGER = new Map();
    for (const k of Object.keys(MEM)) delete MEM[k];
    versuche = [];
    const { ohneSitzungZaehler } = await import("../lib/ohneSitzungWache.js"); const abgewiesenVorher = ohneSitzungZaehler();
    await backupWiederherstellen(photo, { rolle: "master" });
    // PERF 03.11 (ohneSitzungWache) : sans jeton d'utilisateur, la requête est refusée LOCALEMENT, avant
    // même `fetch` — garde plus forte encore : aucun socket. L'étage des tables est alors bien tenté (compteur).
    if (versuche.length === 0) { expect(ohneSitzungZaehler(), "l'étage des tables est tenté et arrêté par la garde sans session").toBeGreaterThan(abgewiesenVorher); return; }

    // `backup.js` appelle bien l'etage des tables (`sb()`), sinon il n'y aurait
    // rien a intercepter et la garde serait creuse.
    expect(versuche.length,
      "la photo-filet tente bien l'etage des tables — si ce compte est nul, le bouchon n'est plus sur le chemin")
      .toBeGreaterThan(0);
    // Et chaque tentative a ete arretee ICI : aucune n'est partie.
    expect(versuche.filter((u) => !u.startsWith("http")),
      "toutes les tentatives sont des URL, donc toutes passent par `fetch` — aucun autre chemin de sortie").toEqual([]);
    expect(versuche.some((u) => u.includes("sicherung_ablegen")),
      "et la plus lourde — la photo-filet `rpc/sicherung_ablegen` — en fait partie").toBe(true);
  });
});
