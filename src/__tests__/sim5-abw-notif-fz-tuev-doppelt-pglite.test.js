// ============================================================
//  ABW-NOTIF-FZ-TUEV-DOPPELT-01 — UN RAPPEL IDENTIQUE NE S'ÉCRIT QU'UNE FOIS.
//
//  Famille A19 (bloc notifications). Correctif :
//  supabase/migrations/20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql
//  (ÉCRITE, JAMAIS APPLIQUÉE) et supabase/functions/notify/index.ts (CODE
//  ÉCRIT, JAMAIS DÉPLOYÉ). Aucun droit touché.
//
//  ─── LE SIGNALEMENT, ET SON STATUT ─────────────────────────────────────────
//
//  Relayé par la coordination (staging, 21 h 20 UTC) : les rappels `fz_tuev`
//  s'écriraient QUATRE fois à la même seconde, 16 lignes pour 4 couples
//  destinataire × texte, et « un navigateur ouvert = un rappel identique de
//  plus ».
//
//  ⚠ JE N'AI PAS ACCÈS AU STAGING, ET JE NE REPRODUIS PAS LE FACTEUR QUATRE.
//  Je le dis plutôt que de le maquiller. La clause ① mesure même le
//  CONTRAIRE : les trois chemins d'écriture de la maison dédupliquent
//  correctement un avis qui porte son identifiant. Le chiffre est donc
//  RELAYÉ, non vérifiable à la source par moi — et un banc qui prétendrait
//  l'avoir reproduit mentirait.
//
//  ─── MAIS DEUX MÉCANISMES PRODUISENT EXACTEMENT CE SYMPTÔME ────────────────
//
//  ② UN AVIS SANS IDENTIFIANT SE DÉDOUBLAIT À CHAQUE ÉMISSION. La branche
//     `if p_quelle_id is null` de `notification_upsert` insérait SANS AUCUN
//     `on conflict`. Deux navigateurs, deux lignes ; dix passes, dix lignes —
//     « un navigateur ouvert = un rappel identique de plus », mot pour mot.
//     → l'idempotence porte maintenant sur LE SENS (destinataire, type, titre,
//       texte, cible), et non sur une chaîne que le client compose.
//
//  ③ ET ELLE EST ÉTROITE À DESSEIN : seul un avis NON LU et NON RETIRÉ absorbe
//     le doublon. Un rappel déjà lu, ou retiré, doit pouvoir REVENIR — sinon
//     l'idempotence deviendrait un bâillon, et un fait nouveau se perdrait en
//     croyant être un doublon.
//
//  ④ DEUX TRONCATURES POUR UNE SEULE CLEF. `glocke_senden` coupe `quelle_id`
//     à 160 (`20261010110000`, l.168), la fonction edge `notify` à 120
//     (`notify/index.ts`, l.188). Un avis dont l'id dépasse 120 recevait deux
//     clefs différentes selon le chemin, et le `on conflict (empfaenger_id,
//     quelle_id)` ne pouvait plus apparier : la MÊME cloche s'écrivait deux
//     fois.
//
//  ⑤ CE RAIL-LÀ NE MORD PAS ENCORE SUR LE RAPPEL TÜV, et je le mesure plutôt
//     que de laisser croire que si : son id vaut aujourd'hui ~82 caractères
//     (`fz-tuev:<uuid>:<date>:<étage>:<an>`). Rien ne borne pourtant la
//     longueur de l'id d'un véhicule, et aucun garde ne tenait les deux
//     limites égales.
//
//  ⑥ CE QUE CE LOT NE RÉPARE PAS : `glocke_senden` invente toujours
//     `'nx-' || gen_random_uuid()` quand l'id manque (l.169) — une clef
//     FRAÎCHE à chaque fois. Un avis sans id n'a par définition pas de clef
//     stable, et le magasin n'a pas de place pour une clef de sens.
//     → `BLANC-O4-NOTIF-01`, mesuré ici pour qu'il ne se perde pas.
//
//  Décor et chargement des migrations : le modèle de la maison. Joué seul.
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

const CHEF = "00000000-0000-4000-8000-0000000000f1";
const FUHR = "00000000-0000-4000-8000-0000000000f2";
const FZ = "7a1f3c2e-5b84-4c19-9d26-0e8f4b3a7c51";   // un uuid de véhicule, comme en vrai
const TITEL = "TÜV-Termin planen";
const TEXT = "KL-VT 2607 — TÜV läuft in weniger als 1 Monat ab (2026-11-20).";
const ZIEL = { view: "fzwartung" };

/** `notification_upsert`, telle que la fonction edge `notify` l'appelle. */
const upsert = async (emp, quelle, titel = TITEL, text = TEXT) =>
  (await un(`select public.notification_upsert($1, 'fz_tuev', 'wichtig', $2, $3, $4::jsonb, $5, null, false) as id`,
    [emp, titel, text, JSON.stringify(ZIEL), quelle])).id;
