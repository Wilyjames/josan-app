// ============================================================
//  ABW-PUSH-UHR-CRON-DAUER-01 — LE TIC DU PUSH NE S'EMPILE PLUS SUR LUI-MÊME.
//
//  ORDRE DE PROPRIETAIRE, 22.10.2026 21 h 52 : « les notificATIONs n arrivent
//  parfois pas..ca doit etre corriger.. ». Famille A19. Périmètre d'O4 étendu
//  par écrit au §0 bis le 22.10 à 22 h 02 (`d21ac68f5`).
//
//  LE FAIT, ET D'OÙ IL VIENT EXACTEMENT. ÉCRIT au dépôt : le commit
//  `ade37d826` porte en titre « dette push_uhr_ticken (cron chaque minute,
//  PASSES DE 6 À 87 S) », et `COORDINATION.md:563-570` établit que les
//  timeouts du staging datent du 21.10 à 08:29 UTC, leurs contextes nommant
//  Realtime, la policy d'écriture d'`app_state` et `notifications`.
//  RELAYÉ seulement, par une session pair, donc non vérifiable à la source par
//  moi : 34 « job startup timeout » (17,7 s de moyenne, 86,6 s au pire) pour
//  26 réussites à 6,4 s, sur une table de 64 ko. Des échecs AU DÉMARRAGE, pas
//  des instructions lentes.
//  ⚠ J'avais d'abord cité « COORDINATION.md:2918 » : CETTE LIGNE N'EXISTE PAS
//  (le fichier fait 1000 lignes et n'en a jamais porté plus). Corrigé ici et
//  au fix §1. La cause du banc ne dépend d'aucun de ces chiffres : elle est
//  lue dans l'ordre des instructions, qui est au dépôt.
//
//  LA CAUSE, lue dans l'ordre des instructions : la garde d'anti-chevauchement
//  ('laeuft') vit APRÈS l'`update public.push_uhr ... where id = 1`, qui pose
//  un verrou de ligne tenu jusqu'à la fin de la transaction. Tant qu'une passe
//  est en vol, la suivante n'atteint jamais la garde : elle attend le verrou,
//  et la troisième attend derrière elle.
//
//  ⚠ CE QUE CE BANC NE PEUT PAS MESURER, ET JE LE DIS PLUTÔT QUE DE LE
//  MAQUILLER : le chevauchement lui-même. PGlite est une base EN MÉMOIRE À UNE
//  SEULE SESSION — deux passes concurrentes n'y existent pas, et un verrou
//  consultatif pris dans la seule session réussit toujours. La preuve du
//  chevauchement est donc (a) STRUCTURELLE — l'ordre des instructions, que la
//  clause ① lit dans la source et qui ne laisse aucune place au doute — et
//  (b) le relevé du staging cité plus haut, fait par la coordination — relayé,
//  non relisible par moi, et étiqueté comme tel. Ce banc ne prétend pas le
//  remplacer.
//
//  CE QU'IL MESURE VRAIMENT, et qui est déjà beaucoup :
//   ① l'ordre fautif existe encore dans la migration d'origine, et la garde
//      corrigée passe AVANT la première écriture dans la nouvelle ;
//   ② la nouvelle migration ne change QUE cela : son corps est dérivé de la
//      source, mot pour mot, et le banc le vérifie ligne à ligne ;
//   ③ le tic corrigé rend les MÊMES verdicts que le tic d'origine, dans les
//      mêmes situations (l'horloge absente, éteinte, sans adresse, rien à
//      faire) — c'est-à-dire que la garde n'a rien cassé en chemin ;
//   ④ aucun verrou ne fuit : le verrou est « de transaction », donc relâché
//      sur tous les chemins de sortie, et `pg_locks` est vide après l'appel ;
//   ⑤ la sonde manuelle garde son exemption, exactement comme avant.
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
const ORIGINE = "20260925090000_push_kette_zustellung.sql";
const CORRECTIF = "20261022221000_sim5_push_uhr_ticken_ohne_stau.sql";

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
const tic = async (probe = false) => (await un("select public.push_uhr_ticken($1) as v", [probe])).v;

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
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const lis = (f) => fs.readFileSync(path.join(MIG, f), "utf8");
/** Le CODE seul : les lignes de commentaire SQL retirées. Sans cela une
 *  clause mesure la prose au lieu de l'instruction — ma clause ① citait le
 *  fautif dans son propre commentaire, et le trouvait là. */
