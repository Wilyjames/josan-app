// ============================================================
//  M9 L5-v2 (30.11.2026) · H1 / C21 — le job pg_cron « au-fehlt-server » (20261130170100), qui appelle le tick
//  de 20261130170000 : '7 4,5 * * *', select public.au_fehlt_server_ticken(now(), true).
//  Vrai Postgres (PGlite), toutes les migrations. PGlite n'a pas pg_cron : le décor commun (_pglite-dekor.js) donne
//  cron.job et cron.schedule ; le banc ajoute cron.unschedule (la doublure de push-abdeckung-pglite) et, pour le
//  cas « pg_cron présent », la ligne pg_extension de pg_cron (posée APRÈS toutes les migrations, retirée à la fin).
//  La commande du job est jouée TELLE QU'ELLE EST dans cron.job ; son now() est l'heure du banc (banc.now(), devant
//  pg_catalog dans le search_path de la seule requête du job).
//   ① la migration passe SANS pg_cron (NOTICE, aucun job) ;
//   ② avec pg_cron : le job, son horaire, sa commande ; rejouable (unschedule du SIEN puis schedule, un seul job) ;
//      aucun autre job touché ;
//   ③ sous AUS (défaut) : l'appel du job n'écrit AUCUNE cloche (et ne lit rien : { lauf: "aus" }) ;
//   ④ sous AN : à 06:07 Berlin il écrit les cloches attendues (auMahnungen, cloche par cloche) ; à 05:07, rien ;
//      été : 04:07Z = 06:07 Berlin ;
//   ⑤ l'inverse (supabase/rollback, JAMAIS JOUÉ D'OFFICE) retire le job, lui seul ; rejouable ;
//   ⑥ la migration ne crée ni ne modifie aucune fonction, aucun droit, aucune donnée.
//  ROUGE sans la migration (fichier absent : pas de job), VERT avec. Comptes, noms, dates INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";
import { auMahnungen } from "../../modules/abwesenheit/logic.js";

const MIG = "20261130170100_abwesenheit_au_fehlt_cron.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261130170100_abwesenheit_au_fehlt_cron_inverse.sql");
const JOB = "au-fehlt-server";
const V = "00000000-0000-4000-8000-0000001130b1", L = "00000000-0000-4000-8000-0000001130b2",
  M1 = "00000000-0000-4000-8000-0000001130b3", M2 = "00000000-0000-4000-8000-0000001130b4";
