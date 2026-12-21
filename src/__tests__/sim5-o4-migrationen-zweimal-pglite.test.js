// ============================================================
//  MANIFESTE DES MIGRATIONS O4 — CHACUNE DEUX FOIS, ET AUCUN DROIT.
//
//  Ce banc ne corrige rien. Il MESURE une propriété de mes cinq migrations,
//  parce qu'une migration qu'on promet idempotente sans l'avoir rejouée est
//  une promesse, pas une mesure.
//
//  DEUX QUESTIONS, ET LA FORME DE LEUR RÉPONSE.
//
//  ① EST-CE QU'ELLE SE REJOUE ? On charge le dépôt SANS mes cinq migrations,
//     puis on les applique UNE fois, puis UNE SECONDE FOIS de suite. Une
//     erreur au second passage, ou un comportement qui change entre les deux,
//     et la clause est rouge.
//
//  ② EST-CE QU'ELLE DONNE OU RETIRE UN DROIT ? Pas par un `grep grant` — un
//     grep ne voit pas ce que Postgres FAIT. On relève l'état des droits
//     AVANT et APRÈS :
//       · `pg_proc.proacl` et `prosecdef` de chaque fonction de public
//         (une fonction NOUVELLE en `security definer` recevrait EXECUTE à
//          PUBLIC par défaut : ce serait donner un droit, et la liste le
//          montrerait comme une ligne de plus) ;
//       · `pg_class.relacl` de chaque table de public ;
//       · la liste complète des policies ;
//       · la liste des rôles.
//     Ces quatre relevés doivent être IDENTIQUES avant et après. Le corps
//     d'une fonction change — c'est tout l'objet des migrations ; ses DROITS
//     ne doivent pas.
//
//  ET LA RÉPONSE À ② N'EST PAS UN OUI SEC, parce que la clause ⑧ a trouvé ce
//  que j'aurais nié de mémoire : 20261022221000 porte UN verbe de droit, un
//  `revoke execute` repris mot pour mot de la migration d'origine dont j'ai
//  dérivé le corps. C'est une RESTRICTION, jamais un octroi, et son effet
//  MESURÉ est nul (clause ④ : `proacl` identique). Mais « aucun verbe de
//  droit » aurait été faux, et le banc le dit à ma place.
//
//  CE QUE CE BANC NE DIT PAS. Il tourne sur PGlite, donc sur le schéma, pas
//  sur le staging ni sur la production : il prouve qu'une migration se rejoue
//  et ne touche aucun droit, PAS qu'elle est sans effet sur des données
//  réelles. Et il ne rejoue PAS les cinq migrations de Proprietaire qui précèdent
//  sur cette branche (20261016*, 20261018*) : elles ne sont pas de moi, je
//  n'en réponds pas, et les rejouer pour conclure sur leur compte serait
//  parler à sa place.
//
//  Manifeste : fix/MANIFESTE-MIGRATIONS-O4.md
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

/** Mes cinq migrations, dans leur ordre de nom — donc d'application. */
const MIENNES = [
  "20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql",
  "20261022221000_sim5_push_uhr_ticken_ohne_stau.sql",
  "20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql",
  "20261022224000_sim5_push_probe_geht_sofort.sql",
  "20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql",
  "20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql",   // BLANC-O4-NOTIF-02, train 4
];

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

/** Les quatre relevés de droits. Du texte, comparable à l'identique. */
const DROITS = {
  fonctions: `select n.nspname || '.' || p.proname || '(' ||
                     pg_get_function_identity_arguments(p.oid) || ') secdef=' || p.prosecdef ||
                     ' acl=' || coalesce(p.proacl::text, '<null>') as z
                from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' order by z`,
  tables: `select c.relname || ' acl=' || coalesce(c.relacl::text, '<null>') ||
                  ' rls=' || c.relrowsecurity as z
             from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and c.relkind in ('r', 'v', 'm') order by z`,
  policies: `select schemaname || '.' || tablename || '.' || policyname || ' ' || cmd ||
                    ' roles=' || roles::text || ' using=' || coalesce(qual, '-') ||
                    ' check=' || coalesce(with_check, '-') as z
               from pg_policies where schemaname = 'public' order by z`,
  rollen: `select rolname || ' super=' || rolsuper || ' login=' || rolcanlogin as z
             from pg_roles order by z`,
};
const relevé = async () => {
  const o = {};
  for (const [nom, sql] of Object.entries(DROITS)) o[nom] = (await q(sql)).map((r) => r.z);
  return o;
};

