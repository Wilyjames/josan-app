// ============================================================
//  ABW-STAGING-NOTIFICATIONS-LANGSAM-01 — LA POLICY DE LA CLOCHE APPELLE SA
//  FONCTION UNE FOIS PAR LIGNE.
//
//  Famille A19, maillon 2. Périmètre d'O4 étendu par écrit au §0 bis le 22.10
//  à 22 h 02 (`d21ac68f5`) pour `supabase/migrations/` — écrites, jamais
//  appliquées.
//
//  ⚠ CE LOT NE LIVRE AUCUNE MIGRATION, ET C'EST VOULU. La cause est le texte
//  d'une POLICY, c'est-à-dire un DROIT, et mon interdit est explicite : « tu
//  ne touches à AUCUN droit ». Ce banc MESURE donc la cause, et le fix porte
//  le texte prêt à coller pour qui porte ce périmètre. Ce que je peux prouver
//  sans toucher à rien, je le prouve ; ce que je ne peux pas écrire, je ne
//  l'écris pas.
//
//  CE QUI EST ÉCRIT AU DÉPÔT, et qui m'a mis sur la piste :
//  `COORDINATION.md:563-570` — les timeouts du staging datent du 21.10 à
//  08:29 UTC, et « leurs contextes nomment l'abonnement Realtime, la policy
//  d'ÉCRITURE d'`app_state` (`app_state_schreibbar`, qui dépasse son budget
//  "during startup") et `notifications` ». Avec, pour la campagne, une règle :
//  « une écriture SIM5 qui ne passe pas au staging doit d'abord être
//  départagée d'un timeout de la policy d'écriture avant d'être écrite comme
//  défaut de l'app ». Ce lot fait exactement cela, et trouve la policy.
//  (Les « 85 ms » sont RELAYÉS d'une session pair, non relisibles par moi.)
//
//  LA CAUSE. `public.eigene_meldungs_kanaele()` est `language sql STABLE` et
//  fait quatre sous-requêtes sur `profiles` plus une jointure sur
//  `mitarbeiter`. La policy `notifications_select_an` l'appelle NUE :
//
//      using (an is not null and an = any (public.eigene_meldungs_kanaele()))
//
//  Or PostgreSQL ne replie en constante que l'`IMMUTABLE`. Une fonction
//  `STABLE` appelée nue dans un `using` est réévaluée À CHAQUE LIGNE. La
//  maison connaît le remède et l'applique à ses AUTRES fonctions de RLS —
//  `(select auth.uid())`, `(select public.authorize('dateien.write'))`,
//  `(select public.eigene_mitarbeiter_id())`.
//
//  ⚠ ET CE N'EST PAS UN OUBLI ISOLÉ — MESURÉ, APRÈS M'ÊTRE TROMPÉ UNE FOIS.
//  NEUF policies sur SIX tables appellent `eigene_meldungs_kanaele()`, et
//  AUCUNE ne l'enveloppe : 17 appels par ligne au total, car plusieurs `qual`
//  la citent deux fois et deux policies la portent dans leur `using` ET dans
//  leur `with check`. Cinq de ces neuf l'appellent même DANS un `EXISTS`
//  corrélé, donc une fois par ligne extérieure et par ligne du balayage
//  intérieur. Ma première version de la clause ② comptait ces cinq comme
//  « enveloppées » parce que leur texte contient « ( SELECT » — c'était faux,
//  et la clause porte maintenant l'erreur avec sa correction.
//
//  POURQUOI LA MAISON NE L'A PAS FAIT ICI, et c'est la vraie trouvaille : le
//  réflexe `(select f())` NE COMPILE PAS pour une fonction qui rend un
//  TABLEAU. `an = any ((select f()))` est lu comme `ANY(sous-requête)`, donc
//  Postgres compare `text = text[]` et refuse. Le wrapper habituel de la
//  maison était inapplicable tel quel — il fallait passer par `unnest`. La
//  clause ③ le mesure, parce qu'un correctif qu'on croit évident et qui ne
//  compile pas est précisément ce qui fait abandonner une optimisation.
//
//  QUI PAIE, ET QUI NE PAIE PAS — à ne pas confondre avec le maillon 1 :
//  `push_uhr_ticken` est `SECURITY DEFINER`, donc elle contourne la RLS et ne
//  paie PAS ce coût. Le cron et la cloche sont deux défauts DISTINCTS. Celui-ci
//  est au chemin CLIENT : toute lecture de `notifications` par un compte
//  connecté. Clause ⑥.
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
/** Le prédicat de la policy, écrit DEUX fois : tel qu'il est installé, et tel
 *  que le fix le propose. On les évalue côte à côte sur les mêmes lignes. */
