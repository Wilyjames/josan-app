// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°96 — LA RÉPONSE GARDÉE SONNE CHEZ L'EINSATZPLANUNG, CHEMIN TABLES.
//
//  Monde PGlite (toutes les migrations, droits de prod, RLS par compte, vrai client, carte eigen_* + mae:client)
//  avec la carte de PROD des cloches (notifications = "tables", "notifications:kv" = "aus") ; harnais du banc
//  PGlite du n°72 (kollision-gehalten-pglite.test.js), tunnel étendu aux RPC du client : hors ligne,
//  glocke_senden tombe (« Failed to fetch ») et la cloche attend sur l'appareil (notifications/warteschlange.js).
//
//  Le Mitarbeiter (son compte) donne DEUX réponses dans le tunnel, même onglet, par la porte réelle
//  bestaetigungRepository.antwort : « bestätigt » (déposée, netz), puis « abgelehnt » (Kollision veraltet,
//  saisie GARDÉE). Retour du réseau (ausstandSenden + glockenNachholen, comme l'app). L'Einsatzleitung (son
//  compte) lit sa cloche par sa porte.
//   · AVANT le lot : UNE cloche (celle de la 1re réponse) — le REFUS gardé n'était sonné à personne ;
//   · APRÈS : DEUX cloches NON LUES, une par réponse, dans les deux positions de la clé du n°72 ;
//   · pas de jumeau (geste répété dans le tunnel, réponse redonnée en ligne) ;
//   · LIMITE figée : si le serveur ne prend pas la saisie gardée au rejeu, la cloche du refus est quand même partie.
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
  const imTunnel = (k) => new Proxy(k, { get: (t, p) => (p === "rpc" ? (n, a) => (globalThis.__n96Tunnel && globalThis.__n96Tunnel.an
    ? (globalThis.__n96Tunnel.rpc.push(n), Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" } })) : t.rpc(n, a)) : t[p]) });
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
const TUNNEL = (globalThis.__n96Tunnel = { an: false, rpc: [] });   // le tunnel : lire et écrire tombent (« Failed to fetch »), navigator.onLine = false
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

// Bombe de date (PIN 11.12) : la semaine du 07.12.2026 est PASSÉE — la garde serveur conf2_vorbei_garde
// (now() vs fin de la Schicht, 20261129950000) refuse à juste titre « Die Schicht ist vorbei » au Mitarbeiter.
// Même jours de semaine (lundi 07.12), en 2037 : la propriété mesurée (une cloche par réponse) reste la même.
const TAG = "07.12-13.12.37";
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

describe("lot n°96 · chemin TABLES — la réponse GARDÉE sonne chez l'Einsatzleitung (une cloche par réponse)", () => {
  for (const [titel, schalter] of [["clé du n°72 AUS (absente)", null], ["clé du n°72 « an »", "an"]]) {
    it(`${titel} — deux réponses dans le tunnel dont UN refus gardé ; retour du réseau : DEUX cloches NON LUES chez l'Einsatzleitung, les deux réponses au serveur`, async () => {
      const M = await welt(schalter);
      const r = await zweiImTunnel(M);
      expect(r.tabellen).toEqual(["tables", true]);                               // le décor est celui de la prod : la table fait foi, sans copie au magasin
      expect(r.fehler1).toBe(null);                                               // 1re réponse : déposée (netz)
      expect(r.fehler2).toEqual({ message: KOLLISION, kollision: true });         // 2e réponse : la porte lève TOUJOURS (l'écran garde son chemin du n°72)
      expect(r.file).toEqual(["state:conf2=kollision"]);                          // la saisie gardée ; aucune cloche dans la file du magasin (chemin TABLES)
      expect(TUNNEL.rpc.filter((n) => n === "glocke_senden")).toHaveLength(2);    // UNE émission par réponse, malgré les essais rejoués du geste
      expect(r.warteschlange).toBe(2);                                            // les deux cloches attendent sur l'appareil
      expect(r.zeilenImTunnel).toEqual([]);
      const z = await retour(M);
      expect(z.senden).toEqual({ gesendet: 1, offen: 0, leve: undefined });
      expect([z.file, z.warteschlange]).toEqual([[], 0]);
      expect(status(await server("state:conf2"))).toEqual({ "b0:t2:p1": "bestaetigt", "b0:t3:p1": "abgelehnt" });
      expect(await zeilen()).toEqual([ID_OK, ID_NEIN]);                           // AVANT le lot : [ID_OK] seul — le refus gardé n'était sonné à personne
      expect(await zeilenBeiLeitung()).toEqual([`${ID_OK}×1`, `${ID_NEIN}×1`]);   // au compte de l'Einsatzleitung : une ligne par réponse
      const g = await beiDispo();
      expect(kurz(g)).toEqual([[ID_OK, "NEU"], [ID_NEIN, "NEU"]]);
      const nein = g.find((n) => n.id === ID_NEIN);
      expect([nein.titel, nein.text, nein.prioritaet]).toEqual([`${ANNA.name}: abgesagt`, `ERFUNDEN-NORD · Do 10.12.37 — ${ANNA.name} hat abgesagt (krank).`, "wichtig"]);
    });
  }

  it("pas de JUMEAU — le refus répété dans le tunnel (3e essai), puis redonné en ligne après lecture : toujours UNE ligne par réponse ; redonné, il repart NON LU", async () => {
    const M = await welt(null);
    await zweiImTunnel(M);
    await im(M, async () => { const f3 = await antwortFehler("b0:t3:p1", "abgelehnt", "krank"); await ruhe(150); expect(f3 && f3.kollision).toBe(true); });
    await retour(M);
    expect(await zeilen()).toEqual([ID_OK, ID_NEIN]);
    await allesLesen();
    expect(kurz(await beiDispo())).toEqual([[ID_OK, "gelesen"], [ID_NEIN, "gelesen"]]);
    // après relecture : il corrige en ligne (« bestätigt »), poste rouvert ; puis redonne le MÊME refus dans un tunnel, gardé de nouveau
    const M1 = await welt(null, { frisch: false });
    await im(M1, async () => { expect(await antwortFehler("b0:t3:p1", "bestaetigt")).toBe(null); await ruhe(150); });
    await allesLesen();
    const M2 = await welt(null, { frisch: false });
    await im(M2, async () => {
      TUNNEL.an = true;
      expect(await antwortFehler("b0:t2:p1", "pendeln")).toBe(null); await ruhe(150);
      const f = await antwortFehler("b0:t3:p1", "abgelehnt", "krank"); await ruhe(150);
      expect(f && f.kollision).toBe(true);
    });
    await retour(M2);
    const z = await zeilen();
    expect(z.filter((q) => q === ID_NEIN)).toHaveLength(1);                       // la même ligne, pas une seconde
    const g = await beiDispo();
    expect(kurz(g).find(([id]) => id === ID_NEIN)).toEqual([ID_NEIN, "NEU"]);      // le refus redonné (gardé) sonne de nouveau
  });

  it("LIMITE (figée, dite dans le RENDU) — le serveur ne prend PAS la saisie gardée au rejeu : la cloche du refus est quand même chez l'Einsatzleitung", async () => {
    const M = await welt(null);
    await zweiImTunnel(M);
    // pendant le tunnel, l'Einsatzleitung inscrit elle-même la Schicht t3 de la personne (la ligne change au serveur)
    const cur = await server("state:conf2");
    await G.reihe(async () => { await G.db.exec("set session_replication_role = replica");
      try { await G.db.query("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = 'state:conf2'",
        [JSON.stringify({ ...cur, [WKEY]: { schichten: { "b0:t2:p1": { st: "offen" }, "b0:t3:p1": { st: "bestaetigt", stellvertretend: true, erfasst_von: "Bank-Leitung", ts: "2026-12-09T09:00:00.000Z" } } } })]); }
      finally { await G.db.exec("set session_replication_role = origin"); } });
    const z = await retour(M);
    const srv = status(await server("state:conf2"));
    const g = kurz(await beiDispo());
    // ce que le banc constate, sans le juger : les DEUX cloches sont parties (celle de la 1re réponse aussi — déjà vrai avant le lot),
    // alors que le magasin ne porte aucune des deux réponses : elles attendent la décision du Mitarbeiter (saisie garée).
    expect(g).toEqual([[ID_OK, "NEU"], [ID_NEIN, "NEU"]]);
    expect({ file: z.file, serveurT2: srv["b0:t2:p1"], serveurT3: srv["b0:t3:p1"] }).toEqual(LIMITE);
  });

  it("TÉMOIN — EN LIGNE, deux réponses écrites : deux cloches, comme aujourd'hui (une émission par réponse)", async () => {
    const M = await welt(null);
    await im(M, async () => {
      expect(await antwortFehler("b0:t2:p1", "bestaetigt")).toBe(null); await ruhe(150);
      expect(await antwortFehler("b0:t3:p1", "abgelehnt", "krank")).toBe(null); await ruhe(150);
    });
    expect(await zeilen()).toEqual([ID_OK, ID_NEIN]);
    expect(TUNNEL.rpc).toEqual([]);
  });
});
