// ============================================================
//  01.09 · DÉFAUT n°429 — UN SEUL TAUX ÉDITÉ, DEUX CLÉS ÉCRITES,
//  ET LE BANDEAU EN COMPTE DEUX.
//
//  MESURÉ EN PRODUCTION LE 29.08 (konstat K-0361, josan-cockpit.de,
//  reproduit IDENTIQUE sur TROIS mesures indépendantes, sol vérifié
//  propre avant chaque geste — `ausstand:schreiben` relu à vide) :
//  écran STUNDENLÖHNE JE MITARBEITER, une SEULE case modifiée
//  (Grundlohn de P-R01-TZ80-OHNE-Z, 17 → 18) pendant une vraie coupure
//  réseau, et le bandeau annonce « Kein Netz / 2 Änderungen warten ».
//  Le contenu de `ausstand:schreiben` pendant la coupure porte bien LES
//  DEUX clés : `state:lohnsaetze` (le vrai changement) ET
//  `app:stammdaten` — le blob des 69 salariés réels, octet pour octet
//  le même contenu qu'avant l'édition.
//
//  LE SOLL N'EST PAS INVENTÉ ICI. Il est écrit depuis le 29.08 dans la
//  sonde d'écran elle-même, scripts/v10/schirm/proben/lohn-panne.schirm.mjs
//  (l.22 en toutes lettres : « OfflineLeiste, "Kein Netz" puis "1
//  Änderung wartet" », et l.282 l'assertion qui en tire le verdict).
//  C'est cette assertion, et elle seule, que le défaut fait rougir.
//
//  LA CAUSE, LUE AU CODE. `src/lib/lohnsaetze.js#stammdatenSchreiben`
//  déposait le blob INCONDITIONNELLEMENT, hors du `if (darfLohnsaetze)`
//  qui protège la clé de paie — donc à CHAQUE sauvegarde, même quand
//  rien du blob (mitarbeiter, baustellenAdr, rollen…) n'avait bougé.
//
//  CE QUI N'EST PAS EN JEU, et que ce banc protège explicitement :
//   · garde-fou ② — l'ORDRE (paie d'abord, blob ensuite) reste tel quel.
//     La question de n°429 n'a jamais été l'ordre des deux écritures,
//     mais leur NOMBRE.
//   · garde-fou ③ — le REPLI. Tant que le blob porte ENCORE des taux
//     (migration de données pas passée), il doit continuer d'être
//     réécrit pour s'en débarrasser : élider cette écriture-là
//     rouvrirait la faille du n°370 en silence. Le banc l'exige (⑥).
//   · le compte du bandeau. `OfflineLeiste` compte des CLÉS
//     (`ausstehendeSchreibungen().length`, l.68) et non des gestes.
//     Faut-il qu'il compte des gestes ? C'est une question de doctrine,
//     elle n'est pas tranchée ici : ce banc ne change pas le bandeau,
//     il fait dire la vérité à ce qu'il compte déjà.
//
//  TROIS ÉTAGES (doctrine des bancs à deux étages, ici trois).
//   SOURCE — la garde existe au point d'écriture, et l'ordre du
//            garde-fou ② n'a pas bougé.
//   UNIT   — la surface de `stammdatenSchreiben` : ce qui part, ce qui
//            ne part pas, et ce qui repart dès que le blob change.
//   KETTE  — les vrais voisins : `storage.js` par sa VRAIE file hors
//            ligne, un vrai magasin d'équipe, une vraie coupure — et le
//            nombre d'entrées en attente, celui-là même que le bandeau
//            affiche à l'écran.
//
//  CE QUE CE BANC NE PROUVE PAS, et qui reste à jouer au navigateur :
//  que l'écran de production affiche « 1 Änderung wartet ». Un banc
//  n'est pas un navigateur. La preuve d'écran demande un déploiement,
//  et la Porte était ROUGE ce tick (P2 vitest, n°316 Unterkunft, hors
//  de ce territoire) : le reste est déposé au registre en konstat
//  autonome, il se rejouera par `node scripts/v10/schirm/schirm.mjs
//  --produktion --filtre lohn-panne`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../lohnsaetze.js", import.meta.url), "utf8");
const LEISTE = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");

