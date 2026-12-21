// ============================================================
//  BLANC-O4-NOTIF-02 — UNE CLEF INVENTEE N APPARIE RIEN, ET NE NOMME PERSONNE.
//
//  Ma propre reserve, laissee ouverte au maillon 3 (ABW-PUSH-ZUSTELLUNG-01) et
//  a FZ-TUEV-DOPPELT, nommee BLANC-O4-NOTIF-02 par la coordination. Pour le
//  train 4 : la migration est ECRITE, JAMAIS APPLIQUEE.
//
//  LE FAIT, DANS `glocke_senden` (20261010110000 l.169, reprise telle quelle
//  par ma 20261022223000) :
//
//    if v_quelle is null then v_quelle := 'nx-' || gen_random_uuid()::text; end if;
//
//  Quand l avis n a pas d identifiant, la fonction en INVENTE un. Deux
//  consequences, et la seconde est de MON fait.
//
//  ① L APPARIEMENT NE PEUT PLUS AVOIR LIEU. Le `on conflict (empfaenger_id,
//     quelle_id) where quelle_id is not null` juste en dessous ne trouve
//     jamais rien, puisque la clef est FRAICHE a chaque emission. Dix
//     emissions du meme avis = dix lignes. C est le meme defaut que
//     FZ-TUEV-DOPPELT, mais sur l autre chemin d ecriture : la fonction
//     notification_upsert a ete corrigee (20261023000000), celle-ci non.
//
//  ② LE REFUS NOMME UNE CHAINE QUE PERSONNE NE RECONNAIT, et c est MA ligne.
//     Mon maillon 3 a ajoute `v_ohne := v_ohne || v_quelle` pour qu un avis
//     sans destinataire se NOMME (X05 : « un refus ne se tait jamais »). Mais
//     quand l id manque, ce qui part dans `ohne_empfaenger` est le
//     `nx-<uuid>` invente a la ligne d avant — un refus qui parle, oui, mais
//     dans une langue que personne ne comprend. Un refus illisible est a
//     peine mieux qu un refus muet.
//
//  LE CORRECTIF EST CELUI QUE J AI DEJA ECRIT AILLEURS, et c est sa force :
//  ne plus inventer de clef, laisser `quelle_id` a NULL (le `on conflict`
//  partiel l ignore alors correctement, comme il est ecrit pour le faire), et
//  porter l idempotence sur LE SENS — exactement la regle de
//  notification_upsert : destinataire, typ, titel, text, ziel, et seulement
//  si l avis est NON LU et NON RETIRE. AUCUNE COLONNE NEUVE, donc aucune
//  migration de schema : c est ce qui me faisait dire au maillon 3 que je ne
//  prenais pas ce geste seul. Je m etais trompe sur la porte a prendre.
//
//  Decor et chargement des migrations : le modele de la maison. Joue seul.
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

// --- les comptes du banc -----------------------------------------------------
const DISPO = "00000000-0000-4000-8000-0000000000c1";   // role disposition, drole plan
const LOHN  = "00000000-0000-4000-8000-0000000000c2";   // role MITARBEITER, mais droles = {plan}
const MA    = "00000000-0000-4000-8000-0000000000c3";   // un salarié abonné
const MAUUID = "00000000-0000-4000-8000-0000000000d3";
const MAIL_DISPO = "dispo.chef@beispiel.de";

const als = async (sub) =>
  db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, role: "authenticated" })]);

