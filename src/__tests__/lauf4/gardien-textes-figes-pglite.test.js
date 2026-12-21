// ============================================================
//  LAUF 4 · GARDIEN ② (LESER-DES-PLANS.jsonl) — LA FAMILLE DES TEXTES FIGÉS
//  N'A AUCUN GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  QUATRE LECTEURS, UNE SEULE MALADIE : chacun écrit `to_char(<datum>,
//  'DD.MM.YYYY')` DANS UN TEXTE STOCKÉ, au moment précis du geste — jamais
//  recalculé ensuite, même si la colonne qui a servi à l'écrire est corrigée
//  plus tard (mémoire de la maison, lot K14 : « aucune Schicht n'est datée
//  par schichten.datum », mais ces quatre portes le font quand même) :
//   ① zuweisung_benachrichtigen (…notification_triggers.sql:120) — « Neue
//      Schicht am %s » à la création de la Zuweisung ;
//   ② schicht_storno_benachrichtigen (…notification_triggers.sql:210) —
//      « Die Schicht am %s findet nicht statt » à l'annulation ;
//   ③ whatsapp_eingang_benachrichtigen (…notification_triggers.sql:247,
//      lu via la jointure l.236) — « … Schicht am %s » au retour WhatsApp.
//      CONSTAT EN PLUS DE LA CARTE DE K14 : son trigger (trg_70_eingang) est
//      resté attaché à l'ANCIENNE table whatsapp_rueckmeldungen, renommée
//      whatsapp_rueckmeldungen_17_07 par le lot M1 (20260912140000, l.441) au
//      profit d'une table NEUVE du même nom, aux colonnes différentes. Aucune
//      autre migration ne cite plus cette fonction : la porte existe, la
//      colonne qu'elle lit est bien fragile, mais l'écriture d'aujourd'hui ne
//      l'atteint plus. Nommé ici, pas caché ;
//   ④ schicht_konversation_sichern (…p6_chat_schicht.sql:153) — le TITRE du
//      fil de discussion de la Schicht, posé une fois, jamais réécrit (son
//      propre code le dit : si le fil existe déjà, il rend l'ancien titre
//      sans le relire, l.149-151).
//
//  CE QUE CE BANC PROUVE, PAS SUPPOSE. Il écrit une Schicht à une date VRAIE,
//  déclenche chacun des quatre textes à cette date (ils sont corrects), PUIS
//  décale la colonne d'un jour (la même panne mesurée en production du 10 au
//  12.10.2026, lot K14) et déclenche à nouveau des gestes neufs : les textes
//  déjà écrits restent inchangés (FIGÉS, pas corrigés rétroactivement — ce
//  n'est pas le défaut, c'est la doctrine : un avis déjà envoyé ne se
//  réécrit pas) et les textes ÉCRITS APRÈS le décalage portent la date
//  fausse, pour toujours. La première clause fixe la forme lue dans chaque
//  source ; si l'une change, le banc le dit au lieu de mesurer en silence
//  une porte qu'il ne reconnaît plus.
//
//  PGlite en mémoire, toutes les migrations du dépôt, même décor que le banc
//  de K14. Aucun réseau, aucun monde touché. Joué seul (discipline RAM).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");
const NOTIF_MIGRATION = "20260717100002_p2_notification_triggers.sql";
const CHAT_MIGRATION = "20260718500000_p6_chat_schicht.sql";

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