/** Le corps d'une fonction, pour prouver qu'un second passage ne l'abîme pas. */
const corps = async (sig) =>
  (await un(`select pg_get_functiondef($1::regprocedure) as d`, [sig])).d;

const SIGS = {
  ticken: "public.push_uhr_ticken(boolean)",
  upsert: "public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)",
};

let avant, apresUn, apresDeux, corpsUn, corpsDeux;
const erreurs = { premier: {}, second: {} };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);

  // 1) le dépôt SANS mes cinq migrations.
  const toutes = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
  const dateien = toutes
    .filter((f) => !MIENNES.includes(f))
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  avant = await relevé();

  // 2) mes cinq, une fois.
  for (const f of MIENNES) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { erreurs.premier[f] = String(e.message || e).split("\n")[0]; }
  }
  apresUn = await relevé();
  corpsUn = { ticken: await corps(SIGS.ticken), upsert: await corps(SIGS.upsert) };

  // 3) mes cinq, UNE SECONDE FOIS DE SUITE.
  for (const f of MIENNES) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { erreurs.second[f] = String(e.message || e).split("\n")[0]; }
  }
  apresDeux = await relevé();
  corpsDeux = { ticken: await corps(SIGS.ticken), upsert: await corps(SIGS.upsert) };
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("MANIFESTE O4 · chacune se rejoue", () => {
  it("① les cinq s'appliquent une première fois sans erreur", () => {
    expect(erreurs.premier, "premier passage").toEqual({});
  });

  it("② et une SECONDE FOIS DE SUITE, sans erreur", () => {
    expect(erreurs.second, "second passage — l'idempotence, mesurée").toEqual({});
  });

  it("③ et le second passage ne change RIEN à ce qu'elles ont posé", async () => {
    // Un rejeu qui « passe » en abîmant le corps serait pire qu'une erreur.
    expect(corpsDeux.ticken, "push_uhr_ticken").toBe(corpsUn.ticken);
    expect(corpsDeux.upsert, "notification_upsert").toBe(corpsUn.upsert);
    // et le comportement vit toujours, pas seulement le texte.
    const d = await corps(SIGS.ticken);
    expect(d, "le garde anti-chevauchement de 221000 est là").toContain("pg_try_advisory_xact_lock");
    const g = await corps("public.glocke_senden(jsonb)");
    expect(g, "les trois sorts de 223000 sont là").toContain("ohne_empfaenger");
    expect(g, "et le compte de ce qui n'a pas changé").toContain("v_unver");
    // BLANC-O4-NOTIF-02 (20261023002000) : plus de clef inventée, et le refus
    // se nomme par l'adresse et le titre.
    expect(g, "la clef inventée a disparu").not.toContain("'nx-' || gen_random_uuid()");
    expect(g, "et le refus se nomme lisiblement").toContain("v_an || ' · ' || v_titel");
    const p = await corps("public.push_probe_anfordern(text, text, text)");
    expect(p, "le tic immédiat de 224000 est là").toContain("push_uhr_ticken(true)");
    const fk = Number((await un(`select count(*) as c from pg_constraint
      where conrelid = 'public.baustellen_loeschungen'::regclass and contype = 'f'
        and conname = 'baustellen_loeschungen_baustelle_id_fkey'`)).c);
    expect(fk, "la clef étrangère que 220000 retire ne revient pas").toBe(0);
  });
});