const lignes = async (ou = "true") =>
  Number((await un(`select count(*) as c from public.notifications where ${ou}`)).c);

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
    insert into auth.users (id, email) values ('${CHEF}', 'chefin@beispiel.de'), ('${FUHR}', 'fuhrpark@beispiel.de');
    insert into public.profiles (id, email, role, drole, aktiv) values
      ('${CHEF}', 'chefin@beispiel.de', 'disposition', 'chefin', true),
      ('${FUHR}', 'fuhrpark@beispiel.de', 'disposition', 'fuhrpark', true);
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ABW-NOTIF-FZ-TUEV-DOPPELT-01 · ce que la maison fait DÉJÀ bien", () => {
  it("① un avis qui PORTE son identifiant ne se dédouble pas — dix émissions, une ligne", async () => {
    // C'est la mesure qui DÉMENT la première hypothèse, et je la garde :
    // le `on conflict (empfaenger_id, quelle_id)` fait son travail. Le facteur
    // quatre du signalement ne vient donc PAS de là, et un banc qui
    // prétendrait l'avoir reproduit mentirait.
    await db.exec("delete from public.notifications");
    const id = `fz-tuev:${FZ}:2026-11-20:30:dispo:chefin`;
    const vus = new Set();
    for (let i = 0; i < 10; i++) vus.add(await upsert(CHEF, id));
    expect(await lignes(), "dix émissions, UNE ligne").toBe(1);
    expect(vus.size, "et toujours le même id de ligne rendu").toBe(1);
  });

  it("⑤ l'id d'un rappel TÜV vaut ~82 caractères — ce rail ne mord pas encore sur lui", () => {
    // La forme vient du code, pas de ma mémoire.
    const src = fs.readFileSync(path.join(ROOT, "src", "modules", "fuhrpark", "components", "FuhrparkWaechter.jsx"), "utf8");
    expect(src, "la clef porte le véhicule, sa date et l'étage").toContain(
      "const key = `fz-tuev:${f.id}:${f.tuevBis || \"-\"}:${abgelaufen ? \"abgelaufen\" : stufe}`");
    expect(src, "et l'adresse du destinataire").toContain("id: `${key}:${an}`");
    const reel = `fz-tuev:${FZ}:2026-11-20:abgelaufen:dispo:fuhrpark`;
    expect(reel.length, "sous les 120 de notify, donc le rail ④ ne mord pas ici").toBeLessThan(120);
    expect(reel.length, "mais rien ne borne la longueur d'un id de véhicule").toBeGreaterThan(60);
  });
});

describe("ABW-NOTIF-FZ-TUEV-DOPPELT-01 · un avis SANS identifiant", () => {
  it("② dix émissions identiques n'écrivent plus qu'UNE ligne", async () => {
    // AVANT : la branche `if p_quelle_id is null` insérait SANS `on conflict`.
    // Dix passes, dix lignes. C'est « un navigateur ouvert = un rappel
    // identique de plus », mot pour mot.
    await db.exec("delete from public.notifications");
    const vus = new Set();
    for (let i = 0; i < 10; i++) vus.add(await upsert(CHEF, null));
    expect(await lignes(), "dix émissions, UNE ligne").toBe(1);
    expect(vus.size, "et le même id rendu à chaque fois").toBe(1);
    // l'idempotence porte sur LE SENS : un texte différent est un autre avis.
    await upsert(CHEF, null, TITEL, "SB-VT 2604 — TÜV läuft in weniger als 1 Monat ab (2026-11-22).");
    expect(await lignes(), "un autre véhicule est un autre avis").toBe(2);
    // et un autre destinataire aussi.
    await upsert(FUHR, null);
    expect(await lignes(), "un autre destinataire est un autre avis").toBe(3);
  });

  it("③ mais un avis déjà LU, ou RETIRÉ, peut revenir — l'idempotence n'est pas un bâillon", async () => {
    await db.exec("delete from public.notifications");
    const a = await upsert(CHEF, null);
    expect(await lignes(), "une ligne").toBe(1);
    // la personne le lit : un fait nouveau doit pouvoir le rappeler.
    await db.query("update public.notifications set gelesen_am = now() where id = $1", [a]);
    const b = await upsert(CHEF, null);
    expect(b, "un avis NEUF, pas l'ancien").not.toBe(a);
    expect(await lignes(), "deux lignes, et c'est voulu").toBe(2);
    // retiré : de même.
    await db.exec("update public.notifications set zurueckgezogen_am = now() where gelesen_am is null");
    await upsert(CHEF, null);
    expect(await lignes(), "le retrait ne baîllonne pas non plus").toBe(3);
  });
});

