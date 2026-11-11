// ============================================================
//  K1-UMZUG-D5 — gemeinsame Bühne der Bänke D5 (nach umzug-u2/_zwei-geraete.js) :
//  PGlite, alle Migrationen, Spiegel der sechs Domänen an, supabase.js +
//  storage.js echt (Gerät A, Konto master). Gerät B = zweites master-Konto,
//  das zwischen Lesen und Schreiben von A den ganzen Wert mit dem CAS von
//  heute schreibt. M = ein Mitarbeiter-Konto (Rechte-Probe).
//  Schalter : read_from["schreib_zeile.<d>"] = "ein" (KERN U1).
//  DATEN ERFUNDEN.
// ============================================================
import fs from "node:fs";
import { vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

export const A = "00000000-0000-4000-8000-0000000a0d51";
export const B = "00000000-0000-4000-8000-0000000b0d52";
export const M = "00000000-0000-4000-8000-0000000c0d53";
export const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; export const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
export const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
export const als = async (sub, text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); }
};
export const zeile = async (k) => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
/** Gerät B schreibt den ganzen Wert auf der Version, die es gerade liest (CAS von heute). */
export const bSchreibt = async (key, wert) => {
  const { v } = await zeile(key);
  return als(B, "update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning key", [JSON.stringify(wert), key, v]);
};
export const ganz = (key) => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && (!key || !p.key || p.key === key));
export const nachweis = (e) => (e ? String(e.message || e) : null);
export const DOMAENEN = ["stammdaten", "verwaltung", "verwaltung_dokumente", "personalakte", "qualis", "fuhrpark", "dispoprofile"];

/** Nur die Datenbank (SQL-Bänke) : alle Migrationen, Konten A/B/M, Spiegel an, Startwerte. */
export async function datenbank({ werte = {}, ohne = null } = {}) {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  const liste = migrationsListe();
  const zurueck = [].concat(ohne || []);
  const vorher = liste.filter((f) => !zurueck.includes(f));
  for (const f of vorher) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const nach = async () => { for (const f of liste.filter((x) => !vorher.includes(x))) await spielen(G.db, f); };
  for (const [id, m] of [[A, "a@d5.test"], [B, "b@d5.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh("insert into auth.users (id, email) values ($1, 'm@d5.test')", [M]);
  await roh("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'm@d5.test', 'mitarbeiter', 'mitarbeiter', 'ma-1')", [M]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(Object.fromEntries(DOMAENEN.map((d) => [d, "an"])))]);
  for (const [k, w] of Object.entries(werte)) {
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(w)]);
  }
  for (const d of DOMAENEN.filter((x) => x !== "verwaltung_dokumente")) await roh("select public.kv_spiegel_angleichen($1, true)", [d]);
  return { nach };
}

/** Bühne mit Browser A (supabase.js + storage.js echt). */
export async function buehne({ werte }) {
  await datenbank({ werte });
  await roh("update public.kv_lese_quellen set quittiert_am = now()");
  G.sub = A;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js");
  const D5 = await import("../../lib/umzug/d5Zeilen.js");   // meldet die sechs Domänen beim KERN an (wie main.jsx)
  const flag = await import("../../data/backendFlag.js");
  S.setDemo(false);
  await ruhe();
  /** Schalter `schreib_zeile.<domaene>` (Server UND Karte dieses Browsers). */
  const schalter = async (domaene, an) => {
    await admin(an
      ? `insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`
      : "delete from public.app_config where key = 'read_from'", an ? [JSON.stringify({ ["schreib_zeile." + domaene]: "ein" })] : undefined);
    flag._readFromFuerBank(an ? { ["schreib_zeile." + domaene]: "ein" } : null);
  };
  /** Startwert setzen, Schalter, und A liest frisch. */
  const start = async (key, domaene, an, wert) => {
    await schalter(domaene, an);
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
    S._resetFuerTests && S._resetFuerTests();
    return S.sGet(key, null, { frisch: true });
  };
  return { S, D5, flag, schalter, start };
}
export async function abbau() { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); }
