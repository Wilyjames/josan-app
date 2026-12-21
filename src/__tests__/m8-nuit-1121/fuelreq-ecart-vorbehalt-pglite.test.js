// ============================================================
//  n°189 (M8 · NUIT 21.11.2026, tranché par F3) — LES 7 « ÉCART » DU BANC fuelreq-portes-mesure (@0307ae6ee0,
//  n°191) OÙ L'ÉCRAN PROMET UN SUCCÈS QUE LE SERVEUR REFUSE : la réserve hors ligne (offlineVorbehalt.js).
//  Le monde de la mesure, copié tel quel (PGlite, toutes les migrations, droits de prod, RLS par compte,
//  vrai client, carte de la prod du 21.11, poste d'un Mitarbeiter connecté), les mêmes portes, les mêmes
//  gestes de la Disposition. Ajout : juste après la porte, ce que dit le texte de succès des écrans
//  (`mitVorbehalt`, la fonction par laquelle passent TankNachtraeglich, KraftstoffAnfrage, MeineAnfragen,
//  TankBlattBeleg).
//   AN  — les 7 ÉCART : « … — noch nicht beim Server … » ; succès en ligne : le texte tel quel ; et chaque
//         relevé de la mesure (rend, file, serveur, retour) INCHANGÉ ;
//   AUS — les 7 ÉCART : le texte tel quel, relevé inchangé ;
//   carte — absente, "", "aus", "ein", true, "AN" → éteint ; seul "an" allume.
//  Les 2 « ÉCART à l'envers » (belegVerlustMelden, lecture tombée : l'écran plus strict) : sans effet, aucun lot.
//  Rouge avant : sans offlineVorbehalt.js, le texte reste « OK » sous la clé AN. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__n189Rest || (globalThis.__n189Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.setConfig({ testTimeout: 180000, hookTimeout: 900000 });

const ALS = new AsyncLocalStorage();
const DISPO = KONTEN.kraftstoff, ANNA = KONTEN.ma;
const KEY = "state:fuelreq";
const KARTE = { "mae:client": "an", eigen_zeile: "ein", eigen_eintrag: "ein", eigen_lesen_viele: "ein",
  "eigen_eintrag.state:fuelreq": "ein", "eigen_eintrag.state:antraege": "ein", "eigen_eintrag.state:sonstige_antraege": "ein",
  kraftstoff: "kv", "kraftstoff:alarm_server": "an", "kraftstoff:motiv_pflicht": "ein", "kraftstoff:wochen_archiv": "an",
  "kraftstoff:server_eingang": "an", "kraftstoff.ma_doppel_lesen": "ein", "kraftstoff:beleg_nur_eigene": "an",
  "kraftstoff:ma_nachtraeglich": "ein", "kraftstoff:anfrage_korrektur": "ein", "kraftstoff:tage_vor_annehmen": "an",
  "kraftstoff:offline_wartet_netz": "ein", "kraftstoff.beleg_geldfelder_fest": "ein", "kraftstoff:pruefung_glocke_immer": "ein",
  "kraftstoff:rueckzahlung_ausnahme": "ein", "kraftstoff:tag_absage_grund_1119": "an", "kraftstoff:anforderung_schliessen": "an",
  "kraftstoff:lohnabzug_recht_streng": "ein", "kraftstoff:geld_einsatzleitung_maske": "an", "kraftstoff:notfall_beleg_uebernehmen": "ein",
  "kraftstoff:chronologisch_heute_zuerst": "an", "kraftstoff:rueckzahlung_nur_genehmigt": "an" };
let G;
const NETZ = { an: true, tot: false };   // an : ce que dit navigator.onLine ; tot : l'hôte ne répond plus (« Failed to fetch »)
const HOTE = []; const APPELS = new Set(); const NETZ_FUNKTIONEN = new Set(["get", "getViele", "delete", "list"]);
const HUELLE = new WeakMap();
const huelle = (echt) => { if (!echt || typeof echt !== "object") return echt; if (!HUELLE.has(echt)) HUELLE.set(echt, new Proxy(echt, { get: (t, p) => (typeof t[p] !== "function" ? t[p] : p !== "set" ? (...r) => { APPELS.add(String(p)); if (NETZ.tot && NETZ_FUNKTIONEN.has(String(p))) return Promise.reject(new TypeError("Failed to fetch")); return t[p](...r); } : async (key, ...r) => {
  if (NETZ.tot) { HOTE.push({ key, leve: "Failed to fetch" }); throw new TypeError("Failed to fetch"); }
  try { const a = await t.set(key, ...r); HOTE.push({ key, rend: a, wert: r[0] }); return a; }
  catch (e) { HOTE.push({ key, leve: String((e && e.message) || e), wert: r[0] }); throw e; }
}) })); return HUELLE.get(echt); };
const lsMaps = {}; const SPEICHER = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const su = async (sql, p) => (await G.reihe(() => G.db.query(sql, p))).rows;
const ruhe = (ms = 300) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

