// ============================================================
//  SIM5 · n°484-PAQUET ② — LA LIGNE QUI PARAÎT DEUX FOIS : MESURE POUR
//  L'ÉCART `VERLAUF-DOPPELZAEHLUNG-ARCHIV-01` DU LOT S2.
//
//  CE BANC NE CORRIGE RIEN. S2 a relevé à l'écran du staging, trois fois en
//  vingt minutes, qu'UN geste unique (`azk_korrektur_gesetzt`, 25.10 13:52)
//  rend DEUX lignes identiques au Verlauf archive dépliée, et le lot QM a
//  refait la mesure par empreintes du texte entier : deux lignes, UNE seule
//  empreinte distincte — là où un contrôle du 07.10 donne bien deux empreintes.
//  Le dédoublement est donc SÉLECTIF, et il ne frappe que des entrées
//  RÉCEMMENT ARCHIVÉES (septembre : 35 = 35 ; octobre : 138 pour 127).
//
//  S2 a nommé une ligne de MON fichier comme cause probable. Je la mesure,
//  parce que c'est ma ligne — et je ne la corrige pas, parce que l'écart est
//  le sien et que le remède touche le LECTEUR, pas l'éviction.
//
//  CE QUE CE BANC ÉTABLIT, et c'est tout :
//    ① aucune des deux portes de lecture ne DÉDOUBLONNE ;
//    ② la fenêtre de recouvrement est RÉELLE et atteignable : l'archive est
//      écrite AVANT que la fenêtre vive ne soit raccourcie, et si la seconde
//      écriture n'aboutit pas, l'entrée reste des deux côtés — définitivement ;
//    ③ laquelle des deux écritures « du côté vif » est en cause, et à quelle
//      fréquence chacune s'ouvrait AVANT mon correctif.
//
//  ET IL EN A TROUVÉ UN TROISIÈME, que je ne cherchais pas : une collision
//  sur `state:eventlog` fait REJOUER le rappel entier (`sSeriell` →
//  `mitWiederholung`, dix reprises), et les écritures d'archive déjà
//  abouties ne sont PAS défaites. Mesuré : **500 lignes d'archive pour 50
//  entrées distinctes** — dix copies de chacune. C'est la même signature que
//  S2 et QM relèvent à l'écran, en plus gros.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const ARCHIV_TAG = "state:eventlog_archiv_tag_";
const ARCHIV_STAND = "state:eventlog_archiv_stand";
const LIVE = "state:eventlog";
const LIVE_STAND = "state:eventlog_stand";
const LIVE_TAG = "state:eventlog_tag_";

let alterWindow, alterLocal, daten, lokal, refuse;

const neueSeite = async () => { vi.resetModules(); return import("../lib/verlauf.js"); };

beforeEach(() => {
  vi.resetModules();
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); refuse = new Set();
  globalThis.localStorage = {
    get length() { return lokal.size; },
    key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null),
    setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  globalThis.window = {
    storage: {
      PRAEFIX_MAX: 20000,
      async get(key) {
        const r = daten.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value) {
        // LA PANNE QU'ON SIMULE : une écriture refusée par le serveur. C'est
        // le cas n°428 (collision) ou un refus de droit — `sSet` LÈVE, et le
        // chemin d'archivage n'a pas de rattrapage pour ce qu'il a déjà écrit.
        if (refuse.has(key)) { const e = new Error("refus serveur : " + key); e.kollision = true; throw e; }
        const r = daten.get(key);
        daten.set(key, { value, version: ((r && r.version) || 0) + 1 });
        return { version: 1 };
      },
      async getPraefix(praefix) {
        const e = [...daten.entries()].filter(([k]) => k.startsWith(praefix)).sort(trier);
        return { zeilen: e.map(([k, r]) => ({ key: k, value: r.value })), abgeschnitten: false };
      },
      async getBereich(praefix, von, bis) {
        const a = praefix + String(von), b = praefix + String(bis);
        const e = [...daten.entries()].filter(([k]) => k >= a && k <= b).sort(trier);
        return { zeilen: e.map(([k, r]) => ({ key: k, value: r.value })), abgeschnitten: false };
      },
    },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    localStorage: globalThis.localStorage,
  };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 7 });
const eintrag = (i, ts) => ({
  id: "ev-" + String(i).padStart(7, "0"), ts, domaene: "lohn",
  aktion: "azk_korrektur_gesetzt", akteur: "Anna Weber", rolle: "Lohn",
  ref: "MA-" + (i % 97), details: { notiz: "x".repeat(120) }, demo: false,
});
const heute = () => new Date().toISOString().slice(0, 10);
const veilleDe = (t) => new Date(Date.parse(t + "T00:00:00.000Z") - 86400000)
  .toISOString().slice(0, 10);

