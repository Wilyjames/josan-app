// ============================================================
//  notif-bout-en-bout · P3 — UN AVIS DÉJÀ LU DANS L'APP NE SONNE PLUS.
//  `push_faellige_beanspruchen` (20261022223000) prenait tout avis non encore
//  poussé, sans regarder s'il avait été lu, accusé ou refusé entre-temps :
//  le salarié lisait l'avis dans l'app ouverte, et le téléphone vibrait
//  quand même une minute plus tard — ou jusqu'à six heures plus tard, sur
//  reprise d'un appareil injoignable. Correctif :
//  20261107120000_notif_gelesen_sonnt_nicht.sql (écrite, jamais posée).
//  Chaîne réelle : glocke_senden → notifications → (lecture) → la prise.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const MIG = path.join(process.cwd(), "supabase", "migrations");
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
const ohneExt = (sql) => sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc)");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const un = async (sql, p) => (await q(sql, p))[0];
const DISPO = "00000000-0000-4000-8000-0000000000c1";
const MA = "00000000-0000-4000-8000-0000000000c3";
const MAUUID = "00000000-0000-4000-8000-0000000000d3";
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const senden = async (liste) => (await un("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)])).r;
const genommen = async () => (await q("select quelle_id from public.push_faellige_beanspruchen(200)")).map((r) => r.quelle_id).sort();
const zeile = (quelle) => un("select id, push_ergebnis, push_gesendet_am from public.notifications where quelle_id = $1", [quelle]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneExt(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  await db.exec(`
    insert into auth.users (id, email) values ('${DISPO}', 'd@beispiel.de'), ('${MA}', 'ma@beispiel.de');
    insert into public.mitarbeiter (id, source_key, name) values ('${MAUUID}', 'MA-777', 'Siebenmann');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ('${DISPO}', 'd@beispiel.de', 'disposition', 'plan', '{}', true, null, null),
      ('${MA}', 'ma@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-777', '${MAUUID}');
    insert into public.push_subscriptions (profile_id, endpoint, keys) values
      ('${MA}', 'https://fcm.example/ma-777', '{"p256dh":"x","auth":"y"}');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("P3 · la prise du push ignore ce qui est déjà lu, accusé ou refusé", () => {
  it("quatre avis Schicht au salarié ; trois réglés dans l'app → un seul part au téléphone", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    await senden(["offen", "gelesen", "bestaetigt", "abgelehnt"].map((k) => (
      { id: "p3-" + k, an: "ma:MA-777", typ: "schicht_zuweisung", prioritaet: "wichtig", titel: "Schicht " + k })));
    await db.exec(`
      update public.notifications set gelesen_am = now() where quelle_id = 'p3-gelesen';
      update public.notifications set bestaetigt_am = now() where quelle_id = 'p3-bestaetigt';
      update public.notifications set abgelehnt_am = now() where quelle_id = 'p3-abgelehnt';`);
    expect(await genommen()).toEqual(["p3-offen"]);
  });

  it("l'avis réglé n'est pas « à pousser pour toujours » : il porte son motif, sans se dire envoyé", async () => {
    for (const k of ["gelesen", "bestaetigt", "abgelehnt"]) {
      const z = await zeile("p3-" + k);
      expect(z.push_ergebnis, k).toBe("erledigt_vor_push");
      expect(z.push_gesendet_am, k).toBeNull();
    }
    expect((await zeile("p3-offen")).push_ergebnis).toBeNull();
  });

  it("le même avis RÉÉMIS (changé) redevient non lu et repart", async () => {
    await als(DISPO);
    await senden([{ id: "p3-gelesen", an: "ma:MA-777", typ: "schicht_aenderung", prioritaet: "wichtig", titel: "Schicht geändert" }]);
    await db.exec("update public.notifications set push_beansprucht_bis = null");
    expect(await genommen()).toContain("p3-gelesen");
  });

  it("un avis lu PENDANT une reprise (appareil injoignable) ne repart pas", async () => {
    await als(DISPO);
    await senden([{ id: "p3-reprise", an: "ma:MA-777", typ: "schicht_problem", prioritaet: "wichtig", titel: "Reprise" }]);
    await db.exec(`update public.notifications set push_beansprucht_bis = null, push_versuche = 1,
      push_naechster_versuch = now() - interval '1 minute' where quelle_id = 'p3-reprise'`);
    await db.exec("update public.notifications set gelesen_am = now() where quelle_id = 'p3-reprise'");
    expect(await genommen()).not.toContain("p3-reprise");
  });
  it("rejouer la migration ne change rien : mêmes avis pris, mêmes motifs, mêmes droits", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    await senden(["r-offen", "r-gelesen"].map((k) => ({ id: k, an: "ma:MA-777", typ: "schicht_zuweisung", titel: k })));
    await db.exec("update public.notifications set gelesen_am = now() where quelle_id = 'r-gelesen'");
    const vorher = await q("select quelle_id, push_ergebnis from public.notifications order by quelle_id");
    await db.exec(__anwenden(() => fs.readFileSync(path.join(MIG, "20261107120000_notif_gelesen_sonnt_nicht.sql"), "utf8")));
    await db.exec(__anwenden(() => fs.readFileSync(path.join(MIG, "20261107120000_notif_gelesen_sonnt_nicht.sql"), "utf8")));
    expect(await q("select quelle_id, push_ergebnis from public.notifications order by quelle_id")).toEqual(vorher);
    expect(await genommen()).toEqual(["r-offen"]);
    const recht = await un(`select has_function_privilege('authenticated', 'public.push_faellige_beanspruchen(int)', 'execute') as a,
      has_function_privilege('service_role', 'public.push_faellige_beanspruchen(int)', 'execute') as s`);
    expect(recht).toEqual({ a: false, s: true });
  });
  it("R2 (C.aud-notif) : un kritisch LU mais non accusé sonne encore — l'accusé est obligatoire (§5)", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    await senden([
      { id: "k-gelesen", an: "ma:MA-777", typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall gelesen" },
      { id: "k-quittiert", an: "ma:MA-777", typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall quittiert" },
      { id: "w-gelesen", an: "ma:MA-777", typ: "schicht_aenderung", prioritaet: "wichtig", titel: "wichtig gelesen" }]);
    await db.exec(`
      update public.notifications set gelesen_am = now() where quelle_id in ('k-gelesen', 'w-gelesen');
      update public.notifications set bestaetigt_am = now(), gelesen_am = now() where quelle_id = 'k-quittiert';`);
    expect(await genommen()).toEqual(["k-gelesen"]);
    expect((await zeile("k-gelesen")).push_ergebnis).toBeNull();
    expect((await zeile("k-quittiert")).push_ergebnis).toBe("erledigt_vor_push");
    expect((await zeile("w-gelesen")).push_ergebnis).toBe("erledigt_vor_push");
  });
  it("réserve 2 (C.aud-notif) : « Alle gelesen » par le vrai chemin (glocke_lesestand) n'éteint pas le push d'un kritisch non accusé", async () => {
    //  Le geste « Alle als gelesen » de la cloche (repository.js markAlleGelesen →
    //  _lesestand → rpc glocke_lesestand). Au bureau comme au téléphone : le wichtig
    //  lu se tait, le kritisch lu sans accusé sonne encore (l'accusé est obligatoire).
    await als(DISPO);
    await db.exec("delete from public.notifications");
    await db.exec(`insert into public.push_subscriptions (profile_id, endpoint, keys) values
      ('${DISPO}', 'https://fcm.example/dispo', '{"p256dh":"x","auth":"y"}') on conflict do nothing`);
    await senden([
      { id: "rk-ma", an: "ma:MA-777", typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall MA" },
      { id: "rw-ma", an: "ma:MA-777", typ: "schicht_aenderung", prioritaet: "wichtig", titel: "wichtig MA" },
      { id: "rk-dispo", an: "dispo:plan", typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall Büro" },
      { id: "rw-dispo", an: "dispo:plan", typ: "schicht_aenderung", prioritaet: "wichtig", titel: "wichtig Büro" }]);
    await als(MA);
    await un("select count(*)::int as n from public.glocke_lesestand('ma:MA-777', null, true, array['ma:MA-777'])");
    await als(DISPO);
    await un("select count(*)::int as n from public.glocke_lesestand('dispo:plan', null, true, array['dispo:plan'])");
    const gelesen = (await q("select quelle_id from public.notifications where gelesen_am is not null order by 1")).map((r) => r.quelle_id);
    expect(gelesen, "le geste a bien lu les quatre (sinon le banc ne prouve rien)").toEqual(["rk-dispo", "rk-ma", "rw-dispo", "rw-ma"]);
    expect(await genommen()).toEqual(["rk-dispo", "rk-ma"]);
    expect((await zeile("rw-ma")).push_ergebnis).toBe("erledigt_vor_push");
    expect((await zeile("rw-dispo")).push_ergebnis).toBe("erledigt_vor_push");
    expect((await zeile("rk-ma")).push_ergebnis, "le kritisch n'est pas classé « réglé »").toBeNull();
    expect((await zeile("rk-dispo")).push_ergebnis).toBeNull();
  });
  it("droits-fuites : une cloche de PIÈCE ne sort jamais en clair au téléphone (le masque médical vit à la lecture)", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    await senden([
      { id: "dok-ablauf-ma:doc77:MA-777", an: "ma:MA-777", typ: "dokument_ablauf", prioritaet: "wichtig", titel: "Dokument läuft ab", text: "Bahnarzt (G25) läuft in 7 Tagen ab" },
      { id: "dokument-zurueck-doc78", an: "ma:MA-777", typ: "dokument", prioritaet: "info", titel: "Dokument zurück", text: "Psychologisches Gutachten" },
      { id: "schicht-normal", an: "ma:MA-777", typ: "schicht_aenderung", prioritaet: "wichtig", titel: "Schicht geändert", text: "Mo 06:00" }]);
    const r = await q("select quelle_id, titel, inhalt from public.push_faellige_beanspruchen(200) order by quelle_id");
    const von = (id) => r.find((x) => x.quelle_id === id);
    for (const id of ["dok-ablauf-ma:doc77:MA-777", "dokument-zurueck-doc78"]) {
      expect(von(id).titel, id).toBe("Dokument-Hinweis");
      expect(von(id).inhalt, id).toBe("Details in der App.");
    }
    expect(JSON.stringify(r)).not.toMatch(/Bahnarzt|G25|Gutachten/);
    expect(von("schicht-normal")).toMatchObject({ titel: "Schicht geändert", inhalt: "Mo 06:00" });
  });
});
