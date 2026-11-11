// ============================================================
//  K1-UMZUG-D7 — Bühne der Bänke Anträge/LN/Lohn (übernommen aus
//  K1-UMZUG-U2 _zwei-geraete.js, Schalter nach Koordinator :
//  read_from["schreib_zeile.<d>"] = "ein", KERN K1-UMZUG-U1) :
//  PGlite, alle Migrationen, Spiegel der Domäne an, supabase.js + storage.js
//  echt (Gerät A), Gerät B = ein zweites Konto, das zwischen Lesen und
//  Schreiben von A den ganzen Wert mit dem CAS von heute schreibt.
//  Gefragt wird nur das VERHALTEN, nicht der Name der Tür des Kerns.
//  DATEN ERFUNDEN.
// ============================================================
import fs from "node:fs";
import { vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

export const A = "00000000-0000-4000-8000-0000000a2201";
export const B = "00000000-0000-4000-8000-0000000b2202";
export const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; export const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
export const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
export const alsB = async (text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: B, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); }
};
export const zeile = async (k) => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
/** Gerät B schreibt den ganzen Wert auf der Version, die es gerade liest (CAS von heute). */
export const bSchreibt = async (key, wert) => {
  const { v } = await zeile(key);
  return alsB("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning key", [JSON.stringify(wert), key, v]);
};
export const ganz = (key) => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && (!key || !p.key || p.key === key));
export const nachweis = (e) => (e ? String(e.message || e) : null);

/** Bühne : Konten A und B (master), Spiegel `domaenen` an, Startwerte, Browser von A. */
export async function buehne({ domaenen, werte, vorher = null, nachher = null, letzte = null }) {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  // `letzte` : diese Migration(en) zuletzt, in dieser Reihenfolge, davor `vorher(db)` (Rechte-Abdruck vor dem Los)
  const zuletzt = [].concat(letzte || []);
  const liste = migrationsListe();
  for (const f of liste) if (!zuletzt.includes(f)) await spielen(G.db, f);
  if (zuletzt.length) { if (vorher) await vorher(G.db); for (const f of zuletzt) await spielen(G.db, f); if (nachher) await nachher(G.db); }
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, m] of [[A, "a@d7.test"], [B, "b@d7.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(Object.fromEntries(domaenen.map((d) => [d, "an"])))]);
  for (const [k, w] of Object.entries(werte)) {
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(w)]);
  }
  for (const d of domaenen) await roh("select public.kv_spiegel_angleichen($1, true)", [d]);
  await roh("update public.kv_lese_quellen set quittiert_am = now() where domaene = any($1)", [domaenen]);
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
  const flag = await import("../../data/backendFlag.js");
  await import("../../lib/umzug/d7Zeilen.js");   // die Anmeldung der D7-Domänen beim KERN (wie main.jsx)
  S.setDemo(false);
  await ruhe();
  /** Schalter `schreib_zeile.<domaene>` (Server UND Karte dieses Browsers) ; der Kern darf ihn umbenennen. */
  const schalter = async (domaene, an) => {
    const karte = an ? { ["schreib_zeile." + domaene]: "ein" } : {};
    await admin(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
       on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
    flag._readFromFuerBank(an ? karte : null);
  };
  /** Startwert setzen, Schalter, und A liest frisch. */
  const start = async (key, domaene, an, wert) => {
    await schalter(domaene, an);
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
    S._resetFuerTests && S._resetFuerTests();
    return S.sGet(key, null, { frisch: true });
  };
  return { S, flag, schalter, start };
}
export async function abbau() { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); }