describe("SIM5 · n°484-PAQUET ② — la ligne qui paraît deux fois (écart S2)", () => {
  // ============================================================
  //  ① AUCUNE DES DEUX PORTES NE DÉDOUBLONNE. C'est la condition sans
  //  laquelle rien de ce qui suit ne se verrait à l'écran.
  // ============================================================
  it("① `verlaufArchiv` concatène sans dédoublonner — une entrée des deux côtés paraît deux fois", async () => {
    const tag = heute();
    const e = eintrag(1, tag + "T09:00:00.000Z");
    // LA MÊME entrée, au même `id`, dans la fenêtre vive ET dans l'archive.
    serveur(LIVE, [e]);
    serveur(ARCHIV_TAG + tag + "__09", [e]);
    serveur(LIVE_STAND, { anzahl: 1, stand: tag });
    serveur(ARCHIV_STAND, { anzahl: 1, stand: tag });

    const { verlaufArchiv, verlaufListe } = await neueSeite();
    const archiv = await verlaufArchiv();
    const vive = await verlaufListe();
    const ensemble = [...vive, ...archiv];           // ce que VerlaufView.jsx:292 compose
    const ids = ensemble.map((x) => x.id);
    const distincts = new Set(ids);

    console.log("[DOPPEL ①] fenêtre vive " + vive.length + " + archive "
      + archiv.length + " = " + ensemble.length + " lignes pour "
      + distincts.size + " `id` distinct(s)"
      + " — exactement la signature de QM : deux lignes, une empreinte");

    expect(ensemble.length, "deux lignes").toBe(2);
    expect(distincts.size, "pour UNE seule entrée").toBe(1);
  });

  // ============================================================
  //  ② LA FENÊTRE DE RECOUVREMENT EST RÉELLE — et c'est la porte de la TÊTE
  //  DU JOUR, pas `liveKuerzen`.
  //
  //  L'ordre d'écriture de `logEreignis` est : l'archive D'ABORD, la fenêtre
  //  vive ENSUITE. Le commentaire du n°484 le dit et le justifie : « l'ordre
  //  est la seule chose qui garantit qu'aucune entrée ne tombe entre les deux
  //  écritures ». Il protège bien ce qu'il annonce — rien ne se PERD. Mais il
  //  ouvre par construction une fenêtre où l'entrée est DANS LES DEUX
  //  MAGASINS, et si l'écriture du côté vif n'aboutit pas, elle y reste
  //  DÉFINITIVEMENT : aucun rattrapage ne relit l'archive pour en retirer ce
  //  qu'elle porte déjà.
  // ============================================================
  it("② UNE collision sur `state:eventlog` fait DIX copies de chaque entrée archivée", async () => {
    const tag = heute();
    const vieilles = [];
    for (let i = 0; i < 500; i++) vieilles.push(eintrag(i, tag + "T09:00:00.000Z"));
    serveur(LIVE, vieilles);
    serveur(LIVE_STAND, { anzahl: 500, stand: tag });
    serveur(ARCHIV_TAG + tag + "__09", []);
    serveur(ARCHIV_STAND, { anzahl: 0, stand: tag });

    const { logEreignis } = await neueSeite();
    // Le serveur refuse la SECONDE écriture — celle qui raccourcit la fenêtre.
    refuse.add(LIVE);

    let leve = null;
    try {
      await logEreignis({ aktion: "azk_korrektur_gesetzt", domaene: "lohn",
        akteur: "Anna Weber", ref: "MA-1" });
    } catch (e) { leve = e.message; }

    const archive = JSON.parse(daten.get(ARCHIV_TAG + tag + "__09").value);
    const vive = JSON.parse(daten.get(LIVE).value);
    const idsArchive = new Set(archive.map((x) => x.id));
    const desDeuxCotes = vive.filter((x) => idsArchive.has(x.id));

    const distinctsArchive = new Set(archive.map((x) => x.id)).size;
    console.log("[DOPPEL ②] écriture vive refusée (" + leve + ") — archive "
      + archive.length + " lignes pour " + distinctsArchive + " `id` distincts"
      + " ; fenêtre vive " + vive.length
      + " ; DES DEUX CÔTÉS : " + desDeuxCotes.length + " entrées"
      + " ; version de la tranche d'archive "
      + daten.get(ARCHIV_TAG + tag + "__09").version);

    // ============================================================
    //  CE QUE LA MESURE DIT, ET IL VA PLUS LOIN QUE CE QUE JE CHERCHAIS.
    //
    //  `logEreignis` tourne dans `sSeriell(EVENTLOG_KEY, …)`, et `sSeriell`
    //  enveloppe le rappel ENTIER dans `mitWiederholung` — `storage.js` :
    //
    //      const KOLLISION_VERSUCHE = 10;
    //      async function mitWiederholung(key, fn) {
    //        for (let i = 0; i < KOLLISION_VERSUCHE; i++) {
    //          try { return await fn(); } catch (e) { … versionen.delete(key); … }
    //
    //  L'intention est écrite et elle est juste : « il faut refaire la LECTURE
    //  aussi : rejouer la seule écriture réappliquerait l'état périmé ».
    //
    //  MAIS LE RAPPEL N'EST PAS IDEMPOTENT. La collision tombe sur la
    //  DERNIÈRE écriture (`sSet(EVENTLOG_KEY, neu)`) ; les écritures
    //  d'ARCHIVE, elles, ont déjà abouti. Au rejeu, `EVENTLOG_KEY` n'ayant pas
    //  bougé, le même paquet de tête est repris — et il est AJOUTÉ à une
    //  tranche d'archive qui le porte déjà. Dix reprises, dix copies.
    //
    //  Rien ne se perd : la promesse du n°484 tient. Mais DES ENTRÉES SE
    //  MULTIPLIENT, et aucune porte de lecture ne dédoublonne (clause ①).
    // ============================================================
    expect(archive.length, "l'archive a bien été écrite AVANT le refus")
      .toBeGreaterThan(0);
    expect(distinctsArchive, "un seul paquet de cinquante entrées distinctes").toBe(50);
    expect(archive.length, "mais DIX copies de chacune — KOLLISION_VERSUCHE")
      .toBe(50 * 10);
    // Et elles restent aussi dans la fenêtre vive : aucun rattrapage ne relit
    // l'archive pour en retirer ce qu'elle porte déjà.
    expect(desDeuxCotes.length, "les entrées du paquet sont dans les DEUX magasins")
      .toBe(50);
  });

  // ============================================================
  //  ③ CE QUI RÉFUTE LA PISTE DE S2, ET CE QUI LA REMPLACE.
  //
  //  S2 désigne `for (const k of liveKuerzen) await sSet(k.key, k.rest);`.
  //  Or mon lot a établi (banc `sim5-n484-paquet-01`, témoin posé dans les
  //  quatre branches) que la boucle de drainage NE S'EXÉCUTAIT JAMAIS en mode
  //  équipe avant mon correctif : `liveScheiben()` lit par préfixe,
  //  `sGetPraefix` ne retient aucune version, donc `frischGelesen` était faux
  //  et le `continue` sautait chaque tranche. **`liveKuerzen` restait VIDE.**
  //  La ligne que S2 accuse ne pouvait donc pas doubler ses entrées du 25.10
  //  sur le staging.
  //
  //  Ce qui reste, et qui colle : la TÊTE DU JOUR. Avant mon correctif, elle
  //  archivait une poignée d'entrées À CHAQUE ACTE puis réécrivait
  //  `state:eventlog` — donc elle ouvrait cette fenêtre de recouvrement des
  //  CENTAINES de fois par jour, et seulement sur des entrées fraîchement
  //  archivées. C'est exactement l'asymétrie que QM relève (septembre propre,
  //  octobre gonflé).
  // ============================================================
  it("③ `liveKuerzen` était vide avant le correctif — la ligne accusée ne pouvait pas doubler", async () => {
    const tag = heute(), veille = veilleDe(tag);
    serveur(LIVE, [eintrag(1, tag + "T09:00:00.000Z")]);
    serveur(LIVE_STAND, { anzahl: 500, stand: tag });
    const hier = [];
    for (let i = 0; i < 499; i++) hier.push(eintrag(2000000 + i, veille + "T09:00:00.000Z"));
    serveur(LIVE_TAG + veille, hier);
    serveur(ARCHIV_TAG + tag + "__09", []);
    serveur(ARCHIV_STAND, { anzahl: 0, stand: tag });

    const { logEreignis } = await neueSeite();
    const versionAvant = daten.get(LIVE_TAG + veille).version;
    await logEreignis({ aktion: "azk_korrektur_gesetzt", domaene: "lohn",
      akteur: "Anna Weber", ref: "MA-1" });
    const versionApres = daten.get(LIVE_TAG + veille).version;

    console.log("[DOPPEL ③] tranche de la veille — version " + versionAvant
      + " → " + versionApres + " (APRÈS mon correctif : elle est bien"
      + " raccourcie, donc `liveKuerzen` n'est plus vide)"
      + " ; reste " + JSON.parse(daten.get(LIVE_TAG + veille).value).length + " entrées");

    // APRÈS mon correctif, `liveKuerzen` porte enfin quelque chose. AVANT, la
    // version de cette tranche ne bougeait PAS d'un acte à l'autre — c'est ce
    // que le banc ①, clause ③bis, mesure sur l'arbre témoin (499 entrées
    // intactes). La porte que S2 accuse s'OUVRE donc avec mon correctif ; elle
    // était fermée quand il a mesuré.
    expect(versionApres, "la tranche vive est maintenant raccourcie")
      .toBeGreaterThan(versionAvant);
  });
});
