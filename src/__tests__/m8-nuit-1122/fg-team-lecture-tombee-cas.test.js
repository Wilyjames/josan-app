// ============================================================
//  22.11.2026 · M8 nuit, lot « h3-fg-ecrasement » — ÉTAPE 1 : LE MODE ÉQUIPE
//  ÉTAIT-IL EXPOSÉ ?
//
//  Constat E2 (audit n°700/701/707/708, mesuré en DÉMO) : `stornoKaskade` et
//  `aktualitaetPruefen` (fahrgemeinschaft/repository.js) réécrivent toute la
//  clé `state:fahrgemeinschaften` alors que LEUR lecture de cette clé est
//  tombée. Question : en mode ÉQUIPE, la garde de version de lib/storage.js
//  (CAS du n°428, version garée `zuletztBekannt` de SIM5 conf2, version datée
//  du miroir H2 · 492, « jamais d'upsert aveugle ») empêche-t-elle déjà que
//  cette réécriture efface ce qu'un autre a écrit ?
//
//  Le serveur est un faux `window.storage` qui suit la MÊME règle que
//  src/supabase.js `set(key, value, erwartung)` : version attendue connue →
//  UPDATE … WHERE version = attendue (0 ligne = collision) ; `da:false` →
//  insert seul ; sinon upsert sans condition. Le monde (les FG) est fabriqué
//  par les vraies portes en démo. Données inventées.
//
//  ①② un autre poste a écrit après NOTRE dernière lecture, puis notre lecture
//      tombe : la réécriture part sous la version garée → collision → rien
//      n'est effacé (la valeur du serveur reste octet pour octet celle de
//      l'autre poste).
//  ③  onglet rouvert (modules neufs) avec le seul miroir local daté : même
//      résultat (CAS sur la version datée du miroir).
//  ④  rien de connu (ni mémoire, ni miroir) : la liste lue est vide, aucune
//      écriture n'est tentée.
//  ⑤  MORSURE : un hôte qui IGNORE la version (upsert aveugle) — le même
//      scénario efface la FG de l'autre poste. C'est donc bien le CAS qui
//      garde, pas autre chose.
//  ⑥  témoin : personne n'a écrit depuis notre lecture, la lecture tombe —
//      l'écriture passe sous CAS (rien n'est perdu : la base est la version
//      du serveur). C'est ce cas que la garde client AN (clé
//      fahrgemeinschaft:keine_schreibung_ohne_lesung_1122) retient aussi.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

// localStorage du poste (miroir, file, version datée) : une Map.
const LS = new Map();
globalThis.localStorage = {
  getItem: (k) => (LS.has(k) ? LS.get(k) : null),
  setItem: (k, v) => { LS.set(k, String(v)); },
  removeItem: (k) => { LS.delete(k); },
  key: (i) => [...LS.keys()][i] ?? null,
  get length() { return LS.size; },
  clear: () => LS.clear(),
};

const CHEFIN = "P-DP-CH Chefin";
const TAG = "2026-12-14";
const FGN = "state:fahrgemeinschaften";
const fgDaten = (datum, fahrer, mitfahrer, baustelle) => ({ id: null, datum, baustelle, treffpunkt: "Netto",
  abfahrtZeit: "05:30", fahrer, mitfahrer, fahrzeugId: null, privatAuto: true, kmGesamt: 80, ersparnis: 24 });
const FG1 = () => fgDaten(TAG, { maId: "ma-a", name: "Anna Muster" }, [{ maId: "ma-b", name: "Bernd Klein" }], "Speyer Bf");
const FG2 = () => fgDaten(TAG, { maId: "ma-c", name: "Carla Ost" }, [{ maId: "ma-d", name: "Dirk West" }], "Worms Süd");
const stornoEintraege = [{ name: "Anna Muster", baustelle: "Speyer Bf", status: "Storniert" },
  { name: "Bernd Klein", baustelle: "Speyer Bf", status: "Storniert" }];
const ohneFahrer = [{ name: "Bernd Klein", baustelle: "Speyer Bf" }, { name: "Carla Ost", baustelle: "Worms Süd" },
  { name: "Dirk West", baustelle: "Worms Süd" }];

