// ============================================================
//  CLAUSE 480 — LE JOURNAL NE REECRIT PLUS TOUTE SON ARCHIVE A CHAQUE ACTE.
//  BANC A DEUX ETAGES : on MESURE l'ancienne forme, puis la nouvelle.
//
//  LA CLAUSE. le propriétaire, 08.10.2026 : « je ne veux plus que tu surcharges l'app
//  de nouvelles donnees, Supabase me dit que l'app running out du disque ».
//  Les deux bases ne pesent que 85 Mo (staging) et 42 Mo (production) : le
//  volume STOCKE n'explique pas l'alerte. Le volume ECRIT, lui, l'explique.
//
//  LA MESURE QUI A OUVERT LE DOSSIER (08.10.2026, lecture seule, API Supabase,
//  `pg_stat_user_tables` et `length(value::text)`) :
//
//    monde       state:eventlog_archiv        state:eventlog     n_tup_upd
//    production  1 494 867 o — 4 139 entrees  190 701 o — 500    5 486
//    staging     3 543 896 o — 7 266 entrees  252 427 o — 500    4 952
//
//  Les deux fenetres vives sont a 500 PILE, donc SATUREES. Le debordement se
//  recalcule a chaque ecriture : il reste toujours une entree a archiver, donc
//  chaque acte relisait et reecrivait l'archive ENTIERE. C'est la cause.
//
//  POURQUOI UN TEMOIN GELE, ET PAS UN CHIFFRE RECOPIE. Le chiffre « avant »
//  n'est pas repris de ce rapport : il est MESURE, en faisant jouer les memes
//  cent actes a travers `vorbilder/verlauf-vor-480.js` — l'ancien
//  `lib/verlauf.js` copie mot pour mot depuis le commit
//  10f39ff0421c325e5c25192fb83cbe59466d425d. Les deux etages passent par le
//  MEME compteur d'octets et la MEME semence. Un banc qui recopierait
//  l'implementation ne prouverait rien ; ici l'etalon est le passe lui-meme.
//
//  LE COMPTEUR EST AU SEUL ENDROIT OU TOUT PASSE : `window.storage.set`
//  recoit deja la valeur SERIALISEE (`storage.js#sSet` fait le
//  `JSON.stringify` avant la file). On compte donc les octets que la base
//  aurait recus, et pas une estimation.
//
//  CE QUE CE BANC GARDE, en plus du gain :
//   ① l'ancienne clef unique ne recoit plus AUCUNE ecriture ;
//   ② rien n'est perdu — la clause 245 au registre interdit de jeter, et
//     l'audit du 08.10 rappelle qu'aucune purge n'est permise : le total des
//     entrees apres cent actes vaut la semence plus cent, exactement ;
//   ③ l'ancienne forme se LIT encore, sans aucune migration de donnees ;
//   ④ aucune ecriture ne porte plus l'archive entiere.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
const TAG_PRAEFIX = "state:eventlog_archiv_tag_";
// ============================================================
//  25.10.2026 · SIM5 FILE-CLIENTE — LA TRANCHE PORTE AUSSI SON HEURE.
//
//  Mesuré au staging (temps 5 bis, sim5-kw45-deblocage@d0e6fd054) : la
//  tranche du 25.10 pesait ~2,9 Mo et repartait ENTIERE a chaque debordement
//  (129,2 Mo sur les 133,0 Mo emis pour un seul geste). L'hypothese de la
//  clause 480 — « 590 par jour, un jour est donc une borne » — a ete
//  depassee d'un facteur vingt. La tranche porte desormais l'HEURE UTC de
//  l'entree en plus de son jour (`archivScheibeKey`, lib/verlauf.js).
//
//  CE QUE CE BANC GARDE EST INTACT, et c'est pour cela qu'il ne change que
//  de LECTURE : l'entree va dans la tranche de son PROPRE horodatage, jamais
//  dans celle de l'instant d'archivage, et rien d'un autre jour n'y tombe.
//  On lit donc la FAMILLE par prefixe au lieu d'une clef nommee — ce qui est
//  plus severe, pas moins : une entree rangee dans une mauvaise tranche se
//  verrait toujours, et le jour reste verifie entree par entree.
// ============================================================
/** Toutes les entrees des tranches d'archive dont la clef commence par
 *  `praefix` — la clef nue comme ses tranches horaires. */
