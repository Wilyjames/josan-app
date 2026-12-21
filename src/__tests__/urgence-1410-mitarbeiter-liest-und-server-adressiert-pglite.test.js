// ============================================================
//  URGENCE 14.10.2026, côté serveur — migration
//  20261014170000_urgence_1410_mitarbeiter_liest_und_server_adressiert.
//
//  Le banc joue TOUTES les migrations dans PGlite, s'arrête AVANT la nouvelle,
//  sème ce qui existait (un avis serveur sans adresse, une semaine écrite par
//  un planificateur), puis pose la migration et mesure :
//   ① sous l'identité d'un Mitarbeiter, plan_woche_lesen ne lève plus : il
//     rend { woche: null, grund: 'kein_recht' } ; sous un planificateur, la
//     semaine revient comme avant ;
//   ② l'avis sans adresse semé AVANT est retiré (zurueckgezogen_am posé, ligne
//     gardée, motif dans daten) ; la sonde push_probe reste ouverte ;
//   ③ APRÈS, un avis du serveur porte son adresse (`an` lu dans le profil,
//     la forme de passtZuWho) et sa source (`quelle_id` = id) : une Zuweisung
//     posée par le plan fabrique un avis `ma:<id KV>`, un avis à un rôle
//     Dispo porte `dispo:<drole>` ;
//   ④ TÉMOIN rouge-avant : AVANT la migration, la même identité Mitarbeiter
//     recevait bien l'exception 42501.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");
const NEU = "20261014170000_urgence_1410_mitarbeiter_liest_und_server_adressiert.sql";

const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const PLANER = "00000000-0000-4000-8000-0000000014a1";
const MA = "00000000-0000-4000-8000-0000000014a2";
const MA_UUID = "00000000-0000-4000-8000-0000000014b2";

