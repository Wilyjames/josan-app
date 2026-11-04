// =============================================================================
// scripts/db-apply.mjs — vérification exécutable des migrations P1 (sans Docker)
// =============================================================================
// Applique baseline + migrations + seed dans l'ordre sur un Postgres WASM en
// mémoire (@electric-sql/pglite), puis déroule une suite de tests de fumée sur
// les invariants du socle (version++, règle verte, agrégats par delta,
// presence→pendeln, event_log/idempotence, RLS + droits par colonne).
//
//   node scripts/db-apply.mjs
//
// Code retour 0 = zéro erreur. Aucune connexion réseau, aucune base réelle.
// =============================================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "./lib/migrations-bootstrap.mjs";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");

let fehler = 0;
const ok = (msg) => console.log(`  ✓ ${msg}`);
const ko = (msg, e) => {
  fehler++;
  console.error(`  ✗ ${msg}`);
  if (e) console.error(`    ${String(e.message || e).split("\n")[0]}`);
};

const db = new PGlite({ extensions: { pgcrypto } }); // en mémoire ; pgcrypto (chaîne push)

// ---------------------------------------------------------------------------
// 1) Application des fichiers SQL — procédure officielle de reconstruction
//    (scripts/lib/migrations-bootstrap.mjs, docs/DB-BOOTSTRAP.md, M01/M04) :
//    décor Supabase (vault, pg_cron, pg_net, registre) puis ordre réel de la
//    production. L'ordre lexical seul laissait six fichiers en échec.
// ---------------------------------------------------------------------------
console.log("— Application des migrations sur PGlite —");
await db.exec(SUPABASE_DEKOR);
await db.exec(SUPABASE_STANDARDRECHTE);
const dateien = await migrationsReihenfolge(MIGRATIONS);
for (const f of dateien) {
  const sql = ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8"));
  try {
    await db.exec(sql);
    ok(f);
  } catch (e) {
    ko(f, e);
  }
}
try {
  await db.exec(await readFile(SEED, "utf8"));
  ok("seed.sql");
} catch (e) {
  ko("seed.sql", e);
}

if (fehler) {
  console.error(`\n${fehler} erreur(s) à l'application — tests de fumée sautés.`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Helpers de test
// ---------------------------------------------------------------------------
async function un(sql, params = []) {
  const r = await db.query(sql, params);
  return r.rows[0] ?? null;
}
async function wert(sql, params = []) {
  const row = await un(sql, params);
  return row ? Object.values(row)[0] : null;
}
async function erwarte(bez, sql, params, soll) {
  try {
    const ist = await wert(sql, params);
    if (`${ist}` == `${soll}`) ok(`${bez} (= ${soll})`);
    else ko(`${bez} — attendu ${soll}, obtenu ${ist}`);
  } catch (e) {
    ko(bez, e);
  }
}
async function erwarteFehler(bez, sql, params = [], codeTeil = "") {
  try {
    await db.query(sql, params);
    ko(`${bez} — aurait dû être refusé`);
  } catch (e) {
    const msg = String(e.message || e);
    if (!codeTeil || msg.includes(codeTeil)) ok(`${bez} (refusé : ${msg.split("\n")[0].slice(0, 90)})`);
    else ko(`${bez} — refusé mais pour une autre raison`, e);
  }
}
// Simule un client Supabase : rôle Postgres authenticated + claims JWT.
async function als(rolle, sub) {
  const claims = JSON.stringify({ sub, user_role: rolle, role: "authenticated" });
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claims]);
  await db.query(`set role authenticated`);
}
async function alsServer() {
  await db.query(`reset role`);
  await db.query(`select set_config('request.jwt.claims', '', false)`);
}

// ---------------------------------------------------------------------------
// 2) Jeu de données de test (côté serveur, sans JWT)
// ---------------------------------------------------------------------------
console.log("\n— Tests de fumée : invariants du socle —");

const U_PLANER = "00000000-0000-4000-8000-000000000001";
const U_MA = "00000000-0000-4000-8000-000000000002";

// A03 (26.10) : un compte qui a une ligne profiles est jugé sur ses rôles réels
// (aktuelle_rollen), plus sur le claim. Les essais qui « jouent » un rôle par le
// claim seul passent par un compte SANS profil, où le claim fait foi.
const U_PROBE = "00000000-0000-4000-8000-0000000000aa";
await db.exec(`
  insert into auth.users (id, email) values
    ('${U_PLANER}', 'planer@test'), ('${U_MA}', 'ma@test');
  insert into public.profiles (id, email, role) values
    ('${U_PLANER}', 'planer@test', 'dispo'), ('${U_MA}', 'ma@test', 'mitarbeiter');
`);