async function sitzung(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    delete SPEICHER[name];
    (await import("../../lib/letzteRolle.js")).letzteRolleMerken("mitarbeiter");
    await import("../../supabase.js");
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const B = await import("../../data/backendFlag.js");
    await B.leseReadFrom().catch(() => null);
    const V = await import("../../lib/verlauf.js");
    V.setVerlaufAkteur({ name: ANNA.name, rolle: "mitarbeiter", drole: "mitarbeiter" });
    const K = await import("../../modules/kraftstoff/repository.js");
    const N = await import("../../modules/kraftstoff/maNachtraeglich.js");
    let Vb = null; try { Vb = await import("../../modules/kraftstoff/offlineVorbehalt.js"); } catch { /* rouge avant : la réserve n'existe pas */ }
    return { name, S, B, K, N, Vb };
  });
}
const im = (M, fn) => ALS.run(M.name, fn);

async function saen(wert) {
  await G.reihe(async () => {
    await G.db.exec("set session_replication_role = replica");
    try {
      const alt = await G.db.query("select version from public.app_state where key = $1", [KEY]);
      const v = alt.rows[0] ? Number(alt.rows[0].version) + 1 : 7;
      await G.db.query("delete from public.app_state where key = $1", [KEY]);
      await G.db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, $3, now())", [KEY, JSON.stringify(wert), v]);
    } finally { await G.db.exec("set session_replication_role = origin"); }
  });
}
const server = async () => { const r = await su("select value from public.app_state where key = $1", [KEY]); return r[0] ? JSON.parse(r[0].value) : null; };
const schreibRufe = (von) => G.protokoll.slice(von)
  .filter((x) => x.key === KEY && (x.rpc ? /schreiben/.test(x.rpc) : x.tabelle === "app_state" && x.op !== "select"))
  .map((x) => `${x.rpc || "app_state." + x.op} ${x.status}${x.status >= 400 ? " « " + String(x.fehler || "").replace(/ ?\([0-9a-f]{8}-[0-9a-f-]{27}\)/, "").slice(0, 200) + " »" : ""}`);

const T0 = "2026-11-20T07:00:00.000Z";
const WELT = () => ({
  anfragen: [
    { id: "a1", maId: ANNA.maId, name: ANNA.name, status: "beleg_erhalten", schichtId: "sx1", betragVorschlag: 40, betragFreigegeben: 40, bearbeiter: "Dispo Erfunden", createdAt: T0 },
    { id: "a2", maId: ANNA.maId, name: ANNA.name, status: "eingereicht", schichtId: "sx2", betragVorschlag: 25, betragFreigegeben: null, createdAt: T0 },
    { id: "a3", maId: ANNA.maId, name: ANNA.name, status: "abgelehnt", schichtId: "sx3", betragVorschlag: 20, betragFreigegeben: null, ablehnungsgrund: "Privatfahrt", bearbeiter: "Dispo Erfunden", createdAt: T0 },
    { id: "a4", maId: ANNA.maId, name: ANNA.name, status: "angenommen", schichtId: "sx4", betragVorschlag: 30, betragFreigegeben: 30, bearbeiter: "Dispo Erfunden", createdAt: T0 }],
  transaktionen: [{ id: "tx1", anfrageId: "a1", maId: ANNA.maId, betrag: 40, createdAt: T0 }, { id: "tx4", anfrageId: "a4", maId: ANNA.maId, betrag: 30, createdAt: T0 }],
  belege: [{ id: "b1", transaktionId: "tx1", maId: ANNA.maId, status: "eingereicht", dateiId: "d1", dateien: ["d1"], belegBetrag: 38, verbuchtDifferenz: -2, createdAt: T0 },
    { id: "b4", transaktionId: "tx4", maId: ANNA.maId, status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0, createdAt: T0 }],
  bewegungen: [{ id: "bw1", maId: ANNA.maId, betrag: -2, grund: "tankbeleg_differenz", refId: "b1", createdAt: T0 }],
  chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});
