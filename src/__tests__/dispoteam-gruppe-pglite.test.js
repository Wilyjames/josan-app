// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE GRUPPE « Dispo » UNTER EINEM ECHTEN POSTGRES
//  (PGlite) : alle Migrationen des Depots, mit 20261106150100_dispoteam_gruppe.sql.
//  Mitglied liest und schreibt ; Mitarbeiter, deaktiviertes Konto und Testkonto
//  nichts ; kein DELETE ; der Absender kommt aus auth.uid() ; Push an alle außer
//  dem Autor, « Dispo · <Vorname> », nicht an Stumme ; Vermerke und Reaktionen.
//  Rot ohne die Migration. Alle Namen und Adressen ERFUNDEN.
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
const DIESE = "20261106150100_dispoteam_gruppe.sql";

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
const un = async (sql, p) => (await q(sql, p))[0];
const als = async (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const alsServer = async () => db.query("select set_config('request.jwt.claims', '', false)");
const TOM = "00000000-0000-4000-8000-0000000000f1", EVA = "00000000-0000-4000-8000-0000000000f2", MAX = "00000000-0000-4000-8000-0000000000f3";
const ALT = "00000000-0000-4000-8000-0000000000f4", TEST = "00000000-0000-4000-8000-0000000000f5", NEU = "00000000-0000-4000-8000-0000000000f6";
const alsNutzer = async (sub, f) => { await als(sub); await db.exec("set role authenticated"); try { return await f(); } finally { await db.exec("reset role"); await alsServer(); } };
const lesen = () => un("select public.dispo_gruppe_lesen() as r").then((x) => x.r);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien).toContain(DIESE);
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(`
    insert into auth.users (id, email) values ('${TOM}', 'tom.leiter@example.test'), ('${EVA}', 'eva.einsatz@example.test'),
      ('${MAX}', 'max.ma@example.test'), ('${ALT}', 'alt.weg@example.test'), ('${TEST}', 'p-rolle-x@josan-test.invalid'), ('${NEU}', 'nina.neu@example.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, name) values
      ('${TOM}', 'tom.leiter@example.test', 'disposition', 'teamleiter', '{}', true, 'Tom Leiter'),
      ('${EVA}', 'eva.einsatz@example.test', 'disposition', 'einsatzleiter', '{}', true, 'Eva Einsatz'),
      ('${ALT}', 'alt.weg@example.test', 'disposition', 'verwaltung', '{}', false, 'Alt Weg'),
      ('${TEST}', 'p-rolle-x@josan-test.invalid', 'disposition', 'lohn', '{}', true, 'Probe');
    insert into public.profiles (id, email, role, aktiv) values ('${MAX}', 'max.ma@example.test', 'mitarbeiter', true);
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Gruppe « Dispo » (20261106150100)", () => {
  it("ein Mitglied schreibt ; der Absender kommt aus auth.uid(), nie aus dem Inhalt", async () => {
    const r = await alsNutzer(TOM, () => un("select public.dispo_gruppe_senden('g1', $1::jsonb) as r", [JSON.stringify({ text: "Morgen 7 Uhr Tor 3", from: "eva.einsatz@example.test", fromId: EVA })]));
    expect(r.r).toEqual({ id: "g1", neu: true });
    const z = await un("select von, inhalt from public.dispo_gruppe_nachrichten where id = 'g1'");
    expect(z.von).toBe(TOM);
    expect(z.inhalt).toEqual({ text: "Morgen 7 Uhr Tor 3" });
    // idempotent
    expect((await alsNutzer(TOM, () => un("select public.dispo_gruppe_senden('g1', '{\"text\":\"x\"}'::jsonb) as r"))).r.neu).toBe(false);
  });
  it("Push an alle Mitglieder außer dem Autor : « Dispo · Tom », nie der Text ; nicht an MA, Ehemalige, Testkonten", async () => {
    const z = await q("select empfaenger_id, titel, text from public.notifications where quelle_id like 'dg:g1:%' order by empfaenger_id");
    expect(z.map((x) => x.empfaenger_id)).toEqual([EVA]);
    expect(z[0].titel).toBe("Dispo · Tom");
    expect(JSON.stringify(z)).not.toContain("Tor 3");
  });
  it("lesen : Mitglied ja ; Mitarbeiter, deaktiviertes Konto, Testkonto : nichts (null) und kein Schreiben", async () => {
    const r = await alsNutzer(EVA, lesen);
    expect(r.nachrichten.map((n) => n.id)).toEqual(["g1"]);
    expect(r.mitglieder.map((m) => m.email).sort()).toEqual(["eva.einsatz@example.test", "tom.leiter@example.test"]);
    for (const wer of [MAX, ALT, TEST]) {
      expect(await alsNutzer(wer, lesen), wer).toBeNull();
      await expect(alsNutzer(wer, () => q("select public.dispo_gruppe_senden('x-" + wer.slice(-2) + "', '{\"text\":\"x\"}'::jsonb)"))).rejects.toThrow(/Keine Berechtigung/);
    }
  });
  it("kein direkter Zugriff auf die Tabellen, kein DELETE — auch für ein Mitglied", async () => {
    await expect(alsNutzer(TOM, () => q("select * from public.dispo_gruppe_nachrichten"))).rejects.toThrow();
    await expect(alsNutzer(TOM, () => q("delete from public.dispo_gruppe_nachrichten where id = 'g1'"))).rejects.toThrow();
    expect(await alsNutzer(EVA, () => un("select public.dispo_gruppe_zurueckziehen('g1') as r")).then((x) => x.r), "nur die eigene").toBe(false);
    expect(await alsNutzer(TOM, () => un("select public.dispo_gruppe_zurueckziehen('g1') as r")).then((x) => x.r)).toBe(true);
    expect((await un("select count(*) as c, max(zurueckgezogen_am) is not null as weg from public.dispo_gruppe_nachrichten where id = 'g1'"))).toEqual({ c: 1, weg: true });
    for (const t of ["dispo_gruppe_nachrichten", "dispo_gruppe_vermerke"]) {
      expect((await un(`select has_table_privilege('authenticated', 'public.${t}', 'DELETE') as x`)).x).toBe(false);
      expect((await un(`select has_table_privilege('anon', 'public.${t}', 'SELECT') as x`)).x).toBe(false);
    }
  });
  it("Vermerke : zugestellt, dann gelesen — eine Schreibung für viele, nur für mich", async () => {
    await alsNutzer(TOM, () => q("select public.dispo_gruppe_senden('g2', '{\"text\":\"zwei\"}'::jsonb), public.dispo_gruppe_senden('g3', '{\"text\":\"drei\"}'::jsonb)"));
    expect((await alsNutzer(EVA, () => un("select public.dispo_gruppe_vermerken(array['g2','g3'], false) as n"))).n).toBe(2);
    let v = await q("select nachricht_id, gelesen_am from public.dispo_gruppe_vermerke where profil = $1 order by 1", [EVA]);
    expect(v.map((x) => [x.nachricht_id, x.gelesen_am])).toEqual([["g2", null], ["g3", null]]);
    await alsNutzer(EVA, () => q("select public.dispo_gruppe_vermerken(array['g2'], true)"));
    v = await q("select nachricht_id, gelesen_am is not null as g from public.dispo_gruppe_vermerke where profil = $1 order by 1", [EVA]);
    expect(v).toEqual([{ nachricht_id: "g2", g: true }, { nachricht_id: "g3", g: false }]);
  });
  it("Reaktion umschalten ; stumm nimmt den Push, nicht die Nachricht", async () => {
    expect((await alsNutzer(EVA, () => un("select public.dispo_gruppe_reagieren('g2', '👍') as r"))).r).toBe(true);
    expect((await alsNutzer(EVA, () => un("select public.dispo_gruppe_reagieren('g2', '👍') as r"))).r).toBe(false);
    await alsNutzer(EVA, () => q("select public.dispo_gruppe_stumm_setzen(true)"));
    await alsNutzer(TOM, () => q("select public.dispo_gruppe_senden('g4', '{\"text\":\"vier\"}'::jsonb)"));
    expect(await q("select 1 from public.notifications where quelle_id like 'dg:g4:%'")).toEqual([]);
    expect((await alsNutzer(EVA, lesen)).nachrichten.map((n) => n.id)).toContain("g4");
    expect((await alsNutzer(EVA, lesen)).stumm).toBe(true);
  });
  it("wer neu dazukommt, sieht die Geschichte ; wer deaktiviert wird, nichts mehr", async () => {
    await db.exec(`insert into public.profiles (id, email, role, drole, droles, aktiv, name) values ('${NEU}', 'nina.neu@example.test', 'disposition', 'verwaltung', '{}', true, 'Nina Neu')`);
    expect((await alsNutzer(NEU, lesen)).nachrichten.length).toBeGreaterThanOrEqual(4);
    await db.exec(`update public.profiles set aktiv = false where id = '${NEU}'`);
    expect(await alsNutzer(NEU, lesen)).toBeNull();
  });
  it("die Migration zweimal : derselbe Zustand", async () => {
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, DIESE), "utf8"))));
    expect(Number((await un("select count(*) as c from public.dispo_gruppe_nachrichten")).c)).toBeGreaterThanOrEqual(4);
  });
  it("Arten : Nachricht, Sprachnachricht, Empfehlung, Verweis ja ; Aufgabe, Frage, Erinnerung : abgewiesen", async () => {
    for (const [i, art] of ["audio", "empfehlung", "verweis"].entries()) {
      const r = await alsNutzer(EVA, () => un("select public.dispo_gruppe_senden($1, $2::jsonb) as r", ["art-ok-" + i, JSON.stringify({ text: "x", art, titel: "T" })]));
      expect(r.r.neu, art).toBe(true);
    }
    for (const art of ["aufgabe", "frage", "erinnerung", "irgendwas"]) {
      await expect(alsNutzer(EVA, () => q("select public.dispo_gruppe_senden($1, $2::jsonb)", ["art-nein-" + art, JSON.stringify({ text: "x", art })])), art).rejects.toThrow(/In der Gruppe nicht möglich/);
    }
    expect((await un("select count(*)::int as n from public.dispo_gruppe_nachrichten where id like 'art-nein-%'")).n).toBe(0);
  });
  it("MJ-A (relecture finale) : le titre du push suit LA règle des noms du client — jamais un e-mail ; fonction → « Gemeinsames Konto » ; rien → « Kollege »", async () => {
    const K = (i) => `00000000-0000-4000-8000-0000000001a${i}`;
    const faelle = [
      [K(1), "eva.x@example.test", "eva.x@example.test", "Dispo · Eva"],          // un « nom » qui est un e-mail : nom tiré de l'adresse
      [K(2), "dispo@josan.example", null, "Dispo · Gemeinsames Konto"],           // adresse de fonction
      [K(3), "anna.meier@example.test", null, "Dispo · Anna"],                    // sans nom : de l'adresse
      [K(4), "p.nom@example.test", "", "Dispo · P. Nom"],                         // initiale : le nom entier
      [K(5), "teamleiter@example.test", "  ", "Dispo · Gemeinsames Konto"],       // un rôle n'est pas un nom
      [K(6), "jo.o'brien@example.test", null, "Dispo · Jo"],
      [K(7), "x9@example.test", "Lena Maria Groß", "Dispo · Lena"],
    ];
    for (const [id, email, name] of faelle) {
      await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
      await db.query("insert into public.profiles (id, email, role, drole, droles, aktiv, name) values ($1, $2, 'disposition', 'verwaltung', '{}', true, $3)", [id, email, name]);
    }
    const titel = [];
    for (const [id] of faelle) {
      await alsNutzer(id, () => q("select public.dispo_gruppe_senden($1, '{\"text\":\"x\"}'::jsonb)", ["mja-" + id.slice(-2)]));
      titel.push((await un("select titel from public.notifications where quelle_id = $1", ["dg:mja-" + id.slice(-2) + ":konto:" + TOM])).titel);
    }
    expect(titel).toEqual(faelle.map((f) => f[3]));
    expect(titel.join(" ")).not.toContain("@");
  });
  it("m2 · S3 : un « zugestellt » tardif n'efface jamais « gelesen »", async () => {
    await alsNutzer(TOM, () => q("select public.dispo_gruppe_senden('s3', '{\"text\":\"s3\"}'::jsonb)"));
    await alsNutzer(EVA, () => q("select public.dispo_gruppe_vermerken(array['s3'], true)"));
    const vorher = (await un("select gelesen_am from public.dispo_gruppe_vermerke where nachricht_id = 's3' and profil = $1", [EVA])).gelesen_am;
    expect(vorher).toBeTruthy();
    await alsNutzer(EVA, () => q("select public.dispo_gruppe_vermerken(array['s3'], false)"));
    expect((await un("select gelesen_am from public.dispo_gruppe_vermerke where nachricht_id = 's3' and profil = $1", [EVA])).gelesen_am).toEqual(vorher);
  });
  it("m2 · S8 : un non-membre ne réagit pas (MA, ehemalig, compte test)", async () => {
    for (const wer of [MAX, ALT, TEST]) {
      await expect(alsNutzer(wer, () => q("select public.dispo_gruppe_reagieren('s3', '👍')")), wer).rejects.toThrow(/Berechtigung/);
    }
    expect(await q("select 1 from public.dispo_gruppe_reaktionen where nachricht_id = 's3'")).toEqual([]);
  });
  it("m5 : liste blanche du contenu — reaktionen, zugestellt, gelesenAm, fromName, id, ts factices ne sont jamais stockés", async () => {
    const roh = { text: "m5", art: "empfehlung", titel: "T", zitat: { id: "g1", name: "Tom", text: "z" },
      reaktionen: { "👍": ["eva.einsatz@example.test"] }, zugestellt: { [EVA]: "2026-01-01" }, gelesenAm: { [EVA]: "2026-01-01" },
      fromName: "Chef", id: "fremd", ts: "1999-01-01", readBy: ["x"], gruppe: "andere" };
    await alsNutzer(TOM, () => q("select public.dispo_gruppe_senden('m5', $1::jsonb)", [JSON.stringify(roh)]));
    const z = await un("select inhalt from public.dispo_gruppe_nachrichten where id = 'm5'");
    expect(z.inhalt).toEqual({ text: "m5", art: "empfehlung", titel: "T", zitat: { id: "g1", name: "Tom", text: "z" } });
  });
});