const trancheFamille = (praefix) => [...daten.keys()]
  .filter((k) => k.startsWith(praefix))
  .sort()
  .flatMap((k) => JSON.parse(daten.get(k).value));
/** Les clefs de ces tranches, pour dire laquelle a ete ecrite. */
const trancheKeys = (praefix) => [...daten.keys()].filter((k) => k.startsWith(praefix)).sort();
const STAND_KEY = "state:eventlog_archiv_stand";

// La semence copie l'etat REEL de la production au 08.10 : la fenetre vive
// saturee (500) et une archive de 4 139 entrees. La taille moyenne d'une
// entree vient de la meme mesure : 1 494 867 / 4 139 = 361 octets.
const FENSTER = 500;
const ARCHIV_SAAT = 4139;
const AKTE = 100;

let alterWindow, alterLocal, daten, lokal, schreibungen;

/** Une entree de la taille de celles de production (~361 octets serialises).
 *  Le remplissage est du texte, comme un vrai `details` : le `ref` et le
 *  `grund` d'un acte reel pesent ce poids-la. */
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
const eintraege = (n, von = 0, tag) =>
  Array.from({ length: n }, (_, i) => eintrag(von + i, tag));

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
        // LE COMPTEUR. `value` est deja la chaine que la base recevrait.
        schreibungen.push({ key, octets: String(value).length });
        daten.set(key, { value, version: (jetzt || 0) + 1 });
        return { version: (jetzt || 0) + 1 };
      },
      // La porte par prefixe du 08.10 (supabase.js) : un `like` sur la clef.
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
const lire = (key) => (daten.has(key) ? JSON.parse(daten.get(key).value) : undefined);

/** Fait jouer AKTE actes a travers le module demande, sur la meme semence,
 *  et rend ce que le compteur a vu. `modul` est le chemin d'import. */
