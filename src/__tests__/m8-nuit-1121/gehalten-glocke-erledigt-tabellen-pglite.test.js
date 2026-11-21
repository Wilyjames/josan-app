// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°199 — LA CLOCHE « bitte bestätigen » DU MITARBEITER SE SOLDE AUSSI
//  POUR UNE RÉPONSE DONNÉE HORS LIGNE (GARDÉE OU EN FILE), CHEMIN TABLES.
//
//  Monde PGlite (toutes les migrations, droits de prod, RLS par compte, vrai client, carte de PROD des cloches) ;
//  harnais du banc du n°96 (kollision-glocke-tabellen-pglite.test.js), tunnel étendu aux RPC du client.
//  La Disposition pose « Neue Schicht zugewiesen — bitte bestätigen » pour deux Schichten (t2, t3). Le Mitarbeiter
//  répond dans le tunnel, même onglet : « bestätigt » (t2, en file), puis « abgelehnt » (t3, Kollision veraltet,
//  saisie GARDÉE). Retour du réseau comme l'app (ausstandSenden + glockenNachholen).
//   · MESURE (base 621393fd8e) : EN LIGNE la réponse solde sa cloche ; DANS LE TUNNEL aucune des deux (la lecture
//     glocke_meldungen tombe, la réponse gardée n'y passe même pas), et rien ne la rejoue au retour du réseau :
//     les deux cloches restent ouvertes chez le Mitarbeiter, boutons actifs, après des réponses déjà parties.
//   · Clé `bestaetigung:gehalten_glocke_erledigt_1121` AUS : aujourd'hui (les deux restent) ; « an » : au retour du
//     réseau les deux cloches sont retirées.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m66kRest || (globalThis.__m66kRest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  // le tunnel coupe AUSSI les RPC du client (glocke_senden) : « Failed to fetch », comme le réseau absent
  const imTunnel = (k) => new Proxy(k, { get: (t, p) => (p === "rpc" ? (n, a) => (globalThis.__n199Tunnel && globalThis.__n199Tunnel.an
    ? (globalThis.__n199Tunnel.rpc.push(n), Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" } })) : t.rpc(n, a)) : t[p]) });
  return { ...modul, createClient: (...x) => imTunnel(glockeKlient(modul.createClient(...x), m.G)) };
});
vi.setConfig({ testTimeout: 180000, hookTimeout: 900000 });

const ALS = new AsyncLocalStorage();
const DISPO = KONTEN.einsatzleiter, ANNA = KONTEN.ma, BERND = KONTEN.ma2;
const WER_D = { art: "dispo", drole: "einsatzleiter", kontoId: DISPO.sub };
const ZEILE_SCHLUESSEL = ["state:conf", "state:conf2", "state:anwesen", "state:durchfuehrung", "state:ist", "state:psaq", "state:msgs", "state:verf", "state:wa"];
const EINTRAG_SCHLUESSEL = ["state:fuelreq", "state:antraege", "state:sonstige_antraege"];
const KARTE = { "mae:client": "an", eigen_zeile: "ein", eigen_eintrag: "ein", eigen_lesen_viele: "ein", antraege_eigen_strikt: "ein",
  ...Object.fromEntries(ZEILE_SCHLUESSEL.map((k) => ["eigen_zeile." + k, "ein"])),
  ...Object.fromEntries(EINTRAG_SCHLUESSEL.map((k) => ["eigen_eintrag." + k, "ein"])),
  "kraftstoff:chat_zuruecknehmen": "an",
  // la carte de PROD des cloches (lue le 21.11.2026 00:03Z, même liste que les bancs …-tabellen-pglite de la nuit) : la table fait foi
  notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };
let G;
const HUELLE = new WeakMap();
/** L'hôte, enveloppé : ce que `set` rend ou lève est noté (HOTE) ; rien d'autre ne change. */
const TUNNEL = (globalThis.__n199Tunnel = { an: false, rpc: [] });   // le tunnel : lire et écrire tombent (« Failed to fetch »), navigator.onLine = false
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
    const N = await import("../../modules/notifications/repository.js");
    for (let i = 0; i < 100 && B.backendFuer("notifications") !== "tables"; i++) await ruhe(20);
    return { name, S, B, N, R: N.notificationsRepository };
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

const TAG = "07.12-13.12.26";
const WKEY = `${TAG}_${ANNA.name.toLowerCase()}`;   // la clé de ligne telle que la porte l'écrit (wKey)
const CONF2 = () => ({ [WKEY]: { schichten: { "b0:t2:p1": { st: "offen" }, "b0:t3:p1": { st: "offen" } } }, [`${TAG}_${BERND.name}`]: { schichten: { "b0:t2:p0": { st: "offen" } } } });
const status = (w) => { const k = Object.keys(w || {}).find((x) => x === WKEY); return Object.fromEntries(Object.entries((k && w[k].schichten) || {}).map(([s, e]) => [s, e && e.st])); };
const tagVon = (schichtKey) => (schichtKey === "b0:t2:p1" ? 2 : 3);
const geste = (schichtKey, st, grund = null) => ({ tag: TAG, name: ANNA.name, maId: ANNA.maId, schichtKey, status: st, grund, quelle: "app",
  baustelle: "ERFUNDEN-NORD", ziel: { weekTag: TAG, bi: 0, tag: tagVon(schichtKey) },
  snap: { tag: tagVon(schichtKey), baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" } });
const SCHALTER = "bestaetigung:kollision_gehalten_1121";
const KOLLISION = "Kollision (veraltet): state:conf2";
const ID_OK = `zuweisung-status:${ANNA.maId}:${TAG}:b0:t2:p1:bestaetigt`;
const ID_NEIN = `zuweisung-status:${ANNA.maId}:${TAG}:b0:t3:p1:abgelehnt`;
/** La porte réelle ; rend l'erreur levée (ou null). */
const antwortFehler = async (k, st, grund) => { const R = await import("../../modules/bestaetigung/repository.js");
  try { await R.bestaetigungRepository.antwort(geste(k, st, grund)); return null; } catch (e) { return e; } };
const karteSetzen = (wert) => su(wert == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", wert == null ? [SCHALTER] : [SCHALTER, wert]);
// glocke_senden écrit UNE ligne par compte destinataire (unicité : empfaenger_id + quelle_id) : la mesure est
// « une ligne par (réponse, compte) », jamais deux ; `zeilen()` rend les réponses sonnées, ou « JUMEAU » et le détail.
const zeilenRoh = () => su("select quelle_id, empfaenger_id, count(*)::int as n from public.notifications where quelle_id like 'zuweisung-status%' group by quelle_id, empfaenger_id order by quelle_id, empfaenger_id");
const zeilen = async () => { const z = await zeilenRoh(); if (z.some((x) => x.n !== 1)) return ["JUMEAU", ...z.map((x) => `${x.quelle_id}|${x.n}`)]; return [...new Set(z.map((x) => x.quelle_id))]; };
const zeilenBeiLeitung = async () => (await zeilenRoh()).filter((x) => x.empfaenger_id === DISPO.sub).map((x) => `${x.quelle_id}×${x.n}`);
/** L'Einsatzleitung, dans SA session neuve : sa cloche comme l'écran la lit. */
const beiDispo = async () => { const D = await sitzung("d" + (++lfd)); return (await im(D, () => D.R.list(WER_D))).filter((n) => /^zuweisung-status:/.test(String(n.id))); };
const allesLesen = async () => { const D = await sitzung("d" + (++lfd)); await im(D, async () => { for (const n of await D.R.list(WER_D)) if (/^zuweisung-status:/.test(String(n.id)) && !n.gelesen_am) await D.R.markGelesen(WER_D, n.id); }); };
const kurz = (l) => l.map((n) => [n.id, n.gelesen_am ? "gelesen" : "NEU"]).sort();
const wsAnzahl = async () => (await import("../../modules/notifications/warteschlange.js")).anzahl();
/** Le retour du réseau, comme l'app : la file du magasin, puis les cloches gardées sur l'appareil. */
const retour = async (M) => { TUNNEL.an = false; const aus = {};
  await im(M, async () => {
    for (let i = 0; i < 2; i++) { const r = await M.S.ausstandSenden().catch((e) => ({ leve: String(e && e.message) })); await ruhe(200); if (!i) aus.senden = { gesendet: r.gesendet, offen: r.offen, leve: r.leve }; }
    aus.nachholen = await M.N.glockenNachholen().catch((e) => ({ leve: String(e && e.message) })); await ruhe(200);
    aus.file = M.S.ausstehendeSchreibungen().map((x) => x.key + "=" + x.grund + (x.wartetAufBestaetigung ? "(geparkt)" : "")).sort();
    aus.warteschlange = await wsAnzahl();
  });
  return aus; };

// LIMITE mesurée : la saisie gardée est GARÉE au rejeu (la ligne a changé au serveur), le serveur garde l'inscription de l'Einsatzleitung.
const LIMITE = { file: ["state:conf2=kollision(geparkt)"], serveurT2: "offen", serveurT3: "bestaetigt" };
/** Un monde propre (réponses et cloches remises à zéro), puis le poste du Mitarbeiter ; `frisch: false` = même monde, poste rouvert. */
async function welt(schalter, { frisch = true } = {}) {
  TUNNEL.an = false; TUNNEL.rpc.length = 0;
  if (frisch) {
    await karteSetzen(schalter);
    await saen("state:conf2", CONF2());
    await su("delete from public.notifications where quelle_id like 'zuweisung-status%'");
  }
  const M = await sitzung("m" + (++lfd));
  await im(M, async () => {
    const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
    K.kollisionGehaltenAn(); await ruhe(400);   // la carte se charge en fond (backendFlag.ladeKonfig)
    (await import("../../lib/verlauf.js")).setVerlaufAkteur({ name: ANNA.name, rolle: "mitarbeiter", drole: "mitarbeiter", maId: ANNA.maId });
    await M.S.sGet("state:conf2", {});
  });
  return M;
}
/** Deux réponses dans le tunnel : « bestätigt » (t2), puis « abgelehnt » (t3, gardée). */
async function zweiImTunnel(M, r = {}) {
  await im(M, async () => {
    r.tabellen = [M.B.backendFuer("notifications"), M.B.kvAus("notifications")];
    TUNNEL.an = true;
    r.fehler1 = await antwortFehler("b0:t2:p1", "bestaetigt"); await ruhe(150);
    const f2 = await antwortFehler("b0:t3:p1", "abgelehnt", "krank"); await ruhe(150);
    r.fehler2 = f2 && { message: f2.message, kollision: f2.kollision === true };
    r.file = M.S.ausstehendeSchreibungen().map((x) => x.key + "=" + x.grund).sort();
    r.warteschlange = await wsAnzahl();
  });
  r.zeilenImTunnel = await zeilen();
  return r;
}

const BITTE = (t) => `schicht-zuweisung:${ANNA.maId}:${TAG}:0:${t}`;
/** La Disposition pose les deux cloches « bitte bestätigen » (t2, t3) au Mitarbeiter, par sa porte. */
const bittePosen = async () => { const D = await sitzung("d" + (++lfd)); await im(D, async () => {
  const { schichtZuweisungNotif } = await import("../../modules/notifications/ereignisse.js");
  for (const t of [2, 3]) await D.R.sende(schichtZuweisungNotif(ANNA.maId, "ERFUNDEN-NORD", { weekTag: TAG, block: 0, tag: t })); }); };
const bitteOffen = async () => (await su("select quelle_id from public.notifications where quelle_id like 'schicht-zuweisung:%' and zurueckgezogen_am is null order by quelle_id")).map((x) => x.quelle_id);

const CLE = "bestaetigung:gehalten_glocke_erledigt_1121";
const cleSetzen = (wert) => su(wert == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", wert == null ? [CLE] : [CLE, wert]);
/** Les cloches posées par la Disposition, puis le poste du Mitarbeiter (l'ordre compte : une session neuve remet les modules). */
async function weltMitBitte(cle, kollisionSchalter = null) {
  await cleSetzen(cle);
  await su("delete from public.notifications where quelle_id like 'schicht-zuweisung:%'");
  await bittePosen();
  return welt(kollisionSchalter);
}

describe("lot n°199 · chemin TABLES — la cloche « bitte bestätigen » se solde pour une réponse donnée hors ligne", () => {
  it("TÉMOIN — EN LIGNE, la réponse solde sa cloche (clé AUS, comme aujourd'hui)", async () => {
    const M = await weltMitBitte(null);
    expect(await bitteOffen()).toEqual([BITTE(2), BITTE(3)]);
    await im(M, async () => { expect(await antwortFehler("b0:t2:p1", "bestaetigt")).toBe(null); await ruhe(300); });
    expect(await bitteOffen()).toEqual([BITTE(3)]);
  });

  for (const [titel, cle, attendu] of [["clé AUS (absente) — aujourd'hui, octet pour octet : les deux cloches RESTENT", null, "beide"],
    ["clé « an » — au retour du réseau, les deux cloches sont SOLDÉES", "an", "keine"],
    ["clé « an » et clé du n°72 « an » — même chose", "an", "keine72"]]) {
    it(titel, async () => {
      const M = await weltMitBitte(cle, attendu === "keine72" ? "an" : null);
      const r = await zweiImTunnel(M);
      expect(r.fehler1).toBe(null);
      expect(r.fehler2).toEqual({ message: KOLLISION, kollision: true });          // la porte lève toujours : l'écran garde son chemin
      expect(r.file).toEqual(["state:conf2=kollision"]);
      expect(await bitteOffen()).toEqual([BITTE(2), BITTE(3)]);                     // dans le tunnel : rien ne peut partir
      const z = await retour(M);
      expect([z.file, z.warteschlange]).toEqual([[], 0]);
      expect(status(await server("state:conf2"))).toEqual({ "b0:t2:p1": "bestaetigt", "b0:t3:p1": "abgelehnt" });
      expect(await bitteOffen()).toEqual(attendu === "beide" ? [BITTE(2), BITTE(3)] : []);
      expect(await zeilen()).toEqual([ID_OK, ID_NEIN]);                             // les cloches du n°96 vers la Disposition : inchangées
      const N2 = await sitzung("m" + (++lfd));                                      // poste rouvert : plus rien à rejouer, rien ne repart
      await im(N2, async () => { await N2.N.glockenNachholen(); });
      expect(await bitteOffen()).toEqual(attendu === "beide" ? [BITTE(2), BITTE(3)] : []);
    });
  }

  it("clé « an » — EN LIGNE, rien ne change (la cloche se solde au geste, rien n'est gardé pour plus tard)", async () => {
    const M = await weltMitBitte("an");
    await im(M, async () => { expect(await antwortFehler("b0:t2:p1", "bestaetigt")).toBe(null); await ruhe(300);
      expect(globalThis.localStorage.getItem("josan.schichtGlockeSoldeOffen")).toBe(null); });
    expect(await bitteOffen()).toEqual([BITTE(3)]);
  });
});
