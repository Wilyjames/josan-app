// ============================================================
//  ABW-PUSH-ZUSTELLUNG-01 — « N ÉMISES = N ARRIVÉES » : ON COMPTE, MAILLON PAR
//  MAILLON. ET LE COMPTE NE FERME PAS.
//
//  Famille A19, maillon 3. Mission X05 MISSING REASON : « un refus ne se tait
//  jamais » — pris À LA CAUSE, c'est-à-dire là où l'avis se perd, pas là où on
//  s'en aperçoit.
//
//  LA CHAÎNE, telle que le dépôt la construit :
//    émetteur → `glocke_senden` → `glocke_empfaenger` (éclatement de l'adresse)
//    → lignes `notifications` → `push_faellige_beanspruchen` (le tic)
//    → Worker → endpoint → appareil.
//
//  CE BANC TIENT LES TROIS PREMIERS MAILLONS, qui sont dans la base. Le Worker,
//  l'endpoint et l'appareil sont hors de PGlite : je ne les simule pas, et je ne
//  prétends donc pas clore la chaîne entière. Ce que je prouve est que LE COMPTE
//  EST DÉJÀ FAUX AVANT de sortir de la base — donc qu'aucune mesure côté Worker
//  ne pouvait expliquer l'écart.
//
//  TROIS PERTES MUETTES, MESURÉES :
//
//  ① LES DEUX MOITIÉS DE L'ADRESSAGE NE S'ACCORDENT PAS. Le commentaire de la
//     colonne `notifications.an` écrit le contrat : « ma:<id>, dispo,
//     dispo:<drole>, konto:<email> ». La RLS le respecte —
//     `eigene_meldungs_kanaele()` émet `'konto:' || lower(p.email)`. Mais
//     l'ÉMETTEUR, `glocke_empfaenger`, résout `konto:%` par
//     `p.id::text = substr(p_an, 7)` : un UUID DE PROFIL, pas un email. Une
//     adresse écrite comme le contrat la décrit ne trouve donc PERSONNE.
//
//  ② ET CETTE PERTE NE LÈVE PAS — ELLE SE FAIT CONFIRMER. La maison écrit
//     elle-même, au-dessus de `glocke_senden` : « Un avis sans destinataire
//     n'écrit rien et NE LÈVE PAS (le client dit déjà "ohne Empfänger" à la
//     console) ». Une ligne de console n'est pas un refus rendu à qui a appuyé
//     sur « envoyer ».
//
//     ⚠ MAIS LE PIRE N'EST PAS LE SILENCE, ET JE NE L'ATTENDAIS PAS : le retour
//     ANNONCE LA RÉUSSITE. Le même fichier promet « Rend { geschrieben,
//     empfaenger } : avis écrits ou changés, et lignes de destinataires
//     touchées ». Or `v_geschr := v_geschr + 1` est à la ligne 84, HORS de la
//     boucle des destinataires : il compte les avis VUS, écrits ou non. Le vrai
//     compte est `v_zeilen` (l.82), rendu sous le nom `empfaenger`. Donc sept
//     avis dont AUCUN n'a produit de ligne font lire « geschrieben: 7 » —
//     « écrites : sept » — pour zéro ligne en table. Ce n'est plus un refus
//     muet : c'est une CONFIRMATION FAUSSE, et elle porte le nom qui trompe le
//     mieux. Clauses ② et ⑨.
//
//  ③ `dispo:<drole>` N'EST PAS LA MÊME CHOSE DES DEUX CÔTÉS. L'émetteur exige
//     `p.role = 'disposition'` ; le lecteur, lui, accepte n'importe quel `role`
//     dès que `drole`/`droles` porte la valeur. Un compte peut donc SE CROIRE
//     destinataire — et le prouver, puisque la RLS lui laisse lire l'avis — sans
//     jamais en recevoir un.
//
//  PUIS, AU TIC, DEUX PORTES QUI SE REFERMENT SANS RIEN DIRE :
//  ④ `push_faellige_beanspruchen` exige `empfaenger_id is not null`. Or les deux
//     déversements du magasin (`20260912200000` l.1054 et `20261008100000`
//     l.1114) insèrent `(source_id, an, …)` SANS `empfaenger_id`. Ces lignes
//     sont lisibles dans la cloche et ne seront JAMAIS poussées.
//  ⑤ la fenêtre `created_at > now() - interval '6 hours'`. Passé six heures,
//     l'avis n'est plus réclamé — et rien ne le marque : `push_gesendet_am` et
//     `push_ergebnis` restent nuls, c'est-à-dire « à pousser », pour toujours.
//     ⚠ C'est ici que le maillon 1 devient grave : des passes de 6 à 87 s avec
//     des « job startup timeout » font vieillir la file, et au-delà de six
//     heures la perte devient DÉFINITIVE et SILENCIEUSE.
//
//  Décor et chargement des migrations : le modèle de la maison. Joué seul.
// ============================================================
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
/** Le tic réclame les avis dus, et rend ce qu'il a pris. */
const reclamer = async (n = 200) => q("select id from public.push_faellige_beanspruchen($1)", [n]);
const compteAvis = async (ou = "true") =>
  Number((await un(`select count(*) as c from public.notifications where ${ou}`)).c);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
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

