// ============================================================
//  SIM5 · n°484-PAQUET ① — LE PAQUET NE BORNE PAS : UNE ÉCRITURE D'ARCHIVE
//  PAR ACTE, INDÉFINIMENT.
//
//  CE QUE JE REPRENDS, ET DE QUI. Le lot FILE-CLIENTE a ÉTABLI ce défaut dans
//  la clause ⑦ de son banc (`sim5-file-cliente-01-…`) et a refusé de le
//  corriger : le corriger change la POLITIQUE D'ÉVICTION, et il ne voulait pas
//  mêler deux politiques dans un correctif. La coordination soutient ce refus.
//  Je reprends donc son régime, je le rejoue chez moi, et je l'étends là où sa
//  clause ⑦ s'arrête : elle MONTRE le régime, elle ne dit pas PAR QUELLE PORTE
//  on y entre, ni ce qu'il coûte sur CET arbre.
//
//  L'ARBRE. Ces mesures valent sur `lot-n484-paquet`, qui part de
//  `lot-file-cliente-latenz` — donc AVEC le correctif `archivScheibeKey`
//  (tranche d'archive à l'HEURE), qui n'est encore dans aucun train. Elles ne
//  se comparent pas à une mesure prise sur `fonte-train25` sans le dire.
//
//  LE MÉCANISME, à la ligne près (`src/lib/verlauf.js`) :
//
//      let genug = Math.max(zuviel, EVENTLOG_RAND);          // 50
//      for (const z of (scheiben || []).sort(…)) { … }       // les jours passés
//      if (zuviel > 0 && alle.length > 1) {
//        const kopf = alle.slice(0, Math.min(Math.max(genug, zuviel),
//                                            alle.length - 1));
//
//  `alle.length - 1` est un plafond LÉGITIME — il garde au moins l'entrée
//  qu'on vient d'écrire dans la fenêtre vive. Mais il est aussi le SEUL
//  plafond : quand la tranche du jour est presque vide, il rend une POIGNÉE
//  d'entrées là où le paquet en demande cinquante. Un paquet tronqué n'est pas
//  un paquet : la fenêtre ne redescend pas, `zuviel` reste positif, et l'acte
//  suivant recommence. C'est un régime STABLE, pas un à-coup.
//
//  LES TROIS CONDITIONS, et il les faut TOUTES LES TROIS :
//    (a) le compteur `state:eventlog_stand` se lit, et il est ≥ 500 ;
//    (b) les tranches des jours passés ne sont PAS DRAINÉES — le paquet ne
//        peut donc venir que de la tranche du jour ;
//    (c) la tranche du jour porte moins de 50 entrées.
//
//  ============================================================
//  ET (b) N'ARRIVE PAS PAR LA PORTE QU'ON M'A DONNÉE. C'est le point où ce
//  lot contredit l'en-tête de la clause ⑦ de FILE-CLIENTE ET la note de la
//  coordination. Les deux nomment « le plafond du serveur qui tronque
//  `liveScheiben()` ». J'ai mesuré les deux portes, et aucune des deux n'est
//  celle qui mord :
//
//    · LE PLAFOND est un nombre de LIGNES — `PRAEFIX_MAX = 20 000`
//      (`src/supabase.js`) — et la famille vive porte UNE ligne par JOUR
//      (`liveTagKey` = préfixe + `ts.slice(0,10)`). Il faudrait cinquante-
//      quatre ans de journal pour le toucher. ② le pose.
//    · LA LECTURE QUI LÈVE (hors ligne) ouvre bien `scheiben = null`, mais
//      elle n'est pas nécessaire : le défaut est là SANS elle. ③ le montre.
//
//  LA VRAIE PORTE EST UNE LIGNE DE GARDE, et elle est toujours fermée :
//
//      for (const z of (scheiben || []).sort(…)) {
//        if (genug <= 0) break;
//        if (!frischGelesen(z.key)) continue;     // ← ICI
//
//  `liveScheiben()` lit PAR PRÉFIXE, et `sGetPraefix` le dit en toutes
//  lettres : « Aucune version n'est retenue » — la porte est en LECTURE
//  SEULE. Or `frischGelesen(k)` n'est rien d'autre que `versionen.has(k)`.
//  En mode équipe, une tranche que la page n'a jamais lue par `sGet` n'a
//  donc AUCUNE version, `frischGelesen` rend FAUX, et le `continue` saute la
//  tranche. **La boucle de drainage ne draine jamais rien**, et rien dans ce
//  chemin ne fait jamais le `sGet` qui la rouvrirait : l'état ne se répare
//  pas tout seul, il dure toute la session de page.
//
//  QUAND CELA ARRIVE, en une phrase : au premier acte d'un jour nouveau, la
//  ROTATION fait bien un `sGet` sur la tranche de la veille — ce jour-là,
//  tout va bien. Mais `versionen` est une Map de MODULE : **un rechargement
//  de page la vide**. Après un rechargement, la tranche de la veille porte
//  ses quatre cent cinquante entrées, le compteur dit cinq cents, et plus
//  personne ne la relit. Chaque acte archive alors UNE entrée et réécrit la
//  tranche d'archive. C'est « 101 écritures pour cent actes », et c'est
//  aussi « 45 réécritures pour un geste de 45 lignes » — le compte de KW45,
//  sans avoir besoin d'un plafond que personne n'a jamais touché.
//
//  CE QUE CELA CHANGE POUR LE CORRECTIF, et c'est la raison d'être de ce
//  lot : FILE-CLIENTE a refusé de corriger parce que « corriger ce paquet
//  change la politique d'éviction ». C'est vrai d'un correctif, et FAUX de
//  l'autre. Rendre au drainage sa lecture fraîche ne change AUCUNE
//  politique : cela fait faire au code ce que son propre commentaire dit
//  déjà qu'il fait. Voir `RENDU.md` : deux options, et une seule est une
//  décision de conception.
// 
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const ARCHIV_TAG = "state:eventlog_archiv_tag_";
const ARCHIV_STAND = "state:eventlog_archiv_stand";
const LIVE = "state:eventlog";
const LIVE_STAND = "state:eventlog_stand";
const LIVE_TAG = "state:eventlog_tag_";