const MITARBEITER = [{ id: "m-1", name: "Testa Muster" }, { id: "m-2", name: "Erfa Beispiel" }];
const K = (extra) => ({ typ: "krank", status: "genehmigt", grund: "Grippe erfunden", ...extra });
const ANTRAEGE = [
  K({ id: "k14", name: "Testa Muster", von: "2026-11-10", bis: "2026-11-12" }),   // 20 j : étage 14 + escalade
  K({ id: "k3", name: "Erfa Beispiel", von: "2026-11-26", bis: "2026-12-02" }),   // 4 j : étage 3
  K({ id: "kau", name: "Testa Muster", von: "2026-11-01", fileId: "f-1" }),       // AU déposée : rien
];
const EMP = { "ma:m-1": [M1], "ma:m-2": [M2], "dispo:verwaltung": [V], "dispo:lohn": [L] };
const PRIO = { kritisch: "kritisch", wichtig: "wichtig", normal: "info" };
const HIVER_0607 = "2026-11-30T05:07:00Z", HIVER_0507 = "2026-11-30T04:07:00Z";   // 06:07 / 05:07 à Berlin

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const jobs = () => q("select jobid::int id, jobname, schedule, command from cron.job order by jobname");
const glocken = () => q("select empfaenger_id, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am from public.notifications where typ = 'au_fehlt' order by quelle_id, empfaenger_id");
const alleNotifs = async () => (await eins("select count(*)::int n from public.notifications")).n;
const schalter = (an) => q(`update public.app_config set value = ${an ? "coalesce(value, '{}'::jsonb) || '{\"abwesenheit:au_fehlt_server_1130\": \"an\"}'::jsonb" : "value - 'abwesenheit:au_fehlt_server_1130'"} where key = 'read_from'`);
const pgCron = async (da) => {
  await db.exec("set allow_system_table_mods = on");
  if (da) await db.exec("insert into pg_catalog.pg_extension (oid, extname, extowner, extnamespace, extrelocatable, extversion) select 991130, 'pg_cron', 10, 'cron'::regnamespace, false, '1.6' where not exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')");
  else await db.exec("delete from pg_catalog.pg_extension where extname = 'pg_cron'");
  await db.exec("reset allow_system_table_mods");
};
/** La commande du job, telle qu'elle est dans cron.job, jouée à l'heure `jetzt` (banc.now()). */
async function jobSpielen(jetzt) {
  const j = (await jobs()).find((x) => x.jobname === JOB);
  expect(j, `cron.job porte « ${JOB} »`).toBeTruthy();
  await db.exec(`create or replace function banc.now() returns timestamptz language sql as $$ select '${jetzt}'::timestamptz $$`);
  await db.exec("set search_path = banc, pg_catalog, public");
  try { return (await db.query(j.command)).rows[0].au_fehlt_server_ticken; }
  finally { await db.exec("reset search_path"); }
}
const migrationSpielen = () => (migrationsListe().includes(MIG) ? spielen(db, MIG) : Promise.resolve());

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // la doublure de cron.unschedule (push-abdeckung-pglite), plus le carnet des noms retirés
  await db.exec(`create table cron._banc_unschedule (n bigserial primary key, jobname text);
    create function cron.unschedule(job_name text) returns boolean language sql as $$
      insert into cron._banc_unschedule (jobname) values (job_name);
      delete from cron.job where jobname = job_name returning true $$;
    create schema banc;`);
  await q("insert into auth.users (id, email) values ($1, 'vw@l5c.test'), ($2, 'lo@l5c.test'), ($3, 'm1@l5c.test'), ($4, 'm2@l5c.test')", [V, L, M1, M2]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'vw@l5c.test', 'disposition', 'verwaltung', 'Ver Waltung', true), ($2, 'lo@l5c.test', 'disposition', 'lohn', 'Lo Hn', true)", [V, L]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'm1@l5c.test', 'mitarbeiter', 'm-1', 'Testa Muster', true), ($2, 'm2@l5c.test', 'mitarbeiter', 'm-2', 'Erfa Beispiel', true)", [M1, M2]);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await schalter(false);
  const setzen = (key, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(v)]);
  await setzen("app:stammdaten", { mitarbeiter: MITARBEITER });
  await setzen("state:antraege", ANTRAEGE);
}, 600_000);
afterAll(async () => { if (db) { await pgCron(false).catch(() => {}); await db.close(); } });