const SERVER = new Map();
let SETS = [];
let KAPUTT = new Set();
let CAS_AN = true;
let echterWindow;
let M;   // les modules du « poste A »

async function laden() {
  const storage = await import("../../lib/storage.js");
  const repo = await import("../../modules/fahrgemeinschaft/repository.js");
  const verlauf = await import("../../lib/verlauf.js");
  const lf = await import("../../lib/leseFehler.js");
  return { ...storage, ...repo, setVerlaufAkteur: verlauf.setVerlaufAkteur, _leseFehlerVergessen: lf._leseFehlerVergessen };
}

/** Les deux états du serveur, fabriqués par les vraies portes en démo. */
async function welten() {
  M.setDemo(true);
  Object.keys(M.MEM).forEach((k) => delete M.MEM[k]);
  const a = await M.fahrgemeinschaftenRepository.bestaetigen(FG1(), CHEFIN);
  const s1 = JSON.stringify(M.MEM[FGN]);
  const b = await M.fahrgemeinschaftenRepository.bestaetigen(FG2(), CHEFIN);
  const s2 = JSON.stringify(M.MEM[FGN]);
  Object.keys(M.MEM).forEach((k) => delete M.MEM[k]);
  M.setDemo(false);
  return { s1, s2, idA: a.id, idB: b.id };
}

const host = () => ({
  get: async (key) => {
    if (KAPUTT.has(key)) throw Object.assign(new TypeError("Failed to fetch (Bank): " + key), { status: 0 });
    const r = SERVER.get(key);
    return r ? { value: r.value, version: r.version } : null;
  },
  set: async (key, json, erw) => {
    SETS.push({ key, erw: erw ? { ...erw } : null });
    const r = SERVER.get(key);
    const kollision = () => { const k = new Error("Kollision: " + key); k.kollision = true;
      k.serverStand = r ? { value: r.value, version: r.version } : null; throw k; };
    if (CAS_AN && erw && erw.da && erw.v != null) { if (!r || r.version !== erw.v) kollision(); }
    else if (CAS_AN && erw && erw.da === false) { if (r) kollision(); }
    const v = ((r || {}).version || 0) + 1;
    if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
    return { version: v };
  },
});

function fenster() {
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, storage: host() };
}

beforeEach(async () => {
  vi.resetModules();
  LS.clear(); SERVER.clear(); SETS = []; KAPUTT = new Set(); CAS_AN = true;
  echterWindow = echterWindow === undefined ? globalThis.window : echterWindow;
  M = await laden();
  M.setGlobalDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  globalThis.window = echterWindow;
  try { M.setVerlaufAkteur(null); M._leseFehlerVergessen(); } catch { /* rien */ }
  vi.restoreAllMocks();
});

const fgSets = () => SETS.filter((s) => s.key === FGN);
const statusVon = (id) => (JSON.parse(SERVER.get(FGN).value).fahrgemeinschaften.find((x) => x.id === id) || {}).status;

/** A lit la liste (v1), B écrit (v2, une FG de plus), puis la lecture de A tombe. */
async function szenario() {
  const w = await welten();
  SERVER.set(FGN, { value: w.s1, version: 1 });
  fenster();
  M.setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
  const gelesen = await M.fahrgemeinschaftenRepository.liste();
  expect(gelesen.map((x) => x.id), "A a lu la v1").toEqual([w.idA]);
  SERVER.set(FGN, { value: w.s2, version: 2 });   // poste B
  KAPUTT.add(FGN);
  return w;
}