/** LE PLAFOND RÉEL DU SERVEUR, recopié de `src/supabase.js` (`PRAEFIX_MAX`).
 *  Il est écrit ici en clair pour que ② le compare au fichier : un banc qui
 *  invente son propre plafond mesurerait sa propre doublure. */
const PRAEFIX_MAX_ATTENDU = 20000;

let alterWindow, alterLocal, daten, lokal, geschrieben, praefixWirft;

const octetsAuf = (key) => geschrieben.filter((z) => z.key === key)
  .reduce((s, z) => s + z.octets, 0);
const schreibungen = (praefix) => geschrieben.filter((z) => z.key.startsWith(praefix)).length;
const octetsPraefix = (praefix) => geschrieben.filter((z) => z.key.startsWith(praefix))
  .reduce((s, z) => s + z.octets, 0);

// ============================================================
//  LA CARTE DES VERSIONS EST UNE MAP DE MODULE, ET ELLE COLLE D'UN CAS À
//  L'AUTRE. Ce n'est pas une coquetterie de banc : c'est le mécanisme même
//  qu'on mesure. Un seul `sGet` posé par un cas précédent rendrait
//  `frischGelesen` vrai dans tous les suivants, et le défaut disparaîtrait —
//  j'ai fait l'erreur, et ⑤ est passé au VERT pour cette seule raison.
//  `vi.resetModules()` remet la page à neuf, comme un rechargement.
// ============================================================
const neueSeite = async () => { vi.resetModules(); return import("../lib/verlauf.js"); };

