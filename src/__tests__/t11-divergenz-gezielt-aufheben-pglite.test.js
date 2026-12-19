// ============================================================
//  T11 ① — LA MARQUE DE DIVERGENCE SE LÈVE LÀ OÙ ELLE EST NÉE.
//
//  LE FAIT, MESURÉ LE 24.10.2026 (docs/RENDUS/divergenzmarken-24-10.md,
//  branche `rendu-divergenzmarken`) : seize Divergenzmarken sont ouvertes en
//  production, et RIEN dans la maison ne sait en refermer une. Deux silences
//  qui se tiennent par la main :
//
//   ① LE RÉSOLVEUR N'EST JAMAIS APPELÉ AU SUCCÈS. `baustelleCascade.js` pose
//     la marque quand la branche « tabellen » tombe (`divergenz_setzen`,
//     geste `kaskade`), et `zweigFertig("tabellen", …)` referme le journal de
//     cascade quand la même branche réussit — y compris lors d'une reprise
//     après coupure — SANS jamais rappeler la levée. Une cascade rejouée AVEC
//     SUCCÈS après le correctif de clef étrangère laisse donc ouverte la
//     marque qu'elle avait elle-même posée à son échec.
//
//   ② LA SEULE PORTE DE LEVÉE LÈVE TOUT. `divergenz_aufheben(wer, grund)`
//     (forme en vigueur : migration k4b `20260912320000`, et NON la k2 du
//     `20260912280000` que la mesure citait — la k4b la redéfinit et l'ouvre
//     à `authenticated` derrière `authorize('config.write')`) fait
//     `update … where aufgehoben_am is null` : aucun filtre, ni par id, ni par
//     geste, ni par source. Lever la marque d'une cascade réparée signait du
//     même geste une restauration qui, elle, n'a réellement pas atteint les
//     tables.
//
//  CE QUE CE BANC MESURE — composition nommée, onze clauses :
//    ① la cause de ② est encore lisible dans la source k4b ;
//    ② la cascade rappelle la levée au succès de sa branche ;
//    ③ une marque se lève PAR SON ID, et une seule ;
//    ④ sans motif, aucune levée ciblée ;
//    ⑤ une marque se lève PAR SA SOURCE, et seulement celle-là ;
//    ⑥ une source vide est refusée — la porte ciblée ne dégénère pas en « tout » ;
//    ⑦ le « lever tout » de l'humain exige le NOMBRE ATTENDU ;
//    ⑧ un nombre attendu FAUX ne lève rien ;
//    ⑨ le nombre attendu juste lève tout, et le dit ;
//    ⑩ `divergenz_setzen` retient sa source, et son ancienne forme marche encore ;
//    ⑪ la levée est refusée à qui n'a pas `config.write`.
//
//  LA MIGRATION mesurée ici :
//  supabase/migrations/20261024230000_t11_divergenz_gezielt_aufheben.sql
//  ÉCRITE ET JAMAIS APPLIQUÉE depuis cette fenêtre : seul ce banc l'exécute,
//  en mémoire. La pose passe par la fenêtre POSE.
//
//  Décor et chargement des migrations : le modèle de la maison
//  (src/__tests__/sim5-abw-prod-baustelle-loeschen-fk-pglite.test.js).
//  Données inventées : « T11-… ». Joué seul, --maxWorkers=1.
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
const MIGRATION = "20261024230000_t11_divergenz_gezielt_aufheben.sql";
const K4B = "20260912320000_k4b_die_gesten_erreichen_den_browser.sql";
const CASCADE = path.join(ROOT, "src", "lib", "baustelleCascade.js");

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
/** Le rôle qui porte `config.write` (seed_config.sql:153). Fixture de banc :
 *  on se PRÉSENTE comme administrator, aucun droit n'est modifié. */
const SUB = "00000000-0000-4000-8000-00000000f401";
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: rolle, role: "authenticated" })]);
  try { return await fn(); } finally {
    await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {});
  }
}
const alsAdmin = (fn) => als("administrator", fn);
/** Le motif d'un refus, ou "" si le geste a passé. */
const motifDe = (p) => Promise.resolve(p).then(() => "", (e) => String(e && e.message ? e.message : e).split("\n")[0]);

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

