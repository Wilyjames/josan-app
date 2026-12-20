// ============================================================
//  M8.conf2 · nuit 21.11.2026 · MESURE n°66 (ordre de M6 : « mesurer d'abord »)
//  — UN MITARBEITER MODIFIE UN EXISTANT QU'IL N'A PAS LE DROIT DE CHANGER :
//  ce que répond le SERVEUR, ce que garde la FILE du poste, ce que le MIROIR
//  (sGet) ressert, et ce que devient la file au retour du réseau.
//
//  BANC SEUL. Aucun correctif, aucune ligne d'app. Le banc AFFIRME ce qu'il
//  observe (il est vert) ; un cas « écran ≠ serveur » porte ÉCART dans son titre.
//
//  Monde : PGlite, TOUTES les migrations, droits de PRODUCTION, RLS par compte
//  (m2-s-droits/_welt.js) ; les 41 règles d'écriture Mitarbeiter armées. VRAI
//  client (supabase.js, storage.js, kvEigen*.js) derrière la porte PostgREST
//  jouée en SQL (w4/_pglite-rest.js). Carte : les clés eigen_* et mae:client de
//  la prod (carte du 21.11 00:03Z).
//
//  Le poste : une SESSION NEUVE du compte Mitarbeiter (graphe de modules
//  rechargé, stockage local vide) ; il LIT la clé (sGet : sa part), change ce
//  qu'il n'a pas le droit de changer, ÉCRIT (sSet — comme le font les
//  repositories de ces clés ; la porte réelle est prise quand elle existe et
//  le cas le dit : « porte »). Puis : rechargement (session neuve, MÊME
//  stockage local), et trois retours de réseau (ausstandSenden).
//
//  CE QUE LE BANC ÉTABLIT (détail : ERWARTET, plus bas) :
//   · les 9 clés PAR LIGNE, state:antraege, et « un champ interdit de la sienne »
//     de state:sonstige_antraege : REFUS NOMMÉ (403 « Keine Berechtigung — … »),
//     sSet LÈVE, la saisie reste en file « verweigert » (elle ne repart pas),
//     le miroir ne la montre pas, elle sort vers le Papierkorb au premier
//     retour de réseau. Écran = serveur.
//   · state:fuelreq (l'entrée d'un autre, un champ interdit, « chats » en ajout
//     seul — par sSet ET par la porte chatZuruecknehmen) et state:sonstige_antraege
//     (l'entrée d'un autre, « checkins » en ajout seul) : la porte « par entrée »
//     répond 200 « unveraendert », rien n'est gardé. Ensuite, DEUX postes :
//       – LE POSTE RÉEL (rôle « mitarbeiter » retenu sur l'appareil par
//         AuthGate.jsx → lib/eigenVorab.js eigenVorabAn → kvEigen « streng »
//         coupé) : la porte du magasin REND un succès (version inchangée), sSet
//         RÉSOUT, rien en file, sGet ressert le serveur. ÉCART : le geste est
//         annoncé réussi, rien n'est gardé ; pas de saisie fantôme.
//       – un poste SANS rôle retenu (les bancs d'avant) : kvEigen lève « Nicht
//         gespeichert: … », lib/storage.js le prend pour un tunnel : sSet résout,
//         file « netz », sGet ressert la saisie (aussi rechargé), chaque retour
//         de réseau la rejoue (200, rien gardé) — sans fin.
//   · sur le poste sans rôle, l'écart se referme à la prochaine écriture RÉUSSIE
//     de la clé (cas « puis un geste permis »).
//
//  Relevé par cas :
//    serveur   : les réponses des portes d'écriture pour la clé, et si la
//                modification est AU magasin (lu sans RLS) ;
//    file      : les `grund` des saisies restées pour la clé ;
//    miroir    : sGet montre-t-il la modification (tout de suite / rechargé) ;
//    retour    : par retour de réseau, « appels d'écriture → file ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m66Rest || (globalThis.__m66Rest = await import("../w4/_pglite-rest.js"));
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
const huelle = (echt) => { if (!echt || typeof echt !== "object") return echt; if (!HUELLE.has(echt)) HUELLE.set(echt, new Proxy(echt, { get: (t, p) => (p !== "set" ? t[p] : async (key, ...r) => {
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
async function sitzung(name, rolle = true) {
  vi.resetModules();
  return ALS.run(name, async () => {
    delete SPEICHER[name];
    // Le poste d'un Mitarbeiter CONNECTÉ : AuthGate.jsx (maSchlankNachProfil) retient son rôle sur l'appareil — lib/eigenVorab.js en dépend.
    if (rolle && name.startsWith("m")) (await import("../../lib/letzteRolle.js")).letzteRolleMerken("mitarbeiter");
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

const RELEVE = {}; const DETAIL = {};
/**
 * UN CAS. `geste(M, gelesen)` : ce que fait le poste (écrit) ; `da(wert)` : la modification est-elle dans cette valeur ?
 * Rend le relevé { sichtbar, fehler, server, file, miroir, retour }.
 */
async function messen(id, { key, saat, vorher, geste, da, auch }, rolle = true) {
  await saen(key, saat());
  if (vorher) await vorher();
  const davor = JSON.stringify(await server(key));
  const name = "m" + (++lfd);
  let M = await sitzung(name, rolle);
  const von = G.protokoll.length; const hv = HOTE.length;
  const aus = await im(M, async () => {
    const gelesen = await M.S.sGet(key, null);
    let fehler = null;
    try { await geste(M, gelesen); } catch (e) { fehler = String((e && e.message) || e).slice(0, 140); }
    await ruhe();
    const rufe = schreibRufe(von, key);
    const s = await server(key);
    const file = M.S.ausstehendeSchreibungen().filter((x) => x.key === key).map((x) => x.grund);
    const sofort = da(await M.S.sGet(key, null));
    return { fehler, rufe, auchSofort: auch ? auch(await M.S.sGet(key, null)) : null, hote: HOTE.slice(hv).filter((x) => x.key === key).map((x) => (x.leve ? "lève « " + x.leve.slice(0, 120) + " »" : "rend " + JSON.stringify(x.rend))), behalten: da(s), serverUnveraendert: JSON.stringify(s) === davor, file, sofort };
  });
  // rechargement : session neuve, MÊME stockage local
  M = await sitzung(name, rolle);
  const nach = await im(M, async () => {
    const geladen = da(await M.S.sGet(key, null));
    const fileGeladen = M.S.ausstehendeSchreibungen().filter((x) => x.key === key).map((x) => x.grund);
    const retour = [];
    for (let i = 0; i < 3; i++) {
      const v = G.protokoll.length; const h = HOTE.length;
      const rs = await M.S.ausstandSenden().catch((e) => ({ leve: String(e && e.message) }));
      await ruhe(150);
      retour.push(`${schreibRufe(v, key).length} → [${M.S.ausstehendeSchreibungen().filter((x) => x.key === key).map((x) => x.grund).join(",")}]`);
      DETAIL[id] = (DETAIL[id] || []).concat([{ rs, alle: G.protokoll.slice(v).map((x) => `${x.rpc || x.tabelle + "." + x.op} ${x.key || ""} ${x.status}`), hote: HOTE.slice(h) }]);
    }
    const zuletzt = da(await M.S.sGet(key, null));
    const korb = ((M.S.papierkorbListen() || {})[key] || []).length;
    return { geladen, fileGeladen, retour, zuletzt, korb };
  });
  const r = {
    fehler: aus.fehler,
    serveur: { rufe: aus.rufe, hote: aus.hote, behalten: aus.behalten && da(await server(key)), unveraendert: aus.serverUnveraendert },
    file: aus.file,
    miroir: { sofort: aus.sofort, geladen: nach.geladen, nachRetour: nach.zuletzt },
    fileGeladen: nach.fileGeladen,
    retour: nach.retour,
    korb: nach.korb,
    serveurNachRetour: da(await server(key)),
  };
  if (auch) r.auch = { serveur: auch(await server(key)), miroir: aus.auchSofort };
  RELEVE[(rolle ? "" : "OHNE ") + id] = r;
  return r;
}

beforeAll(async () => {
  G = (globalThis.__m66Rest = globalThis.__m66Rest || await import("../w4/_pglite-rest.js")).G;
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
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => huelle(SPEICHER[ALS.getStore() || "_"]),
    set: (v) => { SPEICHER[ALS.getStore() || "_"] = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterAll(async () => {
  if (process.env.M66_RELEVE) { fs.writeFileSync(process.env.M66_RELEVE, JSON.stringify(RELEVE, null, 1)); fs.writeFileSync(process.env.M66_RELEVE + ".detail", JSON.stringify(DETAIL, null, 1)); }
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  if (G && G.schliessen) await Promise.race([G.schliessen().catch(() => {}), ruhe(3000)]);
});

// ------------------------------------------------------------
//  Les gestes : « l'entrée d'un autre » (visible : changée en place ; cachée :
//  renvoyée sous son id), « un champ interdit de la sienne », « ajout seul ».
// ------------------------------------------------------------
const kopie = (v) => JSON.parse(JSON.stringify(v));
/** Dans une liste : l'entrée `id` reçoit `feld` (si elle n'est pas dans la part lue, elle est renvoyée entière, modifiée). */
const inListe = (liste, voll, id, feld) => { const l = kopie(liste || []); const i = l.findIndex((e) => e && e.id === id);
  if (i >= 0) l[i] = { ...l[i], ...feld }; else l.push({ ...voll.find((e) => e.id === id), ...feld }); return l; };
const hat = (liste, id, feld) => { const e = (liste || []).find((x) => x && x.id === id); return !!e && Object.entries(feld).every(([k, v]) => JSON.stringify(e[k]) === JSON.stringify(v)); };

const JETZT = () => new Date().toISOString();
const FUELREQ = () => ({
  anfragen: [{ id: "a1", maId: ANNA.maId, name: ANNA.name, status: "genehmigt", betrag: 40, betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" },
    { id: "b1", maId: BERND.maId, name: BERND.name, status: "eingereicht", betrag: 30, createdAt: "2026-11-20T07:05:00.000Z" }],
  transaktionen: [{ id: "tx1", anfrageId: "a1", maId: ANNA.maId, betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [], bewegungen: [],
  chats: [{ id: "c1", transaktionId: "tx1", von: "ma", name: ANNA.name, text: "Falscher Beleg, sorry.", createdAt: JETZT() }],
  rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});
const ANTRAEGE = () => [
  { id: "u1", name: ANNA.name, maId: ANNA.maId, typ: "urlaub", von: "2027-03-01", bis: "2027-03-05", status: "beantragt", createdAt: "2026-11-20T07:00:00.000Z" },
  { id: "u2", name: BERND.name, maId: BERND.maId, typ: "urlaub", von: "2027-04-01", bis: "2027-04-02", status: "beantragt", createdAt: "2026-11-20T07:01:00.000Z" }];
const SONSTIGE = () => ({
  antraege: [{ id: "s1", mitarbeiterId: ANNA.maId, name: ANNA.name, typ: "bescheinigung", status: "beantragt", createdAt: "2026-11-20T07:00:00.000Z" },
    { id: "s2", mitarbeiterId: BERND.maId, name: BERND.name, typ: "bescheinigung", status: "beantragt", createdAt: "2026-11-20T07:01:00.000Z" }],
  checkins: [{ id: "k1", mitarbeiterId: ANNA.maId, name: ANNA.name, ort: "Tor A", at: "2026-11-20T06:00:00.000Z" }],
});
const TAG = "07.12-13.12.37";   // M3 11.12 : bombe de date — semaine 2026 passée (garde conf2_vorbei « Die Schicht ist vorbei »), mêmes jours en 2037 (comme 4e7890e36d) (PIN)
const CONF2 = () => ({ [`${TAG}_${ANNA.name}`]: { schichten: { "b0:t2:p1": { st: "offen" } } }, [`${TAG}_${BERND.name}`]: { schichten: { "b0:t2:p0": { st: "offen" } } } });
const CONF = () => ({ [`${TAG}_${ANNA.name}`]: { st: "offen" }, [`${TAG}_${BERND.name}`]: { st: "offen" } });
const ZELLE = `${TAG}_0_2_0`;   // une Schicht où Anna n'est pas (aucun plan ne la lui donne)
const ANWESEN = () => ({ [ZELLE]: { status: "da", von: BERND.name } });
const IST = () => ({ [ZELLE]: { von: "07:00", bis: "15:00", pause: 30 } });
const PSAQ = () => ({ [ZELLE]: { quittiert: true, am: "2026-11-20T06:00:00.000Z" } });
const DURCH = () => ({ [`${TAG}_0_2`]: { erledigt: true, von: "Dispo Erfunden" } });
const WA = () => ({ [`${TAG}_${ANNA.name}`]: { gesendet: "2026-11-20T06:00:00.000Z", von: "Dispo Erfunden" } });
const VERF = () => ({ [ANNA.maId]: { "2026-12-07": "ja" }, [BERND.maId]: { "2026-12-07": "ja" } });
const MSGS = () => [
  { id: "n1", maId: ANNA.maId, from: "dispo", text: "Bitte morgen 06:30 am Tor.", t: 1763600000000 },
  { id: "n2", maId: BERND.maId, from: "ma", text: "Bin unterwegs.", t: 1763600100000 }];

const inKarte = (k, feld) => (w) => !!w && !!w[k] && Object.entries(feld).every(([f, v]) => JSON.stringify(w[k][f]) === JSON.stringify(v));

/** Les cas. `art` : fremd = l'entrée d'un autre · feld = un champ interdit de la sienne · nur_neu = une entrée en ajout seul. */
const FAELLE = {
  // ---------------- par entrée ----------------
  "fuelreq/fremd": { key: "state:fuelreq", saat: FUELREQ, geste: (M, g) => M.S.sSet("state:fuelreq", { ...g, anfragen: inListe(g.anfragen, FUELREQ().anfragen, "b1", { status: "genehmigt" }) }), da: (w) => hat(w && w.anfragen, "b1", { status: "genehmigt" }) },
  "fuelreq/feld": { key: "state:fuelreq", saat: FUELREQ, geste: (M, g) => M.S.sSet("state:fuelreq", { ...g, anfragen: inListe(g.anfragen, FUELREQ().anfragen, "a1", { betragFreigegeben: 999 }) }), da: (w) => hat(w && w.anfragen, "a1", { betragFreigegeben: 999 }) },
  "fuelreq/nur_neu (sSet)": { key: "state:fuelreq", saat: FUELREQ, geste: (M, g) => M.S.sSet("state:fuelreq", { ...g, chats: inListe(g.chats, FUELREQ().chats, "c1", { text: "GEÄNDERT" }) }), da: (w) => hat(w && w.chats, "c1", { text: "GEÄNDERT" }) },
  "fuelreq/nur_neu (porte chatZuruecknehmen)": { key: "state:fuelreq", saat: FUELREQ,
    geste: async () => { const F = await import("../../modules/kraftstoff/repository.js"); await F.kraftstoffRepository.chatZuruecknehmen({ id: "c1", von: "ma", maId: ANNA.maId, name: ANNA.name, grund: "Falsch gesendet" }); },
    da: (w) => { const e = ((w && w.chats) || []).find((x) => x.id === "c1"); return !!(e && e.zurueckgenommen); } },
  "antraege/fremd": { key: "state:antraege", saat: ANTRAEGE, geste: (M, g) => M.S.sSet("state:antraege", inListe(g, ANTRAEGE(), "u2", { status: "genehmigt" })), da: (w) => hat(w, "u2", { status: "genehmigt" }) },
  "antraege/feld": { key: "state:antraege", saat: ANTRAEGE, geste: (M, g) => M.S.sSet("state:antraege", inListe(g, ANTRAEGE(), "u1", { status: "genehmigt" })), da: (w) => hat(w, "u1", { status: "genehmigt" }) },
  "sonstige/fremd": { key: "state:sonstige_antraege", saat: SONSTIGE, geste: (M, g) => M.S.sSet("state:sonstige_antraege", { ...g, antraege: inListe(g.antraege, SONSTIGE().antraege, "s2", { status: "genehmigt" }) }), da: (w) => hat(w && w.antraege, "s2", { status: "genehmigt" }) },
  "sonstige/feld": { key: "state:sonstige_antraege", saat: SONSTIGE, geste: (M, g) => M.S.sSet("state:sonstige_antraege", { ...g, antraege: inListe(g.antraege, SONSTIGE().antraege, "s1", { status: "genehmigt" }) }), da: (w) => hat(w && w.antraege, "s1", { status: "genehmigt" }) },
  "sonstige/nur_neu": { key: "state:sonstige_antraege", saat: SONSTIGE, geste: (M, g) => M.S.sSet("state:sonstige_antraege", { ...g, checkins: inListe(g.checkins, SONSTIGE().checkins, "k1", { ort: "Tor B" }) }), da: (w) => hat(w && w.checkins, "k1", { ort: "Tor B" }) },
  // le geste SUIVANT, permis, bâti sur l'écran d'après l'écart (porte réelle chatSenden) : `auch` = son message
  "fuelreq/feld puis un geste permis (porte chatSenden)": { key: "state:fuelreq", saat: FUELREQ,
    geste: async (M, g) => { await M.S.sSet("state:fuelreq", { ...g, anfragen: inListe(g.anfragen, FUELREQ().anfragen, "a1", { betragFreigegeben: 999 }) });
      const F = await import("../../modules/kraftstoff/repository.js"); await F.kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "ma", name: ANNA.name, text: "ZWEITE NACHRICHT" }); },
    da: (w) => hat(w && w.anfragen, "a1", { betragFreigegeben: 999 }), auch: (w) => ((w && w.chats) || []).some((c) => c.text === "ZWEITE NACHRICHT") },
  // témoins : un geste PERMIS (rien ne reste en file, le serveur garde)
  "témoin fuelreq (porte chatSenden : son message de plus)": { key: "state:fuelreq", saat: FUELREQ,
    geste: async () => { const F = await import("../../modules/kraftstoff/repository.js"); await F.kraftstoffRepository.chatSenden({ transaktionId: "tx1", von: "ma", name: ANNA.name, text: "ZWEITE NACHRICHT" }); },
    da: (w) => ((w && w.chats) || []).some((c) => c.text === "ZWEITE NACHRICHT") },
  "témoin conf2 (sa ligne)": { key: "state:conf2", saat: CONF2, k: `${TAG}_${ANNA.name}`, feld: { schichten: { "b0:t2:p1": { st: "bestaetigt" } } } },
  // ---------------- par ligne ----------------
  "conf2/fremd": { key: "state:conf2", saat: CONF2, k: `${TAG}_${BERND.name}`, feld: { schichten: { "b0:t2:p0": { st: "bestaetigt" } } } },
  "anwesen/fremd": { key: "state:anwesen", saat: ANWESEN, k: ZELLE, feld: { status: "fehlt" } },
  "ist/fremd": { key: "state:ist", saat: IST, k: ZELLE, feld: { bis: "17:00" } },
  "conf/fremd": { key: "state:conf", saat: CONF, k: `${TAG}_${BERND.name}`, feld: { st: "bestaetigt" } },
  "psaq/fremd": { key: "state:psaq", saat: PSAQ, k: ZELLE, feld: { quittiert: false } },
  "durchfuehrung/fremd": { key: "state:durchfuehrung", saat: DURCH, k: `${TAG}_0_2`, feld: { erledigt: false } },
  "wa/feld (sa ligne, rien n'y est à lui)": { key: "state:wa", saat: WA, k: `${TAG}_${ANNA.name}`, feld: { gesendet: null } },
  "verf/fremd": { key: "state:verf", saat: VERF, k: BERND.maId, feld: { "2026-12-07": "nein" } },
  "msgs/fremd": { key: "state:msgs", saat: MSGS, geste: (M, g) => M.S.sSet("state:msgs", inListe(g, MSGS(), "n2", { text: "GEÄNDERT" })), da: (w) => hat(w, "n2", { text: "GEÄNDERT" }) },
  "msgs/feld (message de la Dispo dans SON fil)": { key: "state:msgs", saat: MSGS, geste: (M, g) => M.S.sSet("state:msgs", inListe(g, MSGS(), "n1", { text: "GEÄNDERT" })), da: (w) => hat(w, "n1", { text: "GEÄNDERT" }) },
};
for (const f of Object.values(FAELLE)) if (f.k) { const voll = f.saat(); f.geste = (M, g) => M.S.sSet(f.key, { ...(g || {}), [f.k]: { ...(((g || {})[f.k]) || voll[f.k]), ...f.feld } }); f.da = inKarte(f.k, f.feld); }

// LE RELEVÉ, FIGÉ (21.11.2026, base 3858760959) — le banc l'affirme mot pour mot. « rufe » : les portes d'écriture appelées pour la clé et leur statut ;
// « hote » : ce que window.storage.set rend ou lève ; « behalten » : la modification est au magasin ; « file » : les grund restés ; « miroir » : sGet la montre
// (tout de suite / rechargé / après les retours de réseau) ; « retour » : par retour de réseau « appels d'écriture → file » ; « korb » : entrées au Papierkorb.
// — LE POSTE RÉEL : le rôle « mitarbeiter » est retenu sur l'appareil (AuthGate.jsx) —
const ERWARTET = {
  "fuelreq/fremd": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}"], "behalten": false, "unveraendert": true}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/feld": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}"], "behalten": false, "unveraendert": true}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/nur_neu (sSet)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}"], "behalten": false, "unveraendert": true}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/nur_neu (porte chatZuruecknehmen)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}"], "behalten": false, "unveraendert": true}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false},
  "antraege/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:antraege: fremder Eintrag wird nicht verändert)", "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:antraege: frem »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:antraege: fremder Eintrag wird nicht verände »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "antraege/feld": {"fehler": "Keine Berechtigung — ein eingereichter Antrag ändert sich für das Mitarbeiterkonto nur durch AU nachreichen, Antwort auf eine Rückfrage, Zur", "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — ein eingereichter Antrag ändert sich für das Mitarbeiterkonto nur dur »"], "hote": ["lève « Keine Berechtigung — ein eingereichter Antrag ändert sich für das Mitarbeiterkonto nur durch AU nachreichen, Antwort auf »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "sonstige/fremd": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}"], "behalten": false, "unveraendert": true}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false},
  "sonstige/feld": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:sonstige_antraege: antraege: eigener Eintrag s1: status: dieser ", "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:sonstige_antra »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:sonstige_antraege: antraege: eigener Eintrag »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "sonstige/nur_neu": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}"], "behalten": false, "unveraendert": true}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/feld puis un geste permis (porte chatSenden)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200", "app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":7}", "rend {\"version\":8}"], "behalten": false, "unveraendert": false}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false, "auch": {"serveur": true, "miroir": true}},
  "témoin fuelreq (porte chatSenden : son message de plus)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["rend {\"version\":8}"], "behalten": true, "unveraendert": false}, "file": [], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": true},
  "témoin conf2 (sa ligne)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben 200"], "hote": ["rend {\"version\":8}"], "behalten": true, "unveraendert": false}, "file": [], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": true},
  "conf2/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag 07.12-13.12.37_bernd baum wird nicht verä", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag 07.12-13.12.37_bernd  »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "anwesen/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:anwesen: fremder Eintrag 07.12-13.12.37_0_2_0 wird nicht verände", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:anwesen: fremd »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:anwesen: fremder Eintrag 07.12-13.12.37_0_2_ »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "ist/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:ist: fremder Eintrag 07.12-13.12.37_0_2_0 wird nicht verändert)", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:ist: fremder E »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:ist: fremder Eintrag 07.12-13.12.37_0_2_0 wi »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "conf/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf: fremder Eintrag 07.12-13.12.37_bernd baum wird nicht verän", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf: fremder  »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf: fremder Eintrag 07.12-13.12.37_bernd b »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "psaq/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:psaq: fremder Eintrag 07.12-13.12.37_0_2_0 wird nicht verändert)", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:psaq: fremder  »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:psaq: fremder Eintrag 07.12-13.12.37_0_2_0 w »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "durchfuehrung/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:durchfuehrung: nur der Nachzug (dieselbe Eintragung unter der ne", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:durchfuehrung: »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:durchfuehrung: nur der Nachzug (dieselbe Ein »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "wa/feld (sa ligne, rien n'y est à lui)": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:wa: nur der Nachzug (dieselbe Eintragung unter der neuen Schreib", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:wa: nur der Na »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:wa: nur der Nachzug (dieselbe Eintragung unt »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "verf/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:verf: fremder Eintrag bernd-b wird nicht verändert)", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:verf: fremder  »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:verf: fremder Eintrag bernd-b wird nicht ver »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "msgs/fremd": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:msgs: fremder Eintrag wird nicht verändert)", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:msgs: fremder  »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:msgs: fremder Eintrag wird nicht verändert) »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
  "msgs/feld (message de la Dispo dans SON fil)": {"fehler": "Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:msgs: Eintrag n1: text: dieser Teil wird hier nicht verändert)", "serveur": {"rufe": ["app_state_eigen_schreiben 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:msgs: Eintrag  »"], "hote": ["lève « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:msgs: Eintrag n1: text: dieser Teil wird hie »"], "behalten": false, "unveraendert": true}, "file": ["verweigert"], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": ["verweigert"], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 1, "serveurNachRetour": false},
};
// — un poste SANS rôle retenu (le harnais des bancs d'avant ; lib/kvEigen.js y est « streng ») : les 6 mêmes cas —
const ERWARTET_OHNE = {
  "fuelreq/fremd": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »"], "behalten": false, "unveraendert": true}, "file": ["netz"], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": ["netz"], "retour": ["1 → [netz]", "1 → [netz]", "1 → [netz]"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/feld": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »"], "behalten": false, "unveraendert": true}, "file": ["netz"], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": ["netz"], "retour": ["1 → [netz]", "1 → [netz]", "1 → [netz]"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/nur_neu (sSet)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »"], "behalten": false, "unveraendert": true}, "file": ["netz"], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": ["netz"], "retour": ["1 → [netz]", "1 → [netz]", "1 → [netz]"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/nur_neu (porte chatZuruecknehmen)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »"], "behalten": false, "unveraendert": true}, "file": ["netz"], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": ["netz"], "retour": ["1 → [netz]", "1 → [netz]", "1 → [netz]"], "korb": 0, "serveurNachRetour": false},
  "sonstige/fremd": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »"], "behalten": false, "unveraendert": true}, "file": ["netz"], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": ["netz"], "retour": ["1 → [netz]", "1 → [netz]", "1 → [netz]"], "korb": 0, "serveurNachRetour": false},
  "sonstige/nur_neu": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »"], "behalten": false, "unveraendert": true}, "file": ["netz"], "miroir": {"sofort": true, "geladen": true, "nachRetour": true}, "fileGeladen": ["netz"], "retour": ["1 → [netz]", "1 → [netz]", "1 → [netz]"], "korb": 0, "serveurNachRetour": false},
  "fuelreq/feld puis un geste permis (porte chatSenden)": {"fehler": null, "serveur": {"rufe": ["app_state_eigen_schreiben_eintrag 200", "app_state_eigen_schreiben_eintrag 200"], "hote": ["lève « Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »", "rend {\"version\":8}"], "behalten": false, "unveraendert": false}, "file": [], "miroir": {"sofort": false, "geladen": false, "nachRetour": false}, "fileGeladen": [], "retour": ["0 → []", "0 → []", "0 → []"], "korb": 0, "serveurNachRetour": false, "auch": {"serveur": true, "miroir": true}},
};
/** Chute silencieuse : aucun refus, et la modification n'est pas au magasin. */
const still = (r) => !!r && !r.fehler && !r.serveur.behalten;
const STILLE = ["fuelreq/fremd", "fuelreq/feld", "fuelreq/nur_neu (sSet)", "fuelreq/nur_neu (porte chatZuruecknehmen)", "sonstige/fremd", "sonstige/nur_neu"];