const decaleDeUnJour = (schichtId) => db.exec(`
  select set_config('josan.intern', 'on', false);
  update public.schichten set datum = datum - 1 where id = '${schichtId}';
  select set_config('josan.intern', '', false);
`);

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
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await db.exec("set timezone to 'UTC'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
//  LA FORME DU CODE MESURÉ. Une seule forme connue pour chacun des quatre.
// ------------------------------------------------------------
const NOTIF_SRC = fs.readFileSync(path.join(MIG, NOTIF_MIGRATION), "utf8");
const CHAT_SRC = fs.readFileSync(path.join(MIG, CHAT_MIGRATION), "utf8");
const corps = (src, debut, suivant) => {
  const i = src.indexOf(debut);
  const j = src.indexOf(suivant, i + 10);
  return src.slice(i, j > i ? j : undefined);
};
const DEF_ZUWEISUNG = corps(NOTIF_SRC, "create or replace function public.zuweisung_benachrichtigen",
  "create or replace function public.schicht_storno_benachrichtigen");
const DEF_STORNO = corps(NOTIF_SRC, "create or replace function public.schicht_storno_benachrichtigen",
  "create or replace function public.whatsapp_eingang_benachrichtigen");
const DEF_WHATSAPP = corps(NOTIF_SRC, "create or replace function public.whatsapp_eingang_benachrichtigen",
  "create or replace function public.erinnerungen_verarbeiten");
const DEF_KONV = corps(CHAT_SRC, "create or replace function public.schicht_konversation_sichern",
  "create or replace function public.schicht_team_sync");

const FIGE = /to_char\s*\(\s*(s2?\.|new\.|v\.)?datum\s*,\s*'DD\.MM\.YYYY'\s*\)/;
const GESTALT = {
  zuweisung: FIGE.test(DEF_ZUWEISUNG) ? "to_char_fige" : "inconnu",
  storno: FIGE.test(DEF_STORNO) ? "to_char_fige" : "inconnu",
  whatsapp: FIGE.test(DEF_WHATSAPP) ? "to_char_fige" : "inconnu",
  konversation: /to_char\s*\(\s*s\.datum\s*,\s*'DD\.MM\.YYYY'\s*\)/.test(DEF_KONV) ? "to_char_fige" : "inconnu",
};

describe("LAUF 4 · gardien ② · la famille des textes figés (avis + titre de fil)", () => {
  let baustelleId, maId, schichtId, profilMa, profilEinsatzleiter;
  const AUTH_MA = "00000000-0000-4000-8000-0000000014b1";
  const AUTH_EL = "00000000-0000-4000-8000-0000000014b2";

  beforeAll(async () => {
    baustelleId = (await eins("insert into public.baustellen (name) values ('Gardien2 Baustelle') returning id")).id;
    maId = (await eins("insert into public.mitarbeiter (name) values ('Gardien Deux') returning id")).id;
    schichtId = (await eins(
      "insert into public.schichten (baustelle_id, datum) values ($1, '2026-11-23') returning id", [baustelleId])).id;
    await q("insert into auth.users (id, email) values ($1, 'g2-ma@test'), ($2, 'g2-el@test')", [AUTH_MA, AUTH_EL]);
    profilMa = (await eins(
      "insert into public.profiles (id, email, mitarbeiter_uuid, aktiv) values ($1, 'g2-ma@test', $2, true) returning id",
      [AUTH_MA, maId])).id;
    profilEinsatzleiter = (await eins(
      "insert into public.profiles (id, email, rolle, aktiv) values ($1, 'g2-el@test', 'einsatzleiter', true) returning id",
      [AUTH_EL])).id;
  });

  it("forme connue des quatre portes : to_char(…datum…, 'DD.MM.YYYY') figé dans un texte stocké", () => {
    expect(GESTALT.zuweisung, `zuweisung_benachrichtigen, forme non reconnue :\n${DEF_ZUWEISUNG.slice(0, 400)}`).toBe("to_char_fige");
    expect(GESTALT.storno, `schicht_storno_benachrichtigen, forme non reconnue :\n${DEF_STORNO.slice(0, 400)}`).toBe("to_char_fige");
    expect(GESTALT.whatsapp, `whatsapp_eingang_benachrichtigen, forme non reconnue :\n${DEF_WHATSAPP.slice(0, 400)}`).toBe("to_char_fige");
    expect(GESTALT.konversation, `schicht_konversation_sichern, forme non reconnue :\n${DEF_KONV.slice(0, 400)}`).toBe("to_char_fige");
  });

  let titreFil;

  // ============================================================
  //  QCM 30.10.2026 · E2 (Inhaber) — « Cloches « équipe » et « confirmation »
  //  en double → L'APP SEULE, ET RETIRER LES ANCIENNES CLOCHES DU SERVEUR ».
  //
  //  Diese beiden Klauseln prüften, dass der TRIGGER den Avis schreibt. Genau
  //  den nimmt der Entscheid weg (Migration 20261031123601). Die Klauseln sind
  //  deshalb auf den neuen Wahrheitsstand gepinnt — und dabei SCHÄRFER
  //  geworden, nicht schwächer:
  //   · der Trigger schreibt die Glocke nicht mehr (neu),
  //   · der Fadentitel, den derselbe Trigger-Block schreibt, bleibt und bleibt
  //     eingefroren — das war und ist der Gegenstand dieser Wache,
  //   · die Strecke selbst geht nicht verloren: die App schickt dieselbe
  //     Glocke (`notifications/ereignisse.js:459`), und zwar HINTER dem Tor
  //     „Plan an alle senden" (App.jsx:8882, Anordnung des Inhabers vom
  //     24.10.) — ein Tor, das der Server-Trigger nie kannte.
  // ============================================================
  it("E2 · la Zuweisung n'écrit PLUS d'avis côté serveur ; le titre du fil, lui, est écrit et figé", async () => {
    await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [schichtId, maId]);
    const avis = await q(
      "select titel from public.notifications where empfaenger_id = $1 and typ = 'schicht_zuweisung'",
      [profilMa]);
    expect(avis.length, "E2 : le déclencheur ne double plus la cloche de l'app").toBe(0);
    const konv = await eins("select titel from public.konversationen where typ = 'schicht' and ref_id = $1", [schichtId]);
    titreFil = konv.titel;
    expect(titreFil).toBe("Gardien2 Baustelle · 23.11.2026");
  });

  it("la colonne se décale d'un jour ; le texte DÉJÀ ÉCRIT reste FIGÉ, inchangé", async () => {
    await decaleDeUnJour(schichtId);
    expect((await eins("select datum::text as d from public.schichten where id = $1", [schichtId])).d).toBe("2026-11-22");
    const konv = await eins("select titel from public.konversationen where typ = 'schicht' and ref_id = $1", [schichtId]);
    expect(konv.titel, "le titre du fil est figé à sa création").toBe(titreFil);
    // et l'avis ne REVIENT pas non plus par la bande : aucune ligne, avant comme après.
    const avis = await q(
      "select titel from public.notifications where empfaenger_id = $1 and typ = 'schicht_zuweisung'",
      [profilMa]);
    expect(avis.length).toBe(0);
  });

  it("colonne DÉCALÉE : l'annulation n'écrit PLUS de texte serveur au mauvais jour (AUD E6 ⑤ : la cloche est celle de l'app)", async () => {
    // Avant 20261105040400 : schicht_storno_benachrichtigen notifiait le MITARBEITER
    // (benachrichtige_mitarbeiter) avec « Die Schicht am 22.11.2026 findet nicht statt. »
    // — la date fausse, figée. La jumelle serveur est tombée (« une cloche par fait ») :
    // le défaut mesuré ne peut plus s'écrire.
    await q("update public.schichten set status = 'storniert' where id = $1", [schichtId]);
    const avis = await q(
      "select text from public.notifications where empfaenger_id = $1 and typ = 'schicht_storniert'",
      [profilMa]);
    expect(avis.length, "plus de cloche serveur « Baustelle storniert »").toBe(0);
  });

  // CONSTAT EN PLUS DE LESER-DES-PLANS.jsonl : le trigger trg_70_eingang qui
  // porte whatsapp_eingang_benachrichtigen() est resté attaché à l'ANCIENNE
  // table whatsapp_rueckmeldungen quand le lot M1 (20260912140000, l.441) l'a
  // renommée whatsapp_rueckmeldungen_17_07 pour créer une table NEUVE du même
  // nom, aux colonnes différentes (woche_tag/namens_schluessel/mitarbeiter_id,
  // sans zuweisung_id). Aucune autre migration ne cite plus cette fonction :
  // la porte n'est plus atteinte par l'écriture d'aujourd'hui, seulement par
  // l'ancienne table, qui existe encore mais que rien n'écrit plus. Ce banc le
  // prouve en écrivant là où le trigger vit RÉELLEMENT.
  it("colonne DÉCALÉE : un retour WhatsApp (table héritée 17_07, seule à porter le trigger) écrit « … Schicht am 22.11.2026 »", async () => {
    const zid = (await eins("select id from public.zuweisungen where schicht_id = $1 and mitarbeiter_id = $2", [schichtId, maId])).id;
    await q(`insert into public.whatsapp_rueckmeldungen_17_07 (zuweisung_id, antwort) values ($1, 'bestaetigt')`, [zid]);
    const avis = await eins(
      "select text from public.notifications where empfaenger_id = $1 and typ = 'whatsapp_eingang' order by created_at desc limit 1",
      [profilEinsatzleiter]);
    expect(avis.text).toMatch(/Schicht am 22\.11\.2026\.$/);
  });

  it("la table vivante whatsapp_rueckmeldungen (post-M1) n'a plus ce trigger : une insertion n'y crée aucun avis", async () => {
    const avant = (await eins(
      "select count(*)::int as n from public.notifications where typ = 'whatsapp_eingang'")).n;
    await q(`insert into public.whatsapp_rueckmeldungen
      (woche_tag, namens_schluessel, mitarbeiter_id, schicht_id, antwort, empfangen_am)
      values ('23.11-29.11.26', 'gardien-deux', $1, $2, 'bestaetigt', now())`, [maId, schichtId]);
    const apres = (await eins(
      "select count(*)::int as n from public.notifications where typ = 'whatsapp_eingang'")).n;
    expect(apres, "aucun avis nouveau : la table vivante n'a pas de trigger whatsapp_eingang_benachrichtigen").toBe(avant);
  });
});
