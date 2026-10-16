// ============================================================
//  BUGS-947 · JOSAN-V2-001 (P1) — LES DROITS D'ECRITURE DE app_state SONT-ILS
//  APPLIQUES PAR LA BASE, OU SEULEMENT PAR L'ECRAN ?
//
//  Le banc joue TOUTES les migrations dans PGlite (en proces : aucune base
//  n'est touchee), s'arrete AVANT la migration neuve, et mesure d'abord le
//  ROUGE D'AVANT : un compte dont le profil Dispo est `kraftstoff` ECRIT
//  `state:material` par la porte REST, alors que la matrice
//  (roles.js, SCHREIB_BEREICHE.material = master, chefin, teamleiter,
//  einsatzleiter, material) ne lui donne pas ce droit. C'est le defaut :
//  `torwache.js:78` le refuserait, mais il ne vit que dans le navigateur.
//
//  Puis il pose la migration et mesure le refus de la BASE :
//   ① kraftstoff n'ecrit plus `state:material` — ni par UPDATE, ni par INSERT ;
//   ② `material` ecrit encore : la migration ne retire aucun droit legitime ;
//   ③ un Mitarbeiter ecrit encore : la matrice se tait devant un mot qui n'est
//      pas un profil Dispo (torwache.js:71-77) ;
//   ④ la surcharge des Stammdaten est lue par le serveur : une fois
//      `schreibrechte.material` elargi a kraftstoff, kraftstoff ecrit ;
//   ⑤ les cles de `legacy/App.jsx` restent au repli d'avant — la migration ne
//      casse pas l'ecran legacy ;
//   ⑥ LE SEMIS NE PEUT PAS DERIVER DU CODE : la matrice semee dans le SQL est
//      recalculee ici depuis roles.js et depuis les declarations de porte du
//      depot, puis comparee ligne a ligne.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SCHREIB_BEREICHE, ALLE_PROFILE } from "../../../lib/roles.js";
import { matrixAusDemCode } from "./_matrix-aus-dem-code.js";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");
const NEU = "20261016090000_bugs947_001_app_state_rechte_serverseitig.sql";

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

const KRAFTSTOFF = "00000000-0000-4000-8000-000009470001";
const MATERIAL    = "00000000-0000-4000-8000-000009470002";
const MA          = "00000000-0000-4000-8000-000009470003";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

/** Sous l'identite d'un compte : son role serveur dans le JWT, son id en `sub`. */
async function als(rolle, sub, fn) {
  const claims = JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Rend le message d'erreur, ou null si le geste a passe. */
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

/** Une ECRITURE par la porte REST : exactement ce que fait `sSet` en mode equipe. */
const schreibenAls = (rolle, sub, key, wert) => als(rolle, sub, () =>
  q("update public.app_state set value = $2, updated_at = now() where key = $1 returning key", [key, wert]));
const einfuegenAls = (rolle, sub, key, wert) => als(rolle, sub, () =>
  q("insert into public.app_state (key, value) values ($1, $2) returning key", [key, wert]));

/** Une ligne changee = l'ecriture a passe ; zero ligne = la policy l'a filtree. */
const geschrieben = (zeilen) => Array.isArray(zeilen) && zeilen.length > 0;

const spielen = async (f) => {
  try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
  catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
};

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien.includes(NEU), "la migration neuve est dans le dossier").toBe(true);
  for (const f of dateien.filter((x) => x !== NEU)) await spielen(f);
  await db.exec(fs.readFileSync(SEED, "utf8"));

  // LES DROITS DE TABLE QUE SUPABASE POSE PAR DEFAUT, et que les migrations ne
  // portent donc pas. C'est EXACTEMENT pour cela que la RLS compte : la porte
  // REST est grande ouverte, seule la policy juge. Les reproduire ici rend la
  // mesure honnete — et prouve au passage que le `revoke` de la migration
  // tient malgre ce grant large.
  await db.exec(`
    grant usage on schema public to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public to authenticated;
  `);

  await db.exec(`
    insert into auth.users (id, email) values
      ('${KRAFTSTOFF}', 'kraftstoff947@test'), ('${MATERIAL}', 'material947@test'), ('${MA}', 'ma947@test');
    insert into public.profiles (id, email, role, drole) values
      ('${KRAFTSTOFF}', 'kraftstoff947@test', 'dispo', 'kraftstoff'),
      ('${MATERIAL}',   'material947@test',   'dispo', 'material'),
      ('${MA}',         'ma947@test',         'mitarbeiter', null);
    insert into public.app_state (key, value) values
      ('state:material', '{"artikel":[]}'),
      ('state:unterkunft', '{"haeuser":[]}'),
      ('state:anwesen', '{}'),
      ('app:stammdaten', '{"funktionen":[]}')
    on conflict (key) do nothing;
  `);

  // ---- LE ROUGE D'AVANT, mesure sur le code d'avant la migration ----
  vorher.kraftstoffSchreibtMaterial =
    geschrieben(await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["vorher"]}'));
  vorher.kraftstoffSchreibtUnterkunft =
    geschrieben(await schreibenAls("kraftstoff", KRAFTSTOFF, "state:unterkunft", '{"haeuser":["vorher"]}'));

  await spielen(NEU);
});

