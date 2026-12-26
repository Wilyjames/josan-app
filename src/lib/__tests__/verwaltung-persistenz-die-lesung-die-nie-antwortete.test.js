// ============================================================
//  ABW-S013-S017-S019-S020-PERSISTANCE — LA LECTURE QUI NE REPOND JAMAIS
//  FIGE TOUTES LES ECRITURES DE SA CLE, SANS UN MOT.
//
//  LE FAIT MESURE (SIM5, staging, 21-22.10 puis RECONFIRME le 24.10 sur
//  index-Cj1OXjO1.js — `ist/kapitel-03-04.json`). Quatre gestes Verwaltung
//  echouent IDENTIQUEMENT : S013 (Dokument hinzufuegen, M01 et M02), S017
//  (+ Schulung, Cem Muster), S019 (Medizinisch hochladen, Alice Muster),
//  S020 (+ PSA-Artikel). A chaque fois : le type et la personne sont bien
//  choisis, Speichern est bien clique, et ENSUITE —
//    · aucun toast,
//    · aucune ligne nouvelle,
//    · le bouton Speichern reste actif,
//    · et ZERO requete reseau vers la ressource metier,
//      « seules des ecritures annexes glocke_senden/app_state partent ».
//
//  CE DERNIER DETAIL EST LA CLEF, et c'est lui qui nomme le mecanisme : si
//  les clefs VOISINES ecrivent encore pendant que `state:verwaltung` est
//  muet, alors ce qui est fige l'est PAR CLEF. Les quatre gestes qui
//  echouent sont justement les quatre que `seriellesRepository` serialise
//  sur CETTE clef (repository.js:3574, `seriellesRepository(VERWALTUNG_KEY,
//  …)`) : ils partagent une file, et cette file ne repart plus.
//
//  POURQUOI ELLE NE REPART PLUS — L'ASYMETRIE. `storage.js` tient DEUX files
//  et une seule porte une borne :
//    · `seriellSchreiben` (l.674), la section RESEAU d'une ecriture, est
//      bornee a 30 s par `mitSchreibFrist` (l.1707) : une ecriture qui ne
//      repond pas lache la file avec un 408, et la suivante part.
//    · `sSeriell` (l.1551), la file qui serialise les METHODES d'un
//      repository, n'a AUCUNE borne. Son maillon ne se tient que lorsque le
//      corps de la methode se tient.
//  Or le corps commence par une LECTURE — `dokumentSpeichern`
//  (repository.js:774) fait `await sGet(VERWALTUNG_KEY, null)` — et `sGet`
//  (l.404) attend `window.storage.get` SANS borne. Son `catch` rattrape une
//  lecture qui TOMBE ; il ne peut rien contre une lecture qui ne repond
//  JAMAIS.
//  Une seule lecture restee en suspens sur `state:verwaltung` suffit donc a
//  garer definitivement toutes les ecritures de cette clef, en silence : la
//  borne de 30 s posee sur l'ecriture ne protege pas ce qui se passe AVANT
//  elle.
//
//  CE QUE CE BANC MESURE, et ne raconte pas :
//   ① le geste suivant n'atteint JAMAIS le reseau (le « zero requete » mesure) ;
//   ② la saisie n'est meme pas deposee dans `ausstand` — le depot de la
//     doctrine B vit DANS `sSet` (l.711), qui n'est jamais atteint : fermer
//     l'onglet perd la saisie, ce que la doctrine B promettait d'empecher ;
//   ③ la clef VOISINE ecrit normalement — le « glocke_senden/app_state part »
//     du releve, et la preuve que le gel est par clef ;
//   ④ le CONTRASTE : quand c'est l'ECRITURE qui pend, la borne de 30 s joue
//     et la file repart. La borne existe ; elle n'est juste pas au bon
//     endroit du chemin.
//
//  VALEURS ATTENDUES : celles du releve (zero ecriture metier, les voisines
//  passent). Jamais recopiees de l'implementation.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const VERWALTUNG_KEY = "state:verwaltung";
const NACHBAR_KEY = "state:app_state";
const STORAGE_QUELLE = readFileSync(new URL("../storage.js", import.meta.url), "utf8");

/** Le magasin du serveur, et la main qui le fait pendre.
 *  `get`/`set` rendent des promesses ; `haengen*` en rend une qui ne se
 *  tient JAMAIS — ni tenue, ni rejetee. C'est le fait a reproduire. */
