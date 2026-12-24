// ============================================================
//  KV-DROITS (LAUF 4, 06.11.2026) — le décor des bancs du lot : toutes les
//  migrations (moins celles du lot quand KVD_ROT=1 : le banc ROUGE), le seed,
//  les droits de PRODUCTION, les interrupteurs MA « scharf » comme la prod,
//  deux Mitarbeiter distincts et deux HOMONYMES (même nom, maId différents).
//  Recette : bancs/a9 de coord/audit-droits. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const KVD = {
  PROJ: "20261108100000_kv_droits_projektionen.sql",
  REGELN: "20261108100100_kv_droits_schreibregeln.sql",
  A11: "20261108100200_kv_droits_schreibmatrix_a11.sql",
  BALAYAGE: "20261108100300_kv_droits_balayage_lesen.sql",
};
export const ROT = process.env.KVD_ROT === "1";

const uid = (i) => `00000000-0000-4000-8000-00000611cd${String(i).padStart(2, "0")}`;
export const KONTEN = {
  anna: { sub: uid(1), maId: "anna-a", name: "Anna Arndt" },
  bert: { sub: uid(2), maId: "bert-b", name: "Bert Brandt" },
  jan1: { sub: uid(3), maId: "jan-w1", name: "Jan Weber" },
  jan2: { sub: uid(4), maId: "jan-w2", name: "Jan Weber" },
  // Profils Dispo (A11) : drole → droits de PRODUCTION (rollenrechte-produktion.json)
  kraftstoff: { sub: uid(10), drole: "kraftstoff" },
  chefin: { sub: uid(11), drole: "chefin" },
  qm: { sub: uid(12), drole: "qm" },
  lohn: { sub: uid(13), drole: "lohn" },
};

export async function weltAufbauen() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const ohne = ROT ? Object.values(KVD) : [];
  for (const f of migrationsListe()) if (!ohne.includes(f)) await (ohne.length ? spielenOhne : spielen)(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  await db.exec("update public.app_state_ma_schalter set lesen_scharf = true").catch(() => {});
  for (const [n, k] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${n}@kvd.test`]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, `${n}@kvd.test`, k.drole ? "disposition" : "mitarbeiter", k.drole || null, k.maId || null, k.name || null]);
  }
  return db;
}

/** Pose des lignes app_state sans juger (le décor). */
export async function setzen(db, werte) {
  await db.exec("set session_replication_role = replica");
  for (const [key, v] of Object.entries(werte)) {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
      [key, JSON.stringify(v)]);
  }
  await db.exec("set session_replication_role = origin");
}
export async function wert(db, key) {
  const r = await db.query("select value from public.app_state where key = $1", [key]);
  return r.rows[0] ? JSON.parse(r.rows[0].value) : undefined;
}

/** fn dans la session REST du compte (rôle authenticated, RLS active). */
export async function als(db, name, fn) {
  const k = KONTEN[name];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Le code SQLSTATE, ou "ok". */
export async function code(p) { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e).slice(0, 80); } }

/** L'écriture REST directe (upsert, compare-and-swap par la version). */
export function rest(db, key, v) {
  return code(db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
    [key, JSON.stringify(v)]));
}
/** L'écriture par la part (app_state_eigen_schreiben), comme kvEigen.js. */
export function teil(db, key, v) {
  return db.query("select public.app_state_eigen_schreiben($1, $2, null)", [key, JSON.stringify(v)]);
}
/** Ce que la session lit : la ligne REST (null si cachée) et la part. */
export async function lesen(db, key) {
  const r = await db.query("select value from public.app_state where key = $1", [key]);
  const p = await db.query("select public.app_state_eigen_lesen($1) as v", [key]);
  const t = p.rows[0].v;
  return { zeile: r.rows[0] ? JSON.parse(r.rows[0].value) : null, teil: t && typeof t.value === "string" ? JSON.parse(t.value) : null };
}

/** Le geste du client (src/lib/kvEigen.js) : il lit la ligne si la RLS la montre, sinon sa part ;
 *  il écrit sur ce qu'il a lu — la ligne (upsert REST), ou la part (app_state_eigen_schreiben). */
export async function aendern(db, key, fn) {
  const s = await lesen(db, key);
  if (s.zeile !== null || s.teil === null) return rest(db, key, fn(s.zeile));
  return code(teil(db, key, fn(s.teil)));
}
