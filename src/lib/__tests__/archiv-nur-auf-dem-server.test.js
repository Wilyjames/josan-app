// ============================================================
//  24.09.2026 — L'ARCHIVE DU JOURNAL NE VIT QUE SUR LE SERVEUR.
//
//  MESURÉ SUR LE STAGING (Diagnose › System-Health, « Speicher 100 % ») : le
//  miroir local pesait 4,7 Mo à l'ouverture, dont 2,6 Mo pour la seule copie
//  de `state:eventlog_archiv`. Au-delà du quota (~5 Mo), `spiegel` échoue en
//  silence et ce sont les clés VIVANTES qui cessent d'être recopiées.
//
//  LE PIÈGE QUE CE BANC GARDE. Sortir l'archive du miroir change sa lecture
//  hors ligne : `sGet` rend alors le repli `[]`, et `logEreignis`, qui AJOUTE
//  le débordement à ce qu'il a lu, aurait réécrit des milliers d'entrées
//  réelles avec le seul débordement. D'où la seconde moitié du correctif :
//  l'archive ne se réécrit que sur une lecture fraîche (`frischGelesen`).
//
//  KETTE : vrais storage.js et verlauf.js, un faux serveur à versions (la
//  même forme que les bancs S97), un faux localStorage, un réseau qu'on coupe
//  clé par clé — la lecture seule (`lectureCoupee`) ou tout (`coupees`).
//  Témoin positif : `state:eventlog`, lui, reste recopié.
//
//  Modules RECHARGÉS à chaque test : la file hors ligne vit en mémoire du
//  module (`ausstandCache`), et une écriture coupée dans un test repartait
//  dans le suivant — mesuré au contre-essai, l'archive y valait 2 entrées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// ============================================================
//  08.10.2026 · clause 480 — MÊME DOCTRINE, SUR UNE CLEF QUI A CHANGÉ DE NOM.
//
//  L'archive ne vit plus dans UNE valeur réécrite à chaque acte (1,46 Mo en
//  production, mesuré le 08.10) : le débordement part dans la TRANCHE DU JOUR
//  de l'entrée (`state:eventlog_archiv_tag_<date>`, lib/verlauf.js). Ce que ce
//  banc garde reste vrai et reste gardé — pas de copie locale, et jamais
//  d'écriture par-dessus un repli — mais la clef sur laquelle il faut couper
//  le réseau est désormais la TRANCHE, et non l'ancienne clef unique. Couper
//  l'ancienne ne prouverait plus rien : plus personne ne l'écrit, et c'est
//  justement ce qu'un témoin vérifie ici (elle doit rester INTACTE).
// ============================================================
const EVENTLOG_MAX = 500;   // lib/verlauf.js, fenêtre vive
const EVENTLOG_KEY = "state:eventlog", EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
// La date est celle que porte `eintraege()` plus bas : c'est l'horodatage de
// l'entrée qui nomme sa tranche, donc le banc la nomme de la même façon.
const TAG_PRAEFIX = "state:eventlog_archiv_tag_";
const TAG_KEY = TAG_PRAEFIX + "2026-10-07";
// ============================================================
//  25.10.2026 · SIM5 FILE-CLIENTE — ENCORE LA MÊME DOCTRINE, SUR UNE CLEF
//  QUI A ENCORE CHANGÉ DE NOM, ET POUR LA MÊME RAISON QU'EN 480.
//
//  Mesuré au staging (temps ⑤ bis, `sim5-kw45-deblocage@d0e6fd054`) : la
//  tranche du 25.10 pesait ~2,9 Mo et repartait ENTIÈRE à chaque débordement
//  — 129,2 Mo sur 133,0 Mo émis pour un seul geste. Le jour n'était donc pas
//  une borne. La tranche porte désormais aussi l'HEURE UTC de l'entrée
//  (`archivScheibeKey`, lib/verlauf.js).
//
//  CE QUE CE BANC GARDE N'A PAS BOUGÉ D'UN POUCE — pas de copie locale,
//  et JAMAIS d'écriture par-dessus un repli `[]`. Seule change la clef sur
//  laquelle il faut couper le réseau : couper le jour ne prouverait plus
//  rien, puisque ce n'est plus lui que l'archivage lit. C'est le même
//  déplacement que la clause 480 a fait subir à ce banc, et il est noté ici
//  pour la même raison : un banc qui coupe la mauvaise clef est un banc vert
//  qui ne garde plus rien.
// ============================================================
// `eintraege()` date ses entrées de 08 h : c'est leur horodatage qui nomme
// leur tranche, donc le banc la nomme de la même façon.
const TAG_SCHEIBE = TAG_KEY + "__08";

