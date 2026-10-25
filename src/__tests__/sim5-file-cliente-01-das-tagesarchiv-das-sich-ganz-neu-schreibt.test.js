// ============================================================
//  SIM5 · FILE-CLIENTE ① — L'ARCHIVE DU JOUR SE RÉÉCRIT ENTIÈRE POUR UNE
//  LIGNE, ET LE GESTE MÉTIER SE NOIE DERRIÈRE SES OCTETS.
//
//  CE QUE LA MESURE DIT, ET D'OÙ ELLE VIENT. Le lot KW45 a chronométré un
//  seul geste métier au staging (retrait d'une pièce de Personalakte,
//  `09-TEMPS5B-BLOQUE-OU-ATTEND.md`, branche `sim5-kw45-deblocage`) :
//
//    · le fil n'est PAS bloqué — battement réglé à 100 ms, 1 190 battements,
//      dérive médiane 0 ms, aucun au-delà de 500 ms. Sérialiser n'est pas le
//      coût ;
//    · le serveur n'est PAS lent — `state:verwaltung` servie en ~108 ms ;
//    · la requête métier n'est PAS lente — 219 610 octets, servie en 0,6 s ;
//    · ce qui reste est le VOLUME : 133,0 Mo de corps de requête pour UN
//      geste, 278 écritures, dont **129,2 Mo (97 %)** sur la seule clef
//      `state:eventlog_archiv_tag_2026-10-25`, réécrite 45 fois.
//      L'écriture utile pèse 0,16 % des octets émis, et elle part à t=126,2 s.
//
//  CE BANC NE REJOUE PAS CE CHRONOMÈTRE, et c'est voulu : une durée dépend
//  d'une machine, les OCTETS non. Il mesure donc la seule chose qui soit un
//  FAIT du code — combien d'octets `window.storage.set` reçoit pour UNE ligne
//  de journal, et sur quelle clef.
//
//  LE MÉCANISME, nommé à la ligne près. `logEreignis` (verlauf.js) fait sortir
//  de la fenêtre vive ce qui dépasse les cinq cents et l'envoie aux archives.
//  La clause 480 (08.10) a déjà tranché l'archive PAR JOUR — un vrai
//  correctif, et il tient. Mais la tranche d'UN jour n'a, elle, aucune borne :
//  elle enfle d'heure en heure, et le chemin d'écriture la relit puis la
//  RÉÉCRIT EN ENTIER à chaque débordement :
//
//      const t = await sGet(k, []);              // la journée entière
//      await sSet(k, [...gelesen.get(k), ...dazu]);   // la journée entière
//
//  Le correctif de la clause 480 s'arrête donc une marche trop haut : il a
//  borné l'archive par le jour, et le jour n'est pas une borne.
//
//  POURQUOI LA LATENCE EST SI DISPERSÉE (~20 s tôt · 111 s · 118 s · 127 s ·
//  135 s tard, n=5) : le coût d'une ligne est proportionnel à ce que la
//  journée a déjà accumulé. Tôt le matin, la tranche est petite ; le soir,
//  elle pèse des mégaoctets. ③ le mesure : c'est la même ligne, et elle coûte
//  le double quand la journée pèse le double.
//
//  CE QUE CE BANC NE DIT PAS. Il ne mesure ni durée, ni concurrence, ni le
//  serveur : la coordination les a mesurés ailleurs, et ce banc n'y ajoute
//  rien. Il ne touche pas non plus à la file par clef de `storage.js` — la
//  mesure du battement l'a mise hors de cause, et on ne corrige pas ce qu'on
//  n'a pas mesuré coupable.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const ARCHIV_TAG = "state:eventlog_archiv_tag_";
const ARCHIV_STAND = "state:eventlog_archiv_stand";
const LIVE = "state:eventlog";
const LIVE_STAND = "state:eventlog_stand";
const GESCHAEFT = "state:verwaltung";

let alterWindow, alterLocal, daten, lokal, geschrieben;

/** Tout ce qui PART : une ligne par appel à `window.storage.set`, avec le
 *  nombre d'octets du corps. C'est exactement ce que KW45 a compté sur le
 *  fil, et la seule grandeur que ce banc tient pour un fait. */
const octetsAuf = (key) => geschrieben.filter((z) => z.key === key)
  .reduce((s, z) => s + z.octets, 0);
const schreibungenAuf = (key) => geschrieben.filter((z) => z.key === key).length;
const octetsGesamt = () => geschrieben.reduce((s, z) => s + z.octets, 0);

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); geschrieben = [];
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
        geschrieben.push({ key, octets: String(value).length });
        const r = daten.get(key);
        const version = ((r && r.version) || 0) + 1;
        daten.set(key, { value, version });
        return { version };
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

/** Une entrée de Verlauf de taille réaliste. La production en mesure ~230
 *  octets ; `details.notiz` porte le complément pour y arriver sans inventer
 *  de champ qui n'existe pas. */
const eintrag = (i, ts) => ({
  id: "ev-" + String(i).padStart(7, "0"), ts, domaene: "personalakte",
  aktion: "dokument_entfernt", akteur: "Anna Weber", rolle: "Einsatzplanung",
  ref: "MA-" + (i % 97), details: { notiz: "x".repeat(120) }, demo: false,
});

/** Le jour que la fenêtre vive porte. Pris une fois par essai : l'entrée
 *  neuve est datée par l'horloge réelle, et on veut que les deux tombent le
 *  même jour (sinon c'est la ROTATION qu'on mesurerait, pas l'archivage). */
