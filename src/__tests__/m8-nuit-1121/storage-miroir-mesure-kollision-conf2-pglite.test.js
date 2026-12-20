// ============================================================
//  M8.conf2 · nuit 21.11.2026 · MESURE n°66, en plus (03:10Z) — « KOLLISION
//  (VERALTET) » : UNE SECONDE RÉPONSE HORS LIGNE DANS LE MÊME ONGLET.
//
//  BANC SEUL, aucun correctif. Même monde que la matrice (PGlite, toutes les
//  migrations, droits de prod, RLS par compte, vrai client, carte eigen_* +
//  mae:client). Le poste : un compte Mitarbeiter, deux Schichten ouvertes dans
//  SA ligne de state:conf2. Il ouvre sa semaine en ligne, entre dans un tunnel,
//  et répond deux fois par la PORTE RÉELLE `bestaetigungRepository.antwort`
//  (celle de MaPlan.jsx, par la commande schichtBestaetigen).
//  Relevé : ce que rend la porte à chaque geste, la file, ce que sGet ressert,
//  puis le retour du réseau (ausstandSenden) — et la même chose après un
//  rechargement de l'app dans le tunnel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m66kRest || (globalThis.__m66kRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.setConfig({ testTimeout: 180000, hookTimeout: 900000 });

const ALS = new AsyncLocalStorage();
const DISPO = KONTEN.kraftstoff, ANNA = KONTEN.ma, BERND = KONTEN.ma2;
const ZEILE_SCHLUESSEL = ["state:conf", "state:conf2", "state:anwesen", "state:durchfuehrung", "state:ist", "state:psaq", "state:msgs", "state:verf", "state:wa"];
const EINTRAG_SCHLUESSEL = ["state:fuelreq", "state:antraege", "state:sonstige_antraege"];
const KARTE = { "mae:client": "an", eigen_zeile: "ein", eigen_eintrag: "ein", eigen_lesen_viele: "ein", antraege_eigen_strikt: "ein",
  ...Object.fromEntries(ZEILE_SCHLUESSEL.map((k) => ["eigen_zeile." + k, "ein"])),
  ...Object.fromEntries(EINTRAG_SCHLUESSEL.map((k) => ["eigen_eintrag." + k, "ein"])),
  "kraftstoff:chat_zuruecknehmen": "an" };
let G;
const HUELLE = new WeakMap();
/** L'hôte, enveloppé : ce que `set` rend ou lève est noté (HOTE) ; rien d'autre ne change. */
const TUNNEL = { an: false };   // le tunnel : lire et écrire tombent (« Failed to fetch »), navigator.onLine = false
const huelle = (echt) => { if (!echt || typeof echt !== "object") return echt; if (!HUELLE.has(echt)) HUELLE.set(echt, new Proxy(echt, { get: (t, p) => (TUNNEL.an && ["get", "getViele", "kopf", "setTeil", "setMitEntfernen"].includes(p) ? async () => { throw new TypeError("Failed to fetch"); } : p !== "set" ? t[p] : async (key, ...r) => {
  if (TUNNEL.an) { HOTE.push({ key, leve: "Failed to fetch" }); throw new TypeError("Failed to fetch"); }
  try { const a = await t.set(key, ...r); HOTE.push({ key, rend: a }); return a; }
  catch (e) { HOTE.push({ key, leve: String((e && e.message) || e), kollision: !!(e && e.kollision), nichtUebernommen: !!(e && e.nichtUebernommen), status: (e && e.status) || null }); throw e; }
}) })); return HUELLE.get(echt); };
const lsMaps = {}; const SPEICHER = {};   // un hôte (window.storage) par poste
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const su = async (sql, p) => (await G.reihe(() => G.db.query(sql, p))).rows;
const ruhe = (ms = 300) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;
const HOTE = [];   // ce que la porte du magasin (window.storage.set) a rendu ou levé, dans l'ordre

/** Une session (graphe de modules neuf) sur le stockage local `name` : « m… » = le Mitarbeiter, « d… » = la Disposition. */
async function sitzung(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    delete SPEICHER[name];
    // Le poste d'un Mitarbeiter CONNECTÉ : AuthGate.jsx (maSchlankNachProfil) retient son rôle sur l'appareil.
    if (name.startsWith("m")) (await import("../../lib/letzteRolle.js")).letzteRolleMerken("mitarbeiter");
    await import("../../supabase.js");
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const B = await import("../../data/backendFlag.js");
    await B.leseReadFrom().catch(() => null);
    return { name, S, B };
  });
}
const im = (M, fn) => ALS.run(M.name, fn);