let alterWindow, alterLocal, daten, coupees, lectureCoupee, lokal;
let setDemo, sGet, frischGelesen, logEreignis;

beforeEach(async () => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); coupees = new Set(); lectureCoupee = new Set(); lokal = new Map();
  globalThis.localStorage = {
    // 08.10.2026 — `length` et `key()` : depuis la clause 480, le nettoyage du
    // miroir balaie AUSSI les tranches, et il les cherche en parcourant le
    // disque. Sans ces deux-là, la doublure ne jouait pas ce parcours.
    get length() { return lokal.size; },
    key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null),
    setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  globalThis.window = {
    storage: {
      async get(key) {
        if (coupees.has(key) || lectureCoupee.has(key)) throw new Error("Failed to fetch");
        const r = daten.get(key); return r ? { value: r.value, version: r.version } : null;
      },
      async set(key, value, erwartet) {
        if (coupees.has(key)) throw new Error("Failed to fetch");
        const r = daten.get(key); const jetzt = r ? r.version : null;
        if (erwartet && erwartet.v !== jetzt) { const e = new Error("Kollision: " + key); e.kollision = true; throw e; }
        const version = (jetzt || 0) + 1;
        daten.set(key, { value, version });
        return { version };
      },
      // 08.10.2026 · clause 480 — la porte par préfixe (supabase.js), que la
      // lecture de l'archive et le compteur du seuil empruntent désormais.
      async getPraefix(praefix) {
        if (coupees.has(praefix) || lectureCoupee.has(praefix)) throw new Error("Failed to fetch");
        const zeilen = [...daten.entries()]
          .filter(([k]) => k.startsWith(praefix))
          .map(([k, r]) => ({ key: k, value: r.value }))
          .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
        return { zeilen, abgeschnitten: false };
      },
    },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    localStorage: globalThis.localStorage,
  };
  vi.resetModules();
  const storage = await import("../storage.js");
  ({ setDemo, sGet, frischGelesen } = storage);
  ({ logEreignis } = await import("../verlauf.js"));
  setDemo(false);
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 7 });
const lire = (key) => JSON.parse(daten.get(key).value);
const eintraege = (n, von = 0) => Array.from({ length: n }, (_, i) => ({ id: "e" + (von + i), aktion: "probe", ts: "2026-10-07T08:00:00.000Z" }));
// ============================================================
//  12.10.2026 · n°484 — LA FENÊTRE VIVE, ELLE AUSSI, EST EN TRANCHES DE JOUR.
//
//  Même remède que la clause 480, sur l'autre moitié du constat VT2609 n°28 :
//  `state:eventlog` portait cinq cents entrées dans UNE valeur et `sSet`
//  envoie la valeur entière au serveur, donc 250 Ko par acte. Elle est
//  désormais la tranche du JOUR EN COURS, et les jours précédents de la
//  fenêtre vivent dans `state:eventlog_tag_<date>`.
//
//  CE QUE CE BANC GARDE NE CHANGE PAS D'UN POUCE : pas de copie locale de
//  l'archive, et jamais d'écriture par-dessus un repli. Mais « ce que la
//  fenêtre garde » ne se compte plus sur UNE clef : il se compte sur la
//  FAMILLE, exactement comme l'archive depuis le 08.10.
// ============================================================
const LIVE_PRAEFIX = "state:eventlog_tag_";
/** Tout ce que la fenêtre vive porte : la tranche du jour et celles d'avant. */
const fensterGesamt = () => {
  let n = daten.has(EVENTLOG_KEY) ? JSON.parse(daten.get(EVENTLOG_KEY).value).length : 0;
  for (const [k, v] of daten) if (k.startsWith(LIVE_PRAEFIX)) n += JSON.parse(v.value).length;
  return n;
};