/** `glocke_senden`, telle que le client l'appelle. */
const senden = async (liste) => (await un("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)])).r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  await db.exec(`
    insert into auth.users (id, email) values
      ('${DISPO}', '${MAIL_DISPO}'), ('${LOHN}', 'lohn@beispiel.de'), ('${MA}', 'ma@beispiel.de');
    insert into public.mitarbeiter (id, source_key, name) values ('${MAUUID}', 'MA-777', 'Siebenmann');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ('${DISPO}', '${MAIL_DISPO}', 'disposition', 'plan', '{}', true, null, null),
      -- ce compte PORTE le drole « plan » mais son role n'est PAS disposition
      ('${LOHN}',  'lohn@beispiel.de', 'mitarbeiter', null, array['plan'], true, null, null),
      ('${MA}',    'ma@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-777', '${MAUUID}');
    insert into public.push_subscriptions (profile_id, endpoint, keys) values
      ('${MA}', 'https://fcm.example/ma-777', '{"p256dh":"x","auth":"y"}'),
      ('${DISPO}', 'https://fcm.example/dispo', '{"p256dh":"x","auth":"y"}');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const lignes = async (ou = "true") =>
  Number((await un(`select count(*) as c from public.notifications where ${ou}`)).c);
const AVIS_SANS_ID = { an: "ma:MA-777", typ: "nachricht", titel: "Zeiterfassung prüfen",
                       text: "Bitte die Zeiten der letzten Woche prüfen.", prioritaet: "wichtig" };

describe("BLANC-O4-NOTIF-02 · ① une clef fraiche n apparie rien", () => {
  it("dix emissions d un avis SANS identifiant n ecrivent plus qu UNE ligne", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    const vus = [];
    for (let i = 0; i < 10; i++) vus.push(await senden([AVIS_SANS_ID]));
    expect(await lignes(), "dix emissions, UNE ligne").toBe(1);
    // et le compte le DIT : une seule ecriture, neuf reemissions a l identique.
    expect(vus[0].geschrieben, "la premiere ecrit").toBe(1);
    expect(vus[9].geschrieben, "la dixieme n ecrit rien").toBe(0);
    expect(vus[9].unveraendert, "elle est reemise a l identique").toBe(1);
  });

  it("et la clef stockee est NULL, non un nx- invente", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    await senden([AVIS_SANS_ID]);
    const q = (await un("select quelle_id from public.notifications limit 1")).quelle_id;
    expect(q, "quelle_id reste NULL quand l avis n a pas d identifiant").toBeNull();
    const nx = await lignes("quelle_id like 'nx-%'");
    expect(nx, "aucune clef inventee en table").toBe(0);
  });
});

describe("BLANC-O4-NOTIF-02 · ② un refus nomme ce qu on reconnait", () => {
  it("ohne_empfaenger ne rend plus un nx-<uuid> illisible", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    // une adresse qui ne designe personne, et un avis sans identifiant
    const r = await senden([{ ...AVIS_SANS_ID, an: "ma:MA-NIEMAND" }]);
    expect(r.ohne_empfaenger, "l avis est bien nomme comme sans destinataire").toHaveLength(1);
    const nom = String(r.ohne_empfaenger[0]);
    expect(nom, "et le nom n est PAS un nx- invente").not.toMatch(/^nx-/);
    expect(nom, "il porte l adresse refusee").toContain("ma:MA-NIEMAND");
    expect(nom, "et le titre, pour qu on sache DE QUOI on parle").toContain("Zeiterfassung prüfen");
  });

  it("un avis QUI PORTE son identifiant se nomme toujours par lui", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    const r = await senden([{ ...AVIS_SANS_ID, id: "zeit:2026-KW43:ma", an: "ma:MA-NIEMAND" }]);
    expect(r.ohne_empfaenger).toEqual(["zeit:2026-KW43:ma"]);
  });
});

describe("BLANC-O4-NOTIF-02 · ce que le correctif ne doit PAS casser", () => {
  it("un avis AVEC identifiant apparie comme avant", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    const a = { ...AVIS_SANS_ID, id: "zeit:2026-KW43:ma" };
    for (let i = 0; i < 5; i++) await senden([a]);
    expect(await lignes(), "cinq emissions, UNE ligne").toBe(1);
  });

  it("un TEXTE different est un autre avis, meme sans identifiant", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    await senden([AVIS_SANS_ID]);
    await senden([{ ...AVIS_SANS_ID, text: "Bitte die Zeiten des letzten MONATS prüfen." }]);
    expect(await lignes(), "deux avis distincts").toBe(2);
  });

  it("et l idempotence reste ETROITE : un avis LU peut revenir", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    await senden([AVIS_SANS_ID]);
    await db.exec("update public.notifications set gelesen_am = now()");
    const r = await senden([AVIS_SANS_ID]);
    expect(await lignes(), "deux lignes, et c est voulu").toBe(2);
    expect(r.geschrieben, "la seconde est bien une ECRITURE").toBe(1);
  });

  it("la clef inventee a disparu du CODE de glocke_senden", () => {
    // Sur le CODE seul : l en-tete de la migration CITE la ligne fautive pour
    // l expliquer, et c est tres bien — ce qu on exige, c est qu elle ne soit
    // plus EXECUTEE, pas qu on cesse d en parler.
    const codeSeul = (t) => t.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    const neuf = fs.readFileSync(path.join(MIG,
      "20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql"), "utf8");
    expect(neuf, "la migration NEUVE redefinit glocke_senden")
      .toContain("create or replace function public.glocke_senden(p_liste jsonb)");
    expect(codeSeul(neuf), "et n invente plus de clef").not.toContain("'nx-' || gen_random_uuid()");
    // La migration d origine n est PAS reecrite : elle garde sa ligne.
    const vieux = fs.readFileSync(path.join(MIG, "20261010110000_w532_glocke_tabellen.sql"), "utf8");
    expect(vieux, "l histoire reste telle qu elle fut")
      .toContain("v_quelle := 'nx-' || gen_random_uuid()::text");
  });
});
