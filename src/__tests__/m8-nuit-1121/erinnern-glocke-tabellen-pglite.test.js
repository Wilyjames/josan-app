// ============================================================
//  NUIT 21.11.2026 (M8.planung, relève 4) — « UNBESTÄTIGTE ERINNERN » SUR LE CHEMIN TABLES
//  (condition 2 du verdict M6 n°61). Le banc voisin (erinnern-glocke.test.js) joue le backend KV.
//
//  Ici TOUTES les migrations (PGlite), le client réel, trois comptes et la carte de prod des
//  cloches : l'Einsatzleitung (son compte) relance par le geste même de l'écran
//  (UnbestaetigtBoard.alleErinnern l.340 : sous la clé, erinnerungenAblegenMitGlocke ; sinon le
//  tableau d'avant) ; chaque Mitarbeiter relancé (son compte) lit SA cloche par sa porte.
//  Clé « an » : une ligne NON LUE par destinataire dans public.notifications. Clé absente,
//  « aus », « ein » : aucune ligne. Chaque acte dans une session NEUVE : le serveur seul juge.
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
  C: { id: "00000000-0000-4000-8000-0000f2b00004", email: "ma2@m8p.test", role: "mitarbeiter", drole: null, maKv: "m8p-ma-2", maUuid: "00000000-0000-4000-8000-0000f2b0f002" },
};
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
    const F = await import("../../modules/bestaetigung/erinnernGlocke.js"); const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, V };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

// Les clés de la carte de PROD qui routent ou gardent une cloche (carte lue le 21.11.2026 00:03Z ; même liste que le banc PGlite
// du lot verlust-glocke), plus — ou non — la clé du lot.
const PROD_GLOCKE = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };
const KLE = "bestaetigung:erinnern_glocke_1121";
const karte = (wert) => G.reihe(() => G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ ...PROD_GLOCKE, ...(wert === false ? {} : { [KLE]: wert }) })]));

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
  await karte(false);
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


const TEXT = "⏰ Erinnerung · KW 48 · Bitte bestätige deinen Wochenplan: Mi 07:00-15:00 BST-BANK-NORD";
let lauf = 0;
const lot = () => { lauf++; return [["A", "Max Probe"], ["C", "Max Probe"]].map(([k, name], i) => ({ id: `e${lauf}-${i}`, maId: KONTEN[k].maKv, name,
  from: "dispo", topic: "allgemein", text: TEXT, ts: "2026-11-21T02:00:00.000Z", rd: true, rm: false })); };
/** Le geste de l'écran, mot pour mot (UnbestaetigtBoard.jsx l.340), dans la session de l'Einsatzleitung. */
const relance = async (add) => { const B = await sitzung("B"); return im(B, async () => {
  B.V.setVerlaufAkteur({ art: "dispo", name: "Bank-Leitung", rolle: "disposition", drole: "einsatzleiter" });
  const msgs = (await B.S.sGet("state:msgs", [])) || [];
  // le setter de l'app, réduit à son contrat : la fonction est jouée sur la liste relue, le verdict revient
  const setMsgs = async (v) => { const neu = typeof v === "function" ? v((await B.S.sGet("state:msgs", [])) || []) : v; await B.S.sSet("state:msgs", neu); return true; };
  const an = B.F.erinnernGlockeAn();
  const abgelegt = an ? await B.F.erinnerungenAblegenMitGlocke({ add, msgs, setMsgs }) : (await setMsgs([...(msgs || []), ...add]), true);
  await schlaf(300);
  return { an, abgelegt, msgs: ((await B.S.sGet("state:msgs", [])) || []).map((m) => m.id) }; }); };
const beim = async (k) => { const M = await sitzung(k); const wer = { art: "ma", id: KONTEN[k].maKv, kontoId: KONTEN[k].id };
  return (await im(M, () => M.R.list(wer))).filter((n) => n.typ === "mitteilung"); };
const zeilen = async () => (await G.reihe(() => G.db.query("select quelle_id, an, gelesen_am from public.notifications where quelle_id like 'mitteilung:%' order by quelle_id"))).rows;
const leer = () => G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'mitteilung:%'"));

describe("NUIT 21.11 · Unbestätigte erinnern, chemin TABLES — la cloche de la relance chez le Mitarbeiter", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it.each([["absente", false], ["« aus »", "aus"], ["« ein »", "ein"]])("TÉMOIN clé %s : les Mitteilungen sont écrites, AUCUNE cloche", async (_n, wert) => {
    await leer(); await karte(wert);
    const add = lot(); const r = await relance(add);
    expect(r.an).toBe(false); expect(r.abgelegt).toBe(true);
    expect(r.msgs).toEqual(expect.arrayContaining(add.map((m) => m.id)));
    expect(await zeilen()).toHaveLength(0);
    expect(await beim("A")).toHaveLength(0);
  }, 120000);

  it("clé « an » : une cloche « Neue Mitteilung » NON LUE par destinataire, dans public.notifications, lue par SON compte", async () => {
    await leer(); await karte("an");
    const add = lot(); const r = await relance(add);
    expect(r.an).toBe(true); expect(r.abgelegt).toBe(true);
    expect(r.msgs).toEqual(expect.arrayContaining(add.map((m) => m.id)));
    const z = await zeilen();
    expect(z.map((x) => x.quelle_id)).toEqual([`mitteilung:${add[0].id}:ma:m8p-ma-1`, `mitteilung:${add[1].id}:ma:m8p-ma-2`]);
    expect(z.map((x) => x.an)).toEqual(["ma:m8p-ma-1", "ma:m8p-ma-2"]);
    expect(z.every((x) => x.gelesen_am === null)).toBe(true);
    const a = await beim("A"); const c = await beim("C");
    expect(a).toHaveLength(1); expect(c).toHaveLength(1);                       // chacun la sienne, pas celle de l'autre
    expect(a[0].id).toBe(`mitteilung:${add[0].id}:ma:m8p-ma-1`);
    expect(a[0].gelesen_am || null).toBeNull();
    expect(a[0].titel).toBe("Neue Mitteilung · Allgemein");
    expect(a[0].text).toMatch(/^Disposition: ⏰ Erinnerung · KW 48/);
  }, 120000);
});
