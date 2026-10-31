// ============================================================
//  K1-UMZUG-U3 (31.10.2026) — ZWEI GERÄTE GEGEN DEN KERN (PGlite).
//  Gemeinsamer Aufbau der Bänke des Loses U3 (lohnsaetze, kaskade_journal,
//  plan:praesenz, notifv2), nach dem Muster der KERN-Bank
//  (__tests__/umzug/kern-schreib-zeile-pglite.test.js) : zwei Geräte = zwei
//  Modulgraphen (vi.resetModules), `window.storage` mit der CAS-Mechanik von
//  supabase.js. ANDERS als dort : jede Anfrage läuft als `authenticated` mit
//  dem Konto des Geräts (RLS und Wachen von app_state gelten), in einer
//  eigenen Transaktion (keine Vermischung zweier Geräte auf der Verbindung).
//  Die Test-Datei setzt selbst :
//    vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
//  Alle Daten erfunden.
// ============================================================
import { vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const KONTO = {
  A: "00000000-0000-4000-8000-000000003a01",
  B: "00000000-0000-4000-8000-000000003b02",
  MA: "00000000-0000-4000-8000-000000003c03",
};
// EIN Zustand für alle Modulgraphen : vi.resetModules lädt diese Datei im Mock von supabase.js neu.
export const H = globalThis.__U3_ZWEI_GERAETE || (globalThis.__U3_ZWEI_GERAETE = { db: null, mess: null, antworten: [], netzAus: false, familie: () => false, als: new AsyncLocalStorage() });
const als = H.als;
const fallbackLs = new Map();
const lsMap = () => (als.getStore() && als.getStore().ls) || fallbackLs;
const lsProxy = {
  getItem: (k) => (lsMap().has(k) ? lsMap().get(k) : null),
  setItem: (k, v) => { lsMap().set(k, String(v)); },
  removeItem: (k) => { lsMap().delete(k); },
  key: (i) => [...lsMap().keys()][i] ?? null,
  get length() { return lsMap().size; },
  clear: () => lsMap().clear(),
};
let saat = 11;
const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
export const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));
const latenz = () => schlafen(2 + zufall() * 8);
export { zufall, kontoJetzt };

/** Als Superuser (Aufbau, Messung). */
export const q = async (sql, p) => (await H.db.query(sql, p)).rows;
/** Als `authenticated` mit dem Konto des aktuellen Geräts, in EINER Transaktion. */
export async function alsKonto(sub, sql, p) {
  return H.db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await tx.exec("set local role authenticated");
    return (await tx.query(sql, p)).rows;
  });
}
const kontoJetzt = () => (als.getStore() && als.getStore().sub) || KONTO.A;

export const messNeu = () => ({ setFamilie: 0, kollisionFamilie: 0, setAndere: {}, kollisionAndere: 0, rpc: 0 });

const speicher = {
  async get(key) {
    await latenz();
    const r = (await alsKonto(kontoJetzt(), "select value, version, updated_at from public.app_state where key = $1", [key]))[0];
    return r ? { value: r.value, version: r.version, updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null } : null;
  },
  async getPraefix(p) {
    await latenz();
    const zeilen = await alsKonto(kontoJetzt(), "select key, value, version from public.app_state where starts_with(key, $1) order by key", [p]);
    return { zeilen, abgeschnitten: false };
  },
  async set(key, value, erw) {
    await latenz();
    if (H.netzAus) throw new TypeError("Failed to fetch");
    const sub = kontoJetzt();
    if (H.familie(key)) H.mess.setFamilie++; else H.mess.setAndere[key] = (H.mess.setAndere[key] || 0) + 1;
    const kollision = async () => {
      if (H.familie(key)) H.mess.kollisionFamilie++; else H.mess.kollisionAndere++;
      const z = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
      const k = new Error("Kollision: " + key); k.kollision = true;
      k.serverStand = z ? { value: z.value, version: z.version, updated_at: z.updated_at ? new Date(z.updated_at).toISOString() : null } : null;
      throw k;
    };
    if (erw && erw.da && erw.v != null) {
      const r = await alsKonto(sub, "update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version", [key, value, erw.v]);
      if (!r.length) return kollision();
      return { version: r[0].version };
    }
    if (erw && erw.da === false) {
      const r = await alsKonto(sub, "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing returning version", [key, value]);
      if (!r.length) return kollision();
      return { version: r[0].version };
    }
    const r = await alsKonto(sub, `insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now() returning version`, [key, value]);
    return { version: r[0].version };
  },
  subscribe() { return () => {}; },
  alsTeilGelesen(key) { return !!(H.teil && H.teil.has(key)); },   // Bank : dieser Browser liest den Schlüssel « en part » (MA, Eigen-Weg)
};