describe("ABW-PUSH-ZUSTELLUNG-01 · maillon 1 : l'adresse, et ses deux moitiés", () => {
  it("① le contrat écrit dit `konto:<email>` — et l'émetteur, lui, résout un UUID", async () => {
    // le contrat, lu dans la base et non dans un fichier
    const c = await un(`
      select col_description('public.notifications'::regclass,
        (select attnum from pg_attribute
          where attrelid = 'public.notifications'::regclass and attname = 'an')) as d`);
    expect(c.d, "le commentaire de la colonne nomme konto:<email>").toContain("konto:<email>");

    // le LECTEUR respecte ce contrat : il émet l'email
    await als(DISPO);
    const k = (await un("select public.eigene_meldungs_kanaele() as k")).k;
    expect(k, "la RLS tient konto:<email> pour un canal du compte").toContain(`konto:${MAIL_DISPO}`);

    // l'ÉMETTEUR ne le respecte pas : l'email ne trouve personne…
    const parMail = await q("select public.glocke_empfaenger($1) as id", [`konto:${MAIL_DISPO}`]);
    expect(parMail, "l'adresse du contrat ne trouve PERSONNE").toEqual([]);
    // …tandis que l'uuid, lui, trouve. Ce n'est donc pas « adresse invalide ».
    const parId = await q("select public.glocke_empfaenger($1) as id", [`konto:${DISPO}`]);
    expect(parId.map((r) => r.id), "l'uuid trouve, lui").toEqual([DISPO]);
  });

  it("② la perte ne lève pas, et le retour est un AGRÉGAT : l'émetteur ne peut pas la rattraper", async () => {
    await als(DISPO);
    const avant = await compteAvis();
    // trois avis : deux adressés comme l'émetteur l'attend, un comme le CONTRAT l'écrit.
    const r = await senden([
      { id: "z-ok-1", an: `konto:${DISPO}`, typ: "banc", titel: "arrive 1" },
      { id: "z-perdu", an: `konto:${MAIL_DISPO}`, typ: "banc", titel: "perdu" },
      { id: "z-ok-2", an: `konto:${MA}`, typ: "banc", titel: "arrive 2" },
    ]);
    const apres = await compteAvis();
    // DEUX lignes écrites pour TROIS avis émis : le compte ne ferme pas.
    expect(apres - avant, "2 lignes pour 3 avis émis").toBe(2);
    // ⚠ ET LE RETOUR DIT « TROIS ». C'est pire qu'un silence : `geschrieben`
    // — « écrites » — est incrémenté HORS de la boucle des destinataires
    // (`20261010110000`, l.84), donc une fois par avis VU, écrit ou non. Le
    // vrai compte est dans `empfaenger` (l.82), dont le nom dit
    // « destinataires » et non « écrites ».
    expect(r.geschrieben, "« écrites » annonce les TROIS").toBe(3);
    expect(r.empfaenger, "alors que DEUX lignes seulement existent").toBe(2);
    // rien, nulle part, ne nomme l'avis perdu ni sa raison.
    expect(JSON.stringify(r), "aucun motif, aucun id fautif dans le retour").not.toMatch(/perdu|ohne|fehl|grund/i);
    expect(await compteAvis("quelle_id = 'z-perdu'"), "aucune trace de l'avis perdu").toBe(0);
  });

  it("③ `dispo:<drole>` : un compte peut LIRE l'avis sans jamais en recevoir", async () => {
    // l'émetteur exige role = 'disposition' : le compte LOHN ne sort pas.
    const dest = (await q("select public.glocke_empfaenger($1) as id", ["dispo:plan"])).map((r) => r.id);
    expect(dest, "seul le compte dont le ROLE est disposition est destinataire").toEqual([DISPO]);

    // et pourtant le compte LOHN tient « dispo:plan » pour un de SES canaux…
    await als(LOHN);
    const k = (await un("select public.eigene_meldungs_kanaele() as k")).k;
    expect(k, "le lecteur, lui, ne regarde que droles").toContain("dispo:plan");
    // …et la RLS le laisse LIRE un avis ainsi adressé. Il peut donc constater
    // qu'un avis « pour lui » existe, et n'en recevra jamais.
    const voit = (await un(
      `select ($1::text is not null and $1::text = any (public.eigene_meldungs_kanaele())) as v`, ["dispo:plan"])).v;
    expect(voit, "la RLS le lui laisse lire").toBe(true);
  });
});

