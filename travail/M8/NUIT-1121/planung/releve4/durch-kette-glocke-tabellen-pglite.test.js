// ============================================================
//  NUIT 21.11.2026 (M8.planung, relève 4) — LES CLOCHES DU CONSTAT (durchfuehrung) AU TRAVAILLEUR,
//  SUR LE CHEMIN TABLES (celui de la prod : read_from.notifications = "tables", "notifications:kv" = "aus").
//
//  La relève 3 a vérifié sur le chemin KV : la cloche « Schicht als NICHT durchgeführt erfasst »
//  (id fixe durchfuehrung:<semaine>:<sKey>) est RETIRÉE quand le constat est repris, et un constat
//  re-posé à l'identique revient NON LU. Ici le même parcours avec TOUTES les migrations (PGlite),
//  le client réel, deux comptes : l'Einsatzleitung pose (durchfuehrungRepository.setzen → rpc
//  glocke_senden), le Mitarbeiter lit et marque lu dans SA session. Chaque acte dans une session
//  NEUVE (aucun mémo d'envoi du client) : le serveur seul juge. BANC DE CONSTAT, aucun correctif.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  B: { id: "00000000-0000-4000-8000-0000f2b00001", email: "leitung@m8p.test", role: "disposition", drole: "einsatzleiter" },
  A: { id: "00000000-0000-4000-8000-0000f2b00003", email: "ma@m8p.test", role: "mitarbeiter", drole: null, maKv: "m8p-ma-1", maUuid: "00000000-0000-4000-8000-0000f2b0f001" },
};
const WER_B = { art: "dispo", drole: "einsatzleiter", kontoId: KONTEN.B.id };
const TAG = "23.11-29.11.26";
const SNAP = { d: "2026-11-25", u: "07:00-15:00", b: "BST-BANK-NORD", t: "", f: "200 HELFER" };
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé : aucun mémo d'envoi) du compte `rolle`. */
async function sitzung(rolle) {
  const name = `s${++lfd}${rolle}`;
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const N = await import("../../modules/notifications/repository.js");
    const F = await import("../../modules/durchfuehrung/repository.js"); const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, V };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

async function weltAufbauen() {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const k of Object.values(KONTEN)) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [k.id, k.email]);
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Max Probe')`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...(globalThis.__m8Karte || {}) })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.B.id; }, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await Promise.race([G.schliessen().catch(() => {}), schlaf(3000)]); }, 20000);


let SK = "b0:t2:p0"; let NEG = "";   // une Schicht par essai : le magasin du constat ne se vide pas par la base (miroir du client)
let nr = 0;
const WER_A = { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id };
async function neu() {
  await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'durchfuehrung%'"));
  SK = `b0:t2:p${nr++}`; NEG = `durchfuehrung:${TAG}:${SK}`;
}
// l'Einsatzleitung constate, dans une session NEUVE
const setzen = async (status, grundId) => { const B = await sitzung("B"); return im(B, async () => {
  B.V.setVerlaufAkteur({ art: "dispo", name: "Bank-Leitung", rolle: "disposition", drole: "einsatzleiter" });
  const r = await B.F.durchfuehrungRepository.setzen({ tag: TAG, name: "Max Probe", maId: KONTEN.A.maKv, schichtKey: SK, status, grundId,
    akteur: "Bank-Leitung", rolle: "einsatzleiter", baustelle: "BST-BANK-NORD", datumLabel: "Mi 25.11.", schichtDatum: "2026-11-25" });
  await schlaf(150); return r; }); };
// le Mitarbeiter, dans SA session : sa cloche comme son app la lit, et « gelesen » par sa porte
const glocken = async () => { const A = await sitzung("A"); return (await im(A, () => A.R.list(WER_A))).filter((n) => String(n.id).startsWith("durchfuehrung")); };
const ungelesen = async () => (await glocken()).filter((n) => String(n.id) === NEG && !n.gelesen_am);
const allesLesen = async () => { const A = await sitzung("A"); await im(A, async () => { for (const n of await A.R.list(WER_A)) if (String(n.id).startsWith("durchfuehrung") && !n.gelesen_am) await A.R.markGelesen(WER_A, n.id); }); };
const zeilen = async () => (await G.reihe(() => G.db.query("select quelle_id, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id like 'durchfuehrung%' order by quelle_id"))).rows;

