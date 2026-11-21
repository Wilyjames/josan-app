// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — KRAFTSTOFF : ks-pruefung-revision ET
//  ks-tankbeleg-zurueck RÉÉMISES, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (ks-glocke-wieder.test.js) joue le backend KV. La production écrit la cloche dans la table :
//  `glocke_senden` (20261107170000) — même id, même titre, même texte, mêmes `daten` → rien n'est écrit, la
//  cloche reste LUE. Ce banc joue TOUTES les migrations (PGlite), la RLS par compte et le client réel :
//  le Kraftstoff-Manager (compte Dispo, profil kraftstoff) rouvre une Prüfung / restaure un Tankbeleg ; le
//  Mitarbeiter et un SECOND Kraftstoff-Manager lisent leur cloche et la marquent lue par leur porte.
//  Chaque geste part d'une session NEUVE (aucun mémo d'envoi) : c'est le serveur seul qui juge.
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
  L: { id: "00000000-0000-4000-8000-0000f3a00005", email: "kraftstoff2@m8n.test", role: "disposition", drole: "kraftstoff" },
};
const WER = { K: { art: "dispo", drole: "kraftstoff", kontoId: KONTEN.K.id }, L: { art: "dispo", drole: "kraftstoff", kontoId: KONTEN.L.id }, A: { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id } };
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
  anfragen: [{ id: "a1", maId: KONTEN.A.maKv, name: "Max Probe", status: "abgeschlossen", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: TX, anfrageId: "a1", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [
    { id: "b1", transaktionId: TX, status: "geprueft", belegBetrag: 40, geprueftVon: "Kraftstoff-Bank", geprueftAm: "2026-11-20T09:00:00.000Z", datum: "2026-11-20", createdAt: "2026-11-20T08:30:00.000Z" },
    { id: "b2", status: "eingereicht", belegBetrag: 25, datum: "2026-11-19", createdAt: "2026-11-19T10:00:00.000Z", quelle: "postfach", geloescht: true, deletedAt: "2026-11-20T10:00:00.000Z", geloeschtVon: "Kraftstoff-Bank" },
  ],
  bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});
// le décor s'écrit en SERVICE (sans session)
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });
const weltLesen = async () => JSON.parse((await alsDienst(`select value from public.app_state where key = 'state:fuelreq'`)).rows[0].value);
const weltSetzen = (W) => alsDienst(`insert into public.app_state (key, value) values ('state:fuelreq', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(W)]);
const belegSetzen = async (id, mehr) => { const W = await weltLesen(); await weltSetzen({ ...W, belege: W.belege.map((b) => (b.id === id ? { ...b, ...mehr } : b)) }); };
async function neu() {
  await weltSetzen(WELT());
  await alsDienst("delete from public.notifications where quelle_id like 'ks-%'");
}
const tun = async (fn) => { const D = await sitzung("K"); return im(D, () => fn(D.F.kraftstoffRepository).then(() => "ok", (e) => String((e && e.message) || e))); };
const glocke = async (r, id) => { const D = await sitzung(r); return (await im(D, () => D.R.list(WER[r]))).find((n) => n.id === id) || null; };
const lesen = async (r, id) => { const D = await sitzung(r); await im(D, () => D.R.markGelesen(WER[r], id)); };
const ICH = { bearbeiter: "Kraftstoff-Bank", rolle: "kraftstoff" };
const REVISION = "ks-pruefung-revision:b1", ZURUECK = "ks-tankbeleg-zurueck:b2";

describe("NUIT 21.11 · Kraftstoff, chemin TABLES (glocke_senden) — la seconde réouverture et la seconde restauration re-sonnent", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const K = await sitzung("K");
    expect(await im(K, () => K.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(K, () => K.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("témoin : la première réouverture de la Prüfung sonne chez le Mitarbeiter, par la table", async () => {
    await neu();
    expect(await tun((R) => R.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...ICH }))).toBe("ok");
    expect((await weltLesen()).belege[0].status).toBe("eingereicht");
    const g = await glocke("A", REVISION);
    expect(g.titel).toBe("Dein Tankbeleg wird erneut geprüft");
    expect(g.gelesen_am).toBeFalsy();
  }, 120000);

  it("rouverte, refermée, rouverte avec le MÊME motif : le Mitarbeiter a une cloche NON LUE", async () => {
    await neu();
    expect(await tun((R) => R.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...ICH }))).toBe("ok");
    await lesen("A", REVISION);
    expect((await glocke("A", REVISION)).gelesen_am).toBeTruthy();
    await belegSetzen("b1", { status: "geprueft", geprueftVon: "Kraftstoff-Bank" }); await schlaf(5);
    expect(await tun((R) => R.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...ICH }))).toBe("ok");
    expect((await weltLesen()).belege[0].revisionen).toHaveLength(2);
    expect((await glocke("A", REVISION)).gelesen_am).toBeFalsy();
  }, 120000);

  it("témoin : la première restauration sonne chez l'autre Kraftstoff-Manager", async () => {
    await neu();
    expect(await tun((R) => R.tankbelegWiederherstellen({ belegId: "b2", grund: "Irrtum", ...ICH }))).toBe("ok");
    const g = await glocke("L", ZURUECK);
    expect(g.titel).toBe("Tankbeleg wiederhergestellt");
    expect(g.gelesen_am).toBeFalsy();
  }, 120000);

  it("restauré, re-supprimé, re-restauré avec le MÊME motif : l'autre Kraftstoff-Manager a une cloche NON LUE", async () => {
    await neu();
    expect(await tun((R) => R.tankbelegWiederherstellen({ belegId: "b2", grund: "Irrtum", ...ICH }))).toBe("ok");
    await lesen("L", ZURUECK);
    expect((await glocke("L", ZURUECK)).gelesen_am).toBeTruthy();
    await belegSetzen("b2", { geloescht: true, deletedAt: new Date().toISOString() }); await schlaf(5);
    expect(await tun((R) => R.tankbelegWiederherstellen({ belegId: "b2", grund: "Irrtum", ...ICH }))).toBe("ok");
    expect((await weltLesen()).belege[1].geloescht).toBe(false);
    expect((await glocke("L", ZURUECK)).gelesen_am).toBeFalsy();
  }, 120000);
});
