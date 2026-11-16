// ============================================================
//  ZERO G38 · 11.11.2026 — décor commun : le monde audit-droits (chaîne de
//  migrations complète, droits de prod), une fiche « anna-a » avec sa paie
//  (state:lohn → file:lohnpdf-g38, lohn_abrechnungen), et des mesures faites
//  AU NOM d'un compte. DATEN ERFUNDEN.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, KONTEN } from "../audit-droits/_welt.js";

export const MIGRATION = path.join(process.cwd(), "supabase/migrations/20261113433220_g38_eine_fiche_ein_konto.sql");
export const ANNA = KONTEN.ma.sub;
export const ZWEIT = "00000000-0000-4000-8000-0000000c0038";
export const DRITT = "00000000-0000-4000-8000-0000000c0039";
export const SCHLUESSEL = "konto.eine_fiche_ein_konto";

export async function g38Welt() {
  const db = await weltAufbauen();
  // Les colonnes Auth que l'edge et la garde lisent (absentes du décor local).
  await db.exec("alter table auth.users add column if not exists email_confirmed_at timestamptz, add column if not exists last_sign_in_at timestamptz");
  await db.exec("update auth.users set email_confirmed_at = now(), last_sign_in_at = now()");
  const fiche = (await db.query("insert into public.mitarbeiter (name, source_key) values ('Anna Arndt', 'anna-a') returning id")).rows[0].id;
  await db.query("insert into public.app_state (key, value) values ('state:lohn', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify([{ id: "l-g38", maId: "anna-a", monat: "2026-10", fname: "Lohn-2026-10-erfunden.pdf", fileId: "lohnpdf-g38", ts: "1" }])]);
  await db.query("insert into public.app_state (key, value) values ('file:lohnpdf-g38', '\"JVBERi0xLjQgZXJmdW5kZW4=\"') on conflict (key) do update set value = excluded.value");
  await db.query("insert into public.lohn_abrechnungen (mitarbeiter_ref, mitarbeiter_id, name, monat, dateiname) values ('anna-a', $1, 'Anna Arndt', '2026-10', 'Lohn-2026-10-erfunden.pdf')", [fiche]);
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  return { db, fiche };
}

export const schalten = (db, an) => an
  ? db.query("update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'", [SCHLUESSEL])
  : db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [SCHLUESSEL]);

export async function als(db, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Ce que le compte lit de la paie de la fiche. */
export async function paie(db, sub) {
  const v = async (sql) => (await als(db, sub, () => db.query(sql))).rows[0].v;
  return {
    pdf: await v("select count(*)::int as v from public.app_state where key = 'file:lohnpdf-g38'"),
    meine: await v("select count(*)::int as v from public.meine_lohnabrechnungen()"),
    tabelle: await v("select count(*)::int as v from public.lohn_abrechnungen"),
    ids: await v("select public.app_state_eigene_ids() as v"),
  };
}

export async function konto(db, id, email, { mitarbeiter_id = null, aktiv = true, geoeffnet = true, role = "mitarbeiter" } = {}) {
  await db.query("insert into auth.users (id, email, email_confirmed_at, last_sign_in_at) values ($1, $2, $3, $3) on conflict (id) do nothing",
    [id, email, geoeffnet ? new Date().toISOString() : null]);
  await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, $2, $3, $4, $5)", [id, email, role, mitarbeiter_id, aktiv]);
}

/** null si l'écriture passe ; "G38" si la garde G38 refuse ; sinon le message (toute autre erreur reste visible). */
export const fehlerCode = async (p) => {
  try { await p; return null; } catch (e) { return e.code === "23505" && /^G38 :/.test(String(e.message)) ? "G38" : String(e.message); }
};
export const migrationSql = () => fs.readFileSync(MIGRATION, "utf8");