/** Le ménage entre deux clauses : la table est un registre, et chaque clause
 *  compte des lignes. On la vide, jamais on ne la « lève » (lever est
 *  justement le geste que ce banc mesure). */
const leeren = () => db.exec("delete from public.divergenz_marken");
/** Une marque posée par la porte RÉELLE, avec sa source. */
const setzen = (geste, grund, quelle) => alsAdmin(() =>
  un("select public.divergenz_setzen($1,'T11',$2,null,null,$3) as id", [geste, grund, quelle]));
const offene = async () => (await un("select count(*)::int c from public.divergenz_marken where aufgehoben_am is null")).c;

describe("T11 ① · la forme de la cause, encore lisible", () => {
  it("① le « lever tout » d'avant n'avait aucun filtre — ni id, ni geste, ni source", () => {
    const s = fs.readFileSync(path.join(MIG, K4B), "utf8");
    const i = s.indexOf("create or replace function public.divergenz_aufheben");
    expect(i, "la forme en vigueur avant ce lot vit dans k4b").toBeGreaterThan(-1);
    const corps = s.slice(i, s.indexOf("$$;", i));
    expect(corps, "un seul where, et il ne nomme que l'ouverture")
      .toMatch(/where aufgehoben_am is null;/);
    expect(corps, "aucun filtre par id").not.toMatch(/where[\s\S]*\bid\s*=/);
  });

  it("① bis la migration ne lève AUCUNE marque et ne touche aucune ligne", () => {
    const src = fs.readFileSync(path.join(MIG, MIGRATION), "utf8");
    // Elle ouvre des portes ; elle ne signe pour personne. Les seize marques
    // de production sortent de la pose EXACTEMENT comme elles y entrent.
    // Les corps de fonction ÉCRIVENT, bien sûr — c'est leur métier, et ils
    // n'écrivent qu'appelés. Ce qu'on mesure ici est le SCRIPT : ce que la
    // pose exécute, elle, en une passe. On retire donc les corps (`$$ … $$`)
    // et le bloc de droits, et on lit ce qui reste.
    const s = src.replace(/\$\$[\s\S]*?\$\$/g, " (corps) ");
    expect(s, "aucun update de données").not.toMatch(/^\s*update\s+public\./im);
    expect(s, "aucun delete").not.toMatch(/^\s*delete\s+from/im);
    expect(s, "aucun insert").not.toMatch(/^\s*insert\s+into/im);
    expect(s, "aucun truncate").not.toMatch(/truncate/i);
    expect(s, "aucun drop de table").not.toMatch(/drop\s+table/i);
    // Les deux seuls DROP sont ceux des fonctions dont la signature change.
    expect(s.match(/^drop function[^\n]*$/gim) || [],
      "deux drop de fonction, et pas un de plus").toHaveLength(2);
  });

  it("② la cascade rappelle la levée AU SUCCÈS de la branche « tabellen »", () => {
    const s = fs.readFileSync(CASCADE, "utf8");
    const iFertig = s.indexOf('await zweigFertig("tabellen", tabellenZeilen)');
    expect(iFertig, "le succès de la branche").toBeGreaterThan(-1);
    const iLever = s.indexOf("divergenz_quelle_aufheben");
    expect(iLever, "le succès appelle la levée CIBLÉE").toBeGreaterThan(-1);
    // La levée doit vivre DANS la branche du succès, pas dans le catch : la
    // borne est la source de CETTE cascade, et c'est sa réussite qui la paie.
    const iCatch = s.indexOf("await zweigFiel(\"tabellen\", e)");
    expect(iLever, "la levée est posée avant le catch de la branche").toBeLessThan(iCatch);
    // Et la marque doit naître AVEC sa source, sinon la levée ne la retrouve pas.
    expect(s, "la pose nomme sa source").toMatch(/p_quelle:\s*kaskade/);
  });
});