describe("ABW-PUSH-ZUSTELLUNG-01 · maillon 2 : du tic, deux portes muettes", () => {
  it("④ une ligne déversée en `konto:<uuid>` est invisible à son destinataire ET jamais poussée", async () => {
    // Les deux déversements du magasin écrivent `an` SANS `empfaenger_id`. Si
    // le magasin portait une adresse de compte, elle y est sous la forme que
    // l'ÉMETTEUR emploie — un uuid. Or la RLS, elle, ne reconnaît un compte
    // qu'à son EMAIL. La ligne est alors perdue DES DEUX CÔTÉS à la fois :
    // son destinataire ne peut pas la lire, et le tic ne peut pas la prendre.
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (source_id, an, typ, prioritaet, titel)
      values ('dev-konto', 'konto:${MA}', 'banc', 'info', 'deversee-uuid')`);

    await als(MA);
    const vu = (await un(
      `select (an is not null and an = any (public.eigene_meldungs_kanaele())) as v
         from public.notifications where source_id = 'dev-konto'`)).v;
    expect(vu, "son propre destinataire ne la voit pas : la RLS attend l'email").toBe(false);
    expect((await reclamer()).length, "et le tic ne la prend pas : pas d'empfaenger_id").toBe(0);
    const l = await un("select push_ergebnis from public.notifications where source_id = 'dev-konto'");
    expect(l.push_ergebnis, "aucun motif, des deux côtés").toBeNull();
  });

  it("⑤ une ligne adressée par `an` seul n'est JAMAIS réclamée, et rien ne la marque", async () => {
    // C'est la forme des deux déversements du magasin (20260912200000 l.1054,
    // 20261008100000 l.1114) : `an` renseigné, `empfaenger_id` nul.
    // La table est remise à nu : sans cela la clause compterait les avis
    // laissés par les précédentes, et mesurerait son voisinage.
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (source_id, an, typ, prioritaet, titel)
      values ('dev-1', 'global', 'banc', 'info', 'deversee')`);
    const pris = (await reclamer()).length;
    const ligne = await un("select push_gesendet_am, push_ergebnis, push_versuche from public.notifications where source_id = 'dev-1'");
    expect(pris, "le tic ne la prend pas").toBe(0);
    // et le silence : elle reste « à pousser » sans fin, sans motif.
    expect(ligne.push_gesendet_am, "jamais marquée envoyée").toBeNull();
    expect(ligne.push_ergebnis, "et AUCUN motif").toBeNull();
    expect(ligne.push_versuche, "pas même une tentative").toBe(0);
  });

  it("⑥ passé six heures, l'avis n'est plus réclamé — et reste « à pousser » pour toujours", async () => {
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (empfaenger_id, typ, prioritaet, titel, created_at)
      values ('${MA}', 'banc', 'info', 'vieille', now() - interval '6 hours 1 minute'),
             ('${MA}', 'banc', 'info', 'fraiche', now() - interval '5 hours 59 minutes')`);
    const pris = await reclamer();
    const titres = await q(
      `select titel from public.notifications where id = any($1::uuid[]) order by titel`,
      [pris.map((r) => r.id)]);
    expect(titres.map((t) => t.titel), "la fraîche part, la vieille non").toContain("fraiche");
    expect(titres.map((t) => t.titel)).not.toContain("vieille");
    const v = await un("select push_gesendet_am, push_ergebnis from public.notifications where titel = 'vieille'");
    expect(v.push_gesendet_am, "et elle n'est jamais marquée").toBeNull();
    expect(v.push_ergebnis, "ni motivée").toBeNull();
  });

  it("⑦ sans abonnement, l'avis n'est pas réclamé non plus — même silence", async () => {
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (empfaenger_id, typ, prioritaet, titel)
      values ('${LOHN}', 'banc', 'info', 'sans-abo')`);
    expect((await reclamer()).length, "rien à prendre : LOHN n'a aucun appareil").toBe(0);
    const l = await un("select push_ergebnis from public.notifications where titel = 'sans-abo'");
    expect(l.push_ergebnis, "aucun motif, là encore").toBeNull();
  });
});

