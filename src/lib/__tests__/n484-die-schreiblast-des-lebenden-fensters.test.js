// ============================================================
//  n°484 — LA FENÊTRE VIVE DU JOURNAL SE RÉÉCRIVAIT EN ENTIER À CHAQUE ACTE.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°28, jugé « partiel » : la clause 480 avait réglé l'ARCHIVE le 08.10, la
//  fenêtre vive n'avait pas bougé).
//
//  CE QUI SE PASSAIT. `state:eventlog` portait cinq cents entrées dans UNE
//  valeur, et `sSet` envoie la valeur ENTIÈRE au serveur
//  (`window.storage.set(key, json, version)`, storage.js) : environ 190 Ko par
//  acte de l'entreprise — et chaque porte de l'app trace. Le banc de la clause
//  480 le disait lui-même en note : « ce qui reste est dominé par la fenêtre
//  vive, qui n'est PAS le territoire de ce correctif ». C'est le territoire de
//  celui-ci.
//
//  LE MÊME REMÈDE, ET LA MÊME GRANULARITÉ : une tranche par jour.
//  `state:eventlog` reste la tranche du JOUR EN COURS — elle garde son nom, sa
//  forme et son rôle, et les vingt lecteurs comme les trente-huit bancs qui la
//  sèment continuent de voir ce qu'ils voyaient. Les jours précédents de la
//  fenêtre vivent sous `state:eventlog_tag_<date>`, et c'est `verlaufListe()`
//  qui rassemble — le même déplacement que la clause 480 : on le demande au
//  LECTEUR, plus à la CLEF.
//
//  CE BANC MESURE, il ne raconte pas. Le harnais est celui de la clause 480
//  (un faux serveur qui compte les octets de chaque écriture), et la forme
//  d'avant est jouée depuis un TÉMOIN GELÉ tiré de git, pas décrite.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
const LIVE_PRAEFIX = "state:eventlog_tag_";
const ARCHIV_TAG_PRAEFIX = "state:eventlog_archiv_tag_";

// La semence copie l'état réel de la production : la fenêtre vive saturée
// (500) et une archive de 4 139 entrées, à 361 octets l'entrée.
const FENSTER = 500;
const ARCHIV_SAAT = 4139;
const AKTE = 100;

let alterWindow, alterLocal, daten, lokal, schreibungen;

