// ============================================================
//  SIM5 · OPT-01 — LE JOURNAL RELISAIT TOUTES SES TRANCHES POUR MONTRER
//  UN MOIS.
//
//  LE POINT DE DEPART EST ECRIT ET IL EST MESURE AILLEURS QUE CHEZ MOI :
//  ordre de Proprietaire du 23.10, 04 h 43 (CONSIGNES §0 bis, 38267cb2f) — « tout
//  s optimise [...] toute requete > 100 ms vue dans pg_stat_statements du
//  staging se nomme et se corrige ». La principale a lu, en lecture seule :
//
//    select key, value from app_state where key like $1
//      213 appels · 274 ms en moyenne · 737 ms au maximum
//
//  C est la SEULE requete de l app au-dessus de 100 ms. Je ne peux pas relire
//  ce chiffre moi-meme (pas d acces au staging) et je ne m appuie donc pas
//  dessus pour la CAUSE : la cause est lue au depot, et mesuree ici en
//  OCTETS LUS, qui ne dependent d aucun hebergeur.
//
//  LA CHAINE, lue au depot : `getPraefix` (supabase.js:247) fait
//  `.like("key", praefix + "%")` sur `app_state` en demandant `key,value` ;
//  `sGetPraefix` (storage.js:498) l appelle ; et `verlauf.js` l appelle SIX
//  fois (l. 207, 223, 272, 291, 767, 817) sur deux familles de tranches —
//  `state:eventlog_tag_` et `state:eventlog_archiv_tag_`. Une tranche par
//  JOUR depuis le 08.10 : la famille grandit sans fin, et chaque lecture la
//  prend ENTIERE.
//
//  POURQUOI UNE BORNE ET PAS SEULEMENT UN INDEX. Un index
//  `text_pattern_ops` (pose a cote par Essai cloud) sert le `like 'x%'` ; une
//  BORNE (`>=` / `<=`) est servie par l index btree ORDINAIRE de la colonne,
//  quelle que soit la collation de la base. Les deux se completent, et la
//  borne a un gain que l index n a pas : elle ne RAMENE PAS les octets des
//  jours qu on ne montre pas. C est ce que ce banc compte.
//
//  LE PIEGE QUI REND L ELARGISSEMENT OBLIGATOIRE, ET NON PRUDENT (clause ④).
//  La clef d une tranche porte le jour UTC (`ts.slice(0, 10)`,
//  verlauf.js:85), tandis que le filtre de la documentation lit le jour
//  LOCAL (`tagVon` -> `isoDay(new Date(s))`, dokumentation/logic.js:115).
//  Pour Berlin, le jour local vaut le jour UTC ou le jour UTC + 1 : une
//  entree du 30.04 a 23 h 30 UTC est dans la tranche `2026-04-30` et compte
//  pour le 1er mai. Une borne posee exactement sur le mois la PERDRAIT —
//  en silence. On elargit donc d UN JOUR DE CHAQUE COTE (l autre cote pour
//  un fuseau negatif, ou le jour local vaut le jour UTC - 1) et on laisse
//  `imZeitraum` trancher au jour pres, comme avant. Deux tranches de plus
//  sur un mois : le gain reste entier, et rien ne se perd.
//
//  CE QUE CE BANC NE PROUVE PAS, dit franchement : les millisecondes. Il
//  compte les OCTETS que la base aurait rendus et les CLEFS demandees. Les
//  274 ms sont la consequence ; elles se relevent la ou elles ont ete vues.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// Le jour LOCAL d'une entrée (④) est celui de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
const ARCHIV_TAG = "state:eventlog_archiv_tag_";
const LIVE_TAG = "state:eventlog_tag_";

const TAGE = 400;          // l'app tourne depuis plus d'un an
const SPANNE = { von: "2026-05-01", bis: "2026-05-31" };

let alterWindow, alterLocal, daten, lokal, gelesen;