beforeEach(() => {
  vi.resetModules();
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); geschrieben = []; praefixWirft = new Set();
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
      PRAEFIX_MAX: PRAEFIX_MAX_ATTENDU,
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
      // ============================================================
      //  LA DOUBLURE APPLIQUE LA RÈGLE DU VRAI SERVEUR, pas un raccourci.
      //  `src/supabase.js` : `.limit(PRAEFIX_MAX)` puis
      //  `abgeschnitten: roh.length >= PRAEFIX_MAX`. La troncature n'est donc
      //  PAS pilotable par un interrupteur — elle se MÉRITE, en posant autant
      //  de lignes que le plafond. C'est exactement ce que ② va faire, et la
      //  raison pour laquelle ce banc ne peut pas se tromper de porte.
      //
      //  `praefixWirft` est l'AUTRE porte, et une autre chose : la lecture qui
      //  LÈVE (hors ligne — `sGetPraefix` le dit en toutes lettres —, backend
      //  sans la porte, réseau tombé, RLS). Elle ne rend pas `abgeschnitten`,
      //  elle ne rend rien du tout.
      // ============================================================
      async getPraefix(praefix) {
        if (praefixWirft.has(praefix)) throw new Error("getPraefix : hors ligne");
        const e = [...daten.entries()].filter(([k]) => k.startsWith(praefix)).sort(trier);
        const roh = e.slice(0, PRAEFIX_MAX_ATTENDU);
        return {
          zeilen: roh.map(([k, r]) => ({ key: k, value: r.value })),
          abgeschnitten: roh.length >= PRAEFIX_MAX_ATTENDU,
        };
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

/** La même entrée que FILE-CLIENTE, au même poids (~230 octets en production) :
 *  deux bancs qui mesurent le même chemin doivent mesurer la même chose. */
const eintrag = (i, ts) => ({
  id: "ev-" + String(i).padStart(7, "0"), ts, domaene: "personalakte",
  aktion: "dokument_entfernt", akteur: "Anna Weber", rolle: "Einsatzplanung",
  ref: "MA-" + (i % 97), details: { notiz: "x".repeat(120) }, demo: false,
});

const heute = () => new Date().toISOString().slice(0, 10);
const veilleDe = (tag) => new Date(Date.parse(tag + "T00:00:00.000Z") - 86400000)
  .toISOString().slice(0, 10);

/** LE RÉGIME DE LA CLAUSE ⑦ DE FILE-CLIENTE, repris trait pour trait :
 *  compteur à 500, tranche du jour quasi vide, le reste dormant dans la
 *  tranche de la veille, archive du jour déjà grosse. */
function saat({ tag = heute(), imTag = 1, archivGross = 12600 } = {}) {
  const tagEintraege = [];
  for (let i = 0; i < imTag; i++) tagEintraege.push(eintrag(i, tag + "T09:00:00.000Z"));
  serveur(LIVE, tagEintraege);
  serveur(LIVE_STAND, { anzahl: 500, stand: tag + "T09:00:00.000Z" });
  const veille = veilleDe(tag);
  const hier = [];
  for (let i = 0; i < 500 - imTag; i++) hier.push(eintrag(2000000 + i, veille + "T09:00:00.000Z"));
  serveur(LIVE_TAG + veille, hier);
  const archiv = [];
  for (let i = 0; i < archivGross; i++) archiv.push(eintrag(i, tag + "T08:00:00.000Z"));
  serveur(ARCHIV_TAG + tag, archiv);
  serveur(ARCHIV_STAND, { anzahl: archivGross, stand: tag + "T08:00:00.000Z" });
  return { tag, veille, archivOctets: JSON.stringify(archiv).length };
}

const actes = async (logEreignis, n) => {
  for (let i = 0; i < n; i++) {
    await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
      akteur: "Anna Weber", ref: "MA-" + i });
  }
};