async function lauf(modul) {
  daten = new Map(); lokal = new Map(); schreibungen = [];
  serveur(EVENTLOG_KEY, eintraege(FENSTER, 900000));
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

describe("clause 480 — les octets ecrits par cent actes", () => {
  it("l'ancienne forme reecrit toute l'archive a chaque acte, la nouvelle une tranche de jour", async () => {
    const avant = await lauf("./vorbilder/verlauf-vor-480.js");
    const apres = await lauf("../verlauf.js");

    // --- Etage 1 : l'ancienne forme, MESUREE (pas recopiee d'un rapport).
    const archivAvant = avant.schreibungen.filter((w) => w.key === EVENTLOG_ARCHIV_KEY);
    expect(archivAvant, "l'ancienne forme ecrivait l'archive a chaque acte").toHaveLength(AKTE);
    const plusGrosAvant = Math.max(...archivAvant.map((w) => w.octets));
    expect(plusGrosAvant, "et elle l'ecrivait ENTIERE : plus d'un megaoctet").toBeGreaterThan(1_000_000);

    // --- Etage 2 : la nouvelle forme.
    expect(apres.schreibungen.filter((w) => w.key === EVENTLOG_ARCHIV_KEY),
      "l'ancienne clef unique ne recoit plus AUCUNE ecriture").toHaveLength(0);
    const tranches = apres.schreibungen.filter((w) => w.key.startsWith(TAG_PRAEFIX));
    expect(tranches.length, "ce sont les tranches de jour qui recoivent le debordement")
      .toBeGreaterThan(0);
    expect(Math.max(...tranches.map((w) => w.octets)),
      "et aucune tranche ne porte l'archive entiere").toBeLessThan(plusGrosAvant / 10);

    // --- Le gain, sur le total reellement ecrit par les memes cent actes.
    //  Le seuil n'est pas un chiffre d'ambiance : apres le correctif, ce qui
    //  reste est domine par la fenetre vive (500 entrees reecrites a chaque
    //  acte, ~190 Ko), qui n'est PAS le territoire de ce correctif. Exiger
    //  moins du quart suffit a prouver que l'archive a quitte le chemin
    //  critique, et ne se mettra pas a rougir pour un octet de details.
    expect(apres.summe).toBeLessThan(avant.summe / 4);
    console.log("[clause 480] cent actes : avant " + avant.summe
      + " octets, apres " + apres.summe + " octets, soit "
      + (avant.summe / apres.summe).toFixed(1) + " fois moins ;"
      + " archive seule : " + archivAvant.reduce((s, w) => s + w.octets, 0)
      + " -> " + tranches.reduce((s, w) => s + w.octets, 0));
  });

  it("rien n'est perdu : la clause 245 interdit de jeter, et le compte le prouve", async () => {
    const apres = await lauf("../verlauf.js");
    const alt = JSON.parse(apres.daten.get(EVENTLOG_ARCHIV_KEY).value);
    let inTranchen = 0;
    for (const [k, r] of apres.daten) {
      if (k.startsWith(TAG_PRAEFIX)) inTranchen += JSON.parse(r.value).length;
    }
    // 12.10.2026 · n°484 — LA FENETRE VIVE EST A SON TOUR EN TRANCHES DE JOUR
    // (meme remede, autre moitie du constat VT2609 n°28) : `state:eventlog`
    // est la tranche du JOUR EN COURS, et les jours d'avant vivent sous
    // `state:eventlog_tag_<date>`. Le COMPTE de la conservation se fait donc
    // sur la famille, comme il se fait sur celle de l'archive juste au-dessus.
    let vive = JSON.parse(apres.daten.get(EVENTLOG_KEY).value).length;
    for (const [k, r] of apres.daten) {
      if (k.startsWith("state:eventlog_tag_")) vive += JSON.parse(r.value).length;
    }
    expect(alt, "l'archive des temps anciens est intacte, au nombre pres").toHaveLength(ARCHIV_SAAT);
    expect(alt.length + inTranchen + vive,
      "semence plus cent actes, sans une entree de moins").toBe(ARCHIV_SAAT + FENSTER + AKTE);
  });

  it("la tranche porte le JOUR de l'entree, pas celui de l'archivage", async () => {
    // Une entree qui deborde est datee de son propre acte : c'est son `ts` qui
    // nomme sa tranche, jamais l'instant ou l'archivage a eu lieu. Sinon un
    // rattrapage apres une panne rangerait trois jours dans celui du retour.
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { logEreignis, archivTagKey } = await import("../verlauf.js");
    expect(archivTagKey("2026-11-26T05:00:00.000Z")).toBe(TAG_PRAEFIX + "2026-11-26");
    expect(archivTagKey(null), "un horodatage illisible ne perd pas l'entree")
      .toBe(TAG_PRAEFIX + "ohne-datum");
    // La fenetre est pleine d'entrees du 26.11 : le debordement part au 26.11.
    serveur(EVENTLOG_KEY, eintraege(FENSTER, 0, "2026-11-26"));
    serveur(EVENTLOG_ARCHIV_KEY, []);
    serveur(STAND_KEY, { anzahl: 0 });
    await logEreignis({ aktion: "probe", akteur: "Banc", domaene: "system" });
    // n°484 : par paquets de cinquante, et c'est toujours le `ts` de l'entree
    // qui nomme sa tranche — ce que ce cas garde.
    const tranche = trancheFamille(TAG_PRAEFIX + "2026-11-26");
    expect(tranche.length, "la tranche du jour de l'entree").toBeGreaterThan(0);
    expect(tranche.every((e) => String(e.ts).startsWith("2026-11-26")),
      "et rien d'un autre jour n'y est tombe").toBe(true);
    // FILE-CLIENTE (25.10) : et la tranche porte l'HEURE de l'entree. Les
    // entrees de la semence sont datees de 08 h ; c'est donc la tranche de
    // 08 h qui les recoit, et la clef nue du jour n'est pas touchee.
    expect(trancheKeys(TAG_PRAEFIX + "2026-11-26"))
      .toEqual([TAG_PRAEFIX + "2026-11-26__08"]);
  });
});

describe("clause 480 — la lecture ne change pas, et l'ancienne forme se lit encore", () => {
  it("sans AUCUNE migration : une archive restee dans l'ancienne clef se lit entiere", async () => {
    // Le cas du deploiement : la production porte 4 139 entrees dans
    // `state:eventlog_archiv` et pas une seule tranche. L'ecran du Verlauf
    // doit les voir toutes, sinon le correctif effacerait l'histoire a l'oeil.
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { verlaufArchiv } = await import("../verlauf.js");
    serveur(EVENTLOG_ARCHIV_KEY, eintraege(12));
    const arch = await verlaufArchiv();
    expect(arch).toHaveLength(12);
  });

  it("les deux formes se rendent ensemble, le plus recent d'abord", async () => {
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { verlaufArchiv } = await import("../verlauf.js");
    serveur(EVENTLOG_ARCHIV_KEY, eintraege(3, 0, "2026-10-01"));
    serveur(TAG_PRAEFIX + "2026-10-02", eintraege(2, 100, "2026-10-02"));
    serveur(TAG_PRAEFIX + "2026-10-03", eintraege(4, 200, "2026-10-03"));
    const arch = await verlaufArchiv();
    expect(arch).toHaveLength(9);
    expect(arch[0].ts.slice(0, 10), "le plus recent d'abord, comme avant").toBe("2026-10-03");
    expect(arch[arch.length - 1].ts.slice(0, 10)).toBe("2026-10-01");
  });

  it("le filtre par domaine marche sur les deux formes", async () => {
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { verlaufArchiv } = await import("../verlauf.js");
    serveur(EVENTLOG_ARCHIV_KEY, [{ ...eintrag(1), domaene: "lohn" }]);
    serveur(TAG_PRAEFIX + "2026-10-03", [{ ...eintrag(2, "2026-10-03"), domaene: "lohn" },
      { ...eintrag(3, "2026-10-03"), domaene: "planung" }]);
    expect(await verlaufArchiv("lohn")).toHaveLength(2);
  });
});

describe("clause 480 — le seuil d'alerte survit au changement de forme", () => {
  it("franchi, il laisse sa propre entree, et personne n'est jete pour autant", async () => {
    // Decision du 02.09 (les 245) : ARCHIV_MAX est un SEUIL D'ALERTE, pas une
    // guillotine. Le total ne tombe plus d'une lecture de l'archive entiere ;
    // il vient du compteur. Le franchissement doit donc encore se voir.
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { logEreignis } = await import("../verlauf.js");
    serveur(EVENTLOG_KEY, eintraege(FENSTER, 0, "2026-10-07"));
    serveur(EVENTLOG_ARCHIV_KEY, []);
    serveur(STAND_KEY, { anzahl: 4000 });   // la ligne d'avant le seuil
    await logEreignis({ aktion: "probe", akteur: "Banc", domaene: "system" });
    const tranche = trancheFamille(TAG_PRAEFIX + "2026-10-07");
    const marke = tranche.filter((e) => e.aktion === "verlauf_archiv_grenze_ueberschritten");
    expect(marke, "le journal se dit a lui-meme qu'il a franchi le seuil").toHaveLength(1);
    expect(marke[0].details.grenze).toBe(4000);
    // 12.10.2026 · n°484 : la fenetre vive se vide par PAQUETS de cinquante
    // (sans cela sa tranche la plus ancienne se reecrirait a chaque acte, le
    // defaut meme qu'on corrige). Le seuil se franchit donc avec un paquet, et
    // non avec une entree. Ce que ce cas garde est INTACT : le franchissement
    // se voit, il dit son seuil, il dit combien l'archive porte, et le
    // compteur compte aussi la marque.
    const archiv = marke[0].details.archiv;
    expect(archiv, "et il dit combien il porte").toBeGreaterThan(4000);
    expect(lire(STAND_KEY).anzahl, "le compteur compte aussi la marque").toBe(archiv + 1);
  });

  it("compteur jamais ecrit : il se seme sur ce qui existe, sans rien perdre", async () => {
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(false);
    const { logEreignis } = await import("../verlauf.js");
    serveur(EVENTLOG_KEY, eintraege(FENSTER, 0, "2026-10-07"));
    serveur(EVENTLOG_ARCHIV_KEY, eintraege(30));
    serveur(TAG_PRAEFIX + "2026-10-06", eintraege(5, 400, "2026-10-06"));
    await logEreignis({ aktion: "probe", akteur: "Banc", domaene: "system" });
    // 30 anciennes + 5 en tranche + le PAQUET qui vient de deborder (n°484 :
    // la fenetre se vide par cinquante, pas par une).
    const stand = lire(STAND_KEY).anzahl;
    expect(stand, "le semis compte ce qui existe").toBeGreaterThan(35);
    // Et rien ne se perd : archive + fenetre = ce qui etait la, plus l'acte.
    let vive = JSON.parse(daten.get(EVENTLOG_KEY).value).length;
    for (const [k, r] of daten) {
      if (k.startsWith("state:eventlog_tag_")) vive += JSON.parse(r.value).length;
    }
    expect(stand + vive, "30 + 5 + 500 + l'acte").toBe(30 + 5 + FENSTER + 1);
  });
});