const codeSeul = (s) => s.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
/** Le corps de `push_uhr_ticken` dans un fichier donné. */
const corpsDe = (f) => {
  const s = lis(f);
  const i = s.indexOf("create or replace function public.push_uhr_ticken(p_probe boolean default false)");
  expect(i, `${f} ne définit pas push_uhr_ticken`).toBeGreaterThan(-1);
  return s.slice(i, s.indexOf("end $$;", i) + "end $$;".length);
};

describe("ABW-PUSH-UHR-CRON-DAUER-01 · l'ordre des instructions", () => {
  it("① l'origine prend le verrou AVANT sa garde ; le correctif garde d'abord", () => {
    const o = codeSeul(corpsDe(ORIGINE));
    const iVerrou = o.indexOf("update public.push_uhr set letzter_tick = now() where id = 1");
    const iGarde = o.indexOf("return 'laeuft'");
    expect(iVerrou, "l'update qui verrouille la ligne").toBeGreaterThan(-1);
    expect(iGarde, "la garde d'anti-chevauchement").toBeGreaterThan(-1);
    // LA CAUSE, noir sur blanc : la garde vient APRÈS le verrou.
    expect(iGarde, "dans l'origine, la garde est derrière le verrou")
      .toBeGreaterThan(iVerrou);

    const c = codeSeul(corpsDe(CORRECTIF));
    const cVerrou = c.indexOf("update public.push_uhr set letzter_tick = now() where id = 1");
    const cGarde = c.indexOf("pg_try_advisory_xact_lock");
    expect(cGarde, "le correctif pose un verrou consultatif").toBeGreaterThan(-1);
    // ET LA GUÉRISON : la garde passe avant la première écriture.
    expect(cGarde, "dans le correctif, la garde précède le verrou de ligne")
      .toBeLessThan(cVerrou);
  });

  it("② le correctif ne change QUE cela : le reste du corps est celui d'origine", () => {
    // Le corps a été DÉRIVÉ de la source, pas recopié à la main. On le
    // vérifie : en retirant le bloc ajouté, on doit retrouver l'original
    // caractère pour caractère.
    const o = corpsDe(ORIGINE);
    const c = corpsDe(CORRECTIF);
    const i = c.indexOf("begin\n");
    const j = c.indexOf("  if not p_probe\n");
    const k = c.indexOf("end if;\n", j) + "end if;\n".length;
    const sansGarde = c.slice(0, i + "begin\n".length) + c.slice(k);
    expect(sansGarde, "le corps, garde retirée, est celui d'origine").toBe(o);
  });

  it("③ le verrou est DE TRANSACTION, donc il ne peut pas fuir", () => {
    const c = corpsDe(CORRECTIF);
    expect(c, "de transaction, pas de session").toContain("pg_try_advisory_xact_lock");
    expect(c, "jamais un verrou de session").not.toContain("pg_try_advisory_lock(");
    expect(c, "et donc aucun déverrouillage à écrire").not.toContain("pg_advisory_unlock");
  });

  it("④ la sonde manuelle garde son exemption", () => {
    const c = corpsDe(CORRECTIF);
    const g = c.slice(c.indexOf("  if not p_probe\n"), c.indexOf("pg_try_advisory_xact_lock"));
    expect(g, "la garde ne s'applique pas à une sonde demandée à la main")
      .toContain("if not p_probe");
  });
});