function welt() {
  const tisch = new Map();
  const setRufe = [], getRufe = [];
  let getHaengt = null, setHaengt = null;
  const speicher = {
    get: (key) => {
      getRufe.push(key);
      if (getHaengt === key) { getHaengt = null; return new Promise(() => {}); }
      const r = tisch.get(key);
      return Promise.resolve(r ? { value: r.value, version: r.version } : { value: null, version: null });
    },
    set: (key, value) => {
      setRufe.push(key);
      if (setHaengt === key) { setHaengt = null; return new Promise(() => {}); }
      const v = ((tisch.get(key) || {}).version || 0) + 1;
      tisch.set(key, { value, version: v });
      return Promise.resolve({ version: v });
    },
  };
  return {
    speicher, setRufe, getRufe,
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    lesungHaengenLassen: (k) => { getHaengt = k; },
    schreibungHaengenLassen: (k) => { setHaengt = k; },
    metierSchreibungen: (k) => setRufe.filter((x) => x === k).length,
  };
}

function stubLocalStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    key: (i) => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; },
  };
}

/** Un magasin metier dans la forme EXACTE de `verwaltungRepository` : des
 *  methodes serialisees sur leur clef, dont le corps LIT puis ECRIT —
 *  c'est la forme de `dokumentSpeichern` (repository.js:774). */
const magazin = (S, key) => S.seriellesRepository(key, {
  async speichern(stueck) {
    const vorher = (await S.sGet(key, null)) || { stuecke: [] };
    await S.sSet(key, { stuecke: [...vorher.stuecke, stueck] });
    return true;
  },
});

/** LES DEUX FORMES DE FILE, NUES, telles que `storage.js` les tenait : la
 *  forme de `sSeriell` (l.1551) ne borne pas son maillon, celle de
 *  `seriellSchreiben` (l.674) le borne. Reproduites ici pour que le
 *  mecanisme soit MESURE et non raconte — et pour que ce constat reste vrai
 *  quoi qu'il arrive ensuite au fichier. */
function fileOhneFrist() {
  const q = new Map();
  return (key, fn) => {
    const vorher = q.get(key) || Promise.resolve();
    const lauf = vorher.then(fn, fn);
    q.set(key, lauf.then(() => {}, () => {}));
    return lauf;
  };
}
function fileMitFrist(ms) {
  const q = new Map();
  return (key, fn) => {
    const vorher = q.get(key) || Promise.resolve();
    const starten = () => Promise.race([
      Promise.resolve(fn()),
      new Promise((_, ablehnen) => setTimeout(() => {
        const e = new Error("Frist: " + key); e.status = 408; ablehnen(e);
      }, ms)),
    ]);
    const lauf = vorher.then(starten, starten);
    q.set(key, lauf.then(() => {}, () => {}));
    return lauf;
  };
}

/** Ce qu'une promesse DIT d'elle-meme, sans l'attendre : « offen » est le
 *  silence mesure a l'ecran (ni toast de succes, ni message d'erreur). */
function beobachten(p) {
  const etat = { wert: "offen" };
  p.then(() => { etat.wert = "gehalten"; }, () => { etat.wert = "abgelehnt"; });
  return etat;
}