describe("H1 · le job pg_cron « au-fehlt-server » (20261130170100)", () => {
  it("① sans pg_cron : la migration passe (NOTICE) et ne pose aucun job", async () => {
    expect(migrationsListe(), "la migration est dans la liste").toContain(MIG);
    expect(await eins("select count(*)::int n from pg_catalog.pg_extension where extname = 'pg_cron'")).toEqual({ n: 0 });
    const vor = await jobs();   // les jobs que d'autres migrations rangent sans garde (doublure du décor)
    await migrationSpielen();
    await migrationSpielen();
    expect(await jobs()).toEqual(vor);
    expect((await jobs()).map((j) => j.jobname)).not.toContain(JOB);
  });

  it("② avec pg_cron : le job, son horaire, sa commande ; rejouable ; il ne retire que le sien", async () => {
    await pgCron(true);
    // un autre job (témoin) et un « au-fehlt-server » posé à la main avec un autre horaire (l'en-tête de 170000)
    await q("select cron.schedule('fuhrpark-fristen', '9 4,5 * * *', ' select public.fuhrpark_fristen_ticken(now(), true) ')");
    await q("select cron.schedule($1, '0 3 * * *', ' select 1 ')", [JOB]);
    const zeuge = (await jobs()).find((j) => j.jobname === "fuhrpark-fristen");
    await migrationSpielen();
    const nach1 = await jobs();
    const j1 = nach1.find((j) => j.jobname === JOB);
    expect(j1).toMatchObject({ schedule: "7 4,5 * * *", command: " select public.au_fehlt_server_ticken(now(), true) " });
    await migrationSpielen();
    const nach2 = await jobs();
    expect(nach2.filter((j) => j.jobname === JOB), "un seul job après le rejeu").toHaveLength(1);
    const j2 = nach2.find((j) => j.jobname === JOB);
    expect(j2).toMatchObject({ schedule: "7 4,5 * * *", command: j1.command });
    expect(j2.id, "unschedule puis schedule (pas une mise à jour en place)").not.toBe(j1.id);
    expect(nach2.find((j) => j.jobname === "fuhrpark-fristen"), "le témoin, intact").toEqual(zeuge);
    expect((await q("select distinct jobname from cron._banc_unschedule")).map((x) => x.jobname), "unschedule : le sien seul").toEqual([JOB]);
  });

  it("③ sous AUS (défaut) : l'appel du job n'écrit aucune cloche, ne lit rien", async () => {
    await schalter(false);
    const vor = await alleNotifs();
    expect(await jobSpielen(HIVER_0607)).toEqual({ lauf: "aus" });
    expect(await jobSpielen(HIVER_0507)).toEqual({ lauf: "aus" });
    expect(await glocken()).toEqual([]);
    expect(await alleNotifs()).toBe(vor);
  });

  it("④ sous AN : à 05:07 Berlin rien ; à 06:07 Berlin les cloches attendues, cloche par cloche ; un rejeu ne double rien", async () => {
    await schalter(true);
    expect(await jobSpielen(HIVER_0507)).toEqual({ lauf: "nicht_jetzt" });
    expect(await glocken()).toEqual([]);
    const r = await jobSpielen(HIVER_0607);
    const { meldungen } = auMahnungen(ANTRAEGE, MITARBEITER, new Date(HIVER_0607));
    expect(meldungen.map((m) => m.id).sort()).toEqual(["au-fehlt:k14:14", "au-fehlt:k14:14:lohn", "au-fehlt:k14:14:verwaltung", "au-fehlt:k3:3"]);
    const erwartet = meldungen.flatMap((m) => EMP[m.an].map((e) => ({ empfaenger_id: e, quelle_id: m.id, p: PRIO[m.prioritaet] || "info",
      titel: m.titel, text: m.text, ziel: m.ziel, zurueckgezogen_am: null })))
      .sort((a, b) => a.quelle_id.localeCompare(b.quelle_id) || a.empfaenger_id.localeCompare(b.empfaenger_id));
    expect([...(await glocken())].sort((a, b) => a.quelle_id.localeCompare(b.quelle_id) || a.empfaenger_id.localeCompare(b.empfaenger_id))).toEqual(erwartet);
    expect(r).toMatchObject({ lauf: "gelaufen", soll: 4, gesetzt: 4, zurueckgezogen: 0 });
    for (const g of await glocken()) expect(JSON.stringify(g)).not.toMatch(/Grippe|erfunden|f-1/);
    expect(await jobSpielen(HIVER_0607)).toMatchObject({ soll: 4, gesetzt: 0 });
    expect(await glocken()).toHaveLength(4);
    // été : 04:07Z = 06:07 Berlin (l'autre exécution du même job)
    expect(await jobSpielen("2027-07-01T05:07:00Z")).toEqual({ lauf: "nicht_jetzt" });
    expect((await jobSpielen("2027-07-01T04:07:00Z")).lauf).toBe("gelaufen");
    await schalter(false);
  });

  it("⑤ l'inverse (JAMAIS JOUÉ D'OFFICE) retire le job, lui seul ; rejouable ; sans pg_cron : rien", async () => {
    const inverse = ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8"));
    expect(inverse).toMatch(/JAMAIS JOUÉ D'OFFICE/);
    const vor = await jobs();
    expect(vor.map((j) => j.jobname)).toContain(JOB);
    const rest = vor.filter((j) => j.jobname !== JOB);
    await db.exec(inverse);
    expect(await jobs(), "le job retiré, les autres (témoin fuhrpark-fristen compris) intacts").toEqual(rest);
    expect(rest.map((j) => j.jobname)).toContain("fuhrpark-fristen");
    await db.exec(inverse);
    expect(await jobs()).toEqual(rest);
    expect(await eins("select to_regprocedure('public.au_fehlt_server_ticken(timestamptz, boolean)') is not null da")).toEqual({ da: true });
    await pgCron(false);
    await db.exec(inverse);
  });

  it("⑥ la migration ne crée ni ne modifie aucune fonction, aucun droit, aucune donnée ; un seul nom de job", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const code = sql.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(create|alter|drop|truncate|delete|insert|update|grant|revoke)\b/i);
    expect([...code.matchAll(/cron\.(?:un)?schedule\('([^']+)'/g)].map((m) => m[1])).toEqual([JOB, JOB]);
    expect(code).toMatch(/cron\.schedule\('au-fehlt-server', '7 4,5 \* \* \*',\s*\$job\$ select public\.au_fehlt_server_ticken\(now\(\), true\) \$job\$\)/);
    expect(code).toMatch(/if exists \(select 1 from pg_catalog\.pg_extension where extname = 'pg_cron'\)/);
  });
});