const eintrag = (i, tag = "2026-10-07") => ({
  id: "e-" + String(i).padStart(7, "0"),
  ts: tag + "T08:" + String(i % 60).padStart(2, "0") + ":00.000Z",
  domaene: "planung", aktion: "schicht_bestaetigt",
  akteur: "Mitarbeiter " + (i % 15), rolle: "Einsatzplanung",
  vorher: "offen", nachher: "bestaetigt", grund: null, dateien: null,
  ref: { weekTag: "2026-W41", bi: i % 7, tag: i % 7, baustelle: "B0" + (i % 7) },
  details: { schichten: ["b" + (i % 7) + ":t" + (i % 7) + ":p0"], anzahl: 1,
    notiz: "Bestaetigung aus der Wochenplanung, Zeile " + i },
  demo: false,
});
const eintraege = (n, von = 0, tag) => Array.from({ length: n }, (_, i) => eintrag(von + i, tag));

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); schreibungen = [];
  globalThis.localStorage = {
    get length() { return lokal.size; },
    key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null),
    setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  globalThis.window = {
    storage: {
      PRAEFIX_MAX: 20000,
      async get(key) {
        const r = daten.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartet) {
        const r = daten.get(key); const jetzt = r ? r.version : null;
        if (erwartet && erwartet.v != null && erwartet.v !== jetzt) {
          const e = new Error("Kollision: " + key); e.kollision = true; throw e;
        }
        schreibungen.push({ key, octets: String(value).length });
        daten.set(key, { value, version: (jetzt || 0) + 1 });
        return { version: (jetzt || 0) + 1 };
      },
      async getPraefix(praefix) {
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
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 7 });

/** Cent actes à travers le module demandé, sur la même semence. Les entrées de
 *  la fenêtre sont datées de la VEILLE : c'est le cas de tous les jours (on
 *  travaille un jour, la fenêtre porte les précédents), et c'est celui où
 *  l'ancienne forme payait le plus cher. */
async function lauf(modul) {
  daten = new Map(); lokal = new Map(); schreibungen = [];
  const hier = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  serveur(EVENTLOG_KEY, eintraege(FENSTER, 900000, hier));
  serveur(EVENTLOG_ARCHIV_KEY, eintraege(ARCHIV_SAAT));
  vi.resetModules();
  const storage = await import("../storage.js");
  storage.setDemo(false);
  const { logEreignis } = await import(modul);
  for (let i = 0; i < AKTE; i++) {
    await logEreignis({ aktion: "probe_" + i, akteur: "Banc", domaene: "system" });
  }
  const summe = schreibungen.reduce((s, w) => s + w.octets, 0);
  return { summe, schreibungen: schreibungen.slice(), daten: new Map(daten) };
}

describe("n°484 — les octets que cent actes écrivent", () => {
  it("l'ancienne forme réécrit la fenêtre entière à chaque acte, la nouvelle une journée", async () => {
    const avant = await lauf("./vorbilder/verlauf-vor-484.js");
    const apres = await lauf("../verlauf.js");

    // --- Étage 1 : l'ancienne forme, MESURÉE sur le témoin gelé.
    const fensterAvant = avant.schreibungen.filter((w) => w.key === EVENTLOG_KEY);
    expect(fensterAvant, "l'ancienne forme écrivait la fenêtre à chaque acte").toHaveLength(AKTE);
    const plusGrosAvant = Math.max(...fensterAvant.map((w) => w.octets));
    expect(plusGrosAvant, "et elle l'écrivait ENTIÈRE : plus de 150 Ko").toBeGreaterThan(150_000);

    // --- Étage 2 : la nouvelle forme. La tranche du jour ne porte que le jour.
    const fensterApres = apres.schreibungen.filter((w) => w.key === EVENTLOG_KEY);
    expect(fensterApres.length, "la tranche du jour reçoit toujours chaque acte").toBe(AKTE);
    expect(Math.max(...fensterApres.map((w) => w.octets)),
      "mais elle ne porte plus que la journée").toBeLessThan(plusGrosAvant / 5);
    // La veille est partie UNE fois dans sa tranche, pas cent fois.
    // La veille part UNE fois dans sa tranche, puis cette tranche n'est
    // réécrite qu'une fois par PAQUET de cinquante : quatre écritures pour
    // cent actes, là où l'ancienne forme en faisait cent.
    const tranchen = apres.schreibungen.filter((w) => w.key.startsWith(LIVE_PRAEFIX));
    expect(tranchen.length, "la tranche de la veille n'est touchée qu'au paquet")
      .toBeLessThanOrEqual(4);

    // --- Le gain, sur le total réellement écrit par les mêmes cent actes.
    expect(apres.summe).toBeLessThan(avant.summe / 4);
    console.log("[n°484] cent actes : avant " + avant.summe + " octets, apres "
      + apres.summe + " octets, soit " + (avant.summe / apres.summe).toFixed(1) + " fois moins ;"
      + " fenetre seule : " + fensterAvant.reduce((s, w) => s + w.octets, 0)
      + " -> " + fensterApres.reduce((s, w) => s + w.octets, 0));
  });

  it("rien n'est perdu : la conservation se compte sur les deux familles", async () => {
    const apres = await lauf("../verlauf.js");
    let vive = 0, archiv = 0;
    for (const [k, r] of apres.daten) {
      const n = JSON.parse(r.value).length;
      if (k === EVENTLOG_KEY || k.startsWith(LIVE_PRAEFIX)) vive += n;
      else if (k === EVENTLOG_ARCHIV_KEY || k.startsWith(ARCHIV_TAG_PRAEFIX)) archiv += n;
    }
    // LA BORNE EST « CINQ CENTS, À LA JOURNÉE PRÈS », et c'est le prix nommé du
    // correctif : les journées sortent ENTIÈRES (sinon on réécrit une tranche
    // de cinq cents entrées à chaque acte, ce qui est le défaut lui-même).
    // Ici la veille, pleine, est partie d'un bloc au premier acte : la fenêtre
    // porte les cent actes du jour, et pas une de plus.
    // LA BORNE N'EST JAMAIS DÉPASSÉE, et la fenêtre se vide par paquets de
    // cinquante : elle flotte donc entre 450 et 500, et c'est le prix nommé du
    // correctif (sans le paquet, la tranche la plus ancienne se réécrirait à
    // chaque acte, ce qui est le défaut lui-même).
    expect(vive, "la fenêtre ne dépasse jamais sa borne").toBeLessThanOrEqual(FENSTER);
    expect(vive, "et elle ne se vide pas plus bas que le paquet").toBeGreaterThan(FENSTER - 60);
    expect(vive + archiv, "semence plus cent actes, sans une entrée de moins")
      .toBe(ARCHIV_SAAT + FENSTER + AKTE);
  });

  it("la borne tient DANS la journée aussi, sans attendre la rotation", async () => {
    // Mille actes le même jour, fenêtre vide au départ : sans la borne du jour,
    // la tranche grossirait jusqu'au lendemain.
    daten = new Map(); lokal = new Map(); schreibungen = [];
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { logEreignis, verlaufListe } = await import("../verlauf.js");
    serveur(EVENTLOG_KEY, []);
    serveur(EVENTLOG_ARCHIV_KEY, []);
    for (let i = 0; i < FENSTER + 40; i++) {
      await logEreignis({ aktion: "tag_" + i, akteur: "Banc", domaene: "system" });
    }
    const fenster = (await verlaufListe()).length;
    expect(fenster, "la fenêtre rend cinq cents, jamais plus").toBeLessThanOrEqual(FENSTER);
    expect(fenster, "et pas moins que sa borne moins un paquet").toBeGreaterThan(FENSTER - 60);
    const jour = JSON.parse(daten.get(EVENTLOG_KEY).value);
    expect(jour.length, "la tranche du jour est bornée elle-même").toBe(fenster);
    let archiv = 0;
    for (const [k, r] of daten) {
      if (k === EVENTLOG_ARCHIV_KEY || k.startsWith(ARCHIV_TAG_PRAEFIX)) archiv += JSON.parse(r.value).length;
    }
    expect(fenster + archiv, "les quarante de trop sont aux archives, pas au néant")
      .toBe(FENSTER + 40);
  });

  it("la tranche porte le JOUR de l'entrée, et un horodatage illisible ne perd rien", async () => {
    vi.resetModules();
    const { liveTagKey, liveTag } = await import("../verlauf.js");
    expect(liveTagKey("2026-11-26T05:00:00.000Z")).toBe(LIVE_PRAEFIX + "2026-11-26");
    expect(liveTag(null), "un horodatage illisible ne perd pas l'entrée").toBe("ohne-datum");
    expect(liveTagKey(42)).toBe(LIVE_PRAEFIX + "ohne-datum");
  });
});