describe("T11 ② · la levée ciblée par identifiant", () => {
  it("③ une marque se lève par son id, et sa voisine reste ouverte", async () => {
    await leeren();
    const a = await setzen("kaskade", "T11 branche A tombée", "baustelle_geloescht:t11-a");
    await setzen("wiederherstellung", "T11 restauration sans tables", null);
    const n = await alsAdmin(() => un(
      "select public.divergenz_marke_aufheben($1,'T11','T11 branche A rejouée au vert') as n", [a.id]));
    expect(n.n, "exactement une marque levée").toBe(1);
    expect(await offene(), "la restauration, elle, reste ouverte").toBe(1);
    const ligne = await un("select aufgehoben_von, aufhebung_grund from public.divergenz_marken where id=$1", [a.id]);
    expect(ligne.aufgehoben_von).toBe("T11");
    expect(ligne.aufhebung_grund).toBe("T11 branche A rejouée au vert");
  });

  it("③ bis une marque déjà levée ne se relève pas — le compte le dit", async () => {
    await leeren();
    const a = await setzen("kaskade", "T11 deux fois", "baustelle_geloescht:t11-b");
    await alsAdmin(() => un("select public.divergenz_marke_aufheben($1,'T11','première') as n", [a.id]));
    const n = await alsAdmin(() => un("select public.divergenz_marke_aufheben($1,'T11','seconde') as n", [a.id]));
    expect(n.n, "rien à lever : le geste est idempotent et ne mord pas ailleurs").toBe(0);
  });

  it("④ sans motif, aucune levée ciblée", async () => {
    await leeren();
    const a = await setzen("kaskade", "T11 sans motif", "baustelle_geloescht:t11-c");
    const motif = await motifDe(alsAdmin(() => un(
      "select public.divergenz_marke_aufheben($1,'T11','   ') as n", [a.id])));
    expect(motif, "le motif reste obligatoire, comme à la porte d'avant").toMatch(/Grund ist Pflicht/);
    expect(await offene(), "et rien n'a bougé").toBe(1);
  });
});

describe("T11 ③ · la levée ciblée par source", () => {
  it("⑤ la source lève SES marques, et pas celles des autres gestes", async () => {
    await leeren();
    await setzen("kaskade", "T11 échec 1", "baustelle_geloescht:t11-d");
    await setzen("kaskade", "T11 échec 2 (même chantier, deuxième tentative)", "baustelle_geloescht:t11-d");
    await setzen("kaskade", "T11 autre chantier", "baustelle_geloescht:t11-e");
    await setzen("wiederherstellung", "T11 restauration sans tables", null);
    const n = await alsAdmin(() => un(
      `select public.divergenz_quelle_aufheben($1,'Kaskade',
         'Die Kaskade hat die Tabellen erreicht (T11)') as n`, ["baustelle_geloescht:t11-d"]));
    expect(n.n, "les deux marques de CE chantier, les deux seules").toBe(2);
    expect(await offene(), "l'autre chantier et la restauration restent ouverts").toBe(2);
  });

  it("⑥ une source vide est refusée — la porte ciblée ne dégénère jamais en « tout »", async () => {
    await leeren();
    await setzen("kaskade", "T11 source vide", "baustelle_geloescht:t11-f");
    await setzen("wiederherstellung", "T11 restauration", null);
    for (const vide of ["", "   ", null]) {
      const motif = await motifDe(alsAdmin(() => un(
        "select public.divergenz_quelle_aufheben($1,'T11','motif') as n", [vide])));
      expect(motif, `source « ${vide} » refusée`).toMatch(/Quelle ist Pflicht/);
    }
    expect(await offene(), "les deux marques sont intactes").toBe(2);
  });

  it("⑤ bis une source inconnue lève zéro, sans toucher au reste", async () => {
    await leeren();
    await setzen("kaskade", "T11 ailleurs", "baustelle_geloescht:t11-g");
    const n = await alsAdmin(() => un(
      "select public.divergenz_quelle_aufheben($1,'T11','rien à lever') as n", ["baustelle_geloescht:jamais"]));
    expect(n.n).toBe(0);
    expect(await offene()).toBe(1);
  });

  it("⑤ ter la marque levée referme `divergenz_offen()` quand c'était la dernière", async () => {
    await leeren();
    await setzen("kaskade", "T11 la dernière", "baustelle_geloescht:t11-h");
    expect((await alsAdmin(() => un("select public.divergenz_offen() as o"))).o).toBe(true);
    await alsAdmin(() => un("select public.divergenz_quelle_aufheben($1,'Kaskade','erreicht') as n",
      ["baustelle_geloescht:t11-h"]));
    expect((await alsAdmin(() => un("select public.divergenz_offen() as o"))).o,
      "l'interrupteur de bascule se rouvre tout seul une fois la dette payée").toBe(false);
  });
});