async function als(rolle, sub, fn) {
  // A03 (26.10.2026) : le serveur lit les rôles dans profiles (aktuelle_rollen),
  // plus dans le claim. Un jeton FRAIS dit ce que dit le profil : on aligne donc
  // profiles.rolle sur le rôle joué (les salariés gardent leur rôle).
  await db.query("update public.profiles set rolle = $1::public.rolle where id = $2 and role <> 'mitarbeiter'", [rolle, sub]);
  const claims = JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [sub]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const lesenAls = (rolle, sub, tag) => als(rolle, sub, async () =>
  (await eins("select public.plan_woche_lesen($1) as r", [tag])).r);

const TAG = "12.10-18.10.26";
const tag7 = (sid) => ["07:00 - 15:00", "InfraGO", "A-1410", "LN-1", "", "", "Erfolgreich", "", "Treff", "Herr Muster", "P-9", "", "", sid];
const leer7 = (sid) => ["", "", "", "", "", "", "", "", "", "", "", "", "", sid];
const WOCHE = () => ({
  tag: TAG, monday: "2026-10-12T00:00:00.000Z", rf: ["zeileA1"],
  blocks: [{ a: "Bahnhofstr. 1", rn: "RE-1", t: ["Musterstrecke A", "", "", "", "", "", ""],
    d: [tag7("sidA0"), leer7("sidA1"), leer7("sidA2"), leer7("sidA3"), leer7("sidA4"), leer7("sidA5"), leer7("sidA6")],
    p: [[["150 SA", "Anna Muster", "Anna Muster", "X", "ma-a", "ma-a"], null, null, null, null, null, null]],
    m: [], zl: "zeileA1" }],
});

let vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien.includes(NEU), "la migration neuve est dans le dossier").toBe(true);
  const spielen = async (f) => {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  };
  // 22.10.2026 — « AVANT la migration » veut dire : les seules migrations qui
  // la PRÉCÈDENT. L'ancien filtre (`x !== NEU`) posait aussi celles d'APRÈS,
  // si bien que la première migration postérieure touchant plan_woche_lesen
  // (CPU 2210, 20261022130000) rendait déjà { grund: 'kein_recht' } et le
  // témoin ④ ne voyait plus jamais l'exception d'avant. Le témoin mesure
  // l'histoire : il se joue dans l'ordre de l'histoire.
  for (const f of dateien.filter((x) => x < NEU)) await spielen(f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await db.exec(`
    insert into auth.users (id, email) values ('${PLANER}', 'planer1410@test'), ('${MA}', 'ma1410@test');
    insert into public.mitarbeiter (id, name, source_key) values ('${MA_UUID}', 'Anna Muster', 'ma-a');
    insert into public.profiles (id, email, role, mitarbeiter_id, mitarbeiter_uuid)
      values ('${PLANER}', 'planer1410@test', 'dispo', null, null),
             ('${MA}', 'ma1410@test', 'mitarbeiter', 'ma-a', '${MA_UUID}');
  `);
  // ④ TÉMOIN rouge-avant : l'état d'avant la migration, mesuré.
  vorher.maFehler = await fehler(lesenAls("mitarbeiter", MA, TAG));
  // un avis serveur SANS adresse, comme les 74 de la production, et la sonde
  await db.exec(`
    insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text)
      values ('${MA}', 'schicht_zuweisung', 'wichtig', 'Neue Schicht am 06.10.2026', 'bitte bestätigen oder ablehnen.'),
             ('${MA}', 'push_probe', 'info', 'Probe', null);
  `);
  vorher.serverAvis = Number((await eins("select count(*) as n from public.notifications where an is null")).n);
  await spielen(NEU);
  // Et l'état d'APRÈS est l'état COMPLET, dans l'ordre de production : les
  // migrations postérieures à NEU se posent par-dessus, comme chez Supabase.
  for (const f of dateien.filter((x) => x > NEU)) await spielen(f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("urgence 1410 · ① plan_woche_lesen", () => {
  it("④ TÉMOIN : avant la migration, le Mitarbeiter recevait l'exception 42501", () => {
    expect(vorher.maFehler, "l'exception d'avant").toMatch(/Keine Berechtigung, den Wochenplan zu lesen/);
  });
  it("après : sous l'identité Mitarbeiter, pas d'exception — { woche: null, grund: 'kein_recht' }", async () => {
    const r = await lesenAls("mitarbeiter", MA, TAG);
    expect(r).toEqual({ woche: null, gelesen: null, version: null, grund: "kein_recht" });
  });
  // 30.10.2026 — K05.4b (Inhaber, QCM du 30.10, « einsatzplaner désactivé par
  // défaut », ⚠ retrait). Ce banc jouait le rôle `einsatzplaner`, à qui
  // `20260718990000_seed_config.sql:40` donnait `plan.write` dans le standard.
  // `20261031123700_k05_4b_einsatzplaner_standard_weg.sql` lui retire ses 34
  // droits, donc l'identité ne porte plus la porte. L'ESSAI N'A PAS CHANGÉ DE
  // SENS : il mesure toujours qu'un planificateur écrit puis relit la semaine
  // comme avant. Seule l'identité change, pour une qui porte `plan.write` dans
  // le standard APRÈS le retrait : `einsatzleiter`
  // (`20260718990000_seed_config.sql:41`, intacte). Rien n'est affaibli ; le
  // retrait lui-même est désormais tenu par un essai à lui, juste en dessous.
  it("après : le planificateur lit la semaine comme avant (écrite d'abord)", async () => {
    const w = await als("einsatzleiter", PLANER, async () =>
      (await eins("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [TAG, JSON.stringify(WOCHE())])).r);
    expect(w.ok, JSON.stringify(w)).toBe(true);
    const r = await lesenAls("einsatzleiter", PLANER, TAG);
    expect(r.woche).toBeTruthy();
    expect(r.grund).toBeUndefined();
    expect(r.woche.tag).toBe(TAG);
  });

  it("après K05.4b : `einsatzplaner` n'a PLUS la porte — le retrait est tenu par une bank", async () => {
    // La valeur d'enum existe toujours ; ce sont ses droits qui sont partis.
    const n = Number((await eins(
      "select count(*) as n from public.role_permissions where rolle = 'einsatzplaner'::public.rolle")).n);
    expect(n, "K05.4b retire les 34 lignes, valeur d'enum conservée").toBe(0);

    // RIEN N'EST AFFAIBLI : l'identité qui reprend l'essai ci-dessus garde ses
    // droits, et le droit en jeu lui appartient bien dans le standard
    // (20260718990000_seed_config.sql:41, que K05.4b ne touche pas).
    const el = Number((await eins(
      "select count(*) as n from public.role_permissions where rolle = 'einsatzleiter'::public.rolle")).n);
    expect(el, "einsatzleiter garde ses droits").toBeGreaterThan(0);
    const ela = Number((await eins(
      `select count(*) as n from public.role_permissions
        where rolle = 'einsatzleiter'::public.rolle and permission = 'plan.write'`)).n);
    expect(ela, "et plan.write en fait partie").toBe(1);

    // MESURÉ, pas supposé : l'écriture ne rend pas { ok: false }, elle LÈVE —
    // `plan_woche_schreiben` délègue au noyau, qui refuse par exception.
    const e = await als("einsatzplaner", PLANER, () => fehler(
      eins("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [TAG, JSON.stringify(WOCHE())])));
    expect(e, "l'écriture lui est refusée").toMatch(/Keine Berechtigung, den Wochenplan zu schreiben/);

    const r = await lesenAls("einsatzplaner", PLANER, TAG);
    expect(r.grund, "et la lecture rend kein_recht, sans exception").toBe("kein_recht");
    expect(r.woche).toBe(null);
  });
});

describe("urgence 1410 · ②③ un avis du serveur porte son adresse", () => {
  it("② l'avis serveur sans adresse semé avant est RETIRÉ, gardé, motivé ; la sonde reste ouverte", async () => {
    expect(vorher.serverAvis).toBe(2);
    const z = await eins(`select zurueckgezogen_am, daten->>'zurueckgezogen_grund' as grund
      from public.notifications where typ = 'schicht_zuweisung' and empfaenger_id = $1`, [MA]);
    expect(z.zurueckgezogen_am).toBeTruthy();
    expect(z.grund).toBe("server_ohne_adresse_1410");
    const p = await eins(`select zurueckgezogen_am from public.notifications where typ = 'push_probe' and empfaenger_id = $1`, [MA]);
    expect(p.zurueckgezogen_am).toBeNull();
  });
  it("③ benachrichtige_profil pose l'adresse du Mitarbeiter et sa source", async () => {
    const r = await eins(`select public.benachrichtige_profil($1, 'ln_angefordert', 'wichtig', 'LN', 'Bitte hochladen.') as id`, [MA]);
    expect(r.id).toBeTruthy();
    const z = await eins("select an, quelle_id, empfaenger_id, zurueckgezogen_am from public.notifications where id = $1", [r.id]);
    expect(z.an).toBe("ma:ma-a");
    expect(z.quelle_id).toBe(String(r.id));
    expect(z.empfaenger_id).toBe(MA);
    expect(z.zurueckgezogen_am).toBeNull();
  });
  it("③ un avis à un rôle de la Disposition porte dispo:<drole>", async () => {
    await db.exec(`update public.profiles set role = 'disposition', drole = 'verwaltung', rolle = 'verwaltung' where id = '${PLANER}'`);
    const n = await eins(`select public.benachrichtige_rolle('verwaltung', 'dokument_ablauf', 'info', 'Dokument läuft ab') as n`);
    expect(Number(n.n)).toBeGreaterThanOrEqual(1);
    const z = await eins("select an from public.notifications where empfaenger_id = $1 and typ = 'dokument_ablauf' order by created_at desc limit 1", [PLANER]);
    expect(z.an).toBe("dispo:verwaltung");
  });
  // ============================================================
  //  QCM 30.10.2026 · E2 (Inhaber) — « L'app seule, et retirer les anciennes
  //  cloches du serveur ». Cette clause prouvait que le DÉCLENCHEUR fabrique
  //  l'avis de la Zuweisung. Le décideur retire précisément celui-là
  //  (20261031123601). Repinnée sur le nouvel état, et RENFORCÉE : ce que
  //  cette bancs garde — « un avis ouvert porte toujours une adresse » — vaut
  //  désormais pour toutes les familles QUI RESTENT, et la famille retirée
  //  doit être absente, pas seulement différente.
  //
  //  La strecke n'est pas perdue : l'app écrit la même cloche
  //  (notifications/ereignisse.js:459), derrière la porte « Plan an alle
  //  senden » (App.jsx:8882, ordre du Inhaber du 24.10.) que le déclencheur
  //  n'a jamais connue.
  // ============================================================
  it("③ E2 : une Zuweisung posée par le plan ne fabrique PLUS d'avis côté serveur", async () => {
    await db.exec(`
      insert into public.baustellen (id, name) values ('00000000-0000-4000-8000-0000000014c1', 'Teststrecke')
        on conflict do nothing;
      insert into public.schichten (id, baustelle_id, datum, von, bis)
        values ('00000000-0000-4000-8000-0000000014c2', '00000000-0000-4000-8000-0000000014c1', date '2026-10-13', '07:00', '15:00');
      insert into public.zuweisungen (schicht_id, mitarbeiter_id, status)
        values ('00000000-0000-4000-8000-0000000014c2', '${MA_UUID}', 'offen');
    `);
    const n = Number((await eins(`select count(*) as n from public.notifications
      where empfaenger_id = $1 and typ = 'schicht_zuweisung' and zurueckgezogen_am is null`, [MA])).n);
    expect(n, "E2 : le déclencheur ne double plus la cloche de l'app").toBe(0);
    // La moitié « relance » que E2 ne touche pas est prouvée à sa place :
    // src/__tests__/qcm/qcm-los-n1-server-pglite.test.js, clause ⑪.
    //
    // Et la garde de CE banc continue de valoir pour les familles qui
    // restent : la Zuweisung a bien été posée, et aucun avis ouvert n'est
    // sans adresse (clause suivante, qui compte sur TOUTE la table).
    const z = Number((await eins(`select count(*) as n from public.zuweisungen
      where schicht_id = '00000000-0000-4000-8000-0000000014c2'`)).n);
    expect(z, "la Zuweisung est bien posée — c'est l'avis qui ne suit plus").toBe(1);
  });
  it("l'auto-contrôle de la migration est passé : plus aucun avis sans adresse ouvert", async () => {
    const n = Number((await eins(`select count(*) as n from public.notifications
      where an is null and typ is distinct from 'push_probe' and zurueckgezogen_am is null`)).n);
    expect(n).toBe(0);
  });
});
