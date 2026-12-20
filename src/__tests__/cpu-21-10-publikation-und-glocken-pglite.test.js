// ============================================================
//  CPU DU 21.10.2026, LES DEUX RÉDUCTIONS STRUCTURELLES — sous un vrai
//  Postgres (PGlite, toutes les migrations, décor de _pglite-dekor.js).
//
//  ① le signal entre dans la publication, et `app_state` Y RESTE : les deux
//    clients cohabitent jusqu'au déploiement ;
//  ② le déclencheur pose le signal à l'insertion, à la mise à jour et à la
//    suppression, et il porte la version ;
//  ③ le signal est gardé comme la valeur : qui ne peut pas LIRE la clé
//    n'apprend pas qu'elle a bougé ;
//  ④ le déclencheur NOMME sa ligne — aucun `update`/`delete` sans `where`
//    dans son corps (la leçon du 16.10, que `safeupdate` fait payer par un
//    mur sur toutes les écritures de l'API) ;
//  ⑤ `notifications` ne porte plus qu'UNE policy SELECT ;
//  ⑥ et elle montre la cloche à soi et la cloche de son canal SANS destinataire, et rien d'autre
//    (Q7 13.12.2026, 20261213210100, constat N1 : la COPIE d'un autre compte adressée à mon canal
//    — une cloche de rôle — n'est plus lue par moi ; avant, elle l'était) ;
//  ⑦ la bascule (20261022000500) sort `app_state` de la publication ;
//  ⑧ et elle REFUSE de se poser si le signal n'est pas publié.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte, ohneSupabaseExtension }
  from "./bugs947/l15/_pglite-dekor.js";

const SIGNAL  = "20261021234500_cpu_2110_app_state_signal.sql";
const BASCULE = "20261022000500_cpu_2110_app_state_verlaesst_die_publikation.sql";

const LOHN = "00000000-0000-4000-8000-000000211001";
const MA   = "00000000-0000-4000-8000-000000211002";
const CHEF = "00000000-0000-4000-8000-000000211003";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

