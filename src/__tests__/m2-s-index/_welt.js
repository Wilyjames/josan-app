// ============================================================
//  M2.s-index (11.11.2026) — LE MONDE DES BANCS « requêtes lentes ».
//
//  Une base PGlite avec TOUTES les migrations du dépôt SAUF celles de la
//  plage de M2.s-index (20261111425000–425999) : c'est l'état « avant ».
//  Chaque banc mesure l'avant (rouge : Seq Scan, n appels par ligne), joue SA
//  migration, mesure l'après (vert : Index Scan, 1 appel), et compare les
//  résultats (parité). Rien ici ne juge une durée : seulement la forme du
//  plan, des comptes d'appels et des lignes — indépendants de la machine.
// ============================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const PLAGE = "20261111425";
export const KONTEN = Object.freeze({
  master: { id: "00000000-0000-4000-8000-0000a4250001", email: "master@s-index.test", role: "dispo", drole: "master" },
  lohn: { id: "00000000-0000-4000-8000-0000a4250002", email: "lohn@s-index.test", role: "disposition", drole: "lohn" },
  ma: { id: "00000000-0000-4000-8000-0000a4250003", email: "ma@s-index.test", role: "mitarbeiter", drole: "mitarbeiter", maId: "s-index-ma", name: "Banc S-Index" },
});

/** Les fichiers de la plage, dans l'ordre. */
export const eigeneMigrationen = () => migrationsListe().filter((f) => f.startsWith(PLAGE));

/** La base « avant » : tout le dépôt sauf la plage, seed, trois comptes. */
export async function basisOhnePlage({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!f.startsWith(PLAGE) && !ohne.some((p) => f.startsWith(p))) await spielenOhne(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [KONTEN.ma.name, KONTEN.ma.maId]);
  for (const k of Object.values(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.id, k.email, k.role, k.drole === "mitarbeiter" ? null : k.drole, k.maId || null, k.name || null]);
  }
  return db;
}

/** Joue UNE migration de la plage (par son préfixe de numéro). */
export async function anwenden(db, nummer) {
  const f = eigeneMigrationen().find((x) => x.startsWith(nummer));
  if (!f) throw new Error(`migration ${nummer} absente de la plage`);
  await spielen(db, f);
  return f;
}

