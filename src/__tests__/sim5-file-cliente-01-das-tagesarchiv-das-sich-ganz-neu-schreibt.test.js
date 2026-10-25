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

let alterWindow, alterLocal, daten, lokal, geschrieben, tronque;

/** Tout ce qui PART : une ligne par appel à `window.storage.set`, avec le
 *  nombre d'octets du corps. C'est exactement ce que KW45 a compté sur le
 *  fil, et la seule grandeur que ce banc tient pour un fait. */
const octetsAuf = (key) => geschrieben.filter((z) => z.key === key)
  .reduce((s, z) => s + z.octets, 0);
const octetsGesamt = () => geschrieben.reduce((s, z) => s + z.octets, 0);
/** Tous les octets partis vers la FAMILLE des tranches d'archive, quel que
 *  soit le nom exact de la tranche — c'est la grandeur que KW45 a comptée. */
const octetsArchiv = () => geschrieben.filter((z) => z.key.startsWith(ARCHIV_TAG))
  .reduce((s, z) => s + z.octets, 0);
/** Ce que la famille des tranches CONTIENT, à l'instant où on la lit. */
const archivInhalt = () => [...daten.entries()]
  .filter(([k]) => k.startsWith(ARCHIV_TAG))
  .flatMap(([, r]) => JSON.parse(r.value));

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); geschrieben = []; tronque = new Set();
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
        // LE PLAFOND DU SERVEUR, pilotable. `sGetPraefix` ramène TOUTE une
        // famille ; la coordination a relevé que cette requête est la seule de
        // l'app au-dessus de 100 ms au staging, et le serveur la COUPE au-delà
        // de son plafond. `abgeschnitten` est la façon dont il le dit.
        if (tronque.has(praefix)) return { zeilen: [], abgeschnitten: true };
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
  it("① LE DÉFAUT : écrire 50 entrées fait partir l'archive du jour TOUT ENTIÈRE", async () => {
    const { tag, archivOctets } = saat(12600);          // ~2,9 Mo, l'ordre mesuré par KW45
    const { logEreignis } = await import("../lib/verlauf.js");
    const avant = archivInhalt().length;
    geschrieben = [];

    await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
      akteur: "Anna Weber", ref: "MA-1" });

    // CE QUI A RÉELLEMENT BOUGÉ. La fenêtre vive se vide par paquets de
    // cinquante (n°484) : cinquante entrées QUITTENT la fenêtre et doivent
    // bien être écrites quelque part. C'est le dénominateur honnête — pas
    // « une ligne », qui ferait passer pour du gaspillage un travail réel.
    const deplacees = archivInhalt().slice(avant);
    const octetsDeplaces = JSON.stringify(deplacees).length;
    const ecrits = octetsArchiv();
    const facteur = ecrits / Math.max(1, octetsDeplaces);

    expect(deplacees.length, "des entrées ont bien quitté la fenêtre vive")
      .toBeGreaterThan(0);
    console.log("[FILE-CLIENTE ①] " + deplacees.length + " entrées déplacées ("
      + octetsDeplaces + " octets) font partir " + ecrits + " octets d'archive"
      + " — facteur " + facteur.toFixed(1) + "× ; la journée en pesait "
      + archivOctets + " ; total du geste " + octetsGesamt() + " octets"
      + " ; tranches touchées : "
      + [...new Set(geschrieben.filter((z) => z.key.startsWith(ARCHIV_TAG))
        .map((z) => z.key))].join(", "));

    // ROUGE POUR LA BONNE RAISON : pas « c'est lent », mais « on émet la
    // JOURNÉE ENTIÈRE pour y ajouter cinquante entrées ». Ce que l'on écrit
    // doit être proportionnel à ce qui BOUGE, jamais à ce que la tranche
    // porte déjà. Le facteur 3 laisse toute la place à l'enveloppe JSON.
    expect(facteur, "les octets émis doivent suivre ce qui bouge, pas ce qui dort")
      .toBeLessThan(3);
    // Et la journée déjà archivée ne doit pas repartir sur le fil.
    expect(ecrits, "la journée déjà archivée ne repart pas").toBeLessThan(archivOctets);
    void tag;
  });

  it("② le geste métier se noie : son écriture pèse une miette des octets émis", async () => {
    saat(12600);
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
      + total + " émis — " + (part * 100).toFixed(2) + " % ; archive "
      + octetsArchiv() + " octets en "
      + geschrieben.filter((z) => z.key.startsWith(ARCHIV_TAG)).length + " écritures"
      + " ; fenêtre vive " + octetsAuf(LIVE) + " octets");

    // KW45 a mesuré 0,16 %. On exige simplement que l'écriture qui porte le
    // sens ne soit pas une miette : au moins un dixième des octets du geste.
    expect(part, "l'écriture métier ne doit pas être noyée par le journal")
      .toBeGreaterThan(0.1);
  });

  it("③ le coût croît avec la journée — la dispersion des latences, en octets", async () => {
    const { logEreignis } = await import("../lib/verlauf.js");

    const mesure = async (anzahl) => {
      daten = new Map(); lokal = new Map();
      saat(anzahl);
      geschrieben = [];
      await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
        akteur: "Anna Weber", ref: "MA-1" });
      // LA FAMILLE, pas une clef nommée : ce qui est mesuré est « combien
      // d'octets d'archive partent », quel que soit le nom de la tranche qui
      // les reçoit. Compter une seule clef ferait passer pour un gain un
      // simple changement de nom.
      return octetsArchiv();
    };

    const tot = await mesure(2000);     // le matin : la journée est courte
    const tard = await mesure(12000);   // le soir : elle pèse six fois plus

    console.log("[FILE-CLIENTE ③] même ligne — matin " + tot + " octets, soir "
      + tard + " octets, rapport " + (tard / Math.max(1, tot)).toFixed(1) + "×");

    // LE COÛT D'UNE LIGNE NE DOIT PAS DÉPENDRE DE L'HEURE QU'IL EST. Une
    // tranche bornée rend ces deux nombres du même ordre ; une tranche qui
    // enfle les met dans un rapport de six.
    expect(tot, "le matin, des octets partent bien").toBeGreaterThan(0);
    expect(tard, "une ligne ne doit pas coûter plus cher le soir que le matin")
      .toBeLessThan(tot * 2);
  });

  it("④ la tranche porte l'HEURE, et les tranches déjà écrites ne repartent plus", async () => {
    const { tag } = saat(12600);
    const { logEreignis, archivScheibeKey, archivTagKey } = await import("../lib/verlauf.js");
    geschrieben = [];

    await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
      akteur: "Anna Weber", ref: "MA-1" });

    const touchees = [...new Set(geschrieben.filter((z) => z.key.startsWith(ARCHIV_TAG))
      .map((z) => z.key))];
    // Les entrées qui débordent sont datées de 09 h : elles tombent dans la
    // tranche de LEUR heure, pas dans celle du jour.
    expect(touchees).toEqual([ARCHIV_TAG + tag + "__09"]);
    // LA TRANCHE DE JOUR DÉJÀ ÉCRITE N'EST PAS RÉÉCRITE — « rien n'est
    // supprimé, rien n'est migré », la décision de la clause 480.
    expect(touchees, "l'ancienne tranche de jour ne repart pas")
      .not.toContain(ARCHIV_TAG + tag);
    expect(daten.has(ARCHIV_TAG + tag), "elle est toujours là").toBe(true);

    // La clef se DÉDUIT de l'horodatage : aucun compteur, aucun index.
    expect(archivScheibeKey("2026-10-25T14:30:00.000Z"))
      .toBe(ARCHIV_TAG + "2026-10-25__14");
    // `archivTagKey` garde son sens et ses appelants.
    expect(archivTagKey("2026-10-25T14:30:00.000Z")).toBe(ARCHIV_TAG + "2026-10-25");
  });

  it("⑤ les bornes de lecture ramassent la tranche horaire — rien ne disparaît", async () => {
    const { logEreignis, verlaufArchiv, spanneWeit } = await import("../lib/verlauf.js");
    const { tag } = saat(10);
    await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
      akteur: "Anna Weber", ref: "MA-1" });

    // La tranche horaire existe bien, et elle porte des entrées.
    const horaire = ARCHIV_TAG + tag + "__09";
    expect(daten.has(horaire), "la tranche horaire est écrite").toBe(true);

    // ⚠ LE PIÈGE QUE CE PAS DEVAIT ÉVITER : `sGetBereich` compare la QUEUE de
    // la clef aux bornes. `"2026-10-25__09"` est PLUS GRAND que `"2026-10-25"` :
    // une borne posée au jour près aurait perdu la tranche, EN SILENCE. Ce qui
    // sauve, c'est l'élargissement d'un jour que `spanneWeit` pose déjà pour
    // le décalage UTC/local. On le vérifie, on ne le suppose pas.
    const weit = spanneWeit({ von: tag, bis: tag });
    expect(tag + "__09" <= weit.bis, "la tranche horaire tient sous la borne haute").toBe(true);
    expect(tag + "__09" >= weit.von, "et au-dessus de la borne basse").toBe(true);
    expect(tag + "__23" <= weit.bis, "y compris la dernière heure du jour").toBe(true);

    // Et pour de vrai, par la porte que les écrans utilisent.
    const borne = await verlaufArchiv(null, { von: tag, bis: tag });
    const sans = await verlaufArchiv();
    expect(borne.length, "la lecture bornée voit ce que la lecture entière voit")
      .toBe(sans.length);
    expect(borne.length, "et elle voit les entrées archivées à l'instant")
      .toBeGreaterThan(10);
  });

  it("⑥ un horodatage illisible retombe sur la tranche du jour — rien n'est perdu", async () => {
    const { archivScheibeKey } = await import("../lib/verlauf.js");
    // Pas d'heure lisible : la tranche du JOUR, exactement comme la clause 480.
    expect(archivScheibeKey("2026-10-25")).toBe(ARCHIV_TAG + "2026-10-25");
    // Pas de date du tout : la tranche « sans date », qui se lit comme les autres.
    expect(archivScheibeKey("n'importe quoi")).toBe(ARCHIV_TAG + "ohne-datum");
    expect(archivScheibeKey(null)).toBe(ARCHIV_TAG + "ohne-datum");
    expect(archivScheibeKey(undefined)).toBe(ARCHIV_TAG + "ohne-datum");
    // Une tranche « sans date » ne reçoit jamais de suffixe d'heure.
    expect(archivScheibeKey("ohne-datum")).toBe(ARCHIV_TAG + "ohne-datum");
  });

  // ============================================================
  //  ⑦ LE RÉGIME QUI DONNE 45 RÉÉCRITURES POUR UN GESTE — le compte que le
  //  temps ⑤ bis a relevé, et que mon premier modèle n'expliquait pas.
  //
  //  CE QUI EST TRANCHÉ, ET PAR QUI. J'avais déclaré deux branches possibles
  //  pour cet écart. La coordination a éliminé la première en montrant que le
  //  staging sert l'assise `0b36408ba` ; je l'ai revérifiée moi-même :
  //  `git diff 0b36408ba 5037cec25 -- src/lib/verlauf.js` est VIDE, et
  //  `EVENTLOG_RAND = 50` y est bien. **Le staging a le n°484.** Reste la
  //  seconde branche, et ce cas-ci la nomme.
  //
  //  LE MÉCANISME, à la ligne près. Le paquet de cinquante est pris comme
  //  ceci (`verlauf.js`) :
  //
  //      const kopf = alle.slice(0, Math.min(Math.max(genug, zuviel),
  //                                          alle.length - 1));
  //
  //  Il est donc PLAFONNÉ PAR `alle.length - 1` : par ce que la tranche
  //  d'AUJOURD'HUI porte, et rien d'autre. Or depuis le n°484 la fenêtre vive
  //  est une FAMILLE — la tranche du jour PLUS celles des jours précédents —
  //  et son total vit dans un compteur. Les entrées des jours précédents ne
  //  peuvent entrer dans le paquet que par `liveScheiben()`, une lecture par
  //  préfixe. **Quand cette lecture revient TRONQUÉE** (le plafond du serveur,
  //  que la coordination a relevé comme la seule requête de l'app au-dessus de
  //  100 ms au staging), `scheiben` vaut `null` et le paquet ne peut plus
  //  venir que de la tranche du jour.
  //
  //  Si celle-ci est presque vide pendant que le compteur, lui, est au-dessus
  //  des cinq cents, alors à chaque acte : `zuviel > 0`, mais `kopf` est
  //  plafonné à une poignée d'entrées. **UNE entrée archivée, UNE réécriture
  //  entière de l'archive, et cela à CHAQUE ACTE** — c'est-à-dire « 101
  //  écritures pour cent actes », le défaut que le n°484 cite dans son propre
  //  commentaire comme celui qu'il ferme. Il le ferme quand le paquet est
  //  disponible, et pas quand il ne l'est pas.
  //
  //  CE CAS NE CORRIGE PAS CELA, et c'est voulu : la borne de la fenêtre vive
  //  est le chantier du n°484, pas le mien, et je ne l'absorbe pas. Il
  //  l'ÉTABLIT, pour que le gain de ma correction soit chiffré sur le COMPTE
  //  RÉEL et non sur un compte théorique — une troisième mesure fausse de
  //  cette campagne serait de trop.
  //
  //  LES DEUX CÔTÉS SONT MESURÉS, pas déduits l'un de l'autre. Ce même cas a
  //  été joué sur un arbre témoin à `5037cec25` (worktree séparé, le code
  //  d'AVANT la correction), avec la même semence :
  //
  //      écritures d'archive pour 10 actes ....  10  →  10   (inchangé : ce
  //                                                           n'est pas mon
  //                                                           chantier)
  //      octets d'archive émis ......... 40 697 590  →  9 692
  //      par écriture ................... 4 069 759  →  969
  //
  //  Soit **×4 199** dans le régime réel du staging. Et le compte se referme
  //  sur la mesure de KW45 : 45 réécritures × ~2,9 Mo de tranche de jour font
  //  bien les 129,2 Mo qu'elle a relevés, c'est-à-dire 97 % des octets du
  //  geste. Le mécanisme est désormais expliqué de bout en bout.
  // ============================================================
  it("⑦ paquet indisponible : UNE réécriture d'archive PAR ACTE — le compte de KW45", async () => {
    const tag = heute();
    const veille = new Date(Date.parse(tag + "T00:00:00.000Z") - 86400000)
      .toISOString().slice(0, 10);

    // La fenêtre vive est une FAMILLE au-dessus de sa borne : son compteur dit
    // cinq cents, mais la tranche du JOUR ne porte presque rien — tout dort
    // dans la tranche de la veille.
    serveur(LIVE, [eintrag(1, tag + "T09:00:00.000Z")]);
    serveur(LIVE_STAND, { anzahl: 500, stand: tag + "T09:00:00.000Z" });
    const hier = [];
    for (let i = 0; i < 499; i++) hier.push(eintrag(2000000 + i, veille + "T09:00:00.000Z"));
    serveur("state:eventlog_tag_" + veille, hier);
    // L'archive du jour, déjà grosse — l'état mesuré au staging.
    const archiv = [];
    for (let i = 0; i < 12600; i++) archiv.push(eintrag(i, tag + "T08:00:00.000Z"));
    serveur(ARCHIV_TAG + tag, archiv);
    serveur(ARCHIV_STAND, { anzahl: 12600, stand: tag + "T08:00:00.000Z" });
    // ET LE PLAFOND MORD : la famille de la fenêtre vive ne se lit plus.
    tronque.add("state:eventlog_tag_");

    const { logEreignis } = await import("../lib/verlauf.js");
    geschrieben = [];

    const ACTES = 10;
    for (let i = 0; i < ACTES; i++) {
      await logEreignis({ aktion: "dokument_entfernt", domaene: "personalakte",
        akteur: "Anna Weber", ref: "MA-" + i });
    }

    const ecrituresArchiv = geschrieben.filter((z) => z.key.startsWith(ARCHIV_TAG)).length;
    const octets = octetsArchiv();
    console.log("[FILE-CLIENTE ⑦] " + ACTES + " actes → " + ecrituresArchiv
      + " écritures d'archive (" + octets + " octets, soit "
      + Math.round(octets / Math.max(1, ecrituresArchiv)) + " par écriture)"
      + " ; la tranche de JOUR en pesait " + JSON.stringify(archiv).length);

    // ① LE RÉGIME EST BIEN CELUI-LÀ : une réécriture par acte, ou presque.
    //    C'est ce qui donne 45 réécritures pour un geste de ~45 lignes, et
    //    c'est ce que mon modèle « une pour cinquante » ne prévoyait pas.
    expect(ecrituresArchiv, "le paquet ne borne pas : chaque acte archive")
      .toBeGreaterThanOrEqual(ACTES);

    // ② ET LA CORRECTION TIENT DANS CE RÉGIME-LÀ AUSSI : ce qui part reste
    //    proportionnel à ce qui bouge. Avant elle, chacune de ces réécritures
    //    aurait emporté la JOURNÉE ENTIÈRE (clause ①, ~4 Mo) : dix actes
    //    auraient donc émis ~40 Mo. Ici on reste sous le mégaoctet.
    expect(octets, "dix actes ne doivent pas émettre dix journées")
      .toBeLessThan(JSON.stringify(archiv).length);
  });
});
