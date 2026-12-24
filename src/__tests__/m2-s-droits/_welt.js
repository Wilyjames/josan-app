// ============================================================
//  M2.s-droits (11.11.2026) — LE MONDE de la matrice RLS d'ensemble.
//  Toutes les migrations de l'arbre, le seed, les droits de PRODUCTION
//  (supabase/baseline/rollenrechte-produktion.json), les interrupteurs comme en
//  prod (app_state_ma_schalter / matrix_schalter armés, tout le reste AUS),
//  SANS `supabaseTischrechte`, AVEC `SUPABASE_STANDARDRECHTE` (privilèges par
//  défaut de la plateforme, posés avant la baseline comme scripts/audit-rls.mjs) :
//  les droits de table sont ceux que la plateforme et les migrations laissent —
//  c'est ce qui rend visible un GRANT oublié (refus à tort) ou en trop.
//  Un schéma `storage` minimal est posé AVANT les migrations pour que le bucket
//  kv-dateien et ses policies naissent comme sur la plateforme.
//  19 comptes : 15 profils Dispo, 2 Mitarbeiter (ma, ma2), 1 compte Dispo
//  désactivé (inaktiv), 1 compte connecté SANS profil (ohne) ; `anon` est le
//  rôle anonyme. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, spielenImKurzenMonde } from "../bugs947/l15/_pglite-dekor.js";
import { SUPABASE_STANDARDRECHTE } from "../../../scripts/lib/migrations-bootstrap.mjs";

export const STORAGE_DEKOR = `
  do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
    if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
  end $$;
  create schema if not exists storage;
  create table storage.buckets (id text primary key, name text, public boolean default false,
    file_size_limit bigint, allowed_mime_types text[], created_at timestamptz default now());
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
    name text, owner uuid, metadata jsonb, created_at timestamptz default now(), updated_at timestamptz default now(),
    unique (bucket_id, name));
  alter table storage.objects enable row level security;
  alter table storage.buckets enable row level security;
  grant usage on schema storage to authenticated, anon, service_role;
  grant select, insert, update, delete on storage.objects to authenticated, anon;
  grant select on storage.buckets to authenticated, anon;
`;

const uid = (i) => `00000000-0000-4000-8000-0000111100${String(i).padStart(2, "0")}`;
export const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
export const KONTEN = Object.fromEntries([
  ...DROLES.map((d, i) => [d, { sub: uid(i + 1), role: "disposition", drole: d }]),
  ["ma", { sub: uid(40), role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt" }],
  ["ma2", { sub: uid(41), role: "mitarbeiter", maId: "bernd-b", name: "Bernd Baum" }],
  ["inaktiv", { sub: uid(45), role: "disposition", drole: "chefin", aktiv: false }],
  ["ohne", { sub: uid(50), ohneProfil: true }],
]);
/** Les colonnes de la matrice, dans l'ordre : 15 Dispo, Mitarbeiter, compte Dispo DÉSACTIVÉ (profiles.aktiv = false,
 *  profil Geschäftsführung), compte connecté sans profil, anonyme. */
export const SPALTEN = [...DROLES, "ma", "inaktiv", "ohne", "anon"];

export async function weltAufbauen({ ohne = [], bis = null, vorMigration = null } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(SUPABASE_STANDARDRECHTE);   // les privilèges par défaut de la plateforme (comme scripts/audit-rls.mjs, db-test.mjs)
  await db.exec(STORAGE_DEKOR);
  for (const f of migrationsListe()) if (!ohne.includes(f) && (!bis || f <= bis)) {
    if (vorMigration) await vorMigration(db, f);   // M10 (04.12, T13) : crochet facultatif (poser des données à une date de l'arbre) ; absent = comme hier
    if (ohne.length) await spielenImKurzenMonde(db, f); else await (ohne.length ? spielenOhne : spielen)(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  if (!ohne.includes("20261113433000_ld7_lohnfreigabe_brutto_recht.sql") && fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261113433000_ld7_lohnfreigabe_brutto_recht.sql"))) await db.exec("insert into public.role_permissions (rolle, permission) select rolle, 'lohn.freigabe_brutto_lesen' from public.role_permissions where permission = 'lohn.select' on conflict do nothing");   // A.mig 14.11 (feu CTRL 17:36Z) : même ligne que droits-fuites/_basis.js l.51 — L-D7 v2 (433000) ② donne ce droit à chaque porteur de lohn.select à la pose ; l'instantané prod (03.11) est antérieur, le monde du banc rejoue ce geste
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [name, k] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@m2droits.test`]);
    if (k.ohneProfil) continue;
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, `${name}@m2droits.test`, k.role, k.drole || null, k.maId || null, k.name || null, k.aktiv !== false]);
  }
  await db.exec("delete from public.profiles where id not in (select id from auth.users)").catch(() => {});
  return db;
}

/** Exécute fn dans la session REST de `name` (rôle authenticated ou anon, RLS active). */
export async function als(db, name, fn) {
  if (name === "anon") {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set role anon");
  } else {
    const k = KONTEN[name];
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
  }
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le code SQLSTATE d'un appel, ou "ok". */
export async function code(p) { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } }

/** fn dans une transaction TOUJOURS annulée : la mesure ne laisse rien. */
export async function probe(db, fn) {
  await db.exec("begin");
  try { return await fn(); } finally { await db.exec("rollback"); await db.exec("reset role"); }
}
