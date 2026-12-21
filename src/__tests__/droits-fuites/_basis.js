// ============================================================
//  DROITS-FUITES (06.11.2026) — le décor commun des bancs du lot : toutes les
//  migrations (moins `ohne`), le seed, les droits de PRODUCTION
//  (supabase/baseline/rollenrechte-produktion.json), les interrupteurs de prod
//  (comme src/__tests__/s1/s1-rls-fermer-pglite.test.js), et les 16 rôles :
//  15 profils Dispo + le Mitarbeiter (sans droit).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const DF = {
  B1: "20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql",
  GLOCKE: "20261106120100_droits_fuites_glocke_zurueckziehen.sql",
  DOKGESTE: "20261106120200_droits_fuites_dokumente_vor_ganzer_geste.sql",
  META: "20261106120300_droits_fuites_ma_dokumente_meta.sql",
  TEAM: "20261106120400_droits_fuites_team_kontakte.sql",
  B2: "20261106120500_droits_fuites_b2_verwaltung_medizin.sql",
  MA2: "20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql",
};
/** Les 7 migrations du LOT seules (anrufen/glocke-zwei-masken les rejoue comme « droits-fuites »). */
export const DF_ALLE = Object.values(DF);
/** 140300 (anrufen, glocke_meldungen à deux masques) : sa garde EXIGE 120500 (Z-1), donc
 *  tout monde « sans le lot » la saute aussi, quand elle est dans l'arbre (K-1). */
export const DF_140300 = "20261106140300_glocke_meldungen_zwei_masken.sql";
export const MIT_140300 = fs.existsSync(path.join(process.cwd(), "supabase/migrations", DF_140300));
/** Un monde SANS le lot (banc rouge DF_ROT=1, « avant » de matrix-16) : le lot, plus 140300 si présente (T4, Ma-5). */
export const DF_OHNE = [...DF_ALLE, ...(MIT_140300 ? [DF_140300] : [])];

const uid = (i) => `00000000-0000-4000-8000-0000061106${String(i).padStart(2, "0")}`;
export const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
export const KONTEN = Object.fromEntries([
  ...DROLES.map((d, i) => [d, { sub: uid(i + 1), role: "disposition", drole: d }]),
  ["ma", { sub: uid(40), role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt" }],
]);

export async function basisAufbauen({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) { if (!ohne.length) { await spielen(db, f); continue; } await db.exec("begin"); try { await spielen(db, f); await db.exec("commit"); } catch (e) { await db.exec("rollback"); if (!/does not exist/.test(String(e.message || e))) throw e; } }   // INVENTAIRE ZÉRO (A.t32) : dans un monde SANS (ohne), une migration qui exige un objet retiré (ex. 304200 → verlauf_med_verdeckt de DF) n'aurait pas pu être posée : annulée entière, sautée ; toute autre erreur remonte ; monde complet : aucun filet
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]); if (!ohne.includes("20261113433000_ld7_lohnfreigabe_brutto_recht.sql") && fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261113433000_ld7_lohnfreigabe_brutto_recht.sql"))) await db.exec("insert into public.role_permissions (rolle, permission) select rolle, 'lohn.freigabe_brutto_lesen' from public.role_permissions where permission = 'lohn.select' on conflict do nothing");   // L-D7 v2 (433000) : l instantané prod date du 03.11 ; la pose donne ce droit à chaque porteur de lohn.select — le monde du banc rejoue ce geste
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [name, k] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@df.test`]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, `${name}@df.test`, k.role, k.drole || null, k.maId || null, k.name || null]);
  }
  return db;
}

/** Exécute fn dans la session REST de `name` (rôle authenticated, RLS active). */
export async function als(db, name, fn) {
  const k = KONTEN[name];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le code SQLSTATE d'un appel, ou "ok". */
export async function code(p) { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } }
