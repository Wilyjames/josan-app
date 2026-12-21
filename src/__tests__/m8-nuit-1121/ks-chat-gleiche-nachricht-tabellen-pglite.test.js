// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, condition de M6) — KRAFTSTOFF-CHAT : LE MÊME
//  MOT ÉCRIT DEUX FOIS DANS LE FIL D'UN TANKBELEG, SUR LE CHEMIN TABLES (celui
//  de la prod).
//
//  Le banc voisin (ks-chat-gleiche-nachricht.test.js) joue le backend KV. La
//  production lit et écrit la cloche dans la table : read_from.notifications =
//  "tables", "notifications:kv" = "aus" → `glocke_senden` (20261107170000) fait
//  foi. Ce banc joue TOUTES les migrations (PGlite) et le client réel :
//    – le Kraftstoff-Manager (compte Dispo, profil kraftstoff) et le Mitarbeiter
//      (son compte) : kraftstoffRepository.chatSenden → melde →
//      notificationsRepository.sende → rpc glocke_senden ;
//    – chacun lit sa cloche (list) et la marque lue par sa porte (glocke_lesestand).
//  Deux barrières gardaient la réémission LUE : le mémo d'envoi de la session
//  (`schonGesendet`) et, au serveur, le « on conflict … where … is distinct
//  from » de glocke_senden (même id, même texte, mêmes `daten` → rien n'est
//  écrit). Chaque message part donc d'une session NEUVE (graphe de modules
//  rechargé) : c'est le serveur seul qui juge.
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
  K: { id: "00000000-0000-4000-8000-0000f3a00001", email: "kraftstoff@m8n.test", role: "disposition", drole: "kraftstoff" },
  A: { id: "00000000-0000-4000-8000-0000f3a00003", email: "ma@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-1", maUuid: "00000000-0000-4000-8000-0000f3a0f001" },
};
const WER = { K: { art: "dispo", drole: "kraftstoff", kontoId: KONTEN.K.id }, A: { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id } };
const TX = "tx1";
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
    const F = await import("../../modules/kraftstoff/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F };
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
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.K.id; }, set: () => {} });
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

const WELT = () => ({
  anfragen: [{ id: "a1", maId: KONTEN.A.maKv, name: "Max Probe", status: "genehmigt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: TX, anfrageId: "a1", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});

/** Un monde propre : la transaction sans fil, aucune cloche. */
async function neu() {
  await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'ks-chat%'"));
  const K = await sitzung("K");
  await im(K, () => K.S.sSet(K.F.FUELREQ_KEY, WELT()));
}
// chaque message dans une session NEUVE de son auteur : le mémo d'envoi du client est hors jeu
const schreiben = async (r, text) => { const D = await sitzung(r); return im(D, () => D.F.kraftstoffRepository.chatSenden({ transaktionId: TX, von: r === "A" ? "ma" : "kraftstoff", name: r === "A" ? "Max Probe" : "Kraftstoff-Bank", text })); };
const glocke = async (r, id) => { const D = await sitzung(r); return (await im(D, () => D.R.list(WER[r]))).find((n) => n.id === id) || null; };
const lesen = async (r, id) => { const D = await sitzung(r); await im(D, () => D.R.markGelesen(WER[r], id)); };
const faden = async () => { const K = await sitzung("K"); return ((await im(K, () => K.S.sGet(K.F.FUELREQ_KEY, null))) || {}).chats || []; };
const AN_MA = "ks-chat:" + TX, AN_BUERO = "ks-chat-ma:" + TX;

describe("NUIT 21.11 · Kraftstoff-Chat, chemin TABLES (glocke_senden) — chaque message sonne, même répété mot pour mot", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const K = await sitzung("K");
    expect(await im(K, () => K.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(K, () => K.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("témoin : deux messages DIFFÉRENTS du Manager sonnent deux fois chez le Mitarbeiter, par la table", async () => {
    await neu();
    await schreiben("K", "Der Betrag stimmt nicht.");
    expect((await glocke("A", AN_MA)).gelesen_am).toBeFalsy();
    await lesen("A", AN_MA);
    expect((await glocke("A", AN_MA)).gelesen_am).toBeTruthy();
    await schreiben("K", "Bitte Beleg neu fotografieren.");
    expect((await glocke("A", AN_MA)).gelesen_am).toBeFalsy();
  }, 120000);

  it("le Manager relance avec le MÊME texte : le Mitarbeiter a une cloche NON LUE", async () => {
    await neu();
    await schreiben("K", "Bitte Beleg neu fotografieren.");
    await lesen("A", AN_MA); await schlaf(5);
    await schreiben("K", "Bitte Beleg neu fotografieren.");
    expect(await faden()).toHaveLength(2);   // les deux messages sont au fil
    expect((await glocke("A", AN_MA)).gelesen_am).toBeFalsy();
  }, 120000);

  it("le Mitarbeiter répond deux fois « Ja » : le Manager a une cloche NON LUE", async () => {
    await neu();
    await schreiben("A", "Ja");
    expect((await glocke("K", AN_BUERO)).gelesen_am).toBeFalsy();
    await lesen("K", AN_BUERO);
    expect((await glocke("K", AN_BUERO)).gelesen_am).toBeTruthy();
    await schlaf(5);
    await schreiben("A", "Ja");
    expect(await faden()).toHaveLength(2);
    expect((await glocke("K", AN_BUERO)).gelesen_am).toBeFalsy();
  }, 120000);
});
