// ============================================================
//  SIM5 · LE JOURNAL DANS LA CHAINE DE LA CLEF — une porte metier qui attend
//  sa ligne de Verlauf A L'INTERIEUR de la file de sa propre clef fait
//  attendre derriere elle TOUT ce qui touche cette clef, et le geste suivant
//  n'atteint jamais son `sSet` : il n'existe que dans la memoire de l'onglet.
//
//  CE QUI L'A FAIT NAITRE, reproduit au staging par la fenetre « Probleme
//  CPU » (essai a deux navigateurs, 22.10.2026 10:13 UTC) : au moment du
//  blocage, la sonde des files rend `state:koordination` BLOQUEE et
//  `state:eventlog` BLOQUEE, tandis que `state:notifv2`,
//  `state:eventlog_stand` et `state:lehren` restent LIBRES. Le PREMIER geste
//  atteint le serveur mais sa promesse ne se tient pas ; le SECOND reste
//  retenu AVANT son propre `sSet`. Fermer l'onglet = saisie perdue.
//
//  LA CAUSE, LUE AU SOURCE, et elle est la meme dans dix-neuf modules :
//    · `src/modules/koordination/repository.js:239` — `todoSpeichern`, porte
//      de `seriellesRepository(KOORD_KEY, …)` (l.3300 et suivantes), donc
//      executee DANS `sSeriell("state:koordination", …)` ;
//    · l.357 — `await sSet(KOORD_KEY, …)` : SA donnee est ecrite, et le geste
//      pourrait rendre la main ici ;
//    · l.370 — `await spure({ aktion: "aufgabe_angelegt", … })`, et
//      `spure` (l.127) est `await logEreignis(…)` ;
//    · `src/lib/verlauf.js:310-312` — `logEreignis` entre dans
//      `sSeriell(EVENTLOG_KEY, …)` : UNE AUTRE FILE, avec son `sGet`, son
//      `sSet` et sa rotation du jour.
//  Le maillon de `state:koordination` reste donc ouvert tant que la file de
//  `state:eventlog` n'a pas fini. Au staging, une requete du journal prend de
//  4 a 20 s, avec des reprises sur collision.
//
//  LE POINT COMMUN, et pourquoi le banc est ici. Dix-neuf modules portent le
//  meme `spure` (`git grep "async function spure"` : koordination, verwaltung,
//  fuhrpark, antraege, notation, notifications, bestaetigung, dokumentation,
//  ln ×3, smart, todo, projekte, datencenter, auditMappe, ketten, erfahrung,
//  nichtkonformitaeten), environ 215 appels. Le mecanisme, lui, vit dans
//  `src/lib/verlauf.js` et `src/lib/storage.js` : c'est la qu'on le ferme,
//  une fois. Le banc joue donc la VRAIE `logEreignis` et le VRAI
//  `seriellesRepository`, jamais une doublure qui aurait le motif sans la
//  chose.
//
//  CE QUE LE BANC EXIGE, les trois phrases :
//   (a) la promesse du premier geste se tient DES QUE SA DONNEE est ecrite,
//       sans attendre le journal ;
//   (b) le second geste sur la MEME clef atteint son `sSet` ;
//   (c) un geste retenu derriere la chaine figure dans `ausstand` AVANT
//       d'attendre le reseau (doctrine B : la saisie d'un homme sur un
//       chantier ne se perd pas parce qu'un onglet se ferme).
//  Et deux temoins : la ligne de Verlauf ne se perd pas non plus, et le
//  chemin normal ne paie rien.
//
//  CE QUE LE BANC N'EXIGE PAS : que le journal soit RAPIDE, ni qu'une ecriture
//  REUSSISSE. Le journal a le droit d'etre lent ; il n'a pas le droit de tenir
//  la porte metier.
//
//  AUCUN DELAI DE TEST N'EST RELEVE : la montre est truquee
//  (`vi.useFakeTimers` + `advanceTimersByTimeAsync`), le banc n'attend jamais
//  une seconde reelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const KOORD_KEY = "state:koordination";
const EVENTLOG_KEY = "state:eventlog";

/** Le monde du banc : un magasin qui applique la regle du serveur (version
 *  par clef), et deux robinets par clef —
 *    · `haengt` : la requete part et ne revient JAMAIS (ni resolue, ni
 *      rejetee) — la forme exacte mesuree au staging ;
 *    · `langsam` : la requete repond, mais apres N millisecondes de la montre
 *      truquee — la forme du journal au staging (4 a 20 s).
 *  `gesehen` garde l'ordre exact de ce qui est parti au reseau : c'est la
 *  sonde des files, cote banc. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const haengt = new Set();
  const langsam = new Map();          // clef → millisecondes
  const gesehen = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
    get length() { return lager.size; },
    key: (i) => [...lager.keys()][i] ?? null,
  });
  const schreiben = (key, value) => {
    const r = tisch.get(key);
    const v = (r ? r.version : 0) + 1;
    tisch.set(key, { value, version: v });
    return { version: v };
  };
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      set(key, value) {
        gesehen.push(key);
        if (haengt.has(key)) return new Promise(() => {});
        const ms = langsam.get(key);
        if (ms) return new Promise((r) => setTimeout(() => r(schreiben(key, value)), ms));
        return Promise.resolve(schreiben(key, value));
      },
      subscribe() { return () => {}; },
    },
  });
  return { tisch, lager, haengt, langsam, gesehen };
}

/** Ce que le banc exige d'une promesse : qu'elle se TIENNE, dans un sens ou
 *  dans l'autre, avant la fin de la fenetre donnee. Rendu :
 *  "erfuellt" | "abgelehnt" | "stumm". Jamais une attente reelle. */