describe("SIM5 · n°484-PAQUET ① — le paquet ne borne pas", () => {
  // ============================================================
  //  ① LE PAQUET BORNE À NOUVEAU. Cent actes, et le paquet de cinquante doit
  //  faire DEUX écritures d'archive.
  //
  //  AVANT LE CORRECTIF, ce cas était ROUGE et disait (poussé tel quel au
  //  jalon ① de ce lot, commit `n484-PAQUET ①`) :
  //
  //    [n484-PAQUET ①] 100 actes → 100 écritures d'archive (1 034 027 octets) ;
  //                    attendu ≤ 3 ; écritures TOTALES 400 ;
  //                    compteur vif 100 ; compteur d'archive 100
  //
  //  Le nombre d'écritures suivait le nombre d'ACTES : le correctif du n°484
  //  (« la tranche la plus ancienne n'est réécrite qu'une fois par paquet, et
  //  non à chaque acte ») était en défaut dans ce régime-là, mot pour mot.
  // ============================================================
  it("① cent actes font deux écritures d'archive, pas cent", async () => {
    saat();
    const { logEreignis } = await import("../lib/verlauf.js");
    geschrieben = [];

    const ACTES = 100;
    await actes(logEreignis, ACTES);

    const ecritures = schreibungen(ARCHIV_TAG);
    const attendu = Math.ceil(ACTES / 50) + 1;   // le paquet, plus une marge
    console.log("[n484-PAQUET ①] " + ACTES + " actes → " + ecritures
      + " écritures d'archive (" + octetsPraefix(ARCHIV_TAG) + " octets) ;"
      + " attendu avec un paquet qui borne : ≤ " + attendu
      + " ; écritures totales " + geschrieben.length
      + " ; compteur vif " + schreibungen(LIVE_STAND)
      + " ; compteur d'archive " + schreibungen(ARCHIV_STAND));

    expect(ecritures, "le paquet de cinquante doit borner le nombre d'écritures")
      .toBeLessThanOrEqual(attendu);
  });

  // ============================================================
  //  ② LA PREMIÈRE PORTE — LE PLAFOND DU SERVEUR — EST HORS D'ATTEINTE, et
  //  c'est le point où je contredis l'en-tête de la clause ⑦ de FILE-CLIENTE
  //  et la note de la coordination. Les deux nomment « le plafond du serveur »
  //  comme ce qui tronque `liveScheiben()`. Le plafond est un nombre de
  //  LIGNES — `PRAEFIX_MAX = 20 000` — et la famille vive porte UNE ligne par
  //  JOUR (`liveTagKey` = préfixe + `ts.slice(0,10)`). Il faudrait donc 20 000
  //  jours, soit cinquante-quatre ans, pour la toucher.
  //
  //  Ce banc ne le raisonne pas, il le POSE : 2 000 tranches (cinq ans et
  //  demi) ne tronquent pas, et le défaut n'apparaît pas par cette porte.
  // ============================================================
  it("② le plafond du serveur compte des LIGNES, et la famille vive en a une par jour", async () => {
    const { sGetPraefix } = await import("../lib/storage.js");
    const tag = heute();
    // Cinq ans et demi de tranches vives, une par jour, comme le code les nomme.
    for (let i = 1; i <= 2000; i++) {
      const j = new Date(Date.parse(tag + "T00:00:00.000Z") - i * 86400000)
        .toISOString().slice(0, 10);
      serveur(LIVE_TAG + j, []);
    }
    const r = await sGetPraefix(LIVE_TAG);
    console.log("[n484-PAQUET ②] " + r.zeilen.length + " tranches vives lues,"
      + " abgeschnitten=" + r.abgeschnitten + " ; plafond " + PRAEFIX_MAX_ATTENDU
      + " lignes, soit " + (PRAEFIX_MAX_ATTENDU / 365).toFixed(1) + " ans de tranches");
    expect(r.zeilen.length).toBe(2000);
    expect(r.abgeschnitten, "cinq ans et demi de journal ne touchent pas le plafond")
      .toBe(false);
  });

  it("② bis le plafond du banc est celui du code, pas une invention du banc", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../supabase.js", import.meta.url), "utf8");
    const m = src.match(/PRAEFIX_MAX:\s*(\d+)/);
    expect(m, "`PRAEFIX_MAX` se lit dans `src/supabase.js`").not.toBe(null);
    expect(Number(m[1]), "et le banc mesure CE plafond-là").toBe(PRAEFIX_MAX_ATTENDU);
    // La troncature se juge sur ce que le serveur a RENDU : `>= PRAEFIX_MAX`.
    expect(src).toMatch(/abgeschnitten:\s*roh\.length\s*>=\s*SUPABASE_SPEICHER\.PRAEFIX_MAX/);
  });

  // ============================================================
  //  ③ LA SECONDE PORTE — LA LECTURE QUI LÈVE — EST CELLE QUI MORD. Elle est
  //  écrite en toutes lettres dans `sGetPraefix` : « HORS LIGNE, elle LÈVE ».
  //  `logEreignis` l'attrape (`catch { scheiben = null; }`) et poursuit. C'est
  //  la MÊME valeur `null` que la troncature, et donc le même régime — mais
  //  elle, elle arrive pour de vrai.
  // ============================================================
  it("③ ce qui RESTE : hors ligne, la tête du jour rend encore un paquet tronqué", async () => {
    const tag = heute();

    // (a) la famille se lit : le drainage fait son paquet, et le compte borne.
    saat({ tag });
    let { logEreignis } = await neueSeite();
    geschrieben = [];
    await actes(logEreignis, 60);
    const lisible = schreibungen(ARCHIV_TAG);

    // (b) la même semence, mais la lecture lève pour de bon. Page NEUVE :
    //     sans cela, les versions posées en (a) fausseraient (b).
    daten = new Map(); lokal = new Map();
    const b = saat({ tag });
    praefixWirft.add(LIVE_TAG);
    ({ logEreignis } = await neueSeite());
    geschrieben = [];
    await actes(logEreignis, 60);
    const wirft = schreibungen(ARCHIV_TAG);
    const veilleIntacte = JSON.parse(daten.get(LIVE_TAG + b.veille).value).length;

    console.log("[n484-PAQUET ③] 60 actes — famille LISIBLE : " + lisible
      + " écritures d'archive ; famille qui LÈVE : " + wirft + " écritures"
      + " ; tranche de la veille hors ligne : " + veilleIntacte + " entrées (intacte)");

    expect(lisible, "famille lisible : le paquet borne").toBeLessThanOrEqual(2);

    // CE QUI N'EST PAS CORRIGÉ ICI, ET POURQUOI. Hors ligne, `scheiben` vaut
    // `null` : le paquet ne peut venir que de la tête du jour, que
    // `alle.length - 1` plafonne à une poignée. Une écriture par acte, donc,
    // dans ce régime-là seulement. Le fermer demande de laisser la fenêtre
    // vive DÉPASSER sa borne en attendant de pouvoir faire un vrai paquet :
    // c'est un changement de POLITIQUE D'ÉVICTION, et il n'appartient pas à
    // ce lot de le trancher. Voir `RENDU.md`, option B.
    expect(wirft, "hors ligne, le régime d'une écriture par acte subsiste")
      .toBeGreaterThanOrEqual(60);

    // MAIS RIEN N'EST PERDU, et c'est la doctrine de la maison : une tranche
    // que la page n'a pas pu relire n'est JAMAIS réécrite.
    expect(veilleIntacte, "hors ligne, la tranche de la veille reste entière")
      .toBe(499);
  });

  // ============================================================
  //  ③ bis LA GARDE NE SE LÈVE PAS, ELLE SE MÉRITE. Avant le correctif, le
  //  seul discriminant était `frischGelesen(z.key)` : une tranche lue par
  //  `sGet` était drainée, la même lue seulement par préfixe ne l'était pas.
  //
  //    [n484-PAQUET ③bis] AVANT — sans lecture fraîche : 499 entrées (rien
  //      n'est drainé, 1 écriture d'archive pour 1 entrée) ; avec lecture
  //      fraîche : 449 entrées (le paquet de 50 part)
  //
  //  Le correctif ne supprime pas la garde — il fait la lecture qui la
  //  satisfait. Les deux colonnes doivent donc maintenant dire la même chose,
  //  et hors ligne la garde doit tenir comme avant.
  // ============================================================
  it("③ bis avec ou sans lecture préalable, le paquet part — et hors ligne, rien ne bouge", async () => {
    const tag = heute();

    // (a) la page sort d'un rechargement : aucune version en mémoire.
    const a = saat({ tag });
    let { logEreignis } = await neueSeite();
    geschrieben = [];
    await logEreignis({ aktion: "a", domaene: "personalakte", akteur: "A", ref: "r" });
    const sans = JSON.parse(daten.get(LIVE_TAG + a.veille).value).length;

    // (b) la MÊME semence, avec un `sGet` préalable qui pose la version.
    daten = new Map(); lokal = new Map();
    const b = saat({ tag });
    ({ logEreignis } = await neueSeite());
    const { sGet } = await import("../lib/storage.js");
    await sGet(LIVE_TAG + b.veille, []);
    geschrieben = [];
    await logEreignis({ aktion: "a", domaene: "personalakte", akteur: "A", ref: "r" });
    const avec = JSON.parse(daten.get(LIVE_TAG + b.veille).value).length;

    // (c) hors ligne : la garde tient, et la tranche n'est pas touchée.
    daten = new Map(); lokal = new Map();
    const c = saat({ tag });
    praefixWirft.add(LIVE_TAG);
    ({ logEreignis } = await neueSeite());
    geschrieben = [];
    await logEreignis({ aktion: "a", domaene: "personalakte", akteur: "A", ref: "r" });
    const horsLigne = JSON.parse(daten.get(LIVE_TAG + c.veille).value).length;

    console.log("[n484-PAQUET ③bis] tranche de la veille après UN acte —"
      + " sans lecture préalable : " + sans + " ; avec : " + avec
      + " ; hors ligne : " + horsLigne + " (intacte)");

    expect(sans, "sans lecture préalable, le paquet de cinquante part quand même").toBe(449);
    expect(avec, "et avec, il part de la même façon").toBe(449);
    expect(horsLigne, "hors ligne, la garde tient : la tranche n'est pas touchée").toBe(499);
  });

  // ============================================================
  //  ④ LES TROIS CONDITIONS SONT NÉCESSAIRES, une par une. Sans cela je
  //  rendrais « ça arrive quand la lecture tombe », ce qui est faux : la
  //  lecture peut tomber sans que rien de mauvais n'arrive.
  // ============================================================
  it("④ la tranche du jour pleine suffit à borner : le plafond ne mord que vide", async () => {
    const tag = heute();
    // La tranche du JOUR porte les cinq cents : le plafond `alle.length - 1`
    // ne mord pas, et le paquet borne. C'est le régime sain, et c'est celui
    // que les bancs voisins mesuraient — ils ne semaient pas de tranche de
    // veille, donc ils ne pouvaient pas voir le défaut.
    serveur(LIVE, Array.from({ length: 500 }, (_, i) => eintrag(i, tag + "T09:00:00.000Z")));
    serveur(LIVE_STAND, { anzahl: 500, stand: tag + "T09:00:00.000Z" });
    serveur(ARCHIV_TAG + tag, []);
    serveur(ARCHIV_STAND, { anzahl: 0, stand: tag + "T08:00:00.000Z" });

    const { logEreignis } = await import("../lib/verlauf.js");
    geschrieben = [];
    await actes(logEreignis, 60);

    const ecritures = schreibungen(ARCHIV_TAG);
    console.log("[n484-PAQUET ④] AUCUNE tranche de veille, tranche du jour pleine :"
      + " 60 actes → " + ecritures + " écritures d'archive");
    expect(ecritures, "le plafond ne mord pas quand la tranche du jour est pleine")
      .toBeLessThanOrEqual(3);
  });

  it("④ bis le compteur illisible NE SUFFIT PAS non plus : sans lui, on n'archive pas", async () => {
    const tag = heute();
    saat({ tag });
    daten.delete(LIVE_STAND);          // compteur jamais écrit
    praefixWirft.add(LIVE_TAG);        // et la semence par préfixe lève aussi
    const { logEreignis } = await import("../lib/verlauf.js");
    geschrieben = [];
    await actes(logEreignis, 60);
    const ecritures = schreibungen(ARCHIV_TAG);
    console.log("[n484-PAQUET ④bis] compteur absent ET semence par préfixe qui lève :"
      + " 60 actes → " + ecritures + " écritures d'archive");
    // `standBasis` retombe sur `altes.length` (1) : `zuviel` est négatif, rien
    // ne sort. La fenêtre grossit — un autre défaut, pas celui-ci.
    expect(ecritures, "sans compteur lisible, le chemin d'archivage ne s'ouvre pas")
      .toBe(0);
  });

  // ============================================================
  //  ⑤ CE QUE LE RÉGIME RESTANT (hors ligne) COÛTE SUR *CET* ARBRE, et il
  //  faut le dire avec sa
  //  composition et son régime — c'est la leçon que FILE-CLIENTE a payée
  //  aujourd'hui (×26 annoncé sur un compte théorique, ×4 199 mesuré sur le
  //  régime réel).
  //
  //  SUR CET ARBRE (`lot-n484-paquet`, qui porte `archivScheibeKey`), la
  //  tranche d'archive écrite est celle de l'HEURE et elle est NEUVE : chaque
  //  réécriture ne pèse donc plus la journée, mais ce que l'heure a déjà reçu.
  //  **Le désastre d'OCTETS est déjà fermé par FILE-CLIENTE.** Ce qui reste du
  //  défaut du paquet est un compte d'ÉCRITURES — d'allers-retours — et une
  //  croissance quadratique des octets DANS L'HEURE.
  //
  //  Annoncer ici « 129,2 Mo » serait rejouer exactement la faute citée : ce
  //  chiffre est celui de `fonte-train25`, SANS `archivScheibeKey`. Ce cas
  //  mesure les deux côtés, il n'en déduit aucun.
  // ============================================================
  it("⑤ la composition du coût restant : des écritures, et des octets en n²", async () => {
    const tag = heute();
    const mesure = async (n) => {
      daten = new Map(); lokal = new Map(); praefixWirft = new Set();
      saat({ tag });
      praefixWirft.add(LIVE_TAG);                  // le régime qui subsiste
      const { logEreignis } = await neueSeite();   // un rechargement de page
      geschrieben = [];
      await actes(logEreignis, n);
      return { ecritures: schreibungen(ARCHIV_TAG), octets: octetsPraefix(ARCHIV_TAG),
        total: geschrieben.length, vif: octetsAuf(LIVE) };
    };

    const a = await mesure(25);
    const b = await mesure(100);

    console.log("[n484-PAQUET ⑤ · hors ligne] 25 actes → " + a.ecritures + " écritures d'archive, "
      + a.octets + " octets ; 100 actes → " + b.ecritures + " écritures, "
      + b.octets + " octets"
      + " — écritures ×" + (b.ecritures / Math.max(1, a.ecritures)).toFixed(1)
      + " pour 4× les actes, octets ×" + (b.octets / Math.max(1, a.octets)).toFixed(1)
      + " ; écritures TOTALES (toutes clefs) " + a.total + " → " + b.total);

    // Les écritures suivent les actes : linéaire, et c'est déjà le défaut.
    expect(b.ecritures / Math.max(1, a.ecritures), "les écritures suivent les actes")
      .toBeGreaterThan(3.5);
    // Les octets, eux, suivent le CARRÉ : chaque réécriture emporte tout ce
    // que l'heure a déjà reçu. 4× les actes font donc ~16× les octets.
    expect(b.octets / Math.max(1, a.octets), "les octets de l'heure croissent en n²")
      .toBeGreaterThan(8);
  });
});
