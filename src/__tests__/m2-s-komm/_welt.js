// ============================================================
//  11.11.2026 · M2.s-komm — le décor commun des bancs du poste « serveur de la
//  communication » : toutes les migrations du dépôt (moins `ohne`), le seed, les
//  droits de table de Supabase, puis des comptes INVENTÉS (aucune donnée réelle) :
//  quatre comptes Dispo (dont un désactivé), trois Mitarbeiter (dont un désactivé).
//  Les bancs « rouge » (faute chez un autre propriétaire) ne jouent que sous
//  M2_ROUGE=1 : ils sont ROUGES tant que le propriétaire n'a pas corrigé, et ne
//  cassent pas le banc du train.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const ROUGE = process.env.M2_ROUGE === "1";
export const PLAGE = /^20261111423\d{3}_/;
/** Les migrations de la plage M2.s-komm présentes dans l'arbre (pour un monde « avant »). */
export const meine = () => migrationsListe().filter((f) => PLAGE.test(f));

const uid = (i) => `00000000-0000-4000-8000-0000111142${String(i).padStart(2, "0")}`;
export const KONTEN = Object.freeze({
  tom:  { sub: uid(1), email: "tom.leiter@skomm.test",  role: "disposition", drole: "teamleiter",    name: "Tom Leiter",  aktiv: true },
  eva:  { sub: uid(2), email: "eva.einsatz@skomm.test", role: "disposition", drole: "einsatzleiter", name: "Eva Einsatz", aktiv: true },
  alt:  { sub: uid(3), email: "alt.weg@skomm.test",     role: "disposition", drole: "verwaltung",    name: "Alt Weg",     aktiv: false },
  lea:  { sub: uid(4), email: "lea.lohn@skomm.test",    role: "disposition", drole: "lohn",          name: "Lea Lohn",    aktiv: true },
  anna: { sub: uid(5), email: "anna.arndt@skomm.test",  role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt", aktiv: true },
  ben:  { sub: uid(6), email: "ben.bauer@skomm.test",   role: "mitarbeiter", maId: "ben-b",  name: "Ben Bauer",  aktiv: true },
  cem:  { sub: uid(7), email: "cem.cakir@skomm.test",   role: "mitarbeiter", maId: "cem-c",  name: "Cem Cakir",  aktiv: false },
});

export async function weltAufbauen({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await (ohne.length ? spielenOhne : spielen)(db, f);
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
/** Le plan d'une requête, en une chaîne (pour lire « Seq Scan » / « Index »). */
export const plan = async (db, sql, p) => (await db.query("explain " + sql, p)).rows.map((r) => r["QUERY PLAN"]).join("\n");

/** Comme `als`, mais avec le JWT que produit custom_access_token_hook (claim user_role) :
 *  les triggers *_schutz ne jugent que les sessions qui le portent (jwt_rolle()). */
export async function alsJwt(db, name, fn) {
  const sub = KONTEN[name].sub;
  const r = (await db.query("select public.custom_access_token_hook($1::jsonb) e", [JSON.stringify({ user_id: sub, claims: { sub, role: "authenticated" } })])).rows[0].e;
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(r.claims)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Pose / retire des interrupteurs dans app_config.read_from (les autres clés sont gardées). */
export async function schalter(db, obj) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = jsonb_strip_nulls(coalesce(public.app_config.value, '{}'::jsonb) || excluded.value)`, [JSON.stringify(obj)]);
}
/** Rattache un compte Mitarbeiter à une fiche de la table mitarbeiter (source_key = maId). */
export async function fiche(db, name) {
  const k = KONTEN[name];
  const id = (await db.query("insert into public.mitarbeiter (name, source_key) values ($1, $2) returning id", [k.name, k.maId])).rows[0].id;
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [id, k.sub]);
  return id;
}

// M9 (01.12) rouges-base-5 — LE MONDE « AVANT » D'UN BANC DE LA PLAGE (hier : `ohne: meine()` seul).
// Retirer la plage ne suffit plus dès qu'une migration PLUS RÉCENTE touche une fonction NÉE dans la plage :
// 20261130230300 (team_tausch_archiviert) révoque team_tausch_lesen_seite, née en 423410 → le monde « avant »
// ne se construisait plus (42883). On retire donc aussi ces migrations-là, et elles seules (même règle que
// lot2-glocke#brauchtPlage). `nach` reste le dépôt entier.
export const vorOhne = () => {
  const plage = meine();
  if (!plage.length) return [];
  const lies = (x) => fs.readFileSync(`${process.cwd()}/supabase/migrations/${x}`, "utf8");
  const namen = (x) => [...lies(x).matchAll(/create\s+(?:or\s+replace\s+)?function\s+public\.(\w+)/gi)].map((m) => m[1]);
  const vorher = new Set(migrationsListe().filter((x) => x < plage[0]).flatMap(namen));
  const neu = [...new Set(plage.flatMap(namen))].filter((n) => !vorher.has(n));
  const spaeter = migrationsListe().filter((f) => f > plage[plage.length - 1] && !plage.includes(f))
    .filter((f) => { const t = lies(f); return neu.some((n) => new RegExp(`public\\.${n}\\b`).test(t)); });
  return [...plage, ...spaeter];
};