async function als(rolle, sub, fn) {
  const claims = JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

const publiziert = async (tabelle) => (await q(
  "select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = $1",
  [tabelle])).length > 0;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // La bascule se joue à part, dans ⑦ : toutes les autres passent ici.
  for (const f of migrationsListe().filter((x) => x !== BASCULE)) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  await db.exec(`
    insert into auth.users (id, email) values
      ('${LOHN}', 'lohn-2110@test'), ('${MA}', 'ma-2110@test'), ('${CHEF}', 'chef-2110@test');
    insert into public.profiles (id, email, role, drole) values
      ('${LOHN}', 'lohn-2110@test', 'dispo', 'lohn'),
      ('${MA}',   'ma-2110@test',   'mitarbeiter', null),
      ('${CHEF}', 'chef-2110@test', 'dispo', 'verwaltung');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("CPU 21.10 ① à ④ · le signal léger d'app_state", () => {
  it("① le signal entre dans la publication, et la pose ne touche pas à app_state", async () => {
    expect(await publiziert("app_state_signal"), "le signal est dans supabase_realtime").toBe(true);
    // PGlite part d'une publication VIDE (chez Supabase, `app_state` y est
    // provisionné par la plateforme, pas par une migration) : la cohabitation
    // se juge donc sur ce que la migration ÉCRIT, et elle ne retire rien.
    const texte = fs.readFileSync(path.join(MIG, SIGNAL), "utf8");
    expect(texte, "la pose du signal ne sort pas app_state : c'est l'affaire de la bascule")
      .not.toMatch(/alter publication supabase_realtime drop table/i);
  });

  it("② le déclencheur pose le signal à l'insertion, à la mise à jour et à la suppression", async () => {
    const signalVersion = async () => Number((await eins(
      "select version from public.app_state_signal where key = 'app:cpu2110'")).version);

    await db.exec(`insert into public.app_state (key, value, version) values ('app:cpu2110', '{"a":1}', 1)`);
    expect(await signalVersion()).toBe(1);

    await db.exec(`update public.app_state set value = '{"a":2}', version = 2 where key = 'app:cpu2110'`);
    expect(await signalVersion()).toBe(2);

    await db.exec(`delete from public.app_state where key = 'app:cpu2110'`);
    const nach = await eins("select key, version from public.app_state_signal where key = 'app:cpu2110'");
    expect(nach, "la ligne de signal reste : c'est elle qui ANNONCE la suppression").toBeTruthy();
    expect(nach.version, "une clé supprimée n'a plus de version").toBeNull();
  });

  it("③ le signal se voit exactement là où la valeur se voit", async () => {
    await db.exec(`
      insert into public.app_state (key, value, version) values
        ('state:lohnsaetze', '{"saetze":[]}', 1), ('app:ui', '{"t":"hell"}', 1)
      on conflict (key) do update set version = 1;`);
    // La propriété n'est pas « untel voit » : c'est que les DEUX tables disent
    // la même chose, clé par clé, compte par compte.
    for (const [rolle, sub] of [["dispo", LOHN], ["mitarbeiter", MA], ["dispo", CHEF]]) {
      const paar = await als(rolle, sub, async () => ({
        wert: (await q("select key from public.app_state where key in ('state:lohnsaetze','app:ui') order by key"))
          .map((z) => z.key),
        signal: (await q("select key from public.app_state_signal where key in ('state:lohnsaetze','app:ui') order by key"))
          .map((z) => z.key),
      }));
      expect(paar.signal, `${rolle}/${sub.slice(-4)} : le signal ne dit ni plus ni moins que la valeur`)
        .toEqual(paar.wert);
    }
    // Et la porte ferme vraiment pour quelqu'un : sinon la comparaison
    // ci-dessus serait vraie pour une porte grande ouverte.
    const ma = await als("mitarbeiter", MA, () =>
      q("select key from public.app_state_signal where key = 'state:lohnsaetze'"));
    expect(ma.length, "qui ne lit pas les taux n'apprend pas qu'ils ont bougé").toBe(0);
  });

  it("④ le déclencheur nomme sa ligne : aucun update ni delete sans where", async () => {
    const { corps } = await eins(
      "select prosrc as corps from pg_proc where proname = 'app_state_signal_setzen'");
    expect(corps).toMatch(/on conflict \(key\) do update/);
    expect(corps, "un update en masse serait refusé par safeupdate dans les sessions PostgREST")
      .not.toMatch(/\bupdate\s+public\.\w+\s+set\b(?![\s\S]*\bwhere\b)/i);
    expect(corps).not.toMatch(/\bdelete\s+from\b/i);
  });
});

describe("CPU 21.10 ⑤ et ⑥ · une seule policy SELECT sur les cloches", () => {
  it("⑤ notifications ne porte plus qu'une policy SELECT, et elle enveloppe la fonction", async () => {
    const zeilen = await q(`select polname, pg_get_expr(polqual, polrelid) as qual from pg_policy
                             where polrelid = 'public.notifications'::regclass and polcmd = 'r'`);
    expect(zeilen.length, "une seule policy SELECT").toBe(1);
    expect(zeilen[0].qual, "eigene_meldungs_kanaele() n'est plus appelée à nu, donc plus une fois par ligne")
      .toMatch(/unnest|ANY \(\(\s*SELECT\s+(public\.)?eigene_meldungs_kanaele\(\)/i);   // PERF-0311 (20261103120400) : enveloppée en InitPlan, an = any(…)
  });

  it("⑥ elle montre la cloche à soi et la cloche de son canal sans destinataire, et rien d'autre", async () => {
    // Q7 (20261213210100) : la ligne « a mon canal » n'a pas de destinataire (forme canal) ; la copie
    // d'un autre compte adressée à mon canal (« copie d un autre ») reste à ce compte.
    await db.exec(`
      insert into public.notifications (empfaenger_id, an, typ, titel, text) values
        ('${LOHN}', null,            'info', 'a moi',        'pour le compte lohn'),
        (null,      'dispo:lohn',    'info', 'a mon canal',  'pour le role lohn'),
        ('${CHEF}', 'dispo:lohn',    'info', 'copie d un autre', 'la copie du chef d une cloche au role lohn'),
        ('${CHEF}', 'dispo:einsatzleiter', 'info', 'a un autre canal', 'pas pour lui'),
        ('${CHEF}', null,            'info', 'a quelqu un d autre', 'pas pour lui');
    `);
    const titel = (zeilen) => zeilen.map((z) => z.titel).sort();
    expect(titel(await als("dispo", LOHN, () => q("select titel from public.notifications"))))
      .toEqual(["a moi", "a mon canal"]);
    // « global » est un canal de tout le monde : le Mitarbeiter ne voit que lui.
    expect(titel(await als("mitarbeiter", MA, () => q("select titel from public.notifications"))))
      .toEqual([]);
  });
});

describe("CPU 21.10 ⑦ et ⑧ · la bascule, à part", () => {
  it("⑧ la bascule refuse de se poser si le signal n'est pas publié", async () => {
    await db.exec("alter publication supabase_realtime drop table public.app_state_signal");
    const e = await fehler(db.exec(ohneSupabaseExtension(
      fs.readFileSync(path.join(MIG, BASCULE), "utf8"))));
    expect(e).toMatch(/app_state_signal n'est pas publie/);
    await db.exec("alter publication supabase_realtime add table public.app_state_signal");
  });

  it("⑦ posée, elle sort app_state de la publication et le signal y reste", async () => {
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, BASCULE), "utf8"))));
    expect(await publiziert("app_state"), "app_state est sorti").toBe(false);
    expect(await publiziert("app_state_signal"), "le signal reste").toBe(true);
  });
});
