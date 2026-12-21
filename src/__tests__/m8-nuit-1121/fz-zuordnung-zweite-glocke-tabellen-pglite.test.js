// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, condition de M6) — LA DEUXIÈME ATTRIBUTION DU
//  MÊME VÉHICULE AU MÊME MITARBEITER, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (fz-zuordnung-zweite-glocke.test.js) joue le backend KV. La
//  production lit et écrit la cloche dans la table : read_from.notifications =
//  "tables", "notifications:kv" = "aus" → `glocke_senden` (20261107170000) fait
//  foi. Ce banc joue TOUTES les migrations (PGlite) et le client réel :
//    – le bureau (compte Dispo) : fuhrparkRepository.zuordnen → meldeZuordnung
//      → notificationsRepository.sende → rpc glocke_senden ;
//    – le Mitarbeiter (son compte) : list et markGelesen (glocke_lesestand).
//  Deux barrières gardaient la réémission LUE : le mémo d'envoi de la session
//  (`schonGesendet`) et, au serveur, le « on conflict … where … is distinct
//  from » de glocke_senden (même id, même texte, mêmes `daten` → rien n'est
//  écrit). Chaque acte est donc joué dans une session NEUVE du bureau (graphe
//  de modules rechargé) : c'est le serveur seul qui juge.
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
  B: { id: "00000000-0000-4000-8000-0000f2a00001", email: "buero@m8n.test", role: "disposition", drole: "master" },
  A: { id: "00000000-0000-4000-8000-0000f2a00003", email: "ma@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-1", maUuid: "00000000-0000-4000-8000-0000f2a0f001" },
};
const WER_A = { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id };
const FZ = "F-POOL";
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
    const F = await import("../../modules/fuhrpark/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

const ETAT = () => ({
  fahrzeuge: [{ id: FZ, kennzeichen: "B-PL 1", name: "Pool-Caddy", typ: "auto", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2030-01-01" }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { [KONTEN.A.maKv]: { nummer: "BANK-1", klasse: "B", gueltigBis: "2031-01-01", geprueftAm: "2026-11-01", geprueftVon: "Bank" } },
  dokumente: [], fahrzeugAnfragen: [], protokolle: [],
});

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

/** Un monde propre : le véhicule au pool, aucune cloche. */
async function neu() {
  await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'fz-%'"));
  const B = await sitzung("B");
  await im(B, () => B.S.sSet(B.F.FUHRPARK_KEY, ETAT()));
}
// chaque acte du bureau dans une session NEUVE : le mémo d'envoi du client est hors jeu
const geben = async () => { const B = await sitzung("B"); return im(B, () => B.F.fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: KONTEN.A.maKv, mitarbeiterName: "Max Probe", akteur: "Fuhrpark-Bank" })); };
const nehmen = async () => { const B = await sitzung("B"); return im(B, () => B.F.fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: null, akteur: "Fuhrpark-Bank" })); };
// le Mitarbeiter, dans SA session : sa cloche comme l'écran la lit, et « gelesen » par sa porte
const glocken = async () => { const A = await sitzung("A"); return (await im(A, () => A.R.list(WER_A))).filter((n) => /^fz-(zuordnung|entzug):/.test(String(n.id))); };
const ungelesen = async (typ) => (await glocken()).filter((n) => n.typ === typ && !n.gelesen_am);
const juengste = async () => (await glocken()).slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0].typ;
const allesLesen = async () => { const A = await sitzung("A"); await im(A, async () => { for (const n of await A.R.list(WER_A)) if (/^fz-/.test(String(n.id)) && !n.gelesen_am) await A.R.markGelesen(WER_A, n.id); }); };
const zeilen = async () => (await G.reihe(() => G.db.query("select quelle_id from public.notifications where quelle_id like 'fz-%' order by quelle_id"))).rows.map((z) => z.quelle_id);

describe("NUIT 21.11 · Fuhrpark, chemin TABLES (glocke_senden) — une attribution répétée sonne de nouveau", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("témoin : la première attribution et le premier retrait sonnent, par la table", async () => {
    await neu();
    await geben();
    expect(await ungelesen("fahrzeug_zugeordnet")).toHaveLength(1);
    await allesLesen();
    expect(await ungelesen("fahrzeug_zugeordnet")).toHaveLength(0);
    await nehmen();
    expect(await ungelesen("fahrzeug_entzogen")).toHaveLength(1);
    expect(await zeilen()).toEqual([`fz-entzug:${FZ}:${KONTEN.A.maKv}`, `fz-zuordnung:${FZ}:${KONTEN.A.maKv}`]);
  }, 120000);

  it("le véhicule redonné au même Mitarbeiter : la cloche de l'attribution est NON LUE, la plus récente", async () => {
    await neu();
    await geben(); await allesLesen();
    await nehmen(); await allesLesen(); await schlaf(5);
    await geben();
    expect(await ungelesen("fahrzeug_zugeordnet")).toHaveLength(1);
    expect(await juengste()).toBe("fahrzeug_zugeordnet");   // la dernière cloche dit l'état vrai
  }, 120000);

  it("retrait puis ré-attribution puis retrait : les deux sonnent de nouveau", async () => {
    await neu();
    await geben(); await allesLesen();
    await nehmen(); await allesLesen();
    await geben();
    expect(await ungelesen("fahrzeug_zugeordnet")).toHaveLength(1);
    await allesLesen(); await schlaf(5);
    await nehmen();
    expect(await ungelesen("fahrzeug_entzogen")).toHaveLength(1);
    expect(await juengste()).toBe("fahrzeug_entzogen");
    expect(await zeilen()).toHaveLength(2);   // toujours UNE ligne par id : la cloche repart, elle ne se double pas
  }, 120000);
});