const heute = () => new Date().toISOString().slice(0, 10);

/** Le monde du staging, au milieu d'une journée : la fenêtre vive PLEINE
 *  (cinq cents, sa borne), et l'archive du jour déjà grosse de `anzahl`
 *  entrées. Rien d'autre — pas de tranches de jours passés, pas d'ancienne
 *  clef unique : on isole le chemin qu'on accuse. */
function saat(anzahl, tag = heute()) {
  const archiv = [];
  for (let i = 0; i < anzahl; i++) archiv.push(eintrag(i, tag + "T08:00:00.000Z"));
  serveur(ARCHIV_TAG + tag, archiv);
  serveur(ARCHIV_STAND, { anzahl, stand: tag + "T08:00:00.000Z" });
  const live = [];
  for (let i = 0; i < 500; i++) live.push(eintrag(1000000 + i, tag + "T09:00:00.000Z"));
  serveur(LIVE, live);
  serveur(LIVE_STAND, { anzahl: 500, stand: tag + "T09:00:00.000Z" });
  return { tag, archivOctets: JSON.stringify(archiv).length };
}

describe("SIM5 · FILE-CLIENTE ① — l'archive du jour, réécrite entière pour une ligne", () => {
  it("① LE DÉFAUT : UNE ligne de journal émet l'archive du jour TOUT ENTIÈRE", async () => {
    const { tag, archivOctets } = saat(12600);          // ~2,9 Mo, l'ordre mesuré par KW45
    const { logEreignis } = await import("../lib/verlauf.js");
    geschrieben = [];

    await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
      akteur: "Anna Weber", ref: "MA-1" });

    const surArchive = octetsAuf(ARCHIV_TAG + tag);
    const ligne = JSON.stringify(eintrag(1, tag + "T09:00:00.000Z")).length;

    // L'archive du jour a bien été RÉÉCRITE, et pas effleurée.
    expect(schreibungenAuf(ARCHIV_TAG + tag),
      "l'archive du jour est écrite").toBeGreaterThan(0);
    expect(surArchive, "ce qui part sur la clef d'archive vaut la JOURNÉE entière")
      .toBeGreaterThan(archivOctets);

    // LA MESURE, dite en un nombre : combien d'octets pour une ligne.
    const facteur = Math.round(surArchive / ligne);
    console.log("[FILE-CLIENTE ①] une ligne de " + ligne + " octets en fait partir "
      + surArchive + " sur " + ARCHIV_TAG + tag + " — facteur " + facteur + "×"
      + " ; total du geste " + octetsGesamt() + " octets");

    // ROUGE POUR LA BONNE RAISON : pas « c'est lent », mais « une ligne de
    // deux cents octets en fait partir des millions ». La borne est posée
    // très bas (×50) pour ne rougir que sur une amplification INDISCUTABLE.
    expect(facteur, "une ligne de journal ne doit pas émettre la journée entière")
      .toBeLessThan(50);
  });

  it("② le geste métier se noie : son écriture pèse une miette des octets émis", async () => {
    const { tag } = saat(12600);
    const { logEreignis } = await import("../lib/verlauf.js");
    const { sSet } = await import("../lib/storage.js");
    geschrieben = [];

    // UN geste, tel que KW45 l'a chronométré : quelques lignes de journal,
    // et l'écriture métier qui porte le sens — ~220 ko, la taille mesurée.
    for (let i = 0; i < 3; i++) {
      await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
        akteur: "Anna Weber", ref: "MA-" + i });
    }
    await sSet(GESCHAEFT, { dokumente: "y".repeat(219000) });

    const utile = octetsAuf(GESCHAEFT);
    const total = octetsGesamt();
    const part = utile / total;
    console.log("[FILE-CLIENTE ②] écriture métier " + utile + " octets sur "
      + total + " émis — " + (part * 100).toFixed(2) + " % ; journal "
      + octetsAuf(ARCHIV_TAG + tag) + " octets en "
      + schreibungenAuf(ARCHIV_TAG + tag) + " réécritures");

    // KW45 a mesuré 0,16 %. On exige simplement que l'écriture qui porte le
    // sens ne soit pas une miette : au moins un dixième des octets du geste.
    expect(part, "l'écriture métier ne doit pas être noyée par le journal")
      .toBeGreaterThan(0.1);
  });

  it("③ le coût croît avec la journée — la dispersion des latences, en octets", async () => {
    const { logEreignis } = await import("../lib/verlauf.js");

    const mesure = async (anzahl) => {
      daten = new Map(); lokal = new Map();
      const { tag } = saat(anzahl);
      geschrieben = [];
      await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
        akteur: "Anna Weber", ref: "MA-1" });
      return octetsAuf(ARCHIV_TAG + tag);
    };

    const tot = await mesure(2000);     // le matin : la journée est courte
    const tard = await mesure(12000);   // le soir : elle pèse six fois plus

    console.log("[FILE-CLIENTE ③] même ligne — matin " + tot + " octets, soir "
      + tard + " octets, rapport " + (tard / Math.max(1, tot)).toFixed(1) + "×");

    // LE COÛT D'UNE LIGNE NE DOIT PAS DÉPENDRE DE L'HEURE QU'IL EST. Une
    // tranche bornée rend ces deux nombres du même ordre ; une tranche qui
    // enfle les met dans un rapport de six.
    expect(tard, "une ligne ne doit pas coûter plus cher le soir que le matin")
      .toBeLessThan(tot * 2);
  });
});