const M1 = await wert(`insert into public.mitarbeiter (name, funktionen) values ('Test MA', '{SIPO}') returning id`);
const M2 = await wert(`insert into public.mitarbeiter (name) values ('Kollege') returning id`);
await db.query(`update public.profiles set rolle = 'mitarbeiter', mitarbeiter_uuid = $1 where id = $2`, [M1, U_MA]);
// AUD-BACK-G6-034 (04.11.2026) : einsatzplaner trägt seit 20261031123700 kein
// plan.write mehr — der Planer der Fumée ist ein teamleiter (plan.write + plan.anlegen).
await db.query(`update public.profiles set rolle = 'teamleiter' where id = $1`, [U_PLANER]);

const B1 = await wert(`insert into public.baustellen (name, adresse, kunde) values ('BS Nord', 'Musterweg 1', 'DB') returning id`);
const S1 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-07-20', time '07:00', time '15:00') returning id`,
  [B1]
);
const Z1 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SiPO') returning id`, [S1, M1]);

// Règle verte + agrégat par delta
await erwarte("zuweisung offen -> pas verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("agg vide avant Bestätigung", `select count(*) from public.agg_ma_stunden where mitarbeiter_id = $1 and netto_min <> 0`, [M1], "0");
await erwarte("deadline_am posée depuis app_config", `select (deadline_am is not null) from public.zuweisungen where id = $1`, [Z1], "true");

await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1, antwort_am = now() where id = $1`, [Z1]);
await erwarte("bestätigt v1 -> verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "true");
await erwarte(
  "agg 07:00-15:00 = 450 min nettes (480 - 30 Pause)",
  `select netto_min from public.agg_ma_stunden where mitarbeiter_id = $1 and tag = date '2026-07-20'`,
  [M1],
  "450"
);

// Modification matérielle -> version++ et la coche saute
await db.query(`update public.schichten set datum = date '2026-07-21' where id = $1`, [S1]);
await erwarte("modif matérielle -> version 2", `select version from public.schichten where id = $1`, [S1], "2");
await erwarte("la Bestätigung saute (rouge)", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte(
  "agg décomptée à l'ancienne date",
  `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = $1`,
  [M1],
  "0"
);

// Re-Bestätigung sur la nouvelle version
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 2 where id = $1`, [Z1]);
await erwarte("re-bestätigt v2 -> verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "true");
await erwarte(
  "agg recomptée au nouveau jour",
  `select netto_min from public.agg_ma_stunden where mitarbeiter_id = $1 and tag = date '2026-07-21'`,
  [M1],
  "450"
);

// Schicht storniert -> les heures sortent ; réactivation -> ne revient pas tout seul (re-Bestätigung intacte : version inchangée)
await db.query(`update public.schichten set status = 'storniert' where id = $1`, [S1]);
await erwarte("storniert -> heures décomptées", `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = $1`, [M1], "0");
await db.query(`update public.schichten set status = 'geplant' where id = $1`, [S1]);
await erwarte("réactivé -> heures recomptées (version inchangée)", `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = $1`, [M1], "450");

// presence genehmigt chevauchant la Zuweisung verte -> pendeln + planungs_fall
const P1 = await wert(
  `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'urlaub', date '2026-07-21', date '2026-07-22', 'genehmigt') returning id`,
  [M1]
);
await erwarte("conflit presence -> statut pendeln", `select status from public.zuweisungen where id = $1`, [Z1], "pendeln");
await erwarte("planungs_fall créé", `select count(*) from public.planungs_faelle where presence_id = $1 and status = 'offen'`, [P1], "1");
await erwarte("heures ressorties de l'agg", `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = $1`, [M1], "0");

// event_log : audit + idempotence
const anzahlEvents = await wert(`select count(*) from public.event_log`);
if (Number(anzahlEvents) > 0) ok(`event_log alimenté par les triggers (${anzahlEvents} événements)`);
else ko("event_log vide — l'audit n'écrit pas");
await erwarte("partitions mensuelles créées", `select count(*) >= 13 from pg_tables where tablename like 'event_log_%'`, [], "true");
await db.query(`select public.log_event('test.idem', null, null, '{}'::jsonb, 'clef-1')`);
await db.query(`select public.log_event('test.idem', null, null, '{}'::jsonb, 'clef-1')`);
await erwarte("idempotenz_key : un seul événement", `select count(*) from public.event_log where idempotenz_key = 'clef-1'`, [], "1");

// ---------------------------------------------------------------------------
// 3) RLS + droits par colonne (simulation client authenticated)
// ---------------------------------------------------------------------------
console.log("\n— Tests de fumée : RLS & plan_spalten_rechte —");

// Kraftstoff : lecture plan ok, mit_auto ok, funktion refusée, insert baustelle refusé
await als("kraftstoff", U_PROBE);
await erwarte("kraftstoff lit le planning", `select count(*) from public.schichten`, [], "1");
try {
  await db.query(`update public.zuweisungen set mit_auto = true where id = $1`, [Z1]);
  ok("kraftstoff peut cocher mit_auto");
} catch (e) {
  ko("kraftstoff peut cocher mit_auto", e);
}
await erwarteFehler("kraftstoff ne change pas la funktion", `update public.zuweisungen set funktion = 'X' where id = '${Z1}'`, [], "funktion");
await erwarteFehler("kraftstoff ne crée pas de Baustelle", `insert into public.baustellen (name) values ('interdit')`);
await erwarte("kraftstoff ne lit pas event_log", `select count(*) from public.event_log`, [], "0");
await erwarteFehler("kraftstoff ne lit pas agg_ma_stunden", `select count(*) from public.agg_ma_stunden`, [], "permission denied");

// Teamleiter : Verlauf global lisible
await alsServer();
await als("teamleiter", U_PROBE);
const verlauf = await wert(`select count(*) from public.event_log`);
if (Number(verlauf) > 0) ok(`teamleiter lit le Verlauf global (${verlauf} événements)`);
else ko("teamleiter ne voit pas event_log");

// Mitarbeiter : ne voit que ses lignes ; bestätigt sa Zuweisung ; pas la funktion
await alsServer();
// Zuweisung d'un autre MA sur une autre Baustelle (invisible pour M1)
const B2 = await wert(`insert into public.baustellen (name) values ('BS Süd') returning id`);
const S2 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-07-22', time '22:00', time '06:00') returning id`,
  [B2]
);
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)`, [S2, M2]);

await als("mitarbeiter", U_MA);
await erwarte("MA ne voit que SES zuweisungen", `select count(*) from public.zuweisungen`, [], "1");
await erwarte("MA ne voit que SES schichten", `select count(*) from public.schichten`, [], "1");
await erwarte("MA ne voit pas la Baustelle des autres", `select count(*) from public.baustellen where name = 'BS Süd'`, [], "0");
try {
  await db.query(
    `update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 2, antwort_am = now() where id = $1`,
    [Z1]
  );
  ok("MA bestätigt sa propre Zuweisung");
} catch (e) {
  ko("MA bestätigt sa propre Zuweisung", e);
}
await erwarteFehler("MA ne change pas sa funktion", `update public.zuweisungen set funktion = 'Chef' where id = '${Z1}'`, [], "funktion");
await erwarteFehler("MA ne crée pas de Schicht", `insert into public.schichten (baustelle_id, datum) values ('${B1}', date '2026-07-25')`);
// presence : créer la sienne en beantragt ok, genehmigt interdit
try {
  await db.query(
    `insert into public.presence (mitarbeiter_id, typ, von, bis) values ($1, 'krank', date '2026-08-01', date '2026-08-02')`,
    [M1]
  );
  ok("MA dépose sa presence (beantragt)");
} catch (e) {
  ko("MA dépose sa presence (beantragt)", e);
}
await erwarteFehler(
  "MA ne s'auto-genehmigt pas",
  `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ('${M1}', 'urlaub', date '2026-08-03', date '2026-08-04', 'genehmigt')`
);
await erwarteFehler("MA ne lit pas agg_ma_stunden (§3.4)", `select count(*) from public.agg_ma_stunden`, [], "permission denied");

// La Bestätigung du MA a bien recompté les heures (450 le 21.07)
await alsServer();
await erwarte(
  "Bestätigung MA -> agg à jour",
  `select netto_min from public.agg_ma_stunden where mitarbeiter_id = $1 and tag = date '2026-07-21'`,
  [M1],
  "450"
);

// Teamleiter : écriture complète du planning.
// AUD-BACK-G6-034 (04.11.2026) : l'UPDATE qui touche 0 ligne (RLS) n'est plus un
// ✓ — on lit affectedRows. Avant : « einsatzplaner » (sans plan.write depuis
// 20261031123700) passait en silence, et les trois contrôles suivants rougissaient.
await als("teamleiter", U_PLANER);
try {
  const r = await db.query(`update public.schichten set von = time '08:00' where id = $1`, [S1]);
  if (r.affectedRows === 1) ok("teamleiter modifie l'uhrzeit (version++ -> coche saute)");
  else ko("teamleiter modifie l'uhrzeit", new Error(`${r.affectedRows ?? 0} ligne(s) écrite(s), 1 attendue (RLS ?)`));
} catch (e) {
  ko("teamleiter modifie l'uhrzeit", e);
}
await alsServer();
await erwarte("après modif planer : version 3", `select version from public.schichten where id = $1`, [S1], "3");
await erwarte("après modif planer : plus verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("après modif planer : agg décomptée", `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = $1`, [M1], "0");

// ---------------------------------------------------------------------------
// Bilan
// ---------------------------------------------------------------------------
if (fehler) {
  console.error(`\n✗ ${fehler} test(s) en échec.`);
  process.exit(1);
}
console.log("\n✓ Migrations + seed appliquées sans erreur, tous les invariants tiennent.");
process.exit(0);