describe("JOSAN-V2-001 — la matrice des droits d'ecriture, cote serveur", () => {
  it("AVANT la migration, un profil kraftstoff ecrivait le materiel et les logements", () => {
    // Le defaut lui-meme : la RLS ne nommait pas ces cles, donc
    // app_state_schreibbar retombait sur app_state_lesbar -> « else true ».
    expect(vorher.kraftstoffSchreibtMaterial).toBe(true);
    expect(vorher.kraftstoffSchreibtUnterkunft).toBe(true);
  });

  it("① APRES, la BASE refuse l'ecriture sans droit — par UPDATE comme par INSERT", async () => {
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["nachher"]}');
    expect(geschrieben(u), "l'UPDATE ne touche plus aucune ligne").toBe(false);

    const i = await fehler(einfuegenAls("kraftstoff", KRAFTSTOFF, "state:notation", '{}'));
    expect(i, "l'INSERT est leve par la policy, pas par l'ecran").toMatch(/row-level security|violates/i);

    // et la valeur n'a pas bouge
    const [{ value }] = await q("select value from public.app_state where key = 'state:material'");
    expect(JSON.parse(value).artikel).not.toContain("nachher");
  });

  it("② le profil du domaine ecrit encore : aucun droit legitime n'est retire", async () => {
    const u = await schreibenAls("materialwirtschaft", MATERIAL, "state:material", '{"artikel":["material"]}');
    expect(geschrieben(u)).toBe(true);
    const [{ value }] = await q("select value from public.app_state where key = 'state:material'");
    expect(JSON.parse(value).artikel).toContain("material");
  });

  it("③ devant un mot qui n'est pas un profil Dispo, la matrice se tait (torwache.js:71-77)", async () => {
    // Un Mitarbeiter n'a pas de drole : le juger reviendrait a lui refuser son
    // propre Nachweis. La base doit se taire exactement comme la porte.
    const d = await als("mitarbeiter", MA, () => q("select public.app_state_drole() as d"));
    expect(d[0].d).toBe(null);
    const urteil = await als("mitarbeiter", MA, () =>
      q("select public.app_state_matrix_urteil('state:material') as u"));
    expect(urteil[0].u, "la matrice ne se prononce pas").toBe(null);
  });

  it("④ la surcharge des Stammdaten est lue par le serveur, pas seulement par l'ecran", async () => {
    // schreibRollen (roles.js:1784) : une surcharge exploitable REMPLACE le
    // standard, master toujours dedans. Le serveur doit suivre, sinon il
    // refuserait un role que l'ecran autorise.
    await db.query("update public.app_state set value = $1 where key = 'app:stammdaten'",
      ['{"funktionen":[],"schreibrechte":{"material":["kraftstoff"]}}']);
    const roh = await q("select droles from public.app_state_bereich_override where bereich = 'material'");
    expect(roh[0].droles.sort()).toEqual(["kraftstoff"]);
    const liste = await q("select public.app_state_bereich_droles('material') as l");
    expect(liste[0].l.sort(), "master est toujours ajoute").toEqual(["kraftstoff", "master"]);

    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["surcharge"]}');
    expect(geschrieben(u), "la surcharge ouvre la porte cote serveur aussi").toBe(true);

    // une surcharge inexploitable retombe sur le standard — jamais sur personne
    await db.query("update public.app_state set value = $1 where key = 'app:stammdaten'",
      ['{"funktionen":[],"schreibrechte":{"material":[]}}']);
    const zurueck = await q("select public.app_state_bereich_droles('material') as l");
    expect(zurueck[0].l.sort()).toEqual([...SCHREIB_BEREICHE.material.standard].sort());
    const n = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["wieder-nein"]}');
    expect(geschrieben(n)).toBe(false);
  });

  it("⑤ les cles qu'un chemin sans porte ecrit restent au repli : l'ecran legacy ne casse pas", async () => {
    // state:anwesen est ecrit par legacy/App.jsx, qui n'a pas de porte. La
    // mettre dans la matrice aurait refuse l'ecran au lieu de le garder.
    const dans = await q("select 1 from public.app_state_schreibmatrix where grundschluessel = 'state:anwesen'");
    expect(dans.length, "state:anwesen reste hors matrice").toBe(0);
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:anwesen", '{"tag":"x"}');
    expect(geschrieben(u)).toBe(true);
  });

  it("le levier desarme rend EXACTEMENT le comportement d'avant", async () => {
    await db.exec("update public.app_state_matrix_schalter set scharf = false");
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["desarme"]}');
    expect(geschrieben(u)).toBe(true);
    await db.exec("update public.app_state_matrix_schalter set scharf = true");
    const v = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["rearme"]}');
    expect(geschrieben(v)).toBe(false);
  });

  it("les quatre branches nommees du 07.10 gardent leur mot : rien n'est elargi", async () => {
    const [{ src }] = await q(
      "select pg_get_functiondef(p.oid) as src from pg_proc p join pg_namespace n on n.oid = p.pronamespace"
      + " where n.nspname = 'public' and p.proname = 'app_state_schreibbar'");
    const ordre = ["= 'app:ui'", "= 'state:verwaltung'", "= 'state:lohnklaerung'",
                   "= 'state:woerterbuch'", "app_state_ist_lohn", "app_state_matrix_urteil", "app_state_lesbar"];
    let pos = -1;
    for (const marke of ordre) {
      const i = src.indexOf(marke);
      expect(i, `la branche ${marke} existe`).toBeGreaterThan(-1);
      expect(i, `la branche ${marke} vient apres la precedente`).toBeGreaterThan(pos);
      pos = i;
    }
  });

  it("les tables qui PORTENT la matrice ne sont ni lisibles ni ecrivables par la porte REST", async () => {
    for (const t of ["app_state_schreibmatrix", "app_state_bereich_standard",
                     "app_state_dispo_profil", "app_state_bereich_override", "app_state_matrix_schalter"]) {
      const [{ rls }] = await q("select relrowsecurity as rls from pg_class where relname = $1", [t]);
      expect(rls, `${t} porte RLS`).toBe(true);
      const e = await fehler(als("kraftstoff", KRAFTSTOFF, () => q(`select * from public.${t}`)));
      expect(e, `${t} est hors de portee d'un compte connecte`).toMatch(/permission denied/i);
    }
  });

  it("⑥ le semis du SQL ne peut pas deriver du code : il est recalcule et compare", async () => {
    const aus = matrixAusDemCode(ROOT);

    const semeeM = await q("select grundschluessel, bereich from public.app_state_schreibmatrix");
    const istM = semeeM.map((r) => `${r.grundschluessel}|${r.bereich}`).sort();
    const sollM = aus.paare.map(([k, b]) => `${k}|${b}`).sort();
    expect(istM, "la matrice cle -> domaine est celle du code").toEqual(sollM);

    const semeeS = await q("select bereich, drole from public.app_state_bereich_standard");
    const istS = semeeS.map((r) => `${r.bereich}|${r.drole}`).sort();
    const sollS = [...new Set(aus.paare.map(([, b]) => b))]
      .flatMap((b) => (SCHREIB_BEREICHE[b].standard || []).map((d) => `${b}|${d}`)).sort();
    expect(istS, "le standard de chaque domaine est celui de roles.js").toEqual(sollS);

    const semeeP = (await q("select drole from public.app_state_dispo_profil")).map((r) => r.drole).sort();
    expect(semeeP, "les quinze profils sont ceux de DISPO_ALLOW").toEqual([...ALLE_PROFILE].sort());

    // chaque domaine seme existe vraiment dans la matrice du code
    for (const [, b] of aus.paare) expect(SCHREIB_BEREICHE[b], `domaine ${b} connu`).toBeTruthy();
  });

  it("aucune cle de la matrice n'est ecrite par un chemin sans porte", () => {
    // L'invariant de construction : le serveur ne refuse JAMAIS plus que la
    // porte. S'il se casse, une cle gardee est ecrite par un chemin que la
    // matrice ne connait pas, et cet ecran se met a echouer en production.
    const aus = matrixAusDemCode(ROOT);
    const gardee = new Set(aus.paare.map(([k]) => k));
    const verletzt = [...aus.offen.entries()].filter(([k]) => gardee.has(k));
    expect(verletzt.map(([k, f]) => `${k} <- ${[...f].join(" ")}`)).toEqual([]);
  });
});
