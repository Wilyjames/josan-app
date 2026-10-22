// ============================================================
//  SIM5 · S010 / S013 — UNE ECRITURE QUI NE REPOND JAMAIS TIENT SA CLEF,
//  ET TOUT CE QUI SUIT ATTEND EN SILENCE.
//
//  CE QUI L'A FAIT NAITRE, mesure a l'ecran (S1-bureau, 22.10.2026,
//  `ist/diag-s010.json`, build index-DDW1eYaE.js) : sous `p-rolle-verwaltung`,
//  « ＋ Typ » puis Speichern (S010), et « Dokument hinzufügen » puis Speichern
//  (S013) ne produisent AUCUN toast — ni succes ni erreur —, aucune ligne
//  n'apparait, le formulaire reste ouvert, et le reseau ne porte AUCUNE
//  ecriture vers `state:verwaltung` (seuls `state:notifv2`, `state:eventlog`
//  et `state:eventlog_stand` passent).
//
//  LA CAUSE « LA GARDE REFUSE EN SILENCE » A ETE RETIREE le 22.10 a 12 h 10
//  (CONSIGNES-SIM5.md §0 bis) : `dokumentTypSpeichern` est garde SANS l'option
//  `verweigert`, un refus LEVE donc a cette porte (storage.js l.1591) et
//  l'ecran le toaste en rouge pendant 9 s. Aucun toast n'a ete vu : ce n'est
//  pas un refus. Le symptome, lui, reste mesure.
//
//  CE QUE CE BANC MESURE, et que rien ne mesurait. `VerwaltungBereich` lance
//  TROIS ecritures sur `state:verwaltung` des son montage
//  (`standardTypenSicherstellen`, `dokumentTypenDublettenZusammenfuehren`,
//  `personalakteTrennen` — VerwaltungBereich.jsx:244-252), chacune par la file
//  par clef du repository (`sSeriell`, l.1551). Si l'une d'elles ne se tient
//  JAMAIS — ni resolue, ni rejetee —, le maillon suivant de cette clef attend
//  un achevement qui ne viendra pas. Le clic sur Speichern est ce maillon
//  suivant : pas de reseau, pas de toast, le formulaire reste ouvert.
//
//  CELA ARRIVE, ce n'est pas une supposition : la maison l'a deja ecrit a la
//  l.1201-1205 (« la promesse n'est jamais reprise », S10/KONF2), et le
//  staging le rend probable — `plan_woche_schreiben` culmine a 7,46 s pour un
//  budget serveur de 8 s, et la policy d'ecriture d'`app_state` depasse son
//  budget « during startup ».
//
//  LES DEUX FILES PORTENT LE MEME DEFAUT, et il faut le dire :
//    · `sSeriell` (l.1551) — l'ENTREE du repository ;
//    · `seriellSchreiben` (l.674) — la section RESEAU, dans `sSet`.
//  Toutes deux chainent sur `vorher.then(fn,fn)` : un echec ne bloque pas la
//  file (c'est voulu, c'est ecrit, et le banc S-144 ⑥ l'epingle), mais une
//  promesse qui ne se tient pas n'est NI un succes NI un echec — `then` n'est
//  jamais appele, et la clef est tenue pour toujours.
//
//  CE QUE LE BANC N'EXIGE PAS : que la seconde ecriture REUSSISSE. Elle a le
//  droit d'echouer, et d'attendre le reseau. Elle n'a pas le droit de se
//  TAIRE : un ecran ne peut rien dire d'un silence.
//
//  AUCUN DELAI DE TEST N'EST RELEVE : la montre est truquee
//  (`vi.useFakeTimers`), le banc n'attend jamais une seconde reelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const laden = () => import("../lib/storage.js");

const VERWALTUNG_KEY = "state:verwaltung";

/** Le monde du banc : un magasin qui repond, et un robinet pour le faire
 *  TAIRE sur une clef — la requete part et ne revient jamais. C'est la forme
 *  exacte d'un client double dont la requete reste pendante. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const haengt = new Set();          // les clefs dont la requete ne revient jamais
  const gesehen = [];                // ce que la couche haute a envoye
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
    get length() { return lager.size; },
    key: (i) => [...lager.keys()][i] ?? null,
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      set(key, value) {
        gesehen.push(key);
        // LA PANNE MESUREE : la promesse n'est ni resolue ni rejetee.
        if (haengt.has(key)) return new Promise(() => {});
        const r = tisch.get(key);
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return Promise.resolve({ version: v });
      },
      subscribe() { return () => {}; },
    },
  });
  return { tisch, lager, haengt, gesehen };
}

/** Ce que le banc exige : la promesse se TIENT — dans un sens ou dans l'autre
 *  — avant la fin de la fenetre. Rendu : "erfuellt" | "abgelehnt" | "stumm".
 *  Jamais une attente reelle : la montre est truquee. */
async function wieEndetDas(p, msec) {
  let ende = "stumm";
  p.then(() => { ende = "erfuellt"; }, () => { ende = "abgelehnt"; });
  await vi.advanceTimersByTimeAsync(msec);
  return ende;
}