const MA = "P-R01-TZ80-OHNE-Z";
const AUTRE = "P-R01-GERING36";
const STAMM = "app:stammdaten";
const LOHN_KEY = "state:lohnsaetze";

/** Le blob tel qu'il vit en production : des salariés, des chantiers, des
 *  réglages — et PAS un centime de paie (la migration du n°370 est passée). */
const BLOB = () => ({
  mitarbeiter: [{ id: MA, name: "Test Teilzeit" }, { id: AUTRE, name: "Test Geringfügig" }],
  baustellenAdr: { Ziel: "Alt", Sued: "Neu" },
  rollen: { [MA]: "mitarbeiter" },
  dispoPin: "2026", chefTel: "+49 170 000",
});
const PAIE = (a) => ({ loehne: { [MA]: { std: a }, [AUTRE]: { std: 18 } } });

/** Le magasin d'équipe, dans sa forme utile ici — repris du banc n°428.
 *  `coupure()` fait ce que fait un tunnel : `window.storage.set` jette un
 *  TypeError (ni collision, ni 401), donc `sSet` MET EN FILE. */
function welt() {
  const tisch = new Map();
  let coupe = false;
  const speicher = {
    async get(key) {
      if (coupe) throw new TypeError("Failed to fetch");
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      if (coupe) throw new TypeError("Failed to fetch");
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1;
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher,
    coupure: () => { coupe = true; },
    retour: () => { coupe = false; },
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    fassung: (key) => (tisch.get(key) || {}).version ?? null,
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

// ------------------------------------------------------------
//  SOURCE — la garde est AU point d'écriture, et l'ordre n'a pas bougé.
// ------------------------------------------------------------
describe("n°429 SOURCE — le blob ne part plus qu'à condition d'avoir changé", () => {
  it("① `stammdatenSchreiben` compare le blob à ce que cette page a lu, avant de l'écrire", () => {
    const corps = SRC.slice(SRC.indexOf("export async function stammdatenSchreiben"));
    expect(corps, "la comparaison doit exister au point d'écriture, pas ailleurs")
      .toMatch(/letzterBlob/);
    // 01.10.2026 · F3 (update 14) — le point d'écriture porte désormais un
    // TROISIÈME argument : la ligne que ce geste touche, pour que le refus la
    // nomme (`kollisionsMeldung`). Ce que ce contrôle garde n'a pas changé
    // d'un pouce : c'est bien `blob`, et rien d'autre, qui part sur la clé.
    expect(corps).toMatch(/schreiben\(STAMMDATEN_KEY, blob[,)]/);
  });

  it("② garde-fou ② intact : la paie est toujours posée AVANT le blob", () => {
    const corps = SRC.slice(SRC.indexOf("export async function stammdatenSchreiben"));
    expect(corps.indexOf("schreiben(LOHNSAETZE_KEY"))
      .toBeLessThan(corps.indexOf("schreiben(STAMMDATEN_KEY"));
    expect(corps).toMatch(/Lohnsätze nicht gespeichert/);
  });

  it("③ le bandeau compte toujours des CLÉS — ce banc ne touche pas à cette doctrine", () => {
    expect(LEISTE).toMatch(/ausstehendeSchreibungen\(\)\.length/);
    expect(LEISTE).toMatch(/Änderung wartet.*Änderungen warten/s);
  });
});

// ------------------------------------------------------------
//  UNIT — la surface de la fonction : ce qui part, ce qui reste.
// ------------------------------------------------------------
describe("n°429 UNIT — une édition de paie seule n'écrit qu'une clé", () => {
  let L;
  beforeEach(async () => {
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    const S = await import("../storage.js"); S.setDemo(true);
    L = await import("../lohnsaetze.js");
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  /** Un `schreiben` qui NOTE les clés touchées. Sans `echt`, il n'écrit rien
   *  (on ne veut que la liste) ; avec, il passe au VRAI `sSet` derrière. */
  const journal = (echt) => {
    const clefs = [];
    return { clefs, schreiben: async (k, v) => { clefs.push(k); return echt ? echt(k, v) : true; } };
  };

  it("④ ROUGE-AVANT — un seul taux édité ne doit toucher QUE state:lohnsaetze", async () => {
    const S = await import("../storage.js");
    await S.sSet(STAMM, BLOB()); await S.sSet(LOHN_KEY, PAIE(17));
    const sd = await L.stammdatenLesen();                    // l'écran charge
    const j = journal();
    // Le geste de l'écran STUNDENLÖHNE : UNE case, 17 → 18.
    await L.stammdatenSchreiben({ ...sd, loehne: { ...sd.loehne, [MA]: { std: 18 } } },
      { schreiben: j.schreiben, drole: "lohn" });
    expect(j.clefs, "une case éditée, une clé écrite").toEqual([LOHN_KEY]);
  });

  it("⑤ dès que le blob change VRAIMENT, il repart — l'élision n'est pas un blocage", async () => {
    const S = await import("../storage.js");
    await S.sSet(STAMM, BLOB()); await S.sSet(LOHN_KEY, PAIE(17));
    const sd = await L.stammdatenLesen();
    const j = journal();
    await L.stammdatenSchreiben({ ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "m3", name: "Neu" }] },
      { schreiben: j.schreiben, drole: "lohn" });
    // K3-KOLL-LOHN (30.10.2026) : la paie n'a pas bougé, elle ne repart plus avec
    // le blob (c'était le pendant de n°429 : 135 collisions `state:lohnsaetze` par jour).
    expect(j.clefs).toEqual([STAMM]);
    // …et le geste SUIVANT, qui ne touche que la paie, s'élide de nouveau :
    // la mémoire de page a suivi l'écriture, elle n'est pas restée périmée.
    const j2 = journal();
    await L.stammdatenSchreiben({ ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "m3", name: "Neu" }],
      loehne: { ...sd.loehne, [MA]: { std: 19 } } }, { schreiben: j2.schreiben, drole: "lohn" });
    expect(j2.clefs).toEqual([LOHN_KEY]);
  });

  it("⑥ garde-fou ③ : un blob qui porte ENCORE des taux est réécrit — la faille du n°370 ne se rouvre pas", async () => {
    const S = await import("../storage.js");
    // L'état d'AVANT la migration de données : les taux vivent dans le blob.
    await S.sSet(STAMM, { ...BLOB(), ...PAIE(17) });
    const sd = await L.stammdatenLesen();
    const j = journal(S.sSet);
    await L.stammdatenSchreiben({ ...sd, loehne: { ...sd.loehne, [MA]: { std: 18 } } },
      { schreiben: j.schreiben, drole: "lohn" });
    expect(j.clefs, "le blob sale DOIT repartir pour être nettoyé").toEqual([LOHN_KEY, STAMM]);
    const propre = await S.sGet(STAMM, null);
    expect(propre.loehne, "et il repart SANS les taux").toBeUndefined();
  });

  it("⑦ page neuve (rien lu) : on écrit, comme avant — on n'élide jamais sur une mémoire vide", async () => {
    const j = journal();
    await L.stammdatenSchreiben({ ...BLOB(), ...PAIE(18) }, { schreiben: j.schreiben, drole: "lohn" });
    expect(j.clefs).toEqual([LOHN_KEY, STAMM]);
  });

  it("⑧ le rôle verwaltung, qui n'a AUCUN droit sur la paie, garde son chemin entier", async () => {
    const S = await import("../storage.js");
    await S.sSet(STAMM, BLOB());
    const sd = await L.stammdatenLesen();
    const j = journal();
    // Il enregistre sans rien changer : rien ne part, et rien ne casse.
    await L.stammdatenSchreiben(sd, { schreiben: j.schreiben, drole: "verwaltung" });
    expect(j.clefs).toEqual([]);
    // Il ajoute un Mitarbeiter : sa sauvegarde part, entière.
    const j2 = journal();
    await L.stammdatenSchreiben({ ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "m3" }] },
      { schreiben: j2.schreiben, drole: "verwaltung" });
    expect(j2.clefs).toEqual([STAMM]);
  });

  it("⑨ une écriture REFUSÉE ne se retient pas comme faite — le geste refait repart", async () => {
    const S = await import("../storage.js");
    await S.sSet(STAMM, BLOB());
    const sd = await L.stammdatenLesen();
    const neuf = { ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "m3" }] };
    // `spiegelSchreiben` attrape et rend `false` (n°119) : ce n'est PAS écrit.
    await L.stammdatenSchreiben(neuf, { schreiben: async () => false, drole: "verwaltung" });
    const j = journal();
    await L.stammdatenSchreiben(neuf, { schreiben: j.schreiben, drole: "verwaltung" });
    expect(j.clefs, "un refus ne devient jamais une mémoire d'écriture").toEqual([STAMM]);
  });
});

