// ============================================================
//  ABW-PUSH-ZUSTELLUNG-01 — « N ÉMISES = N ARRIVÉES » : LE COMPTE FERME, ET
//  AUCUN REFUS NE SE TAIT.
//
//  Famille A19, maillon 3. Mission X05 MISSING REASON — « un refus ne se tait
//  jamais » — prise À LA CAUSE, c'est-à-dire là où l'avis se perd, pas là où
//  on s'en aperçoit.
//
//  Correctif : supabase/migrations/20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql
//  (ÉCRITE, JAMAIS APPLIQUÉE). Constat chiffré d'avant :
//  docs/.../fix/ABW-PUSH-ZUSTELLUNG-01-CONSTAT-O4.md, et son journal
//  evidence/ABW-PUSH-ZUSTELLUNG/constat.txt.
//
//  LA CHAÎNE, telle que le dépôt la construit :
//    émetteur → `glocke_senden` → `glocke_empfaenger` (éclatement de l'adresse)
//    → lignes `notifications` → `push_faellige_beanspruchen` (le tic)
//    → Worker → endpoint → appareil.
//
//  CE BANC TIENT LES TROIS PREMIERS MAILLONS, qui sont dans la base. Le Worker,
//  l'endpoint et l'appareil sont hors de PGlite : je ne les simule pas, et je ne
//  prétends donc pas clore la chaîne entière. Ce qu'il établit est que LE COMPTE
//  ÉTAIT DÉJÀ FAUX AVANT de sortir de la base — donc qu'aucune mesure côté
//  Worker ne pouvait expliquer l'écart.
//
//  ─── CE QUI ÉTAIT MESURÉ, ET QUE CE BANC EXIGE MAINTENANT ───────────────────
//
//  ① CE N'ÉTAIT PAS UN SILENCE, C'ÉTAIT UNE CONFIRMATION FAUSSE — et je ne
//     l'attendais pas. Dans `glocke_senden`, `v_geschr := v_geschr + 1` vivait
//     HORS de la boucle des destinataires : il comptait les avis VUS, écrits ou
//     non. Sept avis dont aucun ne produisait de ligne faisaient lire
//     « geschrieben: 7 » — « écrites : sept » — pour ZÉRO ligne en table. Le
//     champ qui annonçait la réussite portait le nom qui trompe le mieux, et le
//     fichier promettait pourtant « avis ÉCRITS OU CHANGÉS ».
//     → Les TROIS sorts d'un avis sont désormais distingués : écrit/changé,
//       réémis à l'identique (`unveraendert`), et sans destinataire — ce
//       dernier NOMMÉ dans `ohne_empfaenger`. Clauses ②③④.
//
//  ② LES DEUX MOITIÉS DE L'ADRESSAGE NE S'ACCORDAIENT PAS. Le contrat écrit sur
//     la colonne `notifications.an` dit « `konto:<email>` », et le LECTEUR
//     (`eigene_meldungs_kanaele`) émet bien l'email. Seul l'ÉMETTEUR
//     (`glocke_empfaenger`) résolvait `konto:%` par `p.id::text` — un uuid. Une
//     adresse écrite comme le contrat la décrit ne trouvait donc PERSONNE, et
//     `glocke_empfaenger('konto:<uuid>')`, lui, trouvait : ce n'était pas
//     « adresse invalide », c'était un désaccord interne.
//     → Les deux formes sont acceptées. Rien de ce qui marchait ne change.
//       Clause ①.
//
//  ③ AU TIC, TROIS PORTES SE REFERMAIENT SANS RIEN DIRE. Chaque condition
//     manquante de `push_faellige_beanspruchen` laissait l'avis
//     `push_gesendet_am` nul ET `push_ergebnis` nul — c'est-à-dire « à
//     pousser », pour toujours : sans `empfaenger_id`, passé six heures, ou
//     sans appareil.
//     ⚠ C'est là que le maillon 1 devenait grave : des passes de 6 à 87 s avec
//     des « job startup timeout » (commit `ade37d826`) font VIEILLIR la file, et
//     au-delà de six heures la perte devenait DÉFINITIVE et SILENCIEUSE. Les
//     deux défauts se composaient — le premier retarde, le second oublie.
//     → Chaque famille porte un motif (`kein_empfaenger`,
//       `verfallen_ohne_geraet`, `verfallen`), et le correctif N'AJOUTE QUE DE
//       LA PAROLE : `push_ergebnis` n'entre dans aucune condition de
//       réclamation, et `push_gesendet_am` reste intouché — donc rien ne change
//       de ce qui part ou ne part pas. Clauses ⑥⑦⑧.
//
//  ─── CE QUE CE LOT NE RÉPARE PAS, ET POURQUOI JE LE DIS AU LIEU DE CHOISIR ──
//
//  · `dispo:<drole>` reste asymétrique (clause ⑤, BLANC-O4-PUSH-02).
//    L'émetteur exige `role = 'disposition'` ; le lecteur accepte tout `role`
//    portant le drole. Un compte peut donc SE CROIRE destinataire — et le
//    prouver, puisque la RLS lui laisse lire l'avis — sans jamais en recevoir
//    un. Les deux lectures sont défendables, et choisir mal n'est pas neutre :
//    élargir l'émetteur enverrait des avis de la Disposition à des salariés,
//    restreindre le lecteur rendrait invisibles des avis déjà écrits. Décision
//    de Wilfrid. Le banc FIGE l'écart pour qu'elle se voie quand elle viendra.
//
//  · une ligne déversée en `konto:<uuid>` sans `empfaenger_id` reste INVISIBLE
//    à son destinataire (clause ⑨, BLANC-O4-PUSH-03) : la RLS ne reconnaît un
//    compte qu'à son email, et corriger cela voudrait dire toucher une POLICY —
//    un DROIT, que mon interdit me défend. Ce qui change : elle n'est plus
//    muette.
//
//  · le CLIENT ne montre encore rien. `tabelleSenden` rend bien le résultat du
//    serveur, et ses DEUX appelants (`repository.js`, `sende` l.1608 et
//    `sendeAlle` l.1633) le JETTENT ; `push_ergebnis` n'a aucun lecteur dans
//    `src/`. Le refus EXISTE et se nomme désormais — le MONTRER est une
//    décision de doctrine (la maison écrit « Un échec JETTE (doctrine B) »
//    juste au-dessus de `tabelleSenden`), et je ne la prends pas à sa place.
//    → BLANC-O4-PUSH-04.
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
  it("① les deux formes de `konto:` trouvent leur compte — l'uuid ET l'email du contrat", async () => {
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

    // AVANT le correctif, l'email ne trouvait PERSONNE (l'émetteur comparait
    // `p.id::text`). Les deux formes marchent maintenant.
    const parMail = await q("select public.glocke_empfaenger($1) as id", [`konto:${MAIL_DISPO}`]);
    expect(parMail.map((r) => r.id), "l'adresse du CONTRAT trouve son compte").toEqual([DISPO]);
    const parId = await q("select public.glocke_empfaenger($1) as id", [`konto:${DISPO}`]);
    expect(parId.map((r) => r.id), "et l'uuid continue de trouver : rien ne casse").toEqual([DISPO]);
    // la casse de l'email ne décide de rien (le lecteur minuscule, lui aussi)
    const parMailMaj = await q("select public.glocke_empfaenger($1) as id",
      [`konto:${MAIL_DISPO.toUpperCase()}`]);
    expect(parMailMaj.map((r) => r.id), "majuscules comprises").toEqual([DISPO]);
    // et `konto:` NU ne trouve toujours personne : c'est une faute d'émetteur.
    expect(await q("select public.glocke_empfaenger($1) as id", ["konto:"]), "konto: nu").toEqual([]);
  });

  it("② le compte dit la vérité : trois avis émis, trois lignes, et rien d'inventé", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    // AVANT : l'avis écrit comme le contrat le décrit était perdu, et le retour
    // annonçait quand même « geschrieben: 3 » pour 2 lignes.
    const r = await senden([
      { id: "z-ok-1", an: `konto:${DISPO}`, typ: "banc", titel: "arrive 1" },
      { id: "z-contrat", an: `konto:${MAIL_DISPO}`, typ: "banc", titel: "par le contrat" },
      { id: "z-ok-2", an: `konto:${MA}`, typ: "banc", titel: "arrive 2" },
    ]);
    expect(await compteAvis(), "trois lignes pour trois avis").toBe(3);
    expect(r.geschrieben, "« écrites » dit trois").toBe(3);
    expect(r.empfaenger, "et trois destinataires touchés").toBe(3);
    expect(r.ohne_empfaenger, "aucun avis sans destinataire").toEqual([]);
    expect(await compteAvis("quelle_id = 'z-contrat'"), "l'avis du contrat EXISTE").toBe(1);
  });

  it("③ un avis qui ne trouve personne est NOMMÉ, et ne gonfle plus le compte", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    const r = await senden([
      { id: "n-ok", an: `konto:${MA}`, typ: "banc", titel: "arrive" },
      { id: "n-perdu", an: "konto:personne@nulle-part.invalid", typ: "banc", titel: "personne" },
      { id: "n-perdu-2", an: "dispo:drole-inexistant", typ: "banc", titel: "personne non plus" },
    ]);
    expect(await compteAvis(), "une seule ligne").toBe(1);
    expect(r.geschrieben, "« écrites » ne compte QUE l'écrite").toBe(1);
    // LE REFUS SE NOMME — c'est le cœur de la mission X05.
    expect([...r.ohne_empfaenger].sort(), "les deux perdus, par leur id d'émetteur")
      .toEqual(["n-perdu", "n-perdu-2"]);
  });

  it("④ réémettre à l'identique n'est ni une écriture ni un refus, et se dit à part", async () => {
    await als(DISPO);
    await db.exec("delete from public.notifications");
    const avis = [{ id: "idem", an: `konto:${MA}`, typ: "banc", titel: "deux fois" }];
    const r1 = await senden(avis);
    const r2 = await senden(avis);
    expect(r1.geschrieben, "la première écrit").toBe(1);
    expect(r1.unveraendert, "et ne compte aucun inchangé").toBe(0);
    // AVANT, la seconde comptait « geschrieben: 1 » alors qu'elle n'écrivait
    // rien — et un avis sans destinataire comptait pareil. Les trois sorts
    // sont maintenant distingués.
    expect(r2.geschrieben, "la seconde n'écrit rien").toBe(0);
    expect(r2.unveraendert, "elle est INCHANGÉE, ce qui est voulu").toBe(1);
    expect(r2.ohne_empfaenger, "et ce n'est PAS un refus").toEqual([]);
    expect(await compteAvis(), "toujours une seule ligne").toBe(1);
  });

  it("⑤ `dispo:<drole>` reste asymétrique — NON corrigé, et nommé (BLANC-O4-PUSH-02)", async () => {
    // L'émetteur exige role = 'disposition' ; le lecteur accepte tout role
    // portant le drole. Les deux lectures sont défendables : élargir
    // l'émetteur enverrait des avis de la Disposition à des salariés,
    // restreindre le lecteur rendrait invisibles des avis déjà écrits.
    // Ce banc FIGE donc l'écart au lieu de le trancher, pour que la décision
    // de Wilfrid se voie quand elle viendra.
    const dest = (await q("select public.glocke_empfaenger($1) as id", ["dispo:plan"])).map((r) => r.id);
    expect(dest, "seul le compte dont le ROLE est disposition est destinataire").toEqual([DISPO]);
    await als(LOHN);
    const k = (await un("select public.eigene_meldungs_kanaele() as k")).k;
    expect(k, "le lecteur, lui, ne regarde que droles").toContain("dispo:plan");
    const voit = (await un(
      `select ($1::text is not null and $1::text = any (public.eigene_meldungs_kanaele())) as v`,
      ["dispo:plan"])).v;
    expect(voit, "la RLS le lui laisse lire : l'écart est réel").toBe(true);
  });
});