describe("ABW-PUSH-ZUSTELLUNG-01 · le compte, des deux côtés", () => {
  it("⑧ sur le chemin SAIN, le compte ferme : N émises = N réclamées = N marquées", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    const N = 7;
    const lot = Array.from({ length: N }, (_, i) =>
      ({ id: `sain-${i}`, an: `konto:${MA}`, typ: "banc", titel: `sain ${i}` }));
    const r = await senden(lot);
    expect(r.geschrieben, `${N} émises`).toBe(N);
    expect(await compteAvis(), `${N} lignes`).toBe(N);

    const pris = await reclamer();
    expect(pris.length, `${N} réclamées`).toBe(N);
    for (const p of pris) {
      const st = await un("select created_at from public.notifications where id = $1", [p.id]);
      await un("select public.push_ergebnis_melden($1, $2, null, 'gesendet') as v", [p.id, st.created_at]);
    }
    expect(await compteAvis("push_gesendet_am is not null"), `${N} marquées`).toBe(N);
    expect(await compteAvis("push_ergebnis = 'gesendet'"), `${N} abouties`).toBe(N);
  });

  it("⑨ et sur le chemin du CONTRAT, le même compte donne N émises, ZÉRO arrivée, ZÉRO refus", async () => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    const N = 7;
    const r = await senden(Array.from({ length: N }, (_, i) =>
      ({ id: `contrat-${i}`, an: `konto:ma@beispiel.de`, typ: "banc", titel: `contrat ${i}` })));
    expect(await compteAvis(), "zéro ligne").toBe(0);
    expect((await reclamer()).length, "zéro réclamée").toBe(0);
    expect(r.empfaenger, "aucun destinataire touché").toBe(0);
    // ⚠ ET VOICI TOUT LE DÉFAUT, EN UN CHIFFRE : le champ qui s'appelle
    // « geschrieben » (écrites) annonce SEPT, quand la table en porte ZÉRO.
    // Ce n'est pas seulement un refus muet : c'est une CONFIRMATION FAUSSE.
    // L'émetteur a écrit son adresse exactement comme le contrat de la colonne
    // la décrit, n'a reçu aucune erreur, et lit « sept ».
    expect(r.geschrieben, "« écrites » annonce SEPT pour ZÉRO ligne").toBe(7);
  });
});