const NU = "(n.an is not null and n.an = any (public.eigene_meldungs_kanaele()))";
const UNNEST = "(n.an is not null and n.an in (select unnest(public.eigene_meldungs_kanaele())))";

/** Se présenter comme un compte. Aucun droit n'est modifié : on pose les
 *  claims que la passerelle poserait, rien d'autre. */
const als = async (sub) =>
  db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, role: "authenticated" })]);

const P1 = "00000000-0000-4000-8000-0000000000a1";
const P2 = "00000000-0000-4000-8000-0000000000a2";
const M1 = "00000000-0000-4000-8000-0000000000b1";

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

  // --- deux comptes et un salarié, de quoi faire parler les quatre branches
  //     de eigene_meldungs_kanaele (konto, dispo, ma, global).
  await db.exec(`
    insert into auth.users (id, email) values
      ('${P1}', 'Anna@Beispiel.DE'), ('${P2}', 'bodo@beispiel.de')
      on conflict (id) do nothing;
    insert into public.mitarbeiter (id, source_key, name)
      values ('${M1}', 'MA-001', 'Mustermann') on conflict (id) do nothing;
    insert into public.profiles (id, email, drole, droles, mitarbeiter_uuid)
      values ('${P1}', 'Anna@Beispiel.DE', 'disposition', array['lohn'], '${M1}')
      on conflict (id) do update set email = excluded.email, drole = excluded.drole,
        droles = excluded.droles, mitarbeiter_uuid = excluded.mitarbeiter_uuid;
    insert into public.profiles (id, email, drole, droles, mitarbeiter_uuid)
      values ('${P2}', 'bodo@beispiel.de', 'kraftstoff', '{}', null)
      on conflict (id) do update set email = excluded.email, drole = excluded.drole,
        droles = excluded.droles, mitarbeiter_uuid = excluded.mitarbeiter_uuid;
  `);
  // --- des avis couvrant TOUS les cas d'adresse, y compris ceux qui ne
  //     doivent PAS être vus, et le cas `an is null` (avis nominatif).
  const adressen = ["global", "konto:anna@beispiel.de", "konto:bodo@beispiel.de",
    "dispo:disposition", "dispo:lohn", "dispo:kraftstoff", "dispo:andere",
    "ma:MA-001", "ma:MA-999", "konto:ANNA@BEISPIEL.DE", "", null];
  for (const [i, a] of adressen.entries())
    await db.query(
      `insert into public.notifications (empfaenger_id, typ, titel, an)
       values ($1, 'banc', $2, $3)`,
      [a === null ? P1 : null, `avis ${i}`, a]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ABW-STAGING-NOTIFICATIONS-LANGSAM-01 · la policy installée", () => {
  it("① la cloche n'appelle PLUS sa fonction nue : cpu_2110 (train 2) l'a enveloppée, et cela tient", async () => {
    // Lu sur la policy INSTALLÉE (pg_policies). TRAIN 3 (coordinateur, 23.10) : 20261021235000_cpu_2110_notifications_eine_policy.sql
    // (train 2) a fondu notifications_select_an DANS notifications_select, l'appel passant par « in (select unnest(f())) » — le correctif de ce banc.
    const an = await un(
      "select qual from pg_policies where tablename = 'notifications' and policyname = 'notifications_select_an'");
    expect(an, "notifications_select_an n'existe plus : fondue par cpu_2110").toBeFalsy();
    const enveloppe = await un("select qual from pg_policies where tablename = 'notifications' and policyname = 'notifications_select'");
    // ENVELOPPÉE : l'appel vit dans le sous-select unnest (④⑤ : coût constant ; ⑥⑦ : aucun droit changé).
    expect(enveloppe.qual, "l'appel est enveloppé").toMatch(/IN\s*\(\s*SELECT\s+unnest\(\s*(public\.)?eigene_meldungs_kanaele\(\)\s*\)|ANY \(\(\s*SELECT\s+(public\.)?eigene_meldungs_kanaele\(\)/i);   // PERF-0311 : ou l'InitPlan de 20261103120400

    // Plus de voisine depuis cpu_2110 : les deux policies n'en font qu'UNE. L'autre
    // branche de son OU — l'adresse nominative — enveloppe, elle aussi, son auth.uid().
    // (Relecture d'O4, 1c157beb1 : relire la même policy une seconde fois était du poids mort.)
    expect(enveloppe.qual, "la branche nominative enveloppe son auth.uid()").toMatch(/\(\s*SELECT\s+auth\.uid\(\)/i);
  });

  it("② l'inventaire : NEUF policies la citent, 17 fois (la cloche enveloppée depuis cpu_2110 ; des huit autres, six nues et deux déjà enveloppées — O4 §7)", async () => {
    // ⚠ MA PREMIÈRE VERSION DE CETTE CLAUSE SE TROMPAIT, et l'erreur valait
    // d'être gardée : je comptais comme « enveloppée » toute policy dont le
    // texte contient « ( SELECT … eigene_meldungs_kanaele ». Or dans cinq cas
    // ce SELECT est un EXISTS (ou l'enveloppe d'une AUTRE fonction, comme
    // `authorize` ou `eigene_mitarbeiter_id`), et la fonction y est nue elle
    // aussi — dans un EXISTS corrélé, pire encore : une fois par ligne
    // extérieure ET par ligne du balayage intérieur.
    //
    // La seule forme qui ENVELOPPE vraiment est la sous-requête scalaire
    // « ( SELECT f() ) » — et la clause ③ montre qu'elle NE COMPILE PAS pour
    // une fonction qui rend un tableau. D'où ce compte : zéro.
    const r = await q(`
      select tablename, policyname, qual, with_check from pg_policies
      where schemaname = 'public'
        and (coalesce(qual,'') || ' ' || coalesce(with_check,'')) like '%eigene_meldungs_kanaele%'
      order by tablename, policyname`);
    const texte = (p) => `${p.qual || ""} ${p.with_check || ""}`;
    const enveloppee = /\(\s*SELECT\s+(public\.)?eigene_meldungs_kanaele\s*\(\s*\)/i;

    expect(r.map((p) => `${p.tablename}.${p.policyname}`), "la liste exacte").toEqual([
      "dateien.dateien_select_eigenes_portrait",
      "interne_post.interne_post_select",
      "interne_post_empfaenger.interne_post_empfaenger_insert",
      "interne_post_empfaenger.interne_post_empfaenger_lesung",
      "interne_post_empfaenger.interne_post_empfaenger_select",
      "nachricht_lesungen.nachricht_lesungen_eigene",
      "notification_quittungen.notification_quittungen_eigene",
      "notifications.notifications_select", // était notifications_select_an : fondue par cpu_2110 (train 2)
      "profilbilder.profilbilder_schreiben",
    ]);
    // ⚠ CE QUE CETTE LIGNE MESURE, EXACTEMENT, ET CE QU'ELLE NE MESURE PAS.
    // Elle dit qu'AUCUNE n'emploie l'enveloppe SCALAIRE « ( select f() ) » —
    // ce qui est vrai, et attendu, puisque la clause ③ montre que cette forme
    // ne compile pas pour un tableau. Elle NE détecterait PAS le correctif
    // proposé, qui passe par « in (select unnest(f())) » : ce motif-là n'est
    // pas reconnu ici. C'est donc un INVENTAIRE — le périmètre du fix — et non
    // un verdict sur chaque forme. Le verdict sur la policy de la cloche est
    // la clause ①, et elle rougit bien quand le correctif est posé (vérifié
    // par une migration jetable).
    // PERF-0311 (20261103120400) : la cloche emploie « an = any ((select f())::text[]) ».
    // Le cast fait de l'InitPlan une EXPRESSION tableau (et non ANY(sous-requête)) :
    // cette forme-là compile, et passe par notifications_an_idx (banc perf-0311/
    // perf-notifications-policy : même visibilité que l'ancienne, compte par compte).
    const compilante = /\(\s*SELECT\s+(public\.)?eigene_meldungs_kanaele\s*\(\s*\)[^()]*\)\s*::\s*text\[\]/i;
    expect(r.filter((p) => enveloppee.test(texte(p)) && !compilante.test(texte(p))),
      "aucune n'emploie l'enveloppe scalaire nue — celle qui ne compile pas").toEqual([]);
    // TRAIN 31 (VERDICT A, 11.11) : 20261111425100 réécrit les 22 policies qui
    // appellent ces fonctions par ligne — parité de visibilité prouvée par
    // m2-s-index. Depuis, les NEUF portent l'InitPlan casté, plus la seule
    // cloche. Clause aussi stricte : la liste EXACTE des neuf, et chaque appel
    // de la fonction dans ces neuf passe par la forme casté (aucun nu restant).
    expect(r.filter((p) => compilante.test(texte(p))).map((p) => `${p.tablename}.${p.policyname}`),
      "les neuf portent l'InitPlan casté (425100)").toEqual([
      "dateien.dateien_select_eigenes_portrait",
      "interne_post.interne_post_select",
      "interne_post_empfaenger.interne_post_empfaenger_insert",
      "interne_post_empfaenger.interne_post_empfaenger_lesung",
      "interne_post_empfaenger.interne_post_empfaenger_select",
      "nachricht_lesungen.nachricht_lesungen_eigene",
      "notification_quittungen.notification_quittungen_eigene",
      "notifications.notifications_select",
      "profilbilder.profilbilder_schreiben",
    ]);
    const castes = new RegExp(compilante.source, "gi");
    const nus = r.filter((p) =>
      (texte(p).match(/eigene_meldungs_kanaele\s*\(\s*\)/g) || []).length
        !== (texte(p).match(castes) || []).length).map((p) => `${p.tablename}.${p.policyname}`);
    expect(nus, "aucun appel nu ne reste dans ces neuf policies").toEqual([]);

    // Et le nombre d'APPELS par ligne n'est pas un par policy : plusieurs
    // qual la citent deux fois.
    const occurrences = r.reduce(
      (n, p) => n + (texte(p).match(/eigene_meldungs_kanaele\s*\(\s*\)/g) || []).length, 0);
    // 17, et non 9 : plusieurs qual la citent deux fois, et deux policies la
    // portent dans leur `using` ET dans leur `with check`. (Chiffre MESURÉ —
    // je l'avais d'abord estimé à 13, ce qui était faux.)
    // 27.10.2026 · W4 030400 (Inhaber « der Administrator … sieht alles ») : la
    // paire interne_post ↔ interne_post_empfaenger se lisait l'une l'autre
    // (« infinite recursion ») ; chaque EXISTS croisé passe par une fonction
    // SECURITY DEFINER, qui cite la fonction HORS policy : 17 → 15.
    expect(occurrences, "appels de la fonction par ligne, toutes policies confondues").toBe(15);
  });

});

describe("ABW-STAGING-NOTIFICATIONS-LANGSAM-01 · le mécanisme, compté", () => {
  // On ne touche à aucune policy de la maison : le mécanisme se mesure sur
  // DEUX TABLES À MOI, avec une fonction à moi qui compte ses propres appels
  // par une séquence (une fonction STABLE ne peut pas écrire : nextval, oui).
  const prepare = async (n) => {
    await db.exec(`
      drop table if exists banc_nu, banc_env;
      drop function if exists banc_kanaele();
      drop sequence if exists banc_zaehler;
      create sequence banc_zaehler;
      create function banc_kanaele() returns text[] language sql stable
        as $$ select array['global', 'x' || nextval('banc_zaehler')::text] $$;
      create table banc_nu  (id serial primary key, an text);
      create table banc_env (id serial primary key, an text);
      insert into banc_nu  (an) select 'global' from generate_series(1, ${n});
      insert into banc_env (an) select 'global' from generate_series(1, ${n});
      alter table banc_nu  enable row level security;
      alter table banc_env enable row level security;
      create policy p_nu  on banc_nu  for select to public using (an = any (banc_kanaele()));
      create policy p_env on banc_env for select to public using (an in (select unnest(banc_kanaele())));
      do $$ begin create role banc_leser login; exception when duplicate_object then null; end $$;
      grant usage on schema public to banc_leser;
      grant select on banc_nu, banc_env to banc_leser;
      grant usage, select on sequence banc_zaehler to banc_leser;
      grant execute on function banc_kanaele() to banc_leser;
    `);
  };
  const compte = async (table) => {
    const avant = Number((await un("select last_value from banc_zaehler")).last_value);
    const lignes = Number((await un(`select count(*) as c from ${table}`)).c);
    const apres = Number((await un("select last_value from banc_zaehler")).last_value);
    return { lignes, appels: apres - avant };
  };

  it("③ le réflexe `(select f())` de la maison NE COMPILE PAS pour un tableau", async () => {
    await db.exec(`drop table if exists banc_essai;
      create table banc_essai (an text);
      create function pg_temp.essai_kanaele() returns text[] language sql stable as $$ select array['global'] $$;`);
    // `= any ((select f()))` : Postgres lit ANY(SOUS-REQUÊTE), donc il compare
    // un text à un text[]. C'est l'explication de la présence du défaut.
    const motif = await db.exec(
      `create policy p on banc_essai for select using (an = any ((select pg_temp.essai_kanaele())));`
    ).then(() => "", (e) => String(e.message || e));
    expect(motif, "le wrapper naïf doit être refusé").toContain("text = text[]");
    // la forme par `unnest`, elle, passe.
    await db.exec(
      `create policy p2 on banc_essai for select using (an in (select unnest(pg_temp.essai_kanaele())));`);
    await db.exec("drop table banc_essai");
  });

  it("④ nue : UN appel par ligne. Enveloppée : un nombre CONSTANT.", async () => {
    await prepare(50);
    await db.exec("set role banc_leser");
    const nu50 = await compte("banc_nu");
    const env50 = await compte("banc_env");
    await db.exec("reset role");

    await prepare(500);
    await db.exec("set role banc_leser");
    const nu500 = await compte("banc_nu");
    const env500 = await compte("banc_env");
    await db.exec("reset role");

    // la méthode elle-même : si le lecteur était superutilisateur, la RLS
    // serait contournée et le banc ne mesurerait rien.
    expect(nu50.lignes, "la RLS laisse bien passer les lignes").toBe(50);
    expect(nu500.lignes).toBe(500);

    // LE CHIFFRE : O(n) contre O(1).
    expect(nu50.appels, "nue, 50 lignes").toBe(50);
    expect(nu500.appels, "nue, 500 lignes").toBe(500);
    expect(env50.appels, "enveloppée, 50 lignes").toBe(2);
    expect(env500.appels, "enveloppée, 500 lignes — le MÊME nombre").toBe(2);
  });

  it("⑤ le plan le dit aussi : filtre par ligne d'un côté, SubPlan haché de l'autre", async () => {
    await prepare(500);
    await db.exec("set role banc_leser");
    const pn = (await q("explain select count(*) from banc_nu")).map((r) => r["QUERY PLAN"]).join("\n");
    const pe = (await q("explain select count(*) from banc_env")).map((r) => r["QUERY PLAN"]).join("\n");
    await db.exec("reset role");
    expect(pn, "nue : la fonction est DANS le filtre").toMatch(/Filter:.*banc_kanaele\(\)/);
    expect(pe, "enveloppée : un SubPlan, et il est haché").toMatch(/hashed SubPlan/);
    expect(pe, "enveloppée : la fonction n'est plus dans le filtre").not.toMatch(/Filter:.*banc_kanaele\(\)/);
  });
});

describe("ABW-STAGING-NOTIFICATIONS-LANGSAM-01 · le correctif ne change AUCUN droit", () => {
  it("⑥ sur les vraies lignes et pour chaque compte, les deux prédicats disent la MÊME chose", async () => {
    for (const sub of [P1, P2]) {
      await als(sub);
      const r = await q(
        `select n.id, ${NU} as avant, ${UNNEST} as apres, n.an
         from public.notifications n order by n.titel`);
      expect(r.length, "des lignes à comparer").toBeGreaterThan(10);
      const ecarts = r.filter((x) => x.avant !== x.apres);
      expect(ecarts, `compte ${sub} : aucune ligne ne change de visibilité`).toEqual([]);
      // et ce n'est pas vrai « parce que tout est faux » : le compte voit
      // vraiment quelque chose, et pas tout.
      const vus = r.filter((x) => x.avant === true).length;
      expect(vus, `compte ${sub} voit des avis`).toBeGreaterThan(0);
      expect(vus, `compte ${sub} n'en voit pas tous`).toBeLessThan(r.length);
    }
  });

  it("⑦ et les canaux restent EXACTEMENT ceux de la maison — rien d'ajouté, rien d'ôté", async () => {
    await als(P1);
    const k = (await un("select public.eigene_meldungs_kanaele() as k")).k;
    const canaux = [...k].sort();
    // les quatre branches de la fonction, et l'email MINUSCULÉ comme elle le fait.
    expect(canaux).toEqual(
      ["dispo:disposition", "dispo:lohn", "global", "konto:anna@beispiel.de", "ma:MA-001"].sort());
    await als(P2);
    const k2 = (await un("select public.eigene_meldungs_kanaele() as k")).k;
    expect([...k2].sort()).toEqual(["dispo:kraftstoff", "global", "konto:bodo@beispiel.de"].sort());
  });
});

describe("ABW-STAGING-NOTIFICATIONS-LANGSAM-01 · qui paie, et qui ne paie pas", () => {
  it("⑧ le cron ne paie PAS cette RLS : push_uhr_ticken est security definer", async () => {
    const f = await un(
      `select p.prosecdef, p.provolatile from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname = 'push_uhr_ticken'`);
    expect(f.prosecdef, "security definer, donc la RLS est contournée").toBe(true);
    // Le maillon 1 (l'empilement du cron) et celui-ci sont deux défauts
    // DISTINCTS. Les confondre ferait croire qu'un seul correctif suffit.
    expect(f.provolatile, "volatile").toBe("v");
  });

  it("⑨ la fonction coûteuse touche profiles trois fois et mitarbeiter une fois, par appel", async () => {
    const src = (await un(
      `select pg_get_functiondef(p.oid) as d from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname = 'eigene_meldungs_kanaele'`)).d;
    expect(src, "stable, donc PAS repliée en constante par le planificateur").toMatch(/\bSTABLE\b/i);
    expect((src.match(/public\.profiles/g) || []).length, "trois lectures de profiles").toBe(3);
    expect((src.match(/public\.mitarbeiter/g) || []).length, "une jointure sur mitarbeiter").toBe(1);
  });
});