describe("le miroir local", () => {
  it("l'archive n'y est plus recopiée, et une vieille copie est effacée à la lecture suivante", async () => {
    lokal.set("spiegel:" + EVENTLOG_ARCHIV_KEY, JSON.stringify(eintraege(3)));
    serveur(EVENTLOG_ARCHIV_KEY, eintraege(3));
    const a = await sGet(EVENTLOG_ARCHIV_KEY, []);
    expect(a).toHaveLength(3);
    expect(lokal.has("spiegel:" + EVENTLOG_ARCHIV_KEY), "la copie de 2,6 Mo est partie").toBe(false);
  });

  it("la vieille copie part à la première lecture de N'IMPORTE QUELLE clé, sans attendre l'archive", async () => {
    // Mesuré au staging après la bascule du 24.09 : qui n'ouvre jamais
    // l'archive ne la relisait jamais, et gardait ses 2 589 k.
    lokal.set("spiegel:" + EVENTLOG_ARCHIV_KEY, JSON.stringify(eintraege(3)));
    lokal.set("spiegel:state:material", JSON.stringify({ a: 1 }));
    serveur("state:material", { a: 1 });
    await sGet("state:material", {});
    expect(lokal.has("spiegel:" + EVENTLOG_ARCHIV_KEY)).toBe(false);
    expect(lokal.has("spiegel:state:material"), "témoin : le reste du miroir ne bouge pas").toBe(true);
  });

  it("le seul import ne touche pas au disque (storage.js est importé partout)", async () => {
    lokal.set("spiegel:" + EVENTLOG_ARCHIV_KEY, JSON.stringify(eintraege(3)));
    vi.resetModules();
    await import("../storage.js");
    expect(lokal.has("spiegel:" + EVENTLOG_ARCHIV_KEY)).toBe(true);
  });

  it("témoin positif : le journal vivant, lui, reste recopié pour le hors ligne", async () => {
    serveur(EVENTLOG_KEY, eintraege(2));
    await sGet(EVENTLOG_KEY, []);
    expect(lokal.has("spiegel:" + EVENTLOG_KEY)).toBe(true);
  });

  it("hors ligne, l'archive rend le repli — jamais une vieille copie locale", async () => {
    lokal.set("spiegel:" + EVENTLOG_ARCHIV_KEY, JSON.stringify(eintraege(3)));
    coupees.add(EVENTLOG_ARCHIV_KEY);
    expect(await sGet(EVENTLOG_ARCHIV_KEY, [])).toEqual([]);
  });
});

describe("frischGelesen", () => {
  it("vrai après une lecture au serveur, faux après une lecture tombée hors ligne", async () => {
    serveur(EVENTLOG_ARCHIV_KEY, eintraege(1));
    await sGet(EVENTLOG_ARCHIV_KEY, []);
    expect(frischGelesen(EVENTLOG_ARCHIV_KEY)).toBe(true);
    coupees.add(EVENTLOG_ARCHIV_KEY);
    await sGet(EVENTLOG_ARCHIV_KEY, []);
    expect(frischGelesen(EVENTLOG_ARCHIV_KEY)).toBe(false);
  });

  it("en démo, la mémoire locale fait foi : vrai", () => {
    setDemo(true);
    expect(frischGelesen(EVENTLOG_ARCHIV_KEY)).toBe(true);
  });
});