describe("MANIFESTE O4 · aucune n’OCTROIE un droit, et la seule qui en retire un le retirait déjà", () => {
  it("④ les droits des fonctions sont identiques avant et après", () => {
    // `create or replace` conserve le propriétaire et les privilèges ; une
    // fonction NOUVELLE en security definer apparaîtrait ici comme une ligne
    // de plus, avec EXECUTE à PUBLIC. Il n'y en a pas.
    expect(apresUn.fonctions).toEqual(avant.fonctions);
    expect(apresDeux.fonctions).toEqual(avant.fonctions);
  });

  it("⑤ les droits des tables, et le drapeau RLS, sont identiques", () => {
    expect(apresUn.tables).toEqual(avant.tables);
    expect(apresDeux.tables).toEqual(avant.tables);
  });

  it("⑥ aucune policy n'est ajoutée, retirée ni modifiée", () => {
    expect(apresUn.policies).toEqual(avant.policies);
    expect(apresDeux.policies).toEqual(avant.policies);
    expect(avant.policies.length, "et il y en avait bien à ne pas toucher").toBeGreaterThan(20);
  });

  it("⑦ aucun rôle n'est créé ni modifié", () => {
    expect(apresUn.rollen).toEqual(avant.rollen);
    expect(apresDeux.rollen).toEqual(avant.rollen);
  });

  it("⑧ QUATRE des cinq ne contiennent aucun verbe de droit — et la cinquième en a UN, un REVOKE", () => {
    // ⚠ ICI JE CORRIGE CE QUE J'AURAIS RÉPONDU DE MÉMOIRE. On m'a demandé de
    // confirmer qu'aucune de mes migrations « ne donne ni ne retire un
    // droit ». À la lettre, c'est FAUX, et le banc l'a trouvé avant moi :
    // 20261022221000 porte, à sa dernière ligne,
    //
    //   revoke execute on function public.push_uhr_ticken(boolean)
    //     from public, anon, authenticated, service_role;
    //
    // C'est une RESTRICTION, pas un octroi, et elle est reprise MOT POUR MOT
    // de la migration d'origine (20260925090000, l.670) dont j'ai dérivé le
    // corps — mon propre commentaire le disait déjà sur place. La maison la
    // pose parce que `create or replace` conserve les privilèges d'une
    // fonction qui existe, mais qu'une fonction créée à neuf en `security
    // definer` recevrait EXECUTE à PUBLIC : le revoke est une ceinture.
    //
    // SON EFFET MESURÉ EST NUL — c'est la clause ④ : `proacl` est identique
    // avant et après, parce que le droit était déjà retiré. Mais « son effet
    // est nul » et « il n'y a pas de verbe de droit » sont deux phrases
    // différentes, et seule la seconde serait un mensonge.
    const codeSeul = (s) => s.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    const verbes = /\b(grant|revoke|create\s+policy|alter\s+policy|drop\s+policy|create\s+role|alter\s+role|set\s+role|alter\s+default\s+privileges|security\s+label|owner\s+to|enable\s+row\s+level\s+security)\b/gi;
    const trouve = {};
    for (const f of MIENNES) {
      const m = codeSeul(fs.readFileSync(path.join(MIG, f), "utf8")).match(verbes);
      if (m) trouve[f] = m.map((x) => x.toLowerCase().replace(/\s+/g, " "));
    }
    expect(trouve, "un seul fichier, un seul verbe, et c'est un revoke").toEqual({
      "20261022221000_sim5_push_uhr_ticken_ohne_stau.sql": ["revoke"],
    });
    // et ce revoke ne porte QUE sur la fonction que la migration recrée.
    const code = fs.readFileSync(path.join(MIG, "20261022221000_sim5_push_uhr_ticken_ohne_stau.sql"), "utf8");
    expect(code, "sur push_uhr_ticken, et rien d'autre").toContain(
      "revoke execute on function public.push_uhr_ticken(boolean) from public, anon, authenticated, service_role;");
    // AUCUN octroi, nulle part : c'est la moitié de la phrase qui tient.
    for (const f of MIENNES) {
      expect(/\bgrant\b/i.test(codeSeul(fs.readFileSync(path.join(MIG, f), "utf8"))),
        `${f} : un grant`).toBe(false);
    }
  });
});

describe("MANIFESTE O4 · ce que le manifeste doit dire", () => {
  it("⑨ elles sont SIX, et 20261022223000 n'est pas oubliée", () => {
    // La demande relayée n'en nommait que quatre. Celle-ci manquait : c'est le
    // maillon 3, celui qui COMPTE et NOMME les destinataires.
    for (const f of MIENNES) expect(fs.existsSync(path.join(MIG, f)), f).toBe(true);
    expect(MIENNES).toHaveLength(6);
    expect(MIENNES.some((f) => f.startsWith("20261022223000")), "le maillon 3").toBe(true);
  });

  it("⑩ et l'ordre des noms est l'ordre d'application", () => {
    expect([...MIENNES].sort()).toEqual(MIENNES);
  });
});