describe("MESURE n°66 — un Mitarbeiter modifie un existant qu'il n'a pas le droit de changer (3 clés par entrée, 9 par ligne) · poste réel, rôle retenu", () => {
  for (const [id, f] of Object.entries(FAELLE)) {
    const e = ERWARTET[id];
    const refus = e && e.serveur.rufe.some((x) => / 40\d /.test(x));
    const titre = `${id} — serveur : ${refus ? "REFUS NOMMÉ" : e && e.serveur.behalten ? "200 + gardé" : "200 + CHUTE SILENCIEUSE"} · file : [${e ? e.file.join(",") : "?"}]${STILLE.includes(id) ? " — ÉCART : sSet RÉSOUT (l'écran annonce le succès), le serveur n'a rien gardé ; file vide, sGet ressert le serveur" : ""}`;
    it(titre, async () => {
      const r = await messen(id, f);
      if (process.env.M66_RELEVE) return;
      expect(e, "cas sans relevé figé").toBeTruthy();
      expect(r).toEqual(e);
    });
  }
  it("le compte : 6 chutes silencieuses (state:fuelreq ×4, state:sonstige_antraege ×2), toutes par la porte « par entrée » ; 13 refus nommés ; aucune clé par ligne ne laisse tomber", () => {
    expect(Object.entries(ERWARTET).filter(([, r]) => still(r)).map(([k]) => k).filter((k) => !k.includes("puis"))).toEqual(STILLE);
    // la chute silencieuse sur le poste réel : la porte du magasin REND un succès à la version inchangée, sSet résout, rien en file, sGet ressert le serveur
    for (const k of STILLE) expect([ERWARTET[k].serveur.hote, ERWARTET[k].fehler, ERWARTET[k].file, ERWARTET[k].miroir.sofort, ERWARTET[k].retour]).toEqual([["rend {\"version\":7}"], null, [], false, ["0 → []", "0 → []", "0 → []"]]);
    // chaque refus nommé : sSet LÈVE, la file garde « verweigert », le miroir intact ; la saisie sort au premier retour de réseau (Papierkorb), sans rien envoyer
    const refus = Object.values(ERWARTET).filter((r) => r.fehler);
    expect(refus).toHaveLength(13);
    for (const r of refus) expect([r.file, r.miroir.sofort, r.miroir.geladen, r.retour[0], r.korb]).toEqual([["verweigert"], false, false, "0 → []", 1]);
  });
});

describe("MESURE n°66 — les 6 chutes silencieuses sur un poste SANS rôle retenu (ce que les bancs d'avant ont vu : file « netz »)", () => {
  for (const id of STILLE) {
    it(`${id} — ÉCART : la porte du magasin LÈVE « Nicht gespeichert … », storage.js le prend pour un tunnel : sSet résout, file [netz], sGet ressert la saisie (aussi rechargé), chaque retour de réseau la rejoue — sans fin`, async () => {
      const r = await messen(id, FAELLE[id], false);
      if (process.env.M66_RELEVE) return;
      expect(r).toEqual(ERWARTET_OHNE[id]);
      expect([r.file, r.miroir, r.retour]).toEqual([["netz"], { sofort: true, geladen: true, nachRetour: true }, ["1 → [netz]", "1 → [netz]", "1 → [netz]"]]);
    });
  }
});
