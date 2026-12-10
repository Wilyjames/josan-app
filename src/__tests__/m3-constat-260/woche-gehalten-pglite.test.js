// ============================================================
//  M3 · constat n°260 (22.11.2026) — « SEMAINE GARDÉE NON REJOUÉE AU PGLITE ».
//
//  Les n°97/n°98 ont posé, sous la clé `bestaetigung:kollision_gehalten_1121` (ALLUMÉE en prod), l'affichage
//  gardé de « Ganze Woche bestätigen » quand la semaine part en file. Le banc PGlite du n°72
//  (m8-nuit-1121/kollision-gehalten-pglite.test.js) ne rejoue que la réponse SIMPLE ; celui du n°97
//  (kollision-gehalten-woche.test.js) simule la file. Ici, la SEMAINE ENTIÈRE contre une vraie base PGlite
//  (toutes les migrations, droits de prod, RLS par compte, vrai client), harnais repris du banc n°72 : tunnel
//  `TUNNEL.an`, poste d'un Mitarbeiter connecté, vrai crochet `useBestaetigung(...).wocheBestaetigen` (React
//  simulé comme au banc n°97), vraie porte d'écriture (befehle → repository → state:conf2 → file de storage.js).
//
//   (a) « Ganze Woche bestätigen » dans une panne réseau : la semaine est gardée en file, l'écran dit la phrase
//       d'attente (MaPlan.jsx `wocheOk` : succès en file → WARTET_TEXT ; Kollision gardée → wocheFehlerMeldung),
//       l'affichage reste « bestätigt » (clé « an »), RIEN n'est écrit en base ;
//   (b) retour du réseau : la file part, la base porte CHAQUE Schicht de la semaine « bestaetigt », une fois,
//       sous une seule ligne, sans doublon ni perte ; un 2e envoi n'écrit plus rien ;
//   (c) collision au rejeu (un autre a changé une Schicht de la ligne pendant la panne) : fiche
//       docs/schalter/bestaetigung-kollision-gehalten-1121.md (« Rien n'est perdu ») et règle n°428 de storage.js
//       (« la rejouer sans condition serait le défaut n°428 en différé. Elle reste dans la file (rien n'est
//       perdu) ») : l'écriture de l'autre n'est PAS écrasée en silence, et la semaine du Mitarbeiter n'est pas
//       perdue. MESURÉ : la semaine entière reste en file, garée « kollision » (attend un geste,
//       ausstandBestaetigen) ; la base garde le refus de l'autre et aucune Schicht d'Anna ; elle n'est plus « gardée ».
//  DONNÉES INVENTÉES. --maxWorkers=1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { berlinTag, weekTagFor } from "../../lib/dates.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m260Rest || (globalThis.__m260Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
// React simulé (idiome du banc n°97) : le crochet s'appelle comme une fonction ; useQuery rend ce que le banc a lu
// par la vraie porte de lecture (bestaetigungRepository.list).
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useRef: (v) => ({ current: v }), useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {}, useMemo: (fn) => fn() };
});
const ZUSTAND = { daten: undefined };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: ZUSTAND.daten, isLoading: false }) }));
vi.setConfig({ testTimeout: 180000, hookTimeout: 900000 });

const ALS = new AsyncLocalStorage();
const DISPO = KONTEN.kraftstoff, ANNA = KONTEN.ma, BERND = KONTEN.ma2;
const ZEILE_SCHLUESSEL = ["state:conf", "state:conf2", "state:anwesen", "state:durchfuehrung", "state:ist", "state:psaq", "state:msgs", "state:verf", "state:wa"];
const EINTRAG_SCHLUESSEL = ["state:fuelreq", "state:antraege", "state:sonstige_antraege"];
const SCHALTER = "bestaetigung:kollision_gehalten_1121";
const KARTE = { "mae:client": "an", eigen_zeile: "ein", eigen_eintrag: "ein", eigen_lesen_viele: "ein", antraege_eigen_strikt: "ein",
  ...Object.fromEntries(ZEILE_SCHLUESSEL.map((k) => ["eigen_zeile." + k, "ein"])),
  ...Object.fromEntries(EINTRAG_SCHLUESSEL.map((k) => ["eigen_eintrag." + k, "ein"])),
  "kraftstoff:chat_zuruecknehmen": "an", [SCHALTER]: "an" };