// ------------------------------------------------------------
//  KETTE — la VRAIE file hors ligne, celle que le bandeau compte.
// ------------------------------------------------------------
describe("n°429 KETTE — pendant la coupure, le bandeau ne compte plus qu'une attente", () => {
  let w;
  beforeEach(() => {
    w = welt(); vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  const onglet = async () => {
    window.storage = w.speicher;
    const S = await import("../storage.js"); S.setDemo(false);
    const L = await import("../lohnsaetze.js");
    return { S, L };
  };

  it("⑩ le geste mesuré en production : 17 → 18 pendant un tunnel, UNE seule clé en attente", async () => {
    w.saeen(STAMM, BLOB()); w.saeen(LOHN_KEY, PAIE(17));
    const { S, L } = await onglet();
    const sd = await L.stammdatenLesen();                    // l'écran a chargé EN LIGNE
    expect(sd.loehne[MA]).toEqual({ std: 17 });

    w.coupure();                                             // le tunnel
    await L.stammdatenSchreiben({ ...sd, loehne: { ...sd.loehne, [MA]: { std: 18 } } },
      { schreiben: S.sSet, drole: "lohn" });

    const attente = S.ausstehendeSchreibungen();
    expect(attente.map((a) => a.key), "« 1 Änderung wartet », pas deux").toEqual([LOHN_KEY]);
    expect(attente).toHaveLength(1);
    // Le miroir garde la saisie : rien n'est perdu, c'est la promesse du bandeau.
    expect((await S.sGet(LOHN_KEY, null)).loehne[MA]).toEqual({ std: 18 });
  });

  it("⑪ au retour du réseau, la valeur atterrit EXACTEMENT une fois, et le blob n'a pas bougé", async () => {
    w.saeen(STAMM, BLOB()); w.saeen(LOHN_KEY, PAIE(17));
    const { S, L } = await onglet();
    const sd = await L.stammdatenLesen();
    const versionBlobAvant = w.fassung(STAMM);

    w.coupure();
    await L.stammdatenSchreiben({ ...sd, loehne: { ...sd.loehne, [MA]: { std: 18 } } },
      { schreiben: S.sSet, drole: "lohn" });

    w.retour();                                               // le réseau revient
    const r = await S.ausstandSenden();
    expect(r.offen, "la file est vide : rien n'est resté en route").toBe(0);
    expect(r.gesendet).toBe(1);
    expect(w.lies(LOHN_KEY).loehne[MA]).toEqual({ std: 18 });  // atterri, une fois
    expect(w.lies(LOHN_KEY).loehne[AUTRE]).toEqual({ std: 18 });
    expect(w.fassung(STAMM), "le blob des 69 n'a pas été touché du tout")
      .toBe(versionBlobAvant);
    expect(w.lies(STAMM)).toEqual(BLOB());
  });
});
