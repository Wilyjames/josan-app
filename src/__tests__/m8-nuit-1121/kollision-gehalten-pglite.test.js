// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°72 — « KOLLISION (VERALTET) » : LA 2e RÉPONSE HORS LIGNE EST GARDÉE,
//  L'ÉCRAN LE DIT. Monde PGlite (toutes les migrations, droits de prod, RLS par compte, vrai client, carte
//  eigen_* + mae:client) ; harnais repris du banc de mesure n°66 (m8/nuit-storage-miroir-mesure-1121
//  @665fdf929d, storage-miroir-mesure-kollision-conf2-pglite.test.js) : tunnel `TUNNEL.an`, poste d'un
//  Mitarbeiter CONNECTÉ, porte réelle `bestaetigungRepository.antwort`.
//
//  Ce que le banc affirme, clé `bestaetigung:kollision_gehalten_1121` AUS comme « an » :
//   · la 2e réponse lève la Kollision, MAIS la saisie est dans `ausstehendeSchreibungen()` avec le grund
//     « kollision » et PORTE la réponse → `antwortGehalten` = vrai, le toast = la phrase d'attente de la maison ;
//   · ce que `bestaetigungRepository.list` ressert dans le tunnel : les deux Schichten répondues (l'affichage
//     gardé sous « an » dit donc ce que le magasin ressert) ;
//   · au retour du réseau : UNE écriture, les DEUX réponses au serveur, la file vide ;
//   · lot n°96 : la Disposition reçoit DEUX cloches « hat bestätigt », une par réponse (avant : celle de la 1re seule) ;
//   · témoins : un refus 403 du serveur (en ligne, la ligne d'un autre), une Kollision sans saisie gardée,
//     une erreur inconnue gardent leur phrase.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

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