/** Le magasin (sans RLS). */
async function saen(key, wert) {
  await G.reihe(async () => {
    await G.db.exec("set session_replication_role = replica");
    try {
      await G.db.query("delete from public.app_state where key = $1", [key]);
      await G.db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 7, now())", [key, JSON.stringify(wert)]);
    } finally { await G.db.exec("set session_replication_role = origin"); }
  });
}
const server = async (key) => { const r = await su("select value from public.app_state where key = $1", [key]); return r[0] ? JSON.parse(r[0].value) : null; };
const schreibRufe = (von, key) => G.protokoll.slice(von)
  .filter((x) => x.key === key && (x.rpc ? /schreiben/.test(x.rpc) : x.tabelle === "app_state" && x.op !== "select"))
  .map((x) => `${x.rpc || "app_state." + x.op} ${x.status}${x.status >= 400 ? " « " + String(x.fehler || "").slice(0, 90) + " »" : ""}`);

beforeAll(async () => {
  G = (globalThis.__m66kRest = globalThis.__m66kRest || await import("../w4/_pglite-rest.js")).G;
  G.db = await weltAufbauen({});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(KARTE)]);
  await G.db.exec("set session_replication_role = replica");
  await G.db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
  [JSON.stringify({ mitarbeiter: [{ id: ANNA.maId, name: ANNA.name }, { id: BERND.maId, name: BERND.name }] })]);
  await G.db.exec("set session_replication_role = origin");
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

// PIN 11.12 : la semaine du banc (07.12-13.12.26, future le 21.11) est passée — conf2_vorbei_garde (serveur, now())
// refusait alors la réponse du MA : bombe de date. Même semaine-type (lundi → dimanche, décembre), loin devant.
const TAG = "01.12-07.12.36";
const WKEY = `${TAG}_${ANNA.name.toLowerCase()}`;   // la clé de ligne telle que la porte l'écrit (wKey)
const CONF2 = () => ({ [WKEY]: { schichten: { "b0:t2:p1": { st: "offen" }, "b0:t3:p1": { st: "offen" } } }, [`${TAG}_${BERND.name}`]: { schichten: { "b0:t2:p0": { st: "offen" } } } });
const status = (w) => { const k = Object.keys(w || {}).find((x) => x === WKEY); return Object.fromEntries(Object.entries((k && w[k].schichten) || {}).map(([s, e]) => [s, e && e.st])); };
const file = (M) => M.S.ausstehendeSchreibungen().filter((x) => x.key === "state:conf2").map((x) => x.grund);
const geste = (schichtKey) => ({ tag: TAG, name: ANNA.name, maId: ANNA.maId, schichtKey, status: "bestaetigt", quelle: "app",
  snap: { tag: schichtKey === "b0:t2:p1" ? 2 : 3, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" } });
/** La porte réelle ; rend « ok » ou le texte exact de l'erreur. */
const antwort = async (M, k) => { const R = await import("../../modules/bestaetigung/repository.js");
  try { await R.bestaetigungRepository.antwort(geste(k)); return "ok"; } catch (e) { return `lève « ${String((e && e.message) || e)} »${e && e.kollision ? " (kollision)" : ""}`; } };
const retour = async (M) => { const aus = [];
  for (let i = 0; i < 2; i++) { const v = G.protokoll.length; const r = await M.S.ausstandSenden().catch((e) => ({ leve: String(e && e.message) })); await ruhe(200);
    aus.push({ gesendet: r.gesendet, offen: r.offen, rufe: schreibRufe(v, "state:conf2"), file: file(M) }); }
  return aus; };

async function messen(_id, { neuLaden }) {
  TUNNEL.an = false;
  await saen("state:conf2", CONF2());
  const name = "m" + (++lfd);
  let M = await sitzung(name);
  const r = {};
  await im(M, async () => { r.gelesen = status(await M.S.sGet("state:conf2", {})); });
  TUNNEL.an = true;
  await im(M, async () => {
    r.geste1 = await antwort(M, "b0:t2:p1"); await ruhe(100);
    r.file1 = file(M); r.miroir1 = status(await M.S.sGet("state:conf2", {}));
  });
  if (neuLaden) M = await sitzung(name);   // l'app rechargée dans le tunnel : session neuve, même stockage local
  await im(M, async () => {
    if (neuLaden) r.miroirGeladen = status(await M.S.sGet("state:conf2", {}));
    r.geste2 = await antwort(M, "b0:t3:p1"); await ruhe(100);
    r.file2 = file(M); r.miroir2 = status(await M.S.sGet("state:conf2", {}));
    r.geste3 = await antwort(M, "b0:t3:p1"); await ruhe(100);   // il touche encore une fois
    r.file3 = file(M);
  });
  r.serveurImTunnel = status(await server("state:conf2"));
  TUNNEL.an = false;
  await im(M, async () => {
    r.retour = await retour(M);
    r.miroirNachRetour = status(await M.S.sGet("state:conf2", {}));
    r.korb = ((M.S.papierkorbListen() || {})["state:conf2"] || []).length;
  });
  r.serveur = status(await server("state:conf2"));
  return r;
}

// LE RELEVÉ, FIGÉ (21.11.2026, base 3858760959). gesteN : ce que rend la porte ; fileN : les grund en file ; miroirN : ce que sGet ressert pour SA ligne ;
// retour : par retour de réseau { gesendet, offen, rufe (portes d'écriture appelées), file } ; serveur : SA ligne au magasin, à la fin.
const ERWARTET = {
  "même onglet": {"gelesen": {"b0:t2:p1": "offen", "b0:t3:p1": "offen"}, "geste1": "ok", "file1": ["netz"], "miroir1": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "offen"}, "geste2": "lève « Kollision (veraltet): state:conf2 » (kollision)", "file2": ["kollision"], "miroir2": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt"}, "geste3": "lève « Kollision (veraltet): state:conf2 » (kollision)", "file3": ["kollision"], "serveurImTunnel": {"b0:t2:p1": "offen", "b0:t3:p1": "offen"}, "retour": [{"gesendet": 2, "offen": 0, "rufe": ["app_state_eigen_schreiben 200"], "file": []}, {"gesendet": 0, "offen": 0, "rufe": [], "file": []}], "miroirNachRetour": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt"}, "korb": 0, "serveur": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt"}},
  // Tête de pose CONF2-1(b), F3 21.11 : avec le n°96 (gehalteneGlocke, efe2391b78) la file rend « gesendet » 1 au lieu de 2 dans ce cas (app rechargée) ;
  // ce que voit le serveur est IDENTIQUE (1 appel app_state_eigen_schreiben 200, les deux réponses « bestaetigt », file vide, offen 0) : rien de perdu ni de doublé.
  // Isolé : vert sur 726322 + CONF2-1 16cf0618bd, vert sur n°72 8fa1d58eec, vert sur 58b5b4c367 (banc rouge n°96), rouge dès efe2391b78. Seul le compteur change.
  "app rechargée entre les deux gestes": {"gelesen": {"b0:t2:p1": "offen", "b0:t3:p1": "offen"}, "geste1": "ok", "file1": ["netz"], "miroir1": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "offen"}, "miroirGeladen": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "offen"}, "geste2": "ok", "file2": ["netz"], "miroir2": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt"}, "geste3": "ok", "file3": ["netz"], "serveurImTunnel": {"b0:t2:p1": "offen", "b0:t3:p1": "offen"}, "retour": [{"gesendet": 1, "offen": 0, "rufe": ["app_state_eigen_schreiben 200"], "file": []}, {"gesendet": 0, "offen": 0, "rufe": [], "file": []}], "miroirNachRetour": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt"}, "korb": 0, "serveur": {"b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt"}},
};
const KOLLISION = "lève « Kollision (veraltet): state:conf2 » (kollision)";