// ------------------------------------------------------------
//  SOURCE — l'asymetrie est dans le fichier, en toutes lettres.
// ------------------------------------------------------------
describe("ABW-PERSISTANCE SOURCE — une file bornee, une file sans borne", () => {
  it("① la file d'ECRITURE porte la borne de 30 s", () => {
    expect(STORAGE_QUELLE).toMatch(/function seriellSchreiben\(key,fn\)\{[\s\S]{0,400}?mitSchreibFrist\(fn\(\),key\)/);
    expect(STORAGE_QUELLE).toMatch(/const SCHREIB_FRIST_MS=30000/);
  });

  it("② la file des METHODES de repository n'en porte aucune", () => {
    const sSeriell = STORAGE_QUELLE.slice(
      STORAGE_QUELLE.indexOf("export function sSeriell(key,fn){"),
      STORAGE_QUELLE.indexOf("export function seriellesRepository("),
    );
    expect(sSeriell).toContain("mitWiederholung");
    expect(sSeriell, "aucune borne ne tient le maillon de sSeriell").not.toContain("mitSchreibFrist");
  });

  it("③ et la LECTURE qui ouvre chaque methode porte desormais LA SIENNE", () => {
    const sGet = STORAGE_QUELLE.slice(
      // A.l-zero (11.11.2026) : la signature a gagné `aus` (F27, sGetStand) et `intern` (R24-09, relecture unique) ;
      // la tranche part toujours de la tête de sGet, quels que soient ses paramètres après (rohKey,fb).
      STORAGE_QUELLE.search(/export async function sGet\(rohKey,fb(,[a-z]+)*\)\{/),
      STORAGE_QUELLE.indexOf("export async function sGetPraefix("),
    );
    // Le correctif, en toutes lettres : la lecture reseau est bornee.
    // W2 S03 (26.10.2026) : la lecture reçoit désormais le signal de la borne.
    // AUD-X-003 (04.11.2026, lectures groupées) : la lecture est soit groupée
    // (`rohBuendel().lies(key)`), soit seule — les DEUX passent par la borne.
    expect(sGet).toMatch(/await \(lesenGebuendelt&&typeof window\.storage\.getViele==="function"\?mitLeseFrist\(\(\)=>rohBuendel\(\)\.lies\(key\),key\):mitLeseFrist\(\(signal\)=>window\.storage\.get\(key,true,\{signal\}\),key\)\)/);
    expect(STORAGE_QUELLE).toContain("einzeln:(k)=>mitLeseFrist((signal)=>window.storage.get(k,true,{signal}),k),viele:(ks)=>mitLeseFrist((signal)=>window.storage.getViele(ks,{signal}),ks[0]+\"…\")");
    // Et elle emprunte LE MEME chiffre que l'ecriture — un seul nombre dans la maison.
    const frist = STORAGE_QUELLE.slice(STORAGE_QUELLE.indexOf("function mitLeseFrist(lauf,key){"));
    expect(frist).toContain("SCHREIB_FRIST_MS");
    // Le `catch` qui attendait ce cas depuis toujours n'a pas bouge.
    // A.l-zero (11.11.2026) : PR-dispo-c-08 (l-storage 13/14) — il gare et oublie TOUJOURS hors geste ; pendant un geste
    // sSeriell étranger il ne touche pas la version du geste. Comportement prouvé par
    // src/lib/__tests__/l-zero-geste-version-bleibt-bei-gefallener-relesung.test.js (rouge sans la garde).
    expect(sGet).toContain("if(!fremdImGeste)versionen.parken=key;if(!fremdImGeste)versionen.delete(key);");
  });
});

// ------------------------------------------------------------
//  ROUGE-AVANT — le mecanisme nu, mesure.
// ------------------------------------------------------------
describe("ABW-PERSISTANCE ROUGE-AVANT — une lecture en suspens gare toute la clef", () => {
  let w;
  beforeEach(() => {
    w = welt();
    vi.useFakeTimers();
    vi.stubGlobal("window", { storage: w.speicher });
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

  const laden = async () => { const S = await import("../storage.js"); S.setDemo(false); return S; };

  it("① LE MECANISME NU — une file SANS borne : la tache suivante ne demarre jamais", async () => {
    const ohne = fileOhneFrist();
    let gestartet = 0;
    ohne("state:verwaltung", () => { gestartet++; return new Promise(() => {}); });   // la lecture qui pend
    const zweiter = beobachten(ohne("state:verwaltung", () => { gestartet++; return Promise.resolve("ok"); }));
    await vi.advanceTimersByTimeAsync(120000);

    expect(gestartet, "le second maillon n'a jamais ete appele").toBe(1);
    expect(zweiter.wert, "et il ne dit rien : ni tenu, ni rejete").toBe("offen");
  });

  it("② LE MEME, BORNE — la file repart, et la tache suivante part", async () => {
    const mit = fileMitFrist(30000);
    let gestartet = 0;
    beobachten(mit("state:verwaltung", () => { gestartet++; return new Promise(() => {}); }));
    const zweiter = beobachten(mit("state:verwaltung", () => { gestartet++; return Promise.resolve("ok"); }));
    await vi.advanceTimersByTimeAsync(31000);

    expect(gestartet, "le second maillon demarre une fois la borne tombee").toBe(2);
    expect(zweiter.wert).toBe("gehalten");
  });

  it("③ la clef VOISINE ecrit normalement — le gel est PAR CLEF", async () => {
    const S = await laden();
    const verwaltung = magazin(S, VERWALTUNG_KEY), nachbar = magazin(S, NACHBAR_KEY);
    w.lesungHaengenLassen(VERWALTUNG_KEY);
    beobachten(verwaltung.speichern("Pruefungsschein 150 SA Sakra"));

    await nachbar.speichern("glocke_senden");
    await vi.advanceTimersByTimeAsync(1000);

    expect(w.metierSchreibungen(NACHBAR_KEY), "la voisine passe, comme au releve").toBe(1);
    expect(w.metierSchreibungen(VERWALTUNG_KEY), "et la clef gelee reste muette").toBe(0);
  });

  it("④ CONTRASTE — quand c'est l'ECRITURE qui pend, la borne joue et la file repart", async () => {
    const S = await laden();
    const verwaltung = magazin(S, VERWALTUNG_KEY);
    w.schreibungHaengenLassen(VERWALTUNG_KEY);

    const erster = beobachten(verwaltung.speichern("Pruefungsschein 150 SA Sakra"));
    await vi.advanceTimersByTimeAsync(31000);           // la borne de 30 s tombe
    // 26.12.2026 (Z3) : relâché comme hors ligne, pas « refusé ». La saisie est dans la file de l'appareil ; « Nicht gespeichert » était faux,
    // le serveur l'avait parfois déjà (storage.js, gesteNichtWarten).
    expect(erster.wert, "le premier est RELACHE").toBe("gehalten");
    expect(S.ausstehendeSchreibungen().map((x) => x.key), "et il attend dans la file").toContain(VERWALTUNG_KEY);

    const zweiter = beobachten(verwaltung.speichern("Bahnarzt-Untersuchung"));
    await vi.advanceTimersByTimeAsync(1000);
    expect(zweiter.wert, "et le suivant passe").toBe("gehalten");
    expect(w.metierSchreibungen(VERWALTUNG_KEY), "deux tentatives reseau, pas une").toBeGreaterThanOrEqual(2);
  });
});

// ------------------------------------------------------------
//  SOLL — ce que la maison doit faire. ROUGE avant le correctif.
//
//  La regle n'est pas « la lecture doit repondre » : on ne commande pas au
//  reseau. Elle est « UNE CLEF NE SE GARE PAS POUR TOUJOURS EN SILENCE ».
//  La maison sait deja quoi faire d'une lecture qui n'aboutit pas — le
//  `catch` de `sGet` sert le dernier etat connu et gare la version pour
//  qu'aucun compare-and-swap aveugle ne parte ensuite (l.404 et suivantes).
//  Ce chemin existe, il est eprouve ; il n'etait simplement jamais atteint
//  quand la lecture ne tombait pas mais PENDAIT.
// ------------------------------------------------------------
describe("ABW-PERSISTANCE SOLL — une lecture sans reponse lache la file", () => {
  let w;
  beforeEach(() => {
    w = welt();
    vi.useFakeTimers();
    vi.stubGlobal("window", { storage: w.speicher });
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

  const laden = async () => { const S = await import("../storage.js"); S.setDemo(false); return S; };

  it("⑤ le geste ne reste pas suspendu indefiniment : il se tient, ou il se rejette", async () => {
    const S = await laden();
    const verwaltung = magazin(S, VERWALTUNG_KEY);
    w.lesungHaengenLassen(VERWALTUNG_KEY);

    const erster = beobachten(verwaltung.speichern("Pruefungsschein 150 SA Sakra"));
    await vi.advanceTimersByTimeAsync(120000);

    expect(erster.wert, "apres deux minutes, le silence n'est plus une reponse").not.toBe("offen");
  });

  it("⑥ et SURTOUT : le geste SUIVANT de cette clef atteint le reseau", async () => {
    const S = await laden();
    const verwaltung = magazin(S, VERWALTUNG_KEY);
    w.lesungHaengenLassen(VERWALTUNG_KEY);

    beobachten(verwaltung.speichern("Pruefungsschein 150 SA Sakra"));
    await vi.advanceTimersByTimeAsync(120000);

    // La personne rejoue son geste, comme au staging : il doit PARTIR.
    const zweiter = beobachten(verwaltung.speichern("Bahnarzt-Untersuchung"));
    await vi.advanceTimersByTimeAsync(1000);

    expect(w.metierSchreibungen(VERWALTUNG_KEY), "la clef n'est plus garee").toBeGreaterThanOrEqual(1);
    expect(zweiter.wert, "et le geste rejoue aboutit").toBe("gehalten");
  });

  it("⑦ la clef reste ecrivable pour de bon — un troisieme geste passe aussi", async () => {
    const S = await laden();
    const verwaltung = magazin(S, VERWALTUNG_KEY);
    w.lesungHaengenLassen(VERWALTUNG_KEY);

    beobachten(verwaltung.speichern("Pruefungsschein 150 SA Sakra"));
    await vi.advanceTimersByTimeAsync(120000);
    await verwaltung.speichern("Bahnarzt-Untersuchung").catch(() => {});
    await verwaltung.speichern("Psychologische Untersuchung").catch(() => {});
    await vi.advanceTimersByTimeAsync(1000);

    expect(w.metierSchreibungen(VERWALTUNG_KEY)).toBeGreaterThanOrEqual(2);
  });
});