const inA = (S, id, feld) => ({ ...S, anfragen: S.anfragen.map((a) => (a.id === id ? { ...a, ...feld } : a)) });
const inB = (S, id, feld) => ({ ...S, belege: S.belege.map((b) => (b.id === id ? { ...b, ...feld } : b)) });
/** Ce que la Disposition a fait entre-temps (les statuts que posent ses vraies portes). */
const DISPO_TAT = {
  "rien (témoin)": (S) => S,
  "Beleg geprüft": (S) => inA(inB(S, "b1", { status: "geprueft", geprueftVon: "Dispo Erfunden", geprueftAm: "2026-11-21T03:00:00.000Z" }), "a1", { status: "abgeschlossen" }),
  "a2 freigegeben": (S) => ({ ...inA(S, "a2", { status: "angenommen", betragFreigegeben: 25, bearbeiter: "Dispo Erfunden" }), transaktionen: [...S.transaktionen, { id: "tx2", anfrageId: "a2", maId: ANNA.maId, betrag: 25, createdAt: "2026-11-21T03:00:00.000Z" }] }),
  "a2 abgelehnt": (S) => inA(S, "a2", { status: "abgelehnt", ablehnungsgrund: "Zu hoch", bearbeiter: "Dispo Erfunden" }),
  "a3 : Ablehnung aufgehoben": (S) => inA(S, "a3", { status: "eingereicht", ablehnungsgrund: null }),
  "a3 : aufgehoben und freigegeben": (S) => inA(S, "a3", { status: "angenommen", ablehnungsgrund: null, betragFreigegeben: 20 }),
  "a4 : Beleg als fehlend gebucht (abgeschlossen)": (S) => inA(S, "a4", { status: "abgeschlossen" }),
  "a4 : Belegverlust vom Manager erfasst": (S) => ({ ...inA(S, "a4", { belegVerlust: true }), belegverluste: [{ id: "v1", maId: ANNA.maId, monat: "2026-11", transaktionId: "tx4", grund: "telefonisch gemeldet", akteur: "Dispo Erfunden", ts: "2026-11-21T03:00:00.000Z" }] }),
};
/** Les portes du Mitarbeiter : [geste, la modification est-elle dans cette valeur ?]. */
const PORTEN = {
  belegErgaenzen: [(M) => M.K.kraftstoffRepository.belegErgaenzen({ transaktionId: "tx1", dateiId: "d2", belegBetrag: 5, clientRequestId: "erg-1" }, ANNA.name),
    (w) => !!w && (w.belege || []).some((b) => b.id === "b1" && (b.dateien || []).includes("d2"))],
  belegverlustErfassen: [(M) => M.K.kraftstoffRepository.belegverlustErfassen({ transaktionId: "tx4", grund: "Im Regen verloren" }, ANNA.name, "mitarbeiter"),
    (w) => !!w && ((w.belegverluste || []).some((v) => v.transaktionId === "tx4") || (w.anfragen || []).some((a) => a.id === "a4" && a.belegVerlust))],
  "einreichen (nach Ablehnung, dieselbe Schicht)": [(M) => M.K.kraftstoffRepository.einreichen({ maId: ANNA.maId, name: ANNA.name, schichtId: "sx3", betragVorschlag: 18, grund: "Fahrt zur Schicht", clientRequestId: "neu-1" }),
    (w) => !!w && (w.anfragen || []).some((a) => a.clientRequestId === "neu-1")],
  "maNachtraeglich.anfrageZurueckziehen": [(M) => M.N.maNachtraeglichRepository.anfrageZurueckziehen({ anfrageId: "a2", maId: ANNA.maId, grund: "Fahre doch nicht", akteur: ANNA.name }),
    (w) => !!w && (w.anfragen || []).some((a) => a.id === "a2" && a.zurueckgezogen)],
  "maNachtraeglich.belegVerlustMelden": [(M) => M.N.maNachtraeglichRepository.belegVerlustMelden({ anfrageId: "a4", maId: ANNA.maId, grund: "Im Regen verloren", akteur: ANNA.name }),
    (w) => !!w && (w.anfragen || []).some((a) => a.id === "a4" && a.belegVerlustGemeldet)],
  anfrageKorrigieren: [(M) => M.K.kraftstoffKorrektur.anfrageKorrigieren({ anfrageId: "a2", maId: ANNA.maId, eingabe: { betragVorschlag: 31 }, akteur: ANNA.name }),
    (w) => !!w && (w.anfragen || []).some((a) => a.id === "a2" && a.betragVorschlag === 31)],
};