// Bombe de date (PIN 11.12) : la semaine 07.12-13.12.26 (future le 21.11) est PASSÉE — la garde serveur (now() vs fin de la
// Schicht) refuse à juste titre « Die Schicht ist vorbei » au Mitarbeiter. Mêmes jours de semaine (lundi 07.12), en 2037,
// comme 4e7890e36d (n°96) : la propriété mesurée (la 2e réponse gardée, les deux au serveur) reste la même.
const TAG = "07.12-13.12.37";
const WKEY = `${TAG}_${ANNA.name.toLowerCase()}`;   // la clé de ligne telle que la porte l'écrit (wKey)
const CONF2 = () => ({ [WKEY]: { schichten: { "b0:t2:p1": { st: "offen" }, "b0:t3:p1": { st: "offen" } } }, [`${TAG}_${BERND.name}`]: { schichten: { "b0:t2:p0": { st: "offen" } } } });
const status = (w) => { const k = Object.keys(w || {}).find((x) => x === WKEY); return Object.fromEntries(Object.entries((k && w[k].schichten) || {}).map(([s, e]) => [s, e && e.st])); };
const file = (M) => M.S.ausstehendeSchreibungen().filter((x) => x.key === "state:conf2").map((x) => x.grund);
const geste = (schichtKey) => ({ tag: TAG, name: ANNA.name, maId: ANNA.maId, schichtKey, status: "bestaetigt", quelle: "app",
  snap: { tag: schichtKey === "b0:t2:p1" ? 2 : 3, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" } });
const retour = async (M) => { const aus = [];
  for (let i = 0; i < 2; i++) { const v = G.protokoll.length; const r = await M.S.ausstandSenden().catch((e) => ({ leve: String(e && e.message) })); await ruhe(200);
    aus.push({ gesendet: r.gesendet, offen: r.offen, rufe: schreibRufe(v, "state:conf2"), file: file(M) }); }
  return aus; };


const SCHALTER = "bestaetigung:kollision_gehalten_1121";
const WARTET = "Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.";
const KOLLISION = "Kollision (veraltet): state:conf2";
const PLAN_GEAENDERT = "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.";   // n°98 : la Kollision NON gardée, dite au travailleur
const WEEK = { tag: TAG };
const einsatz = (schichtKey) => ({ name: ANNA.name, maId: ANNA.maId, block: 0, tag: schichtKey === "b0:t2:p1" ? 2 : 3, pi: 1 });
/** La porte réelle ; rend l'erreur levée (ou null). */
const antwortFehler = async (k, wer = ANNA) => { const R = await import("../../modules/bestaetigung/repository.js");
  try { await R.bestaetigungRepository.antwort({ ...geste(k), name: wer.name, maId: wer.maId }); return null; } catch (e) { return e; } };
const karteSetzen = (wert) => su(wert == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", wert == null ? [SCHALTER] : [SCHALTER, wert]);

async function spielen(schalter) {
  TUNNEL.an = false;
  await karteSetzen(schalter);
  await saen("state:conf2", CONF2());
  await G.reihe(async () => { await G.db.exec("set session_replication_role = replica"); try { await G.db.query("delete from public.app_state where key = 'state:notifv2'"); } finally { await G.db.exec("set session_replication_role = origin"); } });   // la cloche de la 1re réponse (state:notifv2, en file « netz ») repart de zéro dans chaque monde
  const M = await sitzung("m" + (++lfd));
  const r = {};
  await im(M, async () => {
    const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
    const R = await import("../../modules/bestaetigung/repository.js");
    K.kollisionGehaltenAn(); await ruhe(400);   // la carte se charge en fond (backendFlag.ladeKonfig)
    r.schalterAn = K.kollisionGehaltenAn();
    await M.S.sGet("state:conf2", {});
    TUNNEL.an = true;
    r.fehler1 = await antwortFehler("b0:t2:p1"); await ruhe(100);
    const f2 = await antwortFehler("b0:t3:p1"); await ruhe(100);
    r.fehler2 = f2 && { message: f2.message, kollision: f2.kollision === true };
    r.file = M.S.ausstehendeSchreibungen().filter((x) => x.key === "state:conf2").map((x) => ({ grund: x.grund, wartetAufBestaetigung: x.wartetAufBestaetigung }));
    const eintrag = M.S.ausstandEintrag("state:conf2");
    r.eintragGrund = eintrag && eintrag.grund; r.eintragTraegt = status(eintrag && JSON.parse(eintrag.json));
    r.gehalten = K.antwortGehalten(f2, WEEK, einsatz("b0:t3:p1"), "bestaetigt");
    r.toast = K.antwortFehlerMeldung(f2, WEEK, einsatz("b0:t3:p1"), "bestaetigt");
    // témoins, dans le même tunnel : la file porte « bestaetigt » pour t3, pas « abgelehnt » ; pas de Schicht t4
    r.andererStatus = K.antwortGehalten(f2, WEEK, einsatz("b0:t3:p1"), "abgelehnt");
    r.andereSchicht = K.antwortGehalten(f2, WEEK, { ...einsatz("b0:t3:p1"), tag: 4 }, "bestaetigt");
    const unbekannt = new Error("Failed to fetch");
    r.unbekannt = [K.antwortGehalten(unbekannt, WEEK, einsatz("b0:t3:p1"), "bestaetigt"), K.antwortFehlerMeldung(unbekannt, WEEK, einsatz("b0:t3:p1"), "bestaetigt")];
    r.fileAlle = M.S.ausstehendeSchreibungen().map((x) => x.key + "=" + x.grund).sort();
    r.liste = status(((await R.bestaetigungRepository.list(TAG)) || {}).conf2);   // ce que l'écran relit dans le tunnel
  });
  r.serveurImTunnel = status(await server("state:conf2"));
  TUNNEL.an = false;
  await im(M, async () => {
    const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
    r.retour = await retour(M);
    r.fileNachRetour = M.S.ausstehendeSchreibungen().length;
    // Kollision SANS saisie gardée : la file est vide, la même erreur ne vaut plus « gardée »
    const k = new Error(KOLLISION); k.kollision = true;
    r.ohneEintrag = [K.antwortGehalten(k, WEEK, einsatz("b0:t3:p1"), "bestaetigt"), K.antwortFehlerMeldung(k, WEEK, einsatz("b0:t3:p1"), "bestaetigt")];
  });
  r.serveur = status(await server("state:conf2"));
  r.glocken = ((await server("state:notifv2")) || []).filter((g) => g && g.typ === "zuweisung_status").length;
  return r;
}

const BEIDE = { "b0:t2:p1": "bestaetigt", "b0:t3:p1": "bestaetigt" };
describe("lot n°72 — la 2e réponse hors ligne (Kollision veraltet) est gardée : l'écran dit l'attente, le serveur reçoit les deux", () => {
  for (const [titel, schalter, an] of [["clé AUS (absente)", null, false], ["clé « an »", "an", true]]) {
    it(`${titel} — gardée en file « kollision » avec la réponse → phrase d'attente ; retour du réseau : les DEUX au serveur, file vide ; témoins inchangés`, async () => {
      const r = await spielen(schalter);
      expect(r.schalterAn).toBe(an);                                              // la carte du monde est bien lue
      expect(r.fehler1).toBe(null);                                               // 1re réponse : déposée (netz)
      expect(r.fehler2).toEqual({ message: KOLLISION, kollision: true });         // 2e réponse : la porte lève
      expect(r.file).toEqual([{ grund: "kollision", wartetAufBestaetigung: false }]);   // … mais la saisie est en file, retenue « kollision », pas garée
      expect([r.eintragGrund, r.eintragTraegt]).toEqual(["kollision", BEIDE]);    // … et elle PORTE la réponse
      expect(r.gehalten).toBe(true);
      expect(r.toast).toEqual([WARTET]);                                          // la phrase de la maison, toast neutre
      expect([r.andererStatus, r.andereSchicht]).toEqual([false, false]);         // la file ne porte pas CETTE réponse → pas « gardée »
      expect(r.unbekannt).toEqual([false, [fehlerKlartext("Failed to fetch"), "err"]]);   // erreur inconnue : la phrase que le toast montrait déjà (J2 13.12, Z1 d : par fehlerKlartext)
      expect(r.fileAlle).toEqual(["state:conf2=kollision", "state:notifv2=kollision"]);   // toute la file du tunnel : les réponses, et les cloches des DEUX (lot n°96 : avant, « state:notifv2=netz », la cloche de la 1re seule)
      expect(r.liste).toEqual(BEIDE);                                             // l'écran relit les deux réponses dans le tunnel
      expect(r.serveurImTunnel).toEqual({ "b0:t2:p1": "offen", "b0:t3:p1": "offen" });
      expect(r.retour[0]).toEqual({ gesendet: 2, offen: 0, rufe: ["app_state_eigen_schreiben 200"], file: [] });   // UNE écriture, la file se vide seule
      expect(r.fileNachRetour).toBe(0);
      expect(r.serveur).toEqual(BEIDE);                                           // rien n'est perdu
      expect(r.glocken).toBe(2);                                                  // lot n°96 (avant : 1) : la cloche « hat bestätigt » de la 2e réponse, GARDÉE, part aussi — une par réponse
      expect(r.ohneEintrag).toEqual([false, [PLAN_GEAENDERT, "err"]]);                 // Kollision sans saisie gardée : sa phrase d'aujourd'hui
    });
  }
  it("témoin — refus 403 du serveur (EN LIGNE, la ligne d'un autre) : pas une réponse gardée, la phrase du serveur reste, en toast d'erreur", async () => {
    TUNNEL.an = false;
    await karteSetzen("an");
    await saen("state:conf2", CONF2());
    const M = await sitzung("m" + (++lfd));
    await im(M, async () => {
      const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
      await M.S.sGet("state:conf2", {});
      const fremd = { name: BERND.name, maId: BERND.maId, block: 0, tag: 2, pi: 0 };
      let f = null;
      try { await M.S.sSet("state:conf2", { ...CONF2(), [`${TAG}_${BERND.name}`]: { schichten: { "b0:t2:p0": { st: "bestaetigt" } } } }); } catch (e) { f = e; }
      expect(f && f.message).toMatch(/^Keine Berechtigung — .*fremder Eintrag/);
      expect(!!(f && f.kollision)).toBe(false);
      expect(M.S.ausstehendeSchreibungen().filter((x) => x.key === "state:conf2").map((x) => x.grund)).toEqual(["verweigert"]);
      expect(K.antwortGehalten(f, WEEK, fremd, "bestaetigt")).toBe(false);
      expect(K.antwortFehlerMeldung(f, WEEK, fremd, "bestaetigt")).toEqual(["Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen.", "err"]);   // n°98 : la clé de ligne ne va plus à l'écran du travailleur
      // même en lui prêtant le drapeau d'une Kollision : la saisie en file est « verweigert », pas « kollision »
      const k = Object.assign(new Error(KOLLISION), { kollision: true });
      expect(K.antwortGehalten(k, WEEK, fremd, "bestaetigt")).toBe(false);
    });
    expect(status(await server("state:conf2"))).toEqual({ "b0:t2:p1": "offen", "b0:t3:p1": "offen" });
  });
});