let G;
const HUELLE = new WeakMap();
const TUNNEL = { an: false };   // la panne : lire et écrire tombent (« Failed to fetch »), navigator.onLine = false
const huelle = (echt) => { if (!echt || typeof echt !== "object") return echt; if (!HUELLE.has(echt)) HUELLE.set(echt, new Proxy(echt, { get: (t, p) => (TUNNEL.an && ["get", "getViele", "kopf", "setTeil", "setMitEntfernen", "set"].includes(p) ? async () => { throw new TypeError("Failed to fetch"); } : t[p]) })); return HUELLE.get(echt); };
const lsMaps = {}; const SPEICHER = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const su = async (sql, p) => (await G.reihe(() => G.db.query(sql, p))).rows;
const ruhe = (ms = 300) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

async function sitzung(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    delete SPEICHER[name];
    if (name.startsWith("m")) (await import("../../lib/letzteRolle.js")).letzteRolleMerken("mitarbeiter");
    await import("../../supabase.js");
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const B = await import("../../data/backendFlag.js");
    await B.leseReadFrom().catch(() => null);
    return { name, S, B };
  });
}
const im = (M, fn) => ALS.run(M.name, fn);

async function roh(fn) {
  await G.reihe(async () => {
    await G.db.exec("set session_replication_role = replica");
    try { await fn(); } finally { await G.db.exec("set session_replication_role = origin"); }
  });
}
const saen = (key, wert) => roh(async () => {
  await G.db.query("delete from public.app_state where key = $1", [key]);
  await G.db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 7, now())", [key, JSON.stringify(wert)]);
});
const serverZeile = async (key) => { const r = await su("select value, version from public.app_state where key = $1", [key]); return r[0] ? { wert: JSON.parse(r[0].value), version: r[0].version } : { wert: null, version: null }; };
const schreibRufe = (von, key) => G.protokoll.slice(von)
  .filter((x) => x.key === key && (x.rpc ? /schreiben/.test(x.rpc) : x.tabelle === "app_state" && x.op !== "select"))
  .map((x) => `${x.rpc || "app_state." + x.op} ${x.status}`);

beforeAll(async () => {
  G = (globalThis.__m260Rest = globalThis.__m260Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = await weltAufbauen({});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(KARTE)]);
  await roh(() => G.db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
  [JSON.stringify({ mitarbeiter: [{ id: ANNA.maId, name: ANNA.name }, { id: BERND.maId, name: BERND.name }] })]));
  Object.defineProperty(G, "sub", { configurable: true, get: () => (String(ALS.getStore() || "").startsWith("m") ? ANNA.sub : DISPO.sub), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { get onLine() { return !TUNNEL.an; } });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => huelle(SPEICHER[ALS.getStore() || "_"]),
    set: (v) => { SPEICHER[ALS.getStore() || "_"] = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterAll(async () => {
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  if (G && G.schliessen) await Promise.race([G.schliessen().catch(() => {}), ruhe(3000)]);
});

// rot-c (10.12) : la semaine du banc était FIXE (07.12–13.12.26, écrite le 22.11, quinze jours d'avance). Depuis le 09.12 ses
// Schichten sont passées (selbstAntwortErlaubt : la fin de Schicht, client ET serveur, à l'heure réelle) : « Ganze Woche
// bestätigen » n'en confirmait plus qu'une. La semaine est désormais celle qui commence DANS DEUX SEMAINES (lundi, Berlin) —
// toujours à venir, comme au jour où le banc a été écrit ; son libellé par weekTagFor (le format de l'app).
const MONDAY = (() => { const t = new Date(`${berlinTag(new Date())}T12:00:00Z`); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7) + 14); return t.toISOString().slice(0, 10); })();
const TAG = weekTagFor(MONDAY);
const WARTET = "Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.";
const TAGE = [2, 3, 4];   // la semaine d'Anna : mercredi, jeudi, vendredi (bloc 0, ligne 1) ; Bernd : mercredi (ligne 0)
const SK = TAGE.map((d) => `b0:t${d}:p1`);
const tagZelle = { uhrzeit: "07:00-15:00", kunde: "ERFUNDEN-NORD" };
const WEEK = { tag: TAG, monday: MONDAY, blocks: [{ titles: [], days: Array.from({ length: 7 }, (_, d) => (TAGE.includes(d) ? { ...tagZelle } : {})),
  pers: [{ perDay: { 2: { gemeldet: BERND.name, maId: BERND.maId } } },
    { perDay: Object.fromEntries(TAGE.map((d) => [d, { gemeldet: ANNA.name, maId: ANNA.maId }])) }] }] };