/** La fenetre du banc : largement au-dela de toute borne raisonnable. Elle ne
 *  dit PAS quelle borne le code doit porter — elle dit seulement qu'il en
 *  porte une. */
const WEIT = 300_000;

let U;
beforeEach(() => { U = welt(); vi.resetModules(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("SIM5 · S010 — la clef tenue par une ecriture qui ne repond jamais", () => {
  it("① LE GESTE MESURE — le montage ecrit, l'hote ne repond pas, et Speichern reste MUET", async () => {
    const S = await laden();
    U.haengt.add(VERWALTUNG_KEY);
    // Le montage de VerwaltungBereich : une ecriture du repository, par la
    // file par clef. L'ecran l'ignore (`.catch(() => {})`, l.245-252).
    const montage = S.sSeriell(VERWALTUNG_KEY, () => S.sSet(VERWALTUNG_KEY, { dokumentTypen: [] }));
    montage.catch(() => {});
    // Puis la personne tape son Dokumenttyp et clique sur Speichern.
    let gelaufen = false;
    const speichern = S.sSeriell(VERWALTUNG_KEY, async () => {
      gelaufen = true;
      return S.sSet(VERWALTUNG_KEY, { dokumentTypen: [{ id: "T1", name: "SIM5 diag S010" }] });
    });
    const ende = await wieEndetDas(speichern, WEIT);
    expect(gelaufen, "le maillon suivant de la clef finit par partir").toBe(true);
    expect(ende, "soit l'ecriture aboutit, soit l'appelant recoit une erreur — jamais le silence")
      .not.toBe("stumm");
  });

  it("② `sSet` seul : un client double dont la requete reste pendante ne rend pas la seconde ecriture MUETTE", async () => {
    const S = await laden();
    U.haengt.add(VERWALTUNG_KEY);
    const erste = S.sSet(VERWALTUNG_KEY, { dokumentTypen: [] });
    erste.catch(() => {});
    const zweite = S.sSet(VERWALTUNG_KEY, { dokumentTypen: [{ id: "T1", name: "SIM5 diag S010" }] });
    const ende = await wieEndetDas(zweite, WEIT);
    expect(ende, "la saisie de Speichern se tient, dans un sens ou dans l'autre").not.toBe("stumm");
  });

  it("③ la clef est LIBEREE : ce qui vient apres le retour du reseau passe pour de bon", async () => {
    const S = await laden();
    U.haengt.add(VERWALTUNG_KEY);
    const bloc = S.sSet(VERWALTUNG_KEY, { a: 1 });
    bloc.catch(() => {});
    await vi.advanceTimersByTimeAsync(WEIT);
    U.haengt.delete(VERWALTUNG_KEY);         // le reseau revient
    const danach = S.sSet(VERWALTUNG_KEY, { a: 3 });
    const ende = await wieEndetDas(danach, WEIT);
    expect(ende, "la file repart : la clef n'est pas tenue pour toujours").toBe("erfuellt");
    expect(JSON.parse(U.tisch.get(VERWALTUNG_KEY).value), "et c'est bien la derniere valeur")
      .toEqual({ a: 3 });
  });

  it("④ DOCTRINE B — la saisie qu'une ecriture bornee n'a pas pu envoyer ATTEND, elle ne s'oublie pas", async () => {
    const S = await laden();
    U.haengt.add(VERWALTUNG_KEY);
    const p = S.sSet(VERWALTUNG_KEY, { dokumentTypen: [{ id: "T1", name: "SIM5 diag S010" }] });
    p.catch(() => {});
    await vi.advanceTimersByTimeAsync(WEIT);
    expect(
      S.ausstehendeSchreibungen().map((e) => e.key),
      "ce qui n'est pas parti attend dans `ausstand:*` — on ne perd pas la saisie d'un homme sur un chantier",
    ).toContain(VERWALTUNG_KEY);
  });

  it("⑤ TEMOIN — une ecriture qui repond n'est ni bornee ni retardee", async () => {
    const S = await laden();
    const p = S.sSet(VERWALTUNG_KEY, { a: 1 });
    const ende = await wieEndetDas(p, 0);
    expect(ende, "le chemin normal ne paie pas un centime de la borne").toBe("erfuellt");
    expect(U.gesehen, "une seule requete, comme avant").toEqual([VERWALTUNG_KEY]);
    expect(S.ausstehendeSchreibungen(), "et rien ne part en file").toEqual([]);
  });

  it("⑥ TEMOIN — une clef qui pend ne gele pas les autres", async () => {
    const S = await laden();
    U.haengt.add(VERWALTUNG_KEY);
    const bloc = S.sSet(VERWALTUNG_KEY, { a: 1 });
    bloc.catch(() => {});
    const andere = S.sSet("state:lohnsaetze", { loehne: {} });
    const ende = await wieEndetDas(andere, 0);
    expect(ende, "une clef lente ne gele pas le reste de l'app").toBe("erfuellt");
  });
});