async function wieEndetDas(p, msec) {
  let ende = "stumm";
  p.then(() => { ende = "erfuellt"; }, () => { ende = "abgelehnt"; });
  await vi.advanceTimersByTimeAsync(msec);
  return ende;
}

/** LA PORTE EST LA VRAIE. Pas un squelette qui aurait le motif sans la chose :
 *  `koordinationRepository.todoSpeichern` de la maison, avec son
 *  `seriellesRepository(KOORD_KEY, …)`, son `sGet`, son `sSet` (l.357), son
 *  `await spure(…)` (l.370) et la vraie `logEreignis`. Si le correctif ferme
 *  bien le point commun, c'est CETTE porte qui change de comportement sans
 *  qu'on ait touche a son fichier. */
async function porteMetier() {
  const { koordinationRepository } = await import("../modules/koordination/repository.js");
  return koordinationRepository;
}

/** Une tache valide pour `todoFehler` (logic.js) : un titre et une Abteilung. */
const aufgabe = (id, titel) => ({ id, titel, besitzerRolle: "kraftstoff" });

/** Les deux echelles du staging, nommees. Elles ne disent pas quelle borne le
 *  code doit porter : elles disent seulement qu'une porte metier ne vit pas a
 *  l'echelle du journal. */
const JOURNAL_LENT_MS = 20_000;   // mesure au staging : 4 a 20 s par requete
const SOFORT = 50;                // la porte metier, elle, repond tout de suite

