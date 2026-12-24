// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2, SERVEUR (T2-k, T2-n) — le décor commun :
//  toutes les migrations du dépôt (moins `ohne`), le seed, les droits de
//  table de Supabase, puis des comptes INVENTÉS : quatre comptes Dispo
//  (dont un désactivé et un Testkonto), trois Mitarbeiter (dont un désactivé).
//  Aucune donnée réelle.
// ============================================================
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, spielenImKurzenMonde, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const T2K = "20261108203000_team_anforderungen.sql";

const uid = (i) => `00000000-0000-4000-8000-0000071107${String(i).padStart(2, "0")}`;
export const KONTEN = Object.freeze({
  tom:   { sub: uid(1), email: "tom.leiter@t2k.test",  role: "disposition", drole: "teamleiter",    name: "Tom Leiter",  aktiv: true },
  eva:   { sub: uid(2), email: "eva.einsatz@t2k.test", role: "disposition", drole: "einsatzleiter", name: "Eva Einsatz", aktiv: true },
  alt:   { sub: uid(3), email: "alt.weg@t2k.test",     role: "disposition", drole: "verwaltung",    name: "Alt Weg",     aktiv: false },
  probe: { sub: uid(4), email: "p-rolle-x@josan-test.invalid", role: "disposition", drole: "lohn",  name: "Probe",       aktiv: true },
  anna:  { sub: uid(5), email: "anna.arndt@t2k.test",  role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt", aktiv: true },
  ben:   { sub: uid(6), email: "ben.bauer@t2k.test",   role: "mitarbeiter", maId: "ben-b",  name: "Ben Bauer",  aktiv: true },
  cem:   { sub: uid(7), email: "cem.cakir@t2k.test",   role: "mitarbeiter", maId: "cem-c",  name: "Cem Cakir",  aktiv: false },
});

// NETZ (M9, 28.11) : les migrations du réseau (20261128900100…, « _netz_ ») exigent l'Ablauf (20261125270000) et
// le refusent tout haut s'il manque (garde P0001). Un monde qui laisse l'Ablauf dehors les laisse donc dehors aussi,
// sans que chaque banc ait à les énumérer.
const ABLAUF_MIGRATION = "20261125270000_tagesbericht_ablauf.sql";
const NETZ_MIGRATION = /^(2026112[89]9\d{5}|202612\d{8})_netz_/;   // M3 train62 (hier : /^2026112[89]9\d{5}_netz_/) : les migrations Netz du 1201 (moteur, Leitstand) exigent aussi l'Ablauf
// M10-A16c (intégration 6) : migrations hors « _netz_ » qui REDÉFINISSENT une fonction du Netz et le refusent tout haut s'il manque
// (20261204200120 : tagesbericht_netz_ereignisse_fuhrpark de 20261129901500, garde 42883) — laissées dehors avec le Netz (hier : jouées)
// rot-c (10.12) : les migrations du 08.12 hors « _netz_ » qui EXIGENT le Netz et le refusent tout haut (garde P0001 « … posée(s) avant ») —
// 003400 (LN Offenbach ④ : netz_plan_js_wahr de 20261204202100), 021500 (Mein Zwilling, Profil : 20261208021000 netz_frist_mindest),
// 034000 (Mein Fokus : 20261207210500) et 034100 (qui exige 034000) — dehors avec le Netz (hier : jouées, avant qu'elles existent)
const NETZ_ABHAENGIG = ["20261204200120_fuhrpark_adac_frist.sql", "20261208003400_ln_offenbach_signal.sql", "20261208021500_zwilling_mein_profil_schritte.sql",
  "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261214120700_autopilot_nk_netz.sql", "20261214170100_res_psa_netz.sql", "20261216400100_jumeau_nr_grenze.sql"];   // C8 17.12 : 400100 (ADAPT-JUMEAU-2) réécrit en place netz_motor_ausfuehren & co. — dehors avec le Netz   // AUTO-1214 (14.12) : 120100 (r public.tagesbericht_netz_vorschlaege), 120500 et 120600 exigent le Netz — dehors avec lui (vorrat-pglite)
export async function weltAufbauen({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const ohneNetz = ohne.includes(ABLAUF_MIGRATION);
  for (const f of migrationsListe()) if (!ohne.includes(f) && !(ohneNetz && (NETZ_MIGRATION.test(f) || NETZ_ABHAENGIG.includes(f)))) { if (ohne.length) await spielenImKurzenMonde(db, f); else await (ohne.length ? spielenOhne : spielen)(db, f); }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const k of Object.values(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  return db;
}

/** fn dans la session REST de `name` (rôle authenticated, RLS active) ; `null` = anon. */
export async function als(db, name, fn) {
  const claims = name ? { sub: KONTEN[name].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(name ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le code SQLSTATE d'un appel, ou "ok". */
export async function code(p) { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } }

export const eins = async (db, sql, p) => (await db.query(sql, p)).rows[0];