describe("NUIT 21.11 · Durchführung, chemin TABLES — la cloche du constat négatif chez le Mitarbeiter", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("le constat négatif sonne chez le Mitarbeiter, par la table, et il le lit", async () => {
    await neu();
    const r = await setzen("nicht_durchgefuehrt", "storniert");
    expect(r && r.st).toBe("nicht_durchgefuehrt");
    const g = await ungelesen();
    expect(g).toHaveLength(1);
    expect(g[0].titel).toBe("Schicht als NICHT durchgeführt erfasst");
    await allesLesen();
    expect(await ungelesen()).toHaveLength(0);
    expect(await zeilen()).toHaveLength(1);
  }, 120000);

  it("constat repris (durchgeführt) : la cloche négative est RETIRÉE chez lui", async () => {
    await neu();
    await setzen("nicht_durchgefuehrt", "storniert"); await allesLesen();
    await setzen("durchgefuehrt");
    expect((await glocken()).filter((n) => String(n.id) === NEG)).toHaveLength(0);
    const z = (await zeilen()).filter((x) => x.quelle_id === NEG);   // retrait DOUX : la ligne reste, marquée retirée
    expect(z).toHaveLength(1); expect(z[0].zurueckgezogen_am).not.toBeNull();
  }, 120000);

  it("lu, repris, puis le MÊME constat de nouveau : la cloche est NON LUE, une seule ligne", async () => {
    await neu();
    await setzen("nicht_durchgefuehrt", "storniert"); await allesLesen();
    await setzen("durchgefuehrt"); await schlaf(5);
    await setzen("nicht_durchgefuehrt", "storniert");
    expect(await ungelesen()).toHaveLength(1);
    const z = (await zeilen()).filter((x) => x.quelle_id === NEG);
    expect(z).toHaveLength(1); expect(z[0].zurueckgezogen_am).toBeNull(); expect(z[0].gelesen_am).toBeNull();
  }, 120000);

});

// ------------------------------------------------------------
//  Ketten (Ersatz) — la cloche « Ersatzschicht — bitte bestätigen » du remplaçant, à la porte
//  même de la chaîne (lib/ketten/repository.js : fuehreBestaetigung = sende, schrittZurueckziehen
//  = zurueckziehen, schrittWiederholen = sende à l'identique). La charge est celle de la chaîne,
//  mot pour mot (id `kette:<id>:…`, typ, titel, text, ref, stuecke).
// ------------------------------------------------------------
const KID = "kette:abw:m8p-1:bestaetigung_anfordern";
const ketteGlocke = () => ({ id: KID, an: "ma:" + KONTEN.A.maKv, typ: "schicht_bestaetigung", prioritaet: "wichtig",
  titel: "Ersatzschicht — bitte bestätigen", text: "Du bist als Ersatz für eine Schicht eingeplant. Bitte bestätige sie.",
  ref: { kette: "abw:m8p-1", sid: "s-1", weekTag: TAG }, stuecke: { baustelle: "BST-BANK-NORD", datum: "2026-11-25", funktion: "200 HELFER" } });
const alsLeitung = async (fn) => { const B = await sitzung("B"); return im(B, async () => {
  B.V.setVerlaufAkteur({ art: "dispo", name: "Bank-Leitung", rolle: "disposition", drole: "einsatzleiter" });
  const r = await fn(B.R); await schlaf(150); return r; }); };
const beimMa = async () => { const A = await sitzung("A"); return (await im(A, () => A.R.list(WER_A))).filter((n) => String(n.id) === KID); };
const maLiest = async () => { const A = await sitzung("A"); await im(A, async () => { for (const n of await A.R.list(WER_A)) if (String(n.id) === KID && !n.gelesen_am) await A.R.markGelesen(WER_A, n.id); }); };

describe("NUIT 21.11 · Ketten, chemin TABLES — la cloche du remplaçant", () => {
  it("posée par la chaîne : NON LUE chez le remplaçant ; il la lit", async () => {
    await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'kette:%'"));
    await alsLeitung((R) => R.sende(ketteGlocke()));
    const g = await beimMa();
    expect(g).toHaveLength(1); expect(g[0].gelesen_am || null).toBeNull();
    expect(g[0].titel).toBe("Ersatzschicht — bitte bestätigen");
    await maLiest();
    expect((await beimMa())[0].gelesen_am).toBeTruthy();
  }, 120000);

  it("étape reprise (zurueckziehen) : la cloche disparaît chez lui", async () => {
    await alsLeitung((R) => R.zurueckziehen(KID));
    expect(await beimMa()).toHaveLength(0);
  }, 120000);

  it("étape rejouée à l'identique après la reprise : la cloche revient NON LUE, une seule ligne", async () => {
    await alsLeitung((R) => R.sende(ketteGlocke()));
    const g = await beimMa();
    expect(g).toHaveLength(1); expect(g[0].gelesen_am || null).toBeNull();
    const z = (await G.reihe(() => G.db.query("select zurueckgezogen_am from public.notifications where quelle_id = $1", [KID]))).rows;
    expect(z).toHaveLength(1); expect(z[0].zurueckgezogen_am).toBeNull();
  }, 120000);
});