describe("ABW-NOTIF-FZ-TUEV-DOPPELT-01 · une seule règle de longueur pour une seule clef", () => {
  it("④ les deux anciennes coupes donnaient deux lignes pour une seule cloche", async () => {
    // LE DÉFAUT, MESURÉ. Un id de 130 caractères : le magasin le gardait
    // entier (coupe 160), la fonction edge `notify` le coupait à 120. Deux
    // clefs, donc deux lignes — et le `on conflict (empfaenger_id,
    // quelle_id)` ne pouvait plus les apparier. C'est le défaut lui-même, que
    // je joue avec les DEUX anciennes limites pour qu'il reste lisible.
    //
    // ⚠ CETTE CLAUSE MESURE, ELLE NE GARDE PAS : elle passe aussi SANS le
    // correctif (les deux coupes diffèrent de toute façon, et deux fois 160
    // apparient de toute façon). Ce qui GARDE le rail ④, ce sont ④bis (la
    // règle vit dans la fonction) et ⑤bis (les deux fichiers portent la même
    // limite) — tous deux rouges sans le correctif. Je le dis ici plutôt que
    // de laisser compter cette clause pour une protection.
    await db.exec("delete from public.notifications");
    const longId = "fz-tuev:" + "a".repeat(130 - 8);
    expect(longId.length).toBe(130);
    const a = await upsert(CHEF, longId.slice(0, 120));   // l'ancienne coupe de notify
    const b = await upsert(CHEF, longId.slice(0, 160));   // celle de glocke_senden
    expect(b, "deux clefs : deux lignes pour une seule cloche").not.toBe(a);
    expect(await lignes(), "DEUX lignes — le défaut").toBe(2);

    // LA RÈGLE UNIQUE. Les deux chemins coupent maintenant au même endroit,
    // donc la même cloche retombe sur la même ligne.
    await db.exec("delete from public.notifications");
    const c = await upsert(CHEF, longId.slice(0, 160));   // notify, désormais
    const d = await upsert(CHEF, longId.slice(0, 160));   // le magasin
    expect(d, "la même cloche, la même ligne").toBe(c);
    expect(await lignes(), "UNE ligne").toBe(1);
  });

  it("④bis et le serveur coupe lui-même, pour qu'un appelant oublieux ne dédouble pas", async () => {
    // La règle de longueur vit à UN seul endroit : la fonction. Un id de 170
    // caractères et le même avec une queue en plus désignent la même cloche.
    await db.exec("delete from public.notifications");
    const trop = "fz-tuev:" + "a".repeat(170 - 8);
    expect(trop.length).toBe(170);
    const a = await upsert(CHEF, trop);
    const b = await upsert(CHEF, trop + "ZZZZZZZZZZ");
    expect(b, "une queue au-delà de 160 ne fait pas une cloche de plus").toBe(a);
    expect(await lignes(), "UNE ligne").toBe(1);
    const garde = Number((await un(
      `select count(*) as c from public.notifications where length(quelle_id) = 160`)).c);
    expect(garde, "et la clef stockée fait exactement 160").toBe(1);
  });

  it("⑤bis les deux fichiers portent désormais la MÊME limite, et un garde le dit", () => {
    const magasin = fs.readFileSync(path.join(MIG, "20261010110000_w532_glocke_tabellen.sql"), "utf8");
    expect(magasin, "glocke_senden coupe à 160").toContain("left(btrim(coalesce(v_n ->> 'id', '')), 160)");
    const notify = fs.readFileSync(path.join(ROOT, "supabase", "functions", "notify", "index.ts"), "utf8");
    expect(notify, "notify coupe à 160 lui aussi").toContain("clean(b?.id).slice(0, 160)");
    expect(notify, "et plus à 120").not.toContain("clean(b?.id).slice(0, 120)");
    const mien = fs.readFileSync(path.join(MIG, "20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql"), "utf8");
    expect(mien, "le serveur coupe à 160 aussi").toContain("left(btrim(coalesce(p_quelle_id, '')), 160)");
  });
});

describe("ABW-NOTIF-FZ-TUEV-DOPPELT-01 · ce que ce lot ne répare pas", () => {
  it("⑥ `glocke_senden` invente encore une clef fraîche quand l'id manque (BLANC-O4-NOTIF-01)", () => {
    // Un avis sans id n'a par définition pas de clef stable, et le magasin n'a
    // pas de place pour une clef de sens. Le banc fige l'écart plutôt que de
    // laisser croire que le lot a tout fermé.
    const magasin = fs.readFileSync(path.join(MIG, "20261010110000_w532_glocke_tabellen.sql"), "utf8");
    expect(magasin, "la clef inventée est toujours là").toContain(
      "if v_quelle is null then v_quelle := 'nx-' || gen_random_uuid()::text; end if;");
  });
});