describe("T11 ④ · le « lever tout » reste à l'humain, mais borné", () => {
  it("⑦ un appel à deux arguments ne lève plus rien : il demande le nombre attendu", async () => {
    await leeren();
    await setzen("kaskade", "T11 une", "baustelle_geloescht:t11-i");
    await setzen("wiederherstellung", "T11 deux", null);
    const motif = await motifDe(alsAdmin(() => un(
      "select public.divergenz_aufheben('T11','Beide Etagen sind wieder gleich') as n")));
    expect(motif, "la porte dit ce qu'elle veut, et nomme les portes ciblées")
      .toMatch(/erwartete Anzahl/i);
    expect(await offene(), "rien n'est levé tant que l'humain n'a pas compté").toBe(2);
  });

  it("⑧ un nombre attendu FAUX ne lève rien — la liste a bougé sous la main", async () => {
    await leeren();
    await setzen("kaskade", "T11 une", "baustelle_geloescht:t11-j");
    await setzen("wiederherstellung", "T11 deux", null);
    const motif = await motifDe(alsAdmin(() => un(
      "select public.divergenz_aufheben('T11','Beide Etagen sind wieder gleich',5) as n")));
    expect(motif, "le motif nomme les deux chiffres").toMatch(/5/);
    expect(motif).toMatch(/2/);
    expect(await offene(), "tout ou rien : ici rien").toBe(2);
  });

  it("⑨ le nombre attendu juste lève tout, et le rend", async () => {
    await leeren();
    await setzen("kaskade", "T11 une", "baustelle_geloescht:t11-k");
    await setzen("wiederherstellung", "T11 deux", null);
    const n = await alsAdmin(() => un(
      "select public.divergenz_aufheben('T11','Beide Etagen sind wieder gleich',2) as n"));
    expect(n.n).toBe(2);
    expect(await offene()).toBe(0);
  });

  it("⑨ bis zéro attendu est refusé : un « lever tout » qui ne lève rien n'a pas de sens", async () => {
    await leeren();
    const motif = await motifDe(alsAdmin(() => un(
      "select public.divergenz_aufheben('T11','motif',0) as n")));
    expect(motif).toMatch(/erwartete Anzahl/i);
  });
});

describe("T11 ⑤ · la pose, et le droit", () => {
  it("⑩ `divergenz_setzen` retient sa source, et son ancienne forme marche encore", async () => {
    await leeren();
    // La forme NEUVE : six arguments, le sixième est la source.
    const a = await setzen("kaskade", "T11 avec source", "baustelle_geloescht:t11-l");
    const l1 = await un("select quelle from public.divergenz_marken where id=$1", [a.id]);
    expect(l1.quelle).toBe("baustelle_geloescht:t11-l");
    // La forme D'AVANT : cinq arguments nommés, exactement comme
    // `backup.js:1991` et `demo/global.js:901` l'appellent aujourd'hui.
    const b = await alsAdmin(() => un(
      "select public.divergenz_setzen(p_geste => 'wiederherstellung', p_wer => 'T11', p_grund => 'T11 sans source') as id"));
    const l2 = await un("select quelle, geste from public.divergenz_marken where id=$1", [b.id]);
    expect(l2.quelle, "pas de source : la marque reste anonyme, et c'est licite").toBeNull();
    expect(l2.geste).toBe("wiederherstellung");
  });

  it("⑪ les trois portes de levée sont refusées à qui n'a pas `config.write`", async () => {
    await leeren();
    const a = await setzen("kaskade", "T11 droit", "baustelle_geloescht:t11-m");
    const refus = [
      await motifDe(als("teamleiter", () => un("select public.divergenz_marke_aufheben($1,'T11','x') as n", [a.id]))),
      await motifDe(als("teamleiter", () => un("select public.divergenz_quelle_aufheben($1,'T11','x') as n", ["baustelle_geloescht:t11-m"]))),
      await motifDe(als("teamleiter", () => un("select public.divergenz_aufheben('T11','x',1) as n"))),
    ];
    for (const r of refus) expect(r, "la garde de droit est la même aux trois portes").toMatch(/Divergenz/);
    expect(await offene(), "et la marque est intacte").toBe(1);
  });
});