const RELEVE = {};
/** Le relevé sans ce qui change d'un passage à l'autre (ids tirés au sort). */
const normal = (x) => JSON.parse(JSON.stringify(x).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>").replace(/ ?\(<id>\)/g, ""));
async function messen(porte, tat, voie) {
  const [geste, da] = PORTEN[porte];
  await saen(WELT());
  NETZ.an = true;
  const name = "m" + (++lfd);
  const M = await sitzung(name);
  const r = await im(M, async () => {
    const ecran = await M.S.sGet(KEY, null);                 // l'écran du Mitarbeiter
    expect(da(ecran)).toBe(false);
    await saen(DISPO_TAT[tat](await server()));              // la Disposition agit
    const davor = JSON.stringify(await server());
    const von = G.protokoll.length; const hv = HOTE.length;
    if (voie !== "en ligne") NETZ.an = false;
    if (voie === "tunnel") NETZ.tot = true;
    let rend = null, leve = null;
    try { const x = await geste(M); rend = x == null ? String(x) : (x.unveraendert ? "unveraendert" : "ok"); } catch (e) { leve = String((e && e.message) || e); }
    await ruhe();
    const text = M.Vb ? M.Vb.mitVorbehalt("OK") : "OK";   // n°189 : le texte de succès de l'écran, à l'instant du geste
    const tunnel = voie !== "en ligne" ? { file: M.S.ausstehendeSchreibungen().filter((x) => x.key === KEY).map((x) => x.grund), sGet: da(await M.S.sGet(KEY, null)), rufe: schreibRufe(von) } : null;
    const retour = [];
    if (voie !== "en ligne") {
      NETZ.an = true; NETZ.tot = false;
      for (let i = 0; i < 2; i++) { const v = G.protokoll.length; const rs = await M.S.ausstandSenden().catch((e) => ({ leve: String(e && e.message) })); await ruhe(200);
        retour.push(`${schreibRufe(v).join(" | ") || "aucun appel"} → file [${M.S.ausstehendeSchreibungen().filter((x) => x.key === KEY).map((x) => x.grund).join(",")}]${rs && rs.leve ? " lève " + rs.leve : ""}`); }
    }
    const s = await server();
    // ce que la DERNIÈRE écriture acceptée (200) voulait poser, partie par partie, contre ce que le magasin garde
    const ok = HOTE.slice(hv).filter((x) => x.key === KEY && x.rend && x.wert); let tombe = null;
    if (ok.length) { const w = JSON.parse(ok[ok.length - 1].wert); tombe = {};
      for (const k of Object.keys(w)) { if (JSON.stringify(w[k]) === JSON.stringify(s[k])) continue;
        if (!Array.isArray(w[k])) { tombe[k] = "≠"; continue; }
        if (w[k].length !== (WELT()[k] || []).length) tombe[k + " (nombre)"] = `semé ${(WELT()[k] || []).length}, écrit ${w[k].length}, gardé ${(s[k] || []).length}`;
        const d = [];
        for (const e of w[k]) { const g = (s[k] || []).find((x) => x && x.id === e.id); if (!g) { d.push(`une entrée écrite n'est PAS GARDÉE (${e.grund || e.status || ""})`); continue; }
          const fe = [...new Set([...Object.keys(e), ...Object.keys(g)])].filter((q) => JSON.stringify(e[q]) !== JSON.stringify(g[q])); if (fe.length) d.push(fe.map((q) => `${q} : écrit ${e[q] === undefined ? "—" : "oui"} / gardé ${g[q] === undefined ? "—" : "oui"}${e[q] !== undefined && g[q] !== undefined ? " (AUTRE valeur)" : ""}`).join(" ; ")); }
        for (const g of (s[k] || [])) if (!w[k].some((e) => e && e.id === g.id)) d.push("une entrée du magasin n'est pas dans l'écriture");
        if (d.length) tombe[k] = d; }
      if (!Object.keys(tombe).length) tombe = null; }
    return { text, rend, leve, tombe, rufe: schreibRufe(von), hote: HOTE.slice(hv).filter((x) => x.key === KEY).map((x) => (x.leve ? "lève « " + x.leve.slice(0, 160) + " »" : "rend " + JSON.stringify(x.rend))),
      serveurGarde: da(s), serveurInchange: JSON.stringify(s) === davor,
      file: M.S.ausstehendeSchreibungen().filter((x) => x.key === KEY).map((x) => x.grund), sGet: da(await M.S.sGet(KEY, null)),
      korb: ((M.S.papierkorbListen() || {})[KEY] || []).length, ...(tunnel ? { tunnel, retour } : {}) };
  });
  // rechargement : session neuve, MÊME stockage local
  const M2 = await sitzung(name);
  r.recharge = await im(M2, async () => ({ sGet: da(await M2.S.sGet(KEY, null)), file: M2.S.ausstehendeSchreibungen().filter((x) => x.key === KEY).map((x) => x.grund) }));
  NETZ.an = true; NETZ.tot = false;
  delete r.hote;
  const n = normal(r);
  RELEVE[`${porte} | ${tat} | ${voie}`] = n;
  return n;
}

beforeAll(async () => {
  G = (globalThis.__n189Rest = globalThis.__n189Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = await weltAufbauen({});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(KARTE)]);
  await G.db.exec("set session_replication_role = replica");
  await G.db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [{ id: ANNA.maId, name: ANNA.name }] })]);
  await G.db.exec("set session_replication_role = origin");
  Object.defineProperty(G, "sub", { configurable: true, get: () => (String(ALS.getStore() || "").startsWith("m") ? ANNA.sub : DISPO.sub), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { get onLine() { return NETZ.an; } });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => huelle(SPEICHER[ALS.getStore() || "_"]),
    set: (v) => { SPEICHER[ALS.getStore() || "_"] = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterAll(async () => {
  RELEVE.appels = [...APPELS];
  if (process.env.FUEL_RELEVE) fs.writeFileSync(process.env.FUEL_RELEVE, JSON.stringify(RELEVE, null, 1));
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  if (G && G.schliessen) await Promise.race([G.schliessen().catch(() => {}), ruhe(3000)]);
});

// Le relevé du 21.11.2026 (deux passages identiques) — ce que le banc AFFIRME.
const ERWARTET = {
  "belegErgaenzen | rien (témoin) | en ligne": {"rend": "ok", "leve": null, "tombe": {"bewegungen (nombre)": "semé 1, écrit 2, gardé 2"}, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "recharge": {"sGet": true, "file": []}},
  "belegErgaenzen | rien (témoin) | lecture tombée": {"rend": "ok", "leve": null, "tombe": {"bewegungen (nombre)": "semé 1, écrit 2, gardé 2"}, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": [], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 200"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "belegErgaenzen | rien (témoin) | tunnel": {"rend": "ok", "leve": null, "tombe": {"bewegungen (nombre)": "semé 1, écrit 2, gardé 2"}, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "belegErgaenzen | Beleg geprüft | en ligne": {"rend": null, "leve": "Tankbeleg bereits geprüft — Nachreichen nicht mehr möglich (Status geprueft). Bitte im Chat zur Transaktion melden.", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "belegErgaenzen | Beleg geprüft | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "belegErgaenzen | Beleg geprüft | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "belegverlustErfassen | rien (témoin) | en ligne": {"rend": null, "leve": "Belegverlust kann NUR der Kraftstoff-Manager erfassen", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "belegverlustErfassen | rien (témoin) | lecture tombée": {"rend": null, "leve": "Belegverlust kann NUR der Kraftstoff-Manager erfassen", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "tunnel": {"file": [], "sGet": false, "rufe": []}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "belegverlustErfassen | rien (témoin) | tunnel": {"rend": null, "leve": "Belegverlust kann NUR der Kraftstoff-Manager erfassen", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "tunnel": {"file": [], "sGet": false, "rufe": []}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.belegVerlustMelden | rien (témoin) | en ligne": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | rien (témoin) | lecture tombée": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": [], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 200"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | rien (témoin) | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | a4 : Beleg als fehlend gebucht (abgeschlossen) | en ligne": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | a4 : Beleg als fehlend gebucht (abgeschlossen) | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | a4 : Beleg als fehlend gebucht (abgeschlossen) | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | a4 : Belegverlust vom Manager erfasst | en ligne": {"rend": null, "leve": "Zu dieser Anfrage fehlt kein Beleg", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.belegVerlustMelden | a4 : Belegverlust vom Manager erfasst | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.belegVerlustMelden | a4 : Belegverlust vom Manager erfasst | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | rien (témoin) | en ligne": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | rien (témoin) | lecture tombée": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": [], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 200"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | rien (témoin) | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | en ligne": {"rend": null, "leve": "Anfrage bereits bearbeitet — sie wird nicht mehr zurückgezogen", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | en ligne": {"rend": null, "leve": "Anfrage bereits bearbeitet — sie wird nicht mehr zurückgezogen", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | rien (témoin) | en ligne": {"rend": "ok", "leve": null, "tombe": {"anfragen (nombre)": "semé 4, écrit 5, gardé 5", "anfragen": ["eingegangenAm : écrit — / gardé oui"]}, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "recharge": {"sGet": true, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | rien (témoin) | lecture tombée": {"rend": "ok", "leve": null, "tombe": {"anfragen (nombre)": "semé 4, écrit 5, gardé 5", "anfragen": ["eingegangenAm : écrit — / gardé oui"]}, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": [], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 200"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | rien (témoin) | tunnel": {"rend": "ok", "leve": null, "tombe": {"anfragen (nombre)": "semé 4, écrit 5, gardé 5", "anfragen": ["eingegangenAm : écrit — / gardé oui"]}, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | en ligne": {"rend": null, "leve": "Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren.", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | lecture tombée": {"rend": null, "leve": "Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren.", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["verweigert"], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »"], "serveurGarde": false, "serveurInchange": true, "file": ["teil_verweigert"], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. » → file [teil_verweigert]", "aucun appel → file [teil_verweigert]"], "recharge": {"sGet": true, "file": ["teil_verweigert"]}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | en ligne": {"rend": null, "leve": "Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren.", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | lecture tombée": {"rend": null, "leve": "Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren.", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["verweigert"], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »"], "serveurGarde": false, "serveurInchange": true, "file": ["teil_verweigert"], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. » → file [teil_verweigert]", "aucun appel → file [teil_verweigert]"], "recharge": {"sGet": true, "file": ["teil_verweigert"]}},
  "anfrageKorrigieren | rien (témoin) | en ligne": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "recharge": {"sGet": true, "file": []}},
  "anfrageKorrigieren | rien (témoin) | lecture tombée": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": [], "sGet": true, "rufe": ["app_state_eigen_schreiben_eintrag 200"]}, "retour": ["aucun appel → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "anfrageKorrigieren | rien (témoin) | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 200"], "serveurGarde": true, "serveurInchange": false, "file": [], "sGet": true, "korb": 0, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 200 → file []", "aucun appel → file []"], "recharge": {"sGet": true, "file": []}},
  "anfrageKorrigieren | a2 freigegeben | en ligne": {"rend": null, "leve": "Anfrage bereits bearbeitet — sie kann nicht mehr korrigiert werden", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "anfrageKorrigieren | a2 freigegeben | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "anfrageKorrigieren | a2 freigegeben | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "anfrageKorrigieren | a2 abgelehnt | en ligne": {"rend": null, "leve": "Anfrage bereits bearbeitet — sie kann nicht mehr korrigiert werden", "tombe": null, "rufe": [], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 0, "recharge": {"sGet": false, "file": []}},
  "anfrageKorrigieren | a2 abgelehnt | lecture tombée": {"rend": null, "leve": "Kollision (veraltet): state:fuelreq", "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["kollision"], "sGet": false, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »"]}, "retour": ["app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
  "anfrageKorrigieren | a2 abgelehnt | tunnel": {"rend": "ok", "leve": null, "tombe": null, "rufe": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq »", "app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) »"], "serveurGarde": false, "serveurInchange": true, "file": [], "sGet": false, "korb": 1, "tunnel": {"file": ["netz"], "sGet": true, "rufe": []}, "retour": ["app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_zeile 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 400 « Kollision: state:fuelreq » | app_state_eigen_schreiben_eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: fremder Eintrag wird nicht verändert) » → file []", "aucun appel → file []"], "recharge": {"sGet": false, "file": []}},
};
const FAELLE = [
  ["belegErgaenzen", "rien (témoin)"], ["belegErgaenzen", "Beleg geprüft"],
  ["belegverlustErfassen", "rien (témoin)"],
  ["maNachtraeglich.belegVerlustMelden", "rien (témoin)"], ["maNachtraeglich.belegVerlustMelden", "a4 : Beleg als fehlend gebucht (abgeschlossen)"], ["maNachtraeglich.belegVerlustMelden", "a4 : Belegverlust vom Manager erfasst"],
  ["maNachtraeglich.anfrageZurueckziehen", "rien (témoin)"], ["maNachtraeglich.anfrageZurueckziehen", "a2 freigegeben"], ["maNachtraeglich.anfrageZurueckziehen", "a2 abgelehnt"],
  ["einreichen (nach Ablehnung, dieselbe Schicht)", "rien (témoin)"], ["einreichen (nach Ablehnung, dieselbe Schicht)", "a3 : Ablehnung aufgehoben"], ["einreichen (nach Ablehnung, dieselbe Schicht)", "a3 : aufgehoben und freigegeben"],
  ["anfrageKorrigieren", "rien (témoin)"], ["anfrageKorrigieren", "a2 freigegeben"], ["anfrageKorrigieren", "a2 abgelehnt"],
];

const VORBEHALT = "OK — noch nicht beim Server: er prüft, sobald wieder Netz da ist — eine Ablehnung siehst du dann hier";
const istEcart = (e) => e.rend === "ok" && !e.serveurGarde;
const ECARTS = [];
for (const [porte, tat] of FAELLE) for (const voie of ["en ligne", "lecture tombée", "tunnel"]) {
  const e = ERWARTET[`${porte} | ${tat} | ${voie}`]; if (e && istEcart(e)) ECARTS.push([porte, tat, voie]);
}
async function schalter(w) {
  if (w === undefined) await su("update public.app_config set value = value - 'kraftstoff:offline_vorbehalt_1121' where key = 'read_from'");
  else await su("update public.app_config set value = value || jsonb_build_object('kraftstoff:offline_vorbehalt_1121', $1::jsonb) where key = 'read_from'", [JSON.stringify(w)]);
}
const ohneText = ({ text, ...r }) => r;

describe("n°189 — la réserve hors ligne des portes du Mitarbeiter sur state:fuelreq", () => {
  it("les ÉCART du banc de mesure où l'écran promet : 7", () => {
    expect(ECARTS.map((x) => x.join(" | "))).toEqual([
      "belegErgaenzen | Beleg geprüft | tunnel",
      "maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | tunnel", "maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | tunnel",
      "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | tunnel", "einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | tunnel",
      "anfrageKorrigieren | a2 freigegeben | tunnel", "anfrageKorrigieren | a2 abgelehnt | tunnel"]);
  });
  for (const [porte, tat, voie] of ECARTS) {
    it(`AUS — ${porte} — ${tat} — ${voie} : le texte tel quel, relevé de la mesure inchangé`, async () => {
      await schalter(undefined);
      const r = await messen(porte, tat, voie);
      expect(r.text).toBe("OK");
      expect(ohneText(r)).toEqual(ERWARTET[`${porte} | ${tat} | ${voie}`]);
    });
  }
  for (const [porte, tat, voie] of ECARTS) {
    it(`AN — ${porte} — ${tat} — ${voie} : la réserve, relevé de la mesure inchangé`, async () => {
      await schalter("an");
      const r = await messen(porte, tat, voie);
      expect(r.text).toBe(VORBEHALT);
      expect(ohneText(r)).toEqual(ERWARTET[`${porte} | ${tat} | ${voie}`]);
    });
  }
  for (const porte of Object.keys(PORTEN)) {
    it(`AN — ${porte} — rien (témoin) — en ligne : succès au serveur, le texte tel quel`, async () => {
      await schalter("an");
      const r = await messen(porte, "rien (témoin)", "en ligne");
      expect(ohneText(r)).toEqual(ERWARTET[`${porte} | rien (témoin) | en ligne`]);
      expect(r.text).toBe("OK");
    });
  }
  it("carte : absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteint ; seul \"an\" allume (anfrageKorrigieren, a2 abgelehnt, tunnel)", async () => {
    for (const w of [undefined, "", "aus", "ein", true, "AN", "an"]) {
      await schalter(w);
      const r = await messen("anfrageKorrigieren", "a2 abgelehnt", "tunnel");
      expect({ w: String(w), text: r.text }).toEqual({ w: String(w), text: w === "an" ? VORBEHALT : "OK" });
    }
    await schalter(undefined);
  });
});