describe("KETTE · logEreignis ne réécrit jamais l'archive sur un repli", () => {
  it("tranche illisible mais écriture ouverte : rien ne sort de la fenêtre vive", async () => {
    // Le cas qui détruisait : la lecture tombe (repli `[]`, plus de miroir),
    // l'écriture passe — sans version connue, donc sans condition. Depuis la
    // clause 480, la clef que l'archivage lit et réécrit est la TRANCHE DU
    // JOUR ; c'est donc elle qu'on coupe. Le danger n'a pas bougé d'un pouce :
    // écrire le débordement par-dessus un repli `[]` effacerait la journée.
    serveur(EVENTLOG_KEY, eintraege(EVENTLOG_MAX));
    serveur(TAG_SCHEIBE, eintraege(1200, 10000));
    lectureCoupee.add(TAG_SCHEIBE);
    await logEreignis({ aktion: "probe_neu", akteur: "Banc", domaene: "system" });
    expect(lire(TAG_SCHEIBE), "les 1 200 entrées réelles de la tranche sont toujours là")
      .toHaveLength(1200);
    // n°484 : la fenêtre garde tout — et « tout » se compte sur sa famille.
    expect(fensterGesamt(), "la fenêtre garde tout, débordement compris").toBe(EVENTLOG_MAX + 1);
  });

  it("tranche relue au serveur : le débordement la rejoint", async () => {
    serveur(EVENTLOG_KEY, eintraege(EVENTLOG_MAX));
    serveur(TAG_SCHEIBE, eintraege(1200, 10000));
    await logEreignis({ aktion: "probe_neu", akteur: "Banc", domaene: "system" });
    // n°484 : la fenêtre se vide par PAQUETS de cinquante (sans cela, la
    // tranche la plus ancienne se réécrirait à chaque acte, ce qui est le
    // défaut qu'on corrige). Ce qui sort part aux archives dans la même passe,
    // entrée par entrée, dans la tranche de son propre jour.
    expect(lire(TAG_SCHEIBE).length, "le paquet a rejoint la tranche de son heure")
      .toBeGreaterThan(1200);
    expect(fensterGesamt(), "et la fenêtre ne dépasse jamais sa borne").toBeLessThanOrEqual(EVENTLOG_MAX);
    expect(lire(TAG_SCHEIBE).length + fensterGesamt(), "rien ne tombe entre les deux")
      .toBe(1200 + EVENTLOG_MAX + 1);
  });

  it("témoin de la clause 480 : l'ancienne clef unique n'est PLUS JAMAIS écrite", async () => {
    // C'est le correctif lui-même. L'archive des temps anciens se lit encore
    // (banc `clause-480-schreiblast`), et elle ne bouge plus : à chaque acte,
    // c'est 1,46 Mo que la base ne reçoit plus.
    serveur(EVENTLOG_KEY, eintraege(EVENTLOG_MAX));
    serveur(EVENTLOG_ARCHIV_KEY, eintraege(1200, 10000));
    const version = daten.get(EVENTLOG_ARCHIV_KEY).version;
    await logEreignis({ aktion: "probe_neu", akteur: "Banc", domaene: "system" });
    expect(lire(EVENTLOG_ARCHIV_KEY), "intacte").toHaveLength(1200);
    expect(daten.get(EVENTLOG_ARCHIV_KEY).version, "et pas une écriture dessus").toBe(version);
    // n°484 : par paquets de cinquante, et dans la tranche du JOUR de l'entrée.
    expect(lire(TAG_SCHEIBE).length, "le débordement est allé dans la tranche de son heure")
      .toBeGreaterThan(1);
    // Et la tranche de JOUR nue n'est pas écrite non plus : seule l'heure l'est.
    expect(daten.has(TAG_KEY), "la tranche de jour nue reste hors jeu").toBe(false);
  });
});