/** Une entree de la taille de celles de production (~361 o serialises). */
const eintrag = (i, ts) => ({
  id: "e-" + String(i).padStart(7, "0"), ts,
  domaene: "planung", aktion: "schicht_bestaetigt",
  akteur: "Mitarbeiter " + (i % 15), rolle: "Einsatzplanung",
  vorher: "offen", nachher: "bestaetigt", grund: null, dateien: null,
  ref: { weekTag: "2026-W41", bi: i % 7, tag: i % 7, baustelle: "B0" + (i % 7) },
  details: { schichten: ["b" + (i % 7) + ":t" + (i % 7) + ":p0"], anzahl: 1,
    notiz: "Bestaetigung aus der Wochenplanung, Zeile " + i },
  demo: false,
});

const jourPlus = (n) => {
  const d = new Date(Date.UTC(2025, 11, 1) + n * 86400000);
  return d.toISOString().slice(0, 10);
};

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); gelesen = [];
  globalThis.localStorage = {
    get length() { return lokal.size; },
    key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null),
    setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const servir = (entrees) => {
    // LE COMPTEUR, au seul endroit ou tout passe : ce que la base RENDRAIT.
    for (const [k, r] of entrees) gelesen.push({ key: k, octets: String(r.value).length });
    return entrees.map(([k, r]) => ({ key: k, value: r.value }));
  };
  const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  globalThis.window = {
    storage: {
      PRAEFIX_MAX: 20000,
      async get(key) {
        const r = daten.get(key);
        if (r) gelesen.push({ key, octets: String(r.value).length });
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value) {
        const r = daten.get(key);
        daten.set(key, { value, version: ((r && r.version) || 0) + 1 });
        return { version: ((r && r.version) || 0) + 1 };
      },
      /** La porte du 08.10, inchangee : un `like` sur la clef. */
      async getPraefix(praefix) {
        const e = [...daten.entries()].filter(([k]) => k.startsWith(praefix)).sort(trier);
        return { zeilen: servir(e), abgeschnitten: false };
      },
      /** LA PORTE BORNEE, copiee MOT POUR MOT de supabase.js#getBereich :
       *  `gte(praefix + von)` et `lte(praefix + bis)`, SANS sentinelle. La
       *  clause ⑥ verifie que la forme des clefs autorise cette borne. */
      async getBereich(praefix, von, bis) {
        if (typeof praefix !== "string" || !praefix || /[%*]/.test(praefix)) {
          throw new Error("getBereich : prefixe vide ou portant un joker : " + praefix);
        }
        const a = praefix + String(von), b = praefix + String(bis);
        const e = [...daten.entries()].filter(([k]) => k >= a && k <= b).sort(trier);
        return { zeilen: servir(e), abgeschnitten: false };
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

/** Quatre cents jours de tranches, vives et archivees, plus la clef unique
 *  ancienne (figee depuis le 08.10) et la tranche du jour en cours. */
function saat() {
  for (let j = 0; j < TAGE; j++) {
    const tag = jourPlus(j);
    serveur(ARCHIV_TAG + tag, [eintrag(j, tag + "T08:15:00.000Z")]);
    serveur(LIVE_TAG + tag, [eintrag(100000 + j, tag + "T09:15:00.000Z")]);
  }
  // L'ENTREE DU PIEGE : 23 h 30 UTC le 30.04 — tranche d'avril, jour LOCAL
  // le 1er mai. C'est elle qui tombe si la borne est posee au jour pres.
  serveur(ARCHIV_TAG + "2026-04-30",
    [eintrag(777, "2026-04-30T08:15:00.000Z"), eintrag(778, "2026-04-30T23:30:00.000Z")]);
  serveur(EVENTLOG_ARCHIV_KEY, []);
  serveur(EVENTLOG_KEY, []);
}

const octets = () => gelesen.reduce((s, l) => s + l.octets, 0);
const clefs = (praefix) => gelesen.filter((l) => l.key.startsWith(praefix)).map((l) => l.key);

async function mitSpanne(spanne) {
  daten = new Map(); gelesen = [];
  saat();
  vi.resetModules();
  const storage = await import("../storage.js");
  storage.setDemo(false);
  const { verlaufFuer } = await import("../../modules/dokumentation/repository.js");
  const r = await verlaufFuer(["planung"], spanne);
  return { r, octets: octets(), archivClefs: clefs(ARCHIV_TAG), liveClefs: clefs(LIVE_TAG) };
}

/** Le chemin SANS borne, sur la meme semence : celui des vingt lecteurs, et
 *  l'etalon du gain. */
async function ohneSpanne() {
  daten = new Map(); gelesen = [];
  saat();
  vi.resetModules();
  const storage = await import("../storage.js");
  storage.setDemo(false);
  const verlauf = await import("../verlauf.js");
  await Promise.all([verlauf.verlaufListe(), verlauf.verlaufArchiv()]);
  return { octets: octets(), archivClefs: clefs(ARCHIV_TAG), liveClefs: clefs(LIVE_TAG) };
}

describe("① ce que coutait un mois affiche — mesure, pas estimation", () => {
  it("la lecture par prefixe rend les QUATRE CENTS jours, pour en montrer trente et un", async () => {
    daten = new Map(); gelesen = [];
    saat();
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { verlaufArchiv } = await import("../verlauf.js");
    await verlaufArchiv();            // LE CHEMIN SANS BORNE, celui des 20 lecteurs
    expect(clefs(ARCHIV_TAG).length, "toutes les tranches d'archive sont lues").toBe(TAGE);
    expect(octets(), "et elles pesent plus de cent kilo-octets").toBeGreaterThan(100_000);
  });
});

describe("② avec la spanne, le journal ne lit que la spanne", () => {
  it("un mois affiche ne fait plus lire que le mois, elargi d'un jour de chaque cote", async () => {
    const m = await mitSpanne(SPANNE);
    // 31 jours de mai + le 30.04 + le 01.06 = 33 tranches au plus.
    expect(m.archivClefs.length, "archives bornees").toBeLessThanOrEqual(33);
    expect(m.liveClefs.length, "fenetre vive bornee").toBeLessThanOrEqual(33);
    expect(m.archivClefs.length, "et le mois y est en entier").toBeGreaterThanOrEqual(31);
    // LE GAIN EST UN RAPPORT MESURE, pas un seuil devine : on fait jouer le
    // chemin SANS borne sur la MEME semence, dans le meme banc.
    const entier = await ohneSpanne();
    console.log("OPT-01 CHIFFRES — sans borne :", entier.octets, "octets,",
      entier.archivClefs.length + entier.liveClefs.length, "tranches ; avec borne :",
      m.octets, "octets,", m.archivClefs.length + m.liveClefs.length, "tranches ; rapport",
      (entier.octets / m.octets).toFixed(1) + "x");
    expect(m.octets, "la lecture bornee est au moins huit fois plus legere")
      .toBeLessThan(entier.octets / 8);
  });

  it("les bornes demandees sont bien le mois elargi d'un jour, et pas le mois nu", async () => {
    const m = await mitSpanne(SPANNE);
    expect(m.archivClefs, "la veille du premier jour est demandee").toContain(ARCHIV_TAG + "2026-04-30");
    expect(m.archivClefs, "et le lendemain du dernier").toContain(ARCHIV_TAG + "2026-06-01");
    expect(m.archivClefs, "mais pas l'avant-veille").not.toContain(ARCHIV_TAG + "2026-04-29");
  });
});

describe("③ et AUCUNE entree ne se perd — c'est la clause qui compte", () => {
  it("la spanne rend exactement ce que la lecture entiere rendait", async () => {
    const borne = await mitSpanne(SPANNE);
    // Le temoin : le MEME appel, prive de sa spanne au niveau du depot, donc
    // la lecture entiere suivie du meme filtre `imZeitraum`.
    daten = new Map(); gelesen = [];
    saat();
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const verlauf = await import("../verlauf.js");
    const { imZeitraum } = await import("../../modules/dokumentation/logic.js");
    const [vive, archiv] = await Promise.all([verlauf.verlaufListe(), verlauf.verlaufArchiv()]);
    const attendu = new Set();
    for (const e of [...vive, ...archiv]) {
      if (e && e.domaene === "planung" && imZeitraum(e.ts, SPANNE)) attendu.add(e.id);
    }
    const eu = new Set(borne.r.eintraege.map((e) => e.id));
    expect([...attendu].sort(), "le meme ensemble d'entrees, a l'identique").toEqual([...eu].sort());
    expect(attendu.size, "et il n'est pas vide, sans quoi ce banc ne prouverait rien")
      .toBeGreaterThan(30);
  });
});

describe("④ le piege du fuseau, MESURE et non suppose", () => {
  it("l'entree du 30.04 a 23 h 30 UTC compte pour le 1er mai, et elle est la", async () => {
    const { tagVon } = await import("../../modules/dokumentation/logic.js");
    // D'abord le fait, pour que personne n'ait a me croire sur parole.
    expect(tagVon("2026-04-30T23:30:00.000Z"),
      "le jour LOCAL d'une entree de 23 h 30 UTC est le lendemain").toBe("2026-05-01");
    const m = await mitSpanne(SPANNE);
    expect(m.r.eintraege.map((e) => e.id),
      "une borne posee au jour pres l'aurait perdue EN SILENCE").toContain("e-0000778");
  });
});

describe("⑤ un backend qui ne connait pas la borne ne casse pas", () => {
  it("sans getBereich, la lecture retombe sur le prefixe et rend la meme chose", async () => {
    daten = new Map(); gelesen = [];
    saat();
    delete globalThis.window.storage.getBereich;     // l'ancien bundle
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { verlaufFuer } = await import("../../modules/dokumentation/repository.js");
    const r = await verlaufFuer(["planung"], SPANNE);
    expect(r.eintraege.length, "rien n'est perdu au repli").toBeGreaterThan(30);
    expect(r.eintraege.map((e) => e.id), "le piege du fuseau tient aussi au repli")
      .toContain("e-0000778");
  });
});

describe("⑥ la borne sans sentinelle tient parce que la clef a cette forme", () => {
  it("toute tranche s'appelle praefix + <jour> ou praefix + ohne-datum, et rien de plus", async () => {
    // C'est l'HYPOTHESE du `lte(praefix + bis)` de supabase.js#getBereich : si
    // une clef portait un suffixe apres le jour, la borne la perdrait. On la
    // MESURE sur la semence ET sur la regle qui fabrique les clefs.
    daten = new Map(); saat();
    const queues = [...daten.keys()]
      .filter((k) => k.startsWith(ARCHIV_TAG) || k.startsWith(LIVE_TAG))
      .map((k) => k.replace(ARCHIV_TAG, "").replace(LIVE_TAG, ""));
    expect(queues.length, "la semence porte bien les deux familles").toBeGreaterThan(700);
    for (const q of queues) expect(q, q).toMatch(/^(\d{4}-\d{2}-\d{2}|ohne-datum)$/);
    // Et la REGLE elle-meme, jouee : pas une copie de la semence.
    vi.resetModules();
    const { archivTagKey, liveTagKey } = await import("../verlauf.js");
    for (const ts of ["2026-05-31T22:30:00.000Z", "pas-une-date", "", null]) {
      for (const k of [archivTagKey(ts), liveTagKey(ts)]) {
        const q = k.replace(ARCHIV_TAG, "").replace(LIVE_TAG, "");
        expect(q, k).toMatch(/^(\d{4}-\d{2}-\d{2}|ohne-datum)$/);
      }
    }
  });
});