describe("ABW-PUSH-ZUSTELLUNG-01 · maillon 2 : plus un refus muet au tic", () => {
  it("⑥ une ligne sans destinataire nommé porte son motif — et n'est toujours pas réclamée", async () => {
    // La forme des deux déversements du magasin (20260912200000 l.1054,
    // 20261008100000 l.1114) : `an` renseigné, `empfaenger_id` nul.
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (source_id, an, typ, prioritaet, titel)
      values ('dev-1', 'global', 'banc', 'info', 'deversee')`);
    expect((await reclamer()).length, "le tic ne la prend pas — inchangé, et voulu").toBe(0);
    const l = await un("select push_gesendet_am, push_ergebnis, push_versuche from public.notifications where source_id = 'dev-1'");
    expect(l.push_ergebnis, "MAIS elle dit pourquoi").toBe("kein_empfaenger");
    // et elle ne se fait pas passer pour envoyée : le motif ne ment pas non plus.
    expect(l.push_gesendet_am, "jamais marquée envoyée").toBeNull();
    expect(l.push_versuche, "aucune tentative inventée").toBe(0);
  });

  it("⑦ passé six heures, l'avis dit « verfallen » au lieu de rester muet", async () => {
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (empfaenger_id, typ, prioritaet, titel, created_at)
      values ('${MA}', 'banc', 'info', 'vieille', now() - interval '6 hours 1 minute'),
             ('${MA}', 'banc', 'info', 'fraiche', now() - interval '5 hours 59 minutes')`);
    const pris = await reclamer();
    const titres = (await q(
      `select titel from public.notifications where id = any($1::uuid[])`,
      [pris.map((r) => r.id)])).map((t) => t.titel);
    expect(titres, "la fraîche part").toContain("fraiche");
    expect(titres, "la vieille non — ce comportement ne change pas").not.toContain("vieille");
    const v = await un("select push_gesendet_am, push_ergebnis from public.notifications where titel = 'vieille'");
    expect(v.push_ergebnis, "mais elle est MOTIVÉE").toBe("verfallen");
    expect(v.push_gesendet_am, "sans se dire envoyée").toBeNull();
    // la fraîche, elle, n'est pas motivée : elle n'est pas refusée, elle part.
    const f = await un("select push_ergebnis from public.notifications where titel = 'fraiche'");
    expect(f.push_ergebnis, "une ligne qui part n'a rien à motiver").toBeNull();
  });

  it("⑧ sans appareil, le motif NOMME le bon maillon — l'inscription, pas la livraison", async () => {
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (empfaenger_id, typ, prioritaet, titel, created_at)
      values ('${LOHN}', 'banc', 'info', 'sans-abo-frais', now()),
             ('${LOHN}', 'banc', 'info', 'sans-abo-vieux', now() - interval '7 hours')`);
    expect((await reclamer()).length, "rien à prendre : LOHN n'a aucun appareil").toBe(0);
    const frais = await un("select push_ergebnis from public.notifications where titel = 'sans-abo-frais'");
    // ⚠ VOULU : un avis FRAIS sans appareil n'est pas encore refusé — l'appareil
    // peut s'inscrire dans la minute. Le motiver tout de suite serait mentir
    // dans l'autre sens.
    expect(frais.push_ergebnis, "pas encore refusé : il attend").toBeNull();
    const vieux = await un("select push_ergebnis from public.notifications where titel = 'sans-abo-vieux'");
    // et quand il expire, le motif distingue l'INSCRIPTION de la LIVRAISON :
    // les confondre renverrait au mauvais maillon (GERAET-ANMELDUNG, pas ZUSTELLUNG).
    expect(vieux.push_ergebnis, "expiré SANS appareil : le motif le dit").toBe("verfallen_ohne_geraet");
  });

  it("⑨ ce qui reste perdu, et que ce lot ne peut PAS réparer (BLANC-O4-PUSH-03)", async () => {
    // Une ligne déversée en `konto:<uuid>` sans `empfaenger_id` reste
    // INVISIBLE à son destinataire : la RLS ne reconnaît un compte qu'à son
    // EMAIL, et corriger cela voudrait dire toucher `eigene_meldungs_kanaele`,
    // donc une POLICY — un DROIT, que mon interdit me défend.
    // Ce qui CHANGE : elle n'est plus muette.
    await db.exec("delete from public.notifications");
    await db.exec(`
      insert into public.notifications (source_id, an, typ, prioritaet, titel)
      values ('dev-konto', 'konto:${MA}', 'banc', 'info', 'deversee-uuid')`);
    await als(MA);
    const vu = (await un(
      `select (an is not null and an = any (public.eigene_meldungs_kanaele())) as v
         from public.notifications where source_id = 'dev-konto'`)).v;
    expect(vu, "toujours invisible à son destinataire : c'est le blanc nommé").toBe(false);
    expect((await reclamer()).length, "et toujours pas réclamée").toBe(0);
    const l = await un("select push_ergebnis from public.notifications where source_id = 'dev-konto'");
    expect(l.push_ergebnis, "mais elle n'est plus MUETTE").toBe("kein_empfaenger");
  });
});

describe("ABW-PUSH-ZUSTELLUNG-01 · le compte ferme, des deux côtés", () => {
  const bout_en_bout = async (an, N) => {
    await db.exec("delete from public.notifications");
    await als(DISPO);
    const r = await senden(Array.from({ length: N }, (_, i) =>
      ({ id: `${an}-${i}`, an, typ: "banc", titel: `avis ${i}` })));
    const lignes = await compteAvis();
    const pris = await reclamer();
    for (const p of pris) {
      const st = await un("select created_at from public.notifications where id = $1", [p.id]);
      await un("select public.push_ergebnis_melden($1, $2, null, 'gesendet') as v", [p.id, st.created_at]);
    }
    return { r, lignes, reclamees: pris.length, marquees: await compteAvis("push_ergebnis = 'gesendet'") };
  };

  it("⑩ par l'uuid : N émises = N lignes = N réclamées = N marquées", async () => {
    const N = 7;
    const m = await bout_en_bout(`konto:${MA}`, N);
    expect([m.r.geschrieben, m.lignes, m.reclamees, m.marquees], "le compte ferme")
      .toEqual([N, N, N, N]);
    expect(m.r.ohne_empfaenger, "aucun refus").toEqual([]);
  });

  it("⑪ par l'EMAIL du contrat : le même compte ferme — il donnait 7 / 0 / 0 / 0", async () => {
    const N = 7;
    const m = await bout_en_bout(`konto:${MAIL_DISPO}`, N);
    // AVANT le correctif : geschrieben 7, lignes 0, réclamées 0, marquées 0,
    // et AUCUN refus — « écrites : sept » pour zéro ligne.
    expect([m.r.geschrieben, m.lignes, m.reclamees, m.marquees], "le compte ferme aussi")
      .toEqual([N, N, N, N]);
    expect(m.r.ohne_empfaenger, "et toujours aucun refus — cette fois c'est vrai").toEqual([]);
  });
});