const istAnna = (k) => k.startsWith(TAG + "_") && (k.toLowerCase().includes(ANNA.name.toLowerCase()) || k.includes(ANNA.maId));
const WKEY = `${TAG}_${ANNA.name.toLowerCase()}`;
const CONF2 = () => ({ [WKEY]: { schichten: Object.fromEntries(SK.map((s) => [s, { st: "offen" }])) }, [`${TAG}_${BERND.name}`]: { schichten: { "b0:t2:p0": { st: "offen" } } } });
const annaZeilen = (w) => Object.keys(w || {}).filter(istAnna);
const status = (w) => { const k = annaZeilen(w); return k.length === 1 ? Object.fromEntries(Object.entries(w[k[0]].schichten || {}).map(([s, e]) => [s, e && e.st])) : { zeilen: k }; };
const ALLE = Object.fromEntries(SK.map((s) => [s, "bestaetigt"]));
const OFFEN = Object.fromEntries(SK.map((s) => [s, "offen"]));

/** Le toast de MaPlan.jsx `wocheOk`, tel que la source l'écrit (succès : file ? WARTET : « Alle … ✓ » ; échec : wocheFehlerMeldung). */
async function wocheOk(M) {
  const { useBestaetigung } = await import("../../modules/bestaetigung/hooks.js");
  const { wartetInSchlange } = await import("../../lib/ehrlicheRueckmeldung.js");
  const { wocheFehlerMeldung } = await import("../../modules/bestaetigung/kollisionGehalten.js");
  const { queryClient } = await import("../../data/queryClient.js");
  vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve());
  queryClient.setQueryData(["bestaetigung", TAG], ZUSTAND.daten);
  let toast = null, fehler = null, n = null;
  // eslint-disable-next-line react-hooks/rules-of-hooks -- banc : React est simulé (vi.mock plus haut)
  const best = useBestaetigung(WEEK, ANNA.name, { maId: ANNA.maId });
  try { n = await best.wocheBestaetigen(); if (n) toast = [wartetInSchlange("state:conf2") ? WARTET : "Alle offenen Schichten bestätigt ✓"]; }
  catch (err) { fehler = err; toast = wocheFehlerMeldung(err); }
  return { n, fehler: fehler && { message: fehler.message, kollision: fehler.kollision === true, wocheGehalten: fehler.wocheGehalten === true },
    toast, anzeige: status((queryClient.getQueryData(["bestaetigung", TAG]) || {}).conf2), M };
}
/** Une 1re réponse d'Anna (la carte d'une Schicht), par la vraie porte. */
const einzelAntwort = async (schichtKey, tag) => { const R = await import("../../modules/bestaetigung/repository.js");
  try { await R.bestaetigungRepository.antwort({ tag: TAG, name: ANNA.name, maId: ANNA.maId, schichtKey, status: "bestaetigt", quelle: "app",
    snap: { tag, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" } }); return null; } catch (e) { return String(e && e.message); } };

/** Le monde : semaine ouverte au serveur ; poste d'Anna en ligne qui lit sa semaine ; panne ; geste(s). */
async function inDerPanne({ vorher = null } = {}) {
  TUNNEL.an = false;
  await saen("state:conf2", CONF2());
  await roh(() => G.db.query("delete from public.app_state where key = 'state:notifv2'"));
  const M = await sitzung("m" + (++lfd));
  const r = { M };
  await im(M, async () => {
    const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
    const R = await import("../../modules/bestaetigung/repository.js");
    K.kollisionGehaltenAn(); await ruhe(400);
    r.schalterAn = K.kollisionGehaltenAn();
    ZUSTAND.daten = await R.bestaetigungRepository.list(TAG);   // l'écran ouvert EN LIGNE : la semaine telle que le serveur la sert
    r.vorAnzeige = status(ZUSTAND.daten.conf2);
    r.serverVor = await serverZeile("state:conf2");
    TUNNEL.an = true;
    if (vorher) r.vorherFehler = await vorher();
    await ruhe(100);
    Object.assign(r, await wocheOk(M)); await ruhe(150);
    r.file = M.S.ausstehendeSchreibungen().filter((x) => x.key === "state:conf2").map((x) => ({ grund: x.grund, wartetAufBestaetigung: x.wartetAufBestaetigung }));
    const e = M.S.ausstandEintrag("state:conf2"); r.fileTraegt = status(e && JSON.parse(e.json));
    r.relu = status(((await R.bestaetigungRepository.list(TAG)) || {}).conf2);   // ce que l'écran relit dans la panne
  });
  r.serverImTunnel = await serverZeile("state:conf2");
  return r;
}
async function netzZurueck(M) {
  TUNNEL.an = false;
  const aus = [];
  await im(M, async () => {
    for (let i = 0; i < 2; i++) { const v = G.protokoll.length; const x = await M.S.ausstandSenden().catch((e) => ({ leve: String(e && e.message) })); await ruhe(200);
      aus.push({ gesendet: x.gesendet, offen: x.offen, abbruch: x.abbruchGrund || null, rufe: schreibRufe(v, "state:conf2"),
        file: M.S.ausstehendeSchreibungen().filter((y) => y.key === "state:conf2").map((y) => ({ grund: y.grund, wartetAufBestaetigung: y.wartetAufBestaetigung })) }); }
  });
  return aus;
}
const proSchicht = (w) => { const k = annaZeilen(w); return k.length === 1 ? SK.map((s) => Object.keys(w[k[0]].schichten).filter((x) => x === s).length) : null; };

describe("constat n°260 — « Ganze Woche bestätigen » GARDÉE, rejouée contre PGlite (clé « an », vraie porte state:conf2)", () => {
  it("(a)+(b) panne seule : la semaine part en file, phrase d'attente, rien en base ; au retour, CHAQUE Schicht une fois, file vide", async () => {
    const r = await inDerPanne();
    expect(r.schalterAn).toBe(true);
    expect(r.vorAnzeige).toEqual(OFFEN);
    // (a)
    expect(r.fehler).toBe(null);
    expect(r.n).toBe(3);
    expect(r.toast).toEqual([WARTET]);
    expect(r.anzeige).toEqual(ALLE);                                   // l'écran montre la semaine confirmée
    expect(r.file).toEqual([{ grund: "netz", wartetAufBestaetigung: false }]);
    expect(r.fileTraegt).toEqual(ALLE);
    expect(r.relu).toEqual(ALLE);
    expect(status(r.serverImTunnel.wert)).toEqual(OFFEN);               // rien n'est écrit en base
    expect(r.serverImTunnel.version).toBe(r.serverVor.version);
    // (b)
    const aus = await netzZurueck(r.M);
    expect(aus[0]).toMatchObject({ offen: 0, abbruch: null, file: [] });
    expect(aus[0].rufe).toEqual(["app_state_eigen_schreiben 200"]);     // UNE écriture
    expect(aus[1].rufe).toEqual([]);                                    // un 2e envoi : rien
    const s = await serverZeile("state:conf2");
    expect(annaZeilen(s.wert)).toHaveLength(1);                         // une seule ligne pour la semaine d'Anna
    expect(status(s.wert)).toEqual(ALLE);
    expect(proSchicht(s.wert)).toEqual([1, 1, 1]);
    expect(s.wert[`${TAG}_${BERND.name}`].schichten["b0:t2:p0"].st).toBe("offen");   // la ligne de Bernd intacte
  });

  it("(a)+(b) panne APRÈS une 1re réponse (Kollision veraltet, n°97) : semaine GARDÉE, phrase d'attente, affichage reste ; au retour, chaque Schicht une fois", async () => {
    const r = await inDerPanne({ vorher: () => einzelAntwort(SK[0], TAGE[0]) });
    expect(r.vorherFehler).toBe(null);                                  // 1re réponse : déposée en file (netz)
    // (a)
    expect(r.fehler).toEqual({ message: "Kollision (veraltet): state:conf2", kollision: true, wocheGehalten: true });
    expect(r.toast).toEqual([WARTET]);                                  // wocheFehlerMeldung : la phrase de la maison
    expect(r.anzeige).toEqual(ALLE);                                    // clé « an » : l'affichage gardé reste
    expect(r.file).toEqual([{ grund: "kollision", wartetAufBestaetigung: false }]);
    expect(r.fileTraegt).toEqual(ALLE);
    expect(r.relu).toEqual(ALLE);
    expect(status(r.serverImTunnel.wert)).toEqual(OFFEN);
    expect(r.serverImTunnel.version).toBe(r.serverVor.version);
    // (b)
    const aus = await netzZurueck(r.M);
    expect(aus[0]).toMatchObject({ offen: 0, file: [] });
    expect(aus[0].rufe).toEqual(["app_state_eigen_schreiben 200"]);
    expect(aus[1].rufe).toEqual([]);
    const s = await serverZeile("state:conf2");
    expect(annaZeilen(s.wert)).toHaveLength(1);
    expect(status(s.wert)).toEqual(ALLE);
    expect(proSchicht(s.wert)).toEqual([1, 1, 1]);
  });

  it("(c) collision au rejeu : la Disposition a changé une Schicht d'Anna pendant la panne → son écriture n'est pas écrasée en silence, la semaine d'Anna n'est pas perdue", async () => {
    const r = await inDerPanne();
    expect(r.toast).toEqual([WARTET]);
    expect(r.fileTraegt).toEqual(ALLE);
    // un autre écrit pendant la panne : jeudi d'Anna, refus saisi en procuration par la Disposition (version +1)
    const vorher = await serverZeile("state:conf2");
    const neu = structuredClone(vorher.wert);
    neu[WKEY].schichten[SK[1]] = { st: "abgelehnt", grund: "krank", stellvertretend: true, erfasst_von: "Disposition Erfunden", ts: "2026-11-22T10:00:00.000Z" };
    await roh(() => G.db.query("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1", ["state:conf2", JSON.stringify(neu)]));
    const aus = await netzZurueck(r.M);
    const s = await serverZeile("state:conf2");
    const st = status(s.wert);
    const datei = aus[1].file;
    // la fiche : « rien n'est perdu » ; n°428 : on ne rejoue pas par-dessus l'autre sans condition
    const fremdErhalten = st[SK[1]] === "abgelehnt" || (datei.length === 1 && datei[0].wartetAufBestaetigung === true);
    const annaPosee = st[SK[0]] === "bestaetigt" && st[SK[2]] === "bestaetigt";
    const annaGardee = datei.length === 1;
    expect({ fremdErhalten, annaNichtVerloren: annaPosee || annaGardee, zeilen: annaZeilen(s.wert).length })
      .toEqual({ fremdErhalten: true, annaNichtVerloren: true, zeilen: 1 });
    // le constat précis : l'écriture de l'autre reste, AUCUNE Schicht d'Anna n'est posée (la semaine entière est
    // retenue en file, garée « kollision », elle attend un geste : ausstandBestaetigen), et rien n'est perdu
    expect(st).toEqual({ [SK[0]]: "offen", [SK[1]]: "abgelehnt", [SK[2]]: "offen" });
    expect(s.wert[WKEY].schichten[SK[1]]).toMatchObject({ erfasst_von: "Disposition Erfunden", grund: "krank" });
    expect(aus[0]).toMatchObject({ abbruch: "kollision", file: [{ grund: "kollision", wartetAufBestaetigung: true }] });
    expect(aus[1]).toMatchObject({ rufe: [], file: [{ grund: "kollision", wartetAufBestaetigung: true }] });   // ne repart pas seule par-dessus l'autre
    await im(r.M, async () => {
      const e = r.M.S.ausstandEintrag("state:conf2");
      expect(status(e && JSON.parse(e.json))).toEqual(ALLE);                    // la semaine d'Anna est toujours dans la file
      const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
      const k = Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
      const liste = TAGE.map((d) => ({ name: ANNA.name, maId: ANNA.maId, block: 0, tag: d, pi: 1 }));
      expect(K.wocheGehalten(k, { tag: TAG }, liste)).toBe(false);              // garée : plus « gardée » — l'écran ne promet plus l'envoi (fiche n°72 : saisie garée → toast d'erreur)
    });
    expect(proSchicht(s.wert)).toEqual([1, 1, 1]);
  });
});