const fakeSupabase = {
  async rpc(name, args) {
    await latenz();
    if (H.netzAus) return { data: null, error: { message: "Failed to fetch", code: "" } };
    try {
      if (name === "kv_zeilen_setzen") {
        H.mess.rpc++;
        if (typeof H.vorRpc === "function") await H.vorRpc(args, H.mess.rpc);   // Bank : ein anderes Gerät schreibt genau JETZT
        const r = await alsKonto(kontoJetzt(), "select public.kv_zeilen_setzen($1, $2::jsonb, $3::jsonb) r", [args.p_key, JSON.stringify(args.p_aenderungen), args.p_entfernen ? JSON.stringify(args.p_entfernen) : null]);
        H.antworten.push(r[0].r);
        return { data: r[0].r, error: null };
      }
      if (name === "lohnsatz_schreiben") {
        H.mess.saetze = (H.mess.saetze || 0) + 1;
        const r = await alsKonto(kontoJetzt(), "select public.lohnsatz_schreiben($1::jsonb) r", [JSON.stringify(args.p_liste)]);
        return { data: r[0].r, error: null };
      }
      if (name === "lohnsaetze_zeile_setzen") {
        H.mess.rpc++; H.mess.mitSaetzen = (H.mess.mitSaetzen || 0) + 1;
        if (typeof H.vorRpc === "function") await H.vorRpc(args, H.mess.rpc);
        const r = await alsKonto(kontoJetzt(), "select public.lohnsaetze_zeile_setzen($1::jsonb, $2::jsonb, $3::jsonb) r",
          [JSON.stringify(args.p_liste || []), JSON.stringify(args.p_aenderungen), args.p_entfernen ? JSON.stringify(args.p_entfernen) : null]);
        H.antworten.push(r[0].r);
        return { data: r[0].r, error: null };
      }
      if (name === "glocke_senden") {
        const r = await alsKonto(kontoJetzt(), "select public.glocke_senden($1::jsonb) r", [JSON.stringify(args.p_liste)]);
        return { data: r[0].r, error: null };
      }
      if (name === "glocke_zurueckziehen") {
        const r = await alsKonto(kontoJetzt(), "select public.glocke_zurueckziehen($1::text[]) r", [args.p_ids]);
        return { data: r[0].r, error: null };
      }
      return { data: null, error: { message: "rpc " + name + " nicht nachgebildet", code: "PGRST202" } };
    } catch (e) { return { data: null, error: { message: String(e.message || e), code: e.code || "" } }; }
  },
  from() { throw new Error("Bank : REST-Tabellen nicht nachgebildet"); },
  channel() { return { on() { return this; }, subscribe() { return this; } }; },
  removeChannel() {},
  auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
};
export const supabaseMock = () => ({ supabase: fakeSupabase, SUPABASE_SPEICHER: null });

/** PGlite mit allen Migrationen, drei Konten (zwei master, ein Mitarbeiter). */
export async function aufbauen({ spiegel = {} } = {}) {
  H.db = new PGlite({ extensions: { pgcrypto } });
  await H.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(H.db, f);
  await H.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(H.db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Probe Person', 'u3-ma')`);
  for (const [id, mail] of [[KONTO.A, "a@u3.test"], [KONTO.B, "b@u3.test"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'disposition', 'master', 'Probe Dispo')", [id, mail]);
  }
  await q("insert into auth.users (id, email) values ($1, 'ma@u3.test')", [KONTO.MA]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@u3.test', 'mitarbeiter', 'u3-ma', 'Probe Person')", [KONTO.MA]);
  if (Object.keys(spiegel).length) await q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(spiegel)]);
  vi.stubGlobal("localStorage", lsProxy);
  vi.stubGlobal("window", { storage: speicher, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" } });
  vi.stubGlobal("navigator", { onLine: true });
}
export async function abbauen() { vi.unstubAllGlobals(); if (H.db) await H.db.close(); }

export async function serverKarte(karte) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte || {})]);
}

/** Ein Gerät : eigener Modulgraph, eigenes localStorage, eigenes Konto.
 *  `laden(imp)` importiert das Modul, das die Domäne anmeldet (der Weg der App). */
export async function geraet(d, karte, { sub = d === 0 ? KONTO.A : KONTO.B, laden, lesen = [] } = {}) {
  const ctx = { ls: new Map(), sub };
  return als.run(ctx, async () => {
    vi.resetModules();
    const B = await import("../../data/backendFlag.js");
    B._readFromFuerBank(karte);
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    const Z = await import("../../lib/schreibZeile.js").catch(() => null);   // vorher (Basis) : kein Kern
    const M = laden ? await laden().catch((e) => { console.warn("[U3] Modul nicht ladbar : " + e.message); return null; }) : null;
    for (const [k, fb] of lesen) await S.sGet(k, fb);
    return { S, B, Z, M, ctx, d, sub, fehler: [], kollisionen: 0 };
  });
}
export const imGeraet = (g, fn) => als.run(g.ctx, fn);
export const serverWert = async (k) => {
  const r = (await q("select value from public.app_state where key = $1", [k]))[0];
  return r ? JSON.parse(r.value) : undefined;
};
export const serverZeile = async (k) => (await q("select value, version from public.app_state where key = $1", [k]))[0];
export async function nachklingen(geraete) {
  for (let r = 0; r < 3; r++) await Promise.all(geraete.map((g) => imGeraet(g, async () => { try { await g.S.ausstandSenden(); } catch { /* */ } })));
}
/** Eine Geste wie die App : lesen, ändern, schreiben ; bei Kollision neu lesen und neu spielen. */
export async function geste(g, key, fb, wandeln, versuche = 6) {
  for (let v = 0; v < versuche; v++) {
    const alt = await g.S.sGet(key, fb);
    try { await g.S.sSet(key, wandeln(alt)); return "ok"; }
    catch (e) { if (!e || !e.kollision) throw e; g.kollisionen++; g.letzterKonflikt = e.zeilenKonflikt || null; }
  }
  g.fehler.push("aufgegeben " + key);
  return "aufgegeben";
}
/** Den Kern einmal als Superuser rufen (z. B. AUS-Antwort prüfen). */
export async function kernRoh(sub, key, aenderungen) {
  try { return (await alsKonto(sub, "select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify(aenderungen)]))[0].r; }
  catch (e) { return { fehler: e.code || String(e.message || e) }; }
}