describe("ÉTAPE 1 · mode équipe : une lecture tombée de state:fahrgemeinschaften n'efface rien chez l'autre", () => {
  it("① stornoKaskade : la réécriture part sous la version garée v1 → collision → la valeur de B reste octet pour octet", async () => {
    const w = await szenario();
    await M.fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege: stornoEintraege }, CHEFIN)
      .catch(() => null);
    expect(M.frischGelesen(FGN), "la lecture de A est bien tombée").toBe(false);
    const versuche = fgSets();
    expect(versuche.length, "une tentative est bien partie (le défaut côté client est réel)").toBeGreaterThan(0);
    expect(versuche[0].erw, "…mais sous CAS de la version garée").toEqual({ da: true, v: 1 });
    expect(versuche.every((s) => s.erw && (s.erw.da === false || s.erw.v != null)), "jamais d'upsert aveugle").toBe(true);
    expect(SERVER.get(FGN), "rien d'effacé").toEqual({ value: w.s2, version: 2 });
  });

  it("② aktualitaetPruefen : même garde, la FG de B survit et celle de A reste « Bestätigt »", async () => {
    const w = await szenario();
    await M.fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: ohneFahrer, fahrzeuge: [] }, "System")
      .catch(() => null);
    expect(fgSets().length).toBeGreaterThan(0);
    expect(fgSets()[0].erw).toEqual({ da: true, v: 1 });
    expect(SERVER.get(FGN)).toEqual({ value: w.s2, version: 2 });
    expect(statusVon(w.idA)).toBe("Bestätigt");
  });

  it("③ onglet rouvert, seul le miroir local daté : CAS sur la version du miroir → rien d'effacé", async () => {
    const w = await welten();
    SERVER.set(FGN, { value: w.s1, version: 1 });
    fenster(); M.setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
    await M.fahrgemeinschaftenRepository.liste();
    expect(LS.get("spiegel:" + FGN), "le miroir local porte la v1").toBe(w.s1);
    // Onglet fermé, rouvert : modules neufs, même localStorage.
    vi.resetModules(); M = await laden(); M.setGlobalDemo(false); M.setDemo(false); fenster();
    M.setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
    SERVER.set(FGN, { value: w.s2, version: 2 });
    KAPUTT.add(FGN);
    await M.fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege: stornoEintraege }, CHEFIN).catch(() => null);
    await M.fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: ohneFahrer, fahrzeuge: [] }, "System").catch(() => null);
    expect(fgSets().length, "une tentative est partie, depuis le miroir").toBeGreaterThan(0);
    expect(fgSets()[0].erw, "sous la version datée du miroir").toEqual({ da: true, v: 1 });
    expect(fgSets().every((s) => s.erw && (s.erw.da === false || s.erw.v != null)), "jamais d'upsert aveugle").toBe(true);
    expect(SERVER.get(FGN)).toEqual({ value: w.s2, version: 2 });
  });

  it("④ rien de connu (ni mémoire ni miroir) : liste vide, aucune écriture tentée", async () => {
    const w = await welten();
    SERVER.set(FGN, { value: w.s2, version: 2 });
    fenster(); M.setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
    KAPUTT.add(FGN);
    await M.fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege: stornoEintraege }, CHEFIN).catch(() => null);
    await M.fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: ohneFahrer, fahrzeuge: [] }, "System").catch(() => null);
    expect(fgSets()).toEqual([]);
    expect(SERVER.get(FGN)).toEqual({ value: w.s2, version: 2 });
  });

  it("⑤ MORSURE : un hôte qui ignore la version efface la FG de B — c'est bien le CAS qui garde", async () => {
    CAS_AN = false;
    const w = await szenario();
    await M.fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege: stornoEintraege }, CHEFIN).catch(() => null);
    const liste = JSON.parse(SERVER.get(FGN).value).fahrgemeinschaften.map((x) => x.id);
    expect(liste, "sans CAS, la FG de B disparaît").not.toContain(w.idB);
  });

  it("⑥ témoin : personne n'a écrit depuis la lecture, la lecture tombe — l'écriture passe sous CAS v1 (rien de perdu)", async () => {
    const w = await welten();
    SERVER.set(FGN, { value: w.s1, version: 1 });
    fenster(); M.setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
    await M.fahrgemeinschaftenRepository.liste();
    KAPUTT.add(FGN);
    await M.fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege: stornoEintraege }, CHEFIN).catch(() => null);
    expect(fgSets()[0].erw).toEqual({ da: true, v: 1 });
    expect(SERVER.get(FGN).version).toBe(2);
    expect(statusVon(w.idA), "écrit sur la base exacte du serveur").toBe("Beendet");
  });
});