/** Sous le compte `k` (claims + rôle authenticated), comme PostgREST. */
export async function als(db, k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated", email: k.email })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le plan (texte) d'une requête, sous le compte. `analyze` : avec les lignes réelles. */
export async function plan(db, k, sql, { analyze = false } = {}) {
  const lire = async () => (await db.query(`explain (${analyze ? "analyze, timing off, summary off, " : ""}costs off) ${sql}`)).rows.map((r) => r["QUERY PLAN"]).join("\n");
  return k ? als(db, k, lire) : lire();
}

/** Sans déclencheurs ni clés étrangères (jeu de masse) ; puis ANALYZE des tables nommées. */
export async function masse(db, sql, tables = []) {
  await db.exec("set session_replication_role = replica");
  try { await db.exec(sql); } finally { await db.exec("set session_replication_role = origin"); }
  for (const t of tables) await db.exec(`analyze public."${t}"`);
}

/** Gonfle une table quelconque de `n` lignes plausibles (types, enums, listes des checks). */
export async function gonfler(db, table, n, spez = {}) {
  const oid = (await db.query("select $1::regclass::oid o", ["public." + table])).rows[0].o;
  const cols = (await db.query(`select a.attname, format_type(a.atttypid, a.atttypmod) typ, a.attnotnull, a.attgenerated, a.attidentity, ty.typtype, a.atttypid,
      (select pg_get_expr(d.adbin, d.adrelid) from pg_attrdef d where d.adrelid = a.attrelid and d.adnum = a.attnum) def,
      exists(select 1 from pg_constraint c where c.conrelid = a.attrelid and c.contype = 'f' and a.attnum = any(c.conkey)) fk,
      exists(select 1 from pg_index i where i.indrelid = a.attrelid and i.indisunique and a.attnum = any(i.indkey::int2[])) uniq
    from pg_attribute a join pg_type ty on ty.oid = a.atttypid where a.attrelid = $1 and a.attnum > 0 and not a.attisdropped order by a.attnum`, [oid])).rows;
  const checks = (await db.query("select pg_get_constraintdef(oid) d from pg_constraint where conrelid = $1 and contype = 'c'", [oid])).rows.map((r) => r.d);
  const namen = [], werte = [];
  for (const c of cols) {
    if (c.attgenerated || c.attidentity === "a") continue;
    const ty = c.typ; let e = null, erlaubt = null;
    for (const d of checks) { const m = d.match(new RegExp(`\\(?\\(?${c.attname}\\)?(?:::text)? = ANY \\(\\(?ARRAY\\[([^\\]]+)\\]`)); if (m) { erlaubt = m[1].split(",").map((x) => x.trim().replace(/::[a-z_ ]+(\[\])?$/i, "")); break; } }
    if (spez[c.attname] !== undefined) e = spez[c.attname];
    else if (/\[\]$/.test(ty)) e = c.def ? null : (c.attnotnull ? `array[]::${ty}` : null);
    else if (erlaubt) e = `(array[${erlaubt.join(",")}])[1 + (i % ${erlaubt.length})]`;
    else if (c.typtype === "e") { const en = (await db.query("select enumlabel from pg_enum where enumtypid = $1 order by enumsortorder", [c.atttypid])).rows.map((r) => `'${r.enumlabel}'`); e = `((array[${en.join(",")}])[1 + (i % ${en.length})])::${ty}`; }
    else if (ty === "uuid") e = c.uniq && !c.fk ? `md5('${table}.${c.attname}.' || i)::uuid` : `md5('fk.' || (i % 50))::uuid`;
    else if (/^(text|character)/.test(ty)) e = c.uniq ? `'${c.attname}-' || i` : `'${c.attname}-' || (i % 20)`;
    else if (/^(integer|bigint|smallint)/.test(ty)) e = c.uniq ? "i + 100000" : "(i % 7)";
    else if (/^(numeric|double precision|real)/.test(ty)) e = "1 + (i % 9)";
    else if (ty === "boolean") e = c.def ? null : "(i % 2 = 0)";
    else if (ty === "date") e = c.uniq ? "date '2000-01-01' + i" : "date '2026-01-01' + (i % 300)";
    else if (/^timestamp/.test(ty)) e = "timestamptz '2026-01-01' + (i || ' minutes')::interval";
    else if (ty === "jsonb" || ty === "json") e = c.def ? null : `'{}'::${ty}`;
    if (e === null) { if (c.attnotnull && !c.def) e = "null"; else continue; }
    if (spez[c.attname] === undefined && c.def && !c.uniq && !c.fk && !erlaubt && !/^(timestamp|date|uuid)/.test(ty)) continue;
    namen.push(`"${c.attname}"`); werte.push(e);
  }
  await masse(db, `insert into public."${table}" (${namen.join(",")}) select ${werte.join(",")} from generate_series(1, ${n}) i on conflict do nothing`, [table]);
  return Number((await db.query(`select count(*) n from public."${table}"`)).rows[0].n);
}

/** Les lignes qu'un compte VOIT (ctid triés, empreinte + compte) ; `pourEcrire` : celles qu'il peut modifier (FOR UPDATE). */
export async function sichtbar(db, k, table, { pourEcrire = false } = {}) {
  return als(db, k, async () => {
    await db.exec("begin");
    try {
      const r = (await db.query(`select count(*) n, md5(coalesce(string_agg(c, ',' order by c), '')) e from (select ctid::text c from public."${table}"${pourEcrire ? " for update" : ""}) x`)).rows[0];
      return `${r.n}:${r.e}`;
    } finally { await db.exec("rollback"); }
  });
}

/** Les appels d'une fonction, comptés par PostgreSQL (track_functions). */
export async function appelsPendant(db, fonction, fn) {
  await db.exec("set track_functions = 'all'");
  const lire = async () => { await db.exec("select pg_stat_force_next_flush()").catch(() => {}); return Number(((await db.query("select coalesce(sum(calls), 0) n from pg_stat_user_functions where funcname = $1", [fonction])).rows[0] || { n: 0 }).n); };
  const avant = await lire();
  await fn();
  return (await lire()) - avant;
}