describe("MESURE n°66 (en plus) — « Kollision (veraltet): state:conf2 » : deux réponses hors ligne par bestaetigungRepository.antwort", () => {
  it("même onglet — ÉCART (à l'envers) : la 2e réponse LÈVE « Kollision (veraltet): state:conf2 » à l'écran, mais elle est gardée (file « kollision », miroir) et le serveur reçoit LES DEUX au retour du réseau", async () => {
    const r = await messen("même onglet", { neuLaden: false });
    expect(r).toEqual(ERWARTET["même onglet"]);
    expect([r.geste1, r.geste2, r.geste3]).toEqual(["ok", KOLLISION, KOLLISION]);          // le texte exact que MaPlan.jsx montre (toast(err.message, "err"))
    expect([r.file1, r.file2]).toEqual([["netz"], ["kollision"]]);                          // la saisie RESTE, retenue « kollision »
    expect(r.miroir2).toEqual({ "b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt" });      // sGet ressert les deux réponses
    expect(r.retour[0]).toEqual({ gesendet: 2, offen: 0, rufe: ["app_state_eigen_schreiben 200"], file: [] });   // une écriture, la file se vide seule
    expect(r.serveur).toEqual({ "b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt" });      // rien n'est perdu
  });
  it("témoin — l'app rechargée dans le tunnel entre les deux gestes : pas de Kollision, les deux réponses passent « ok », même fin", async () => {
    const r = await messen("app rechargée entre les deux gestes", { neuLaden: true });
    expect(r).toEqual(ERWARTET["app rechargée entre les deux gestes"]);
    expect([r.geste1, r.geste2, r.geste3]).toEqual(["ok", "ok", "ok"]);
    expect(r.serveur).toEqual({ "b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt" });
  });
});