describe("ABW-PUSH-UHR-CRON-DAUER-01 · le tic rend les mêmes verdicts", () => {
  // La garde ne doit avoir rien cassé en chemin. On rejoue les situations que
  // la fonction distingue, et on exige le verdict que l'origine rendait.
  it("⑤ l'horloge éteinte rend « aus », et n'appelle personne", async () => {
    const u = await un("select aktiv, dispatch_url from public.push_uhr where id = 1");
    expect(u, "la table de l'horloge existe").toBeTruthy();
    expect(u.aktiv, "le monde ne pousse rien avant qu'on lève l'interrupteur").toBe(false);
    expect(await tic(false)).toBe("aus");
    expect((await un("select count(*)::int c from net.aufrufe")).c, "aucun appel réseau").toBe(0);
  });

  it("⑥ allumée mais sans adresse : « url_fehlt », et toujours aucun appel", async () => {
    await db.exec("update public.push_uhr set aktiv = true, dispatch_url = null where id = 1");
    expect(await tic(false)).toBe("url_fehlt");
    expect((await un("select letzter_grund from public.push_uhr where id = 1")).letzter_grund).toBe("url_fehlt");
    expect((await un("select count(*)::int c from net.aufrufe")).c).toBe(0);
  });

  it("⑦ avec une adresse et un secret, la sonde appelle — une fois", async () => {
    // le secret existe deja : une migration de la maison l a pose. On ne le
    // recree pas — on s assure seulement qu il est lisible par le tic.
    const g = await un("select count(*)::int c from vault.secrets where name = 'push_dispatch_secret'");
    if (g.c === 0) await db.query("select vault.create_secret($1, $2)", ["s3cret-de-banc", "push_dispatch_secret"]);
    expect((await un("select count(*)::int c from vault.decrypted_secrets where name = 'push_dispatch_secret' and decrypted_secret is not null")).c,
      "le tic doit pouvoir lire le secret").toBe(1);
    // La maison contraint la FORME de l adresse (check sur push_uhr) : vingt
    // caracteres de sous-domaine, puis /functions/v1/push-dispatch. Le banc
    // s y conforme au lieu d inventer une URL — la contrainte l aurait refusee.
    await db.exec(`update public.push_uhr
       set aktiv = true, dispatch_url = 'https://bancpushabcdefghijkl.supabase.co/functions/v1/push-dispatch',
           letzter_erfolg = null, letzter_aufruf = null, letzte_anfrage = null where id = 1`);
    expect(await tic(false), "rien à livrer, mais la sonde des 15 minutes est due").toBe("probe");
    const a = await un("select url, timeout from net.aufrufe order by id desc limit 1");
    expect(a.url).toBe("https://bancpushabcdefghijkl.supabase.co/functions/v1/push-dispatch");
    expect(a.timeout).toBe(60000);
    expect((await un("select letzter_grund from public.push_uhr where id = 1")).letzter_grund).toBe("probe");
  });

  it("⑧ et le verrou n'a rien laissé derrière lui", async () => {
    // Le verrou est pris DANS la transaction de l'appel ; une fois celle-ci
    // terminée, plus rien. C'est ce que « de transaction » garantit, et c'est
    // mesuré plutôt que supposé.
    const l = await un(`select count(*)::int c from pg_locks where locktype = 'advisory'`);
    expect(l.c, "aucun verrou consultatif ne survit à l'appel").toBe(0);
  });

  it("⑨ la garde des 55 secondes, elle, est toujours là et mord", async () => {
    // Elle protège d'un AUTRE cas que le verrou : un appel parti dont le pouls
    // n'est pas revenu. Les deux gardes coexistent, elles ne se remplacent pas.
    await db.exec(`update public.push_uhr
       set letzter_aufruf = now(), letzter_lauf = null where id = 1`);
    expect(await tic(false)).toBe("laeuft");
  });
});