let U;
beforeEach(() => { U = welt(); vi.resetModules(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("SIM5 · le journal n'est pas dans la chaine de la clef metier", () => {
  it("(a) la promesse du geste se tient DES QUE SA DONNEE est ecrite, sans attendre le journal", async () => {
    const S = await import("../lib/storage.js");
    const V = await import("../lib/verlauf.js");
    U.langsam.set(EVENTLOG_KEY, JOURNAL_LENT_MS);
    const koord = await porteMetier();
    const geste = koord.todoSpeichern(aufgabe("A1", "SIM5 — Aufgabe eins"));
    const ende = await wieEndetDas(geste, SOFORT);
    expect(
      U.tisch.has(KOORD_KEY),
      "la donnee du geste est bien ecrite tout de suite",
    ).toBe(true);
    expect(
      ende,
      "le geste rend la main sur SA donnee ; il n'attend pas la ligne de Verlauf",
    ).toBe("erfuellt");
  });

  it("(b) le SECOND geste sur la meme clef atteint son `sSet`, journal lent ou non", async () => {
    const S = await import("../lib/storage.js");
    const V = await import("../lib/verlauf.js");
    U.langsam.set(EVENTLOG_KEY, JOURNAL_LENT_MS);
    const koord = await porteMetier();
    const erster = koord.todoSpeichern(aufgabe("A1", "SIM5 — Aufgabe eins"));
    erster.catch(() => {});
    const zweiter = koord.todoSpeichern(aufgabe("A2", "SIM5 — Aufgabe zwei"));
    zweiter.catch(() => {});
    await vi.advanceTimersByTimeAsync(SOFORT);
    const amNetz = U.gesehen.filter((k) => k === KOORD_KEY).length;
    expect(
      amNetz,
      "les DEUX saisies atteignent leur `sSet` — la seconde n'est pas retenue derriere le journal",
    ).toBe(2);
    expect(
      JSON.parse(U.tisch.get(KOORD_KEY).value).todos.map((t) => t.id),
      "et la seconde ne perd pas la premiere : la file par clef ordonne toujours",
    ).toEqual(["A1", "A2"]);
  });

  it("(c) DOCTRINE B — la saisie figure dans `ausstand` AVANT que le reseau ait repondu", async () => {
    const S = await import("../lib/storage.js");
    const V = await import("../lib/verlauf.js");
    U.haengt.add(KOORD_KEY);                 // l'hote de la clef metier ne repond jamais
    const koord = await porteMetier();
    const geste = koord.todoSpeichern(aufgabe("A1", "SIM5 — Aufgabe eins"));
    geste.catch(() => {});
    await vi.advanceTimersByTimeAsync(SOFORT);
    expect(
      U.gesehen,
      "la requete est bien partie : on mesure l'attente, pas une absence d'envoi",
    ).toContain(KOORD_KEY);
    expect(
      S.ausstehendeSchreibungen().map((e) => e.key),
      "ce qui attend le reseau attend aussi SUR LE DISQUE : un onglet ferme ne perd pas la saisie",
    ).toContain(KOORD_KEY);
  });

  it("(d) la porte ne paie pas le SILENCE du journal, et la ligne reste SUR LE DISQUE", async () => {
    const S = await import("../lib/storage.js");
    const V = await import("../lib/verlauf.js");
    U.haengt.add(EVENTLOG_KEY);              // le journal ne repond jamais
    const koord = await porteMetier();
    const geste = koord.todoSpeichern(aufgabe("A1", "SIM5 — Aufgabe eins"));
    geste.catch(() => {});
    const ende = await wieEndetDas(geste, SOFORT);
    expect(ende, "la porte metier ne paie pas le silence du journal").toBe("erfuellt");
    expect(
      V.verlaufOffen().map((e) => e && e.aktion),
      "et la ligne n'est pas en l'air : elle attend SUR LE DISQUE, pas dans la memoire de l'onglet",
    ).toContain("aufgabe_angelegt");
    expect(
      S.ausstehendeSchreibungen().map((e) => e.key),
      "la saisie metier, elle, est bien passee : rien ne l'attend",
    ).not.toContain(KOORD_KEY);
  });

  it("(d bis) UN ONGLET FERME NE PERD PAS LA LIGNE : la page suivante la renvoie", async () => {
    // Le journal est muet, la ligne se depose, et l'onglet meurt. La page
    // suivante (meme disque, modules neufs — c'est ce qu'est un rechargement)
    // doit renvoyer la ligne des que le journal repond. C'est la doctrine B
    // appliquee a la TRACE, et c'est ce que la file durable promet.
    U.haengt.add(EVENTLOG_KEY);
    {
      const V = await import("../lib/verlauf.js");
      const koord = await porteMetier();
      await koord.todoSpeichern(aufgabe("A1", "SIM5 — Aufgabe eins"));
      // On laisse la requete du journal PARTIR (et rester muette) : sans cela
      // on mesurerait une ligne qui n'a jamais quitte le quai, et le renvoi de
      // la page suivante ne prouverait rien.
      await vi.advanceTimersByTimeAsync(SOFORT);
      expect(V.verlaufOffen(), "la ligne est deposee avant de partir, et elle y reste tant qu'elle n'est pas ecrite").toHaveLength(1);
    }
    // ⚠ CE QUE CE BANC NE DEMANDE PAS : que la MEME page rejoue la ligne. Une
    // ecriture qui ne repond JAMAIS tient la file de sa propre clef — ici
    // `state:eventlog` —, et ce defaut-la est une AUTRE cause, nommee et non
    // traitee par ce lot (fix/SSERIELL-CLE-TENUE.md). On mesure donc ce que ce
    // lot doit : la ligne survit a la page.
    vi.resetModules();                       // l'onglet se ferme, le disque reste
    U.haengt.delete(EVENTLOG_KEY);           // le journal repond a nouveau
    const V2 = await import("../lib/verlauf.js");
    expect(
      await V2.verlaufNachholen(),
      "la ligne mise de cote repart d'elle-meme au chargement suivant",
    ).toBeGreaterThanOrEqual(1);
    expect(
      (await V2.verlaufListe("koordination")).map((e) => e.aktion),
      "et elle est bien AU JOURNAL, pas seulement comptee",
    ).toContain("aufgabe_angelegt");
    expect(V2.verlaufOffen(), "et elle quitte la file : une ligne ecrite ne s'y rejoue pas").toHaveLength(0);
  });

  it("(e) TEMOIN — tout repond : une requete par clef, rien en file, pas un centime de retard", async () => {
    const S = await import("../lib/storage.js");
    const V = await import("../lib/verlauf.js");
    const koord = await porteMetier();
    const ende = await wieEndetDas(koord.todoSpeichern(aufgabe("A1", "SIM5 — eins")), 0);
    expect(ende, "le chemin normal se tient sans la montre").toBe("erfuellt");
    expect(
      U.gesehen.filter((k) => k === KOORD_KEY).length,
      "une seule requete pour la clef metier, comme avant",
    ).toBe(1);
    await vi.advanceTimersByTimeAsync(SOFORT);
    expect(
      S.ausstehendeSchreibungen(),
      "et rien ne reste en file quand tout est passe",
    ).toEqual([]);
  });

  it("(f) TEMOIN — le journal garde SA file : deux lignes du meme instant ne s'ecrasent pas, et se relisent", async () => {
    const S = await import("../lib/storage.js");
    const V = await import("../lib/verlauf.js");
    const koord = await porteMetier();
    await koord.todoSpeichern(aufgabe("A1", "SIM5 — eins"));
    await koord.todoSpeichern(aufgabe("A2", "SIM5 — zwei"));
    await vi.advanceTimersByTimeAsync(SOFORT);
    const log = await V.verlaufListe("koordination");
    expect(
      log.filter((e) => e.aktion === "aufgabe_angelegt").length,
      "lecon du scenario 16 : deux modules qui tracent au meme instant ne s'ecrasent pas",
    ).toBe(2);
  });
});
