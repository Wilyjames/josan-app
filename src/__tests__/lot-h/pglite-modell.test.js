// ============================================================
//  LOT H (11.11.2026) — SENTINELLE DE LA BASE MODÈLE DES BANCS PGLITE
//  (src/__tests__/_pglite-modell.js, _pglite-modell-bau.mjs).
//
//  Ce que les ~580 bancs *-pglite supposent sans le dire, et qui est gardé ici :
//    ① une base née d'une image est LA MÊME base qu'une base rejouée en vrai
//       (catalogue entier : fonctions et leur corps, tables, colonnes, droits,
//       policies, triggers, rôles, privilèges par défaut ; lignes par table ;
//       réglages de session) ;
//    ② un banc qui saute une migration ne reçoit PAS l'image du modèle
//       complet : il part de l'image d'avant et joue le reste en vrai ;
//    ③ un texte changé d'un seul caractère n'est jamais noté : il est joué ;
//    ④ deux bases nées de la même image ne se voient pas ;
//    ⑤ sous horloge feinte, rien n'est noté (les migrations datent par now()) ;
//    ⑥ une migration qui tombe est nommée au même endroit qu'avant.
//  Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { PGlite as Echt } from "../../../node_modules/@electric-sql/pglite/dist/index.js";
import { MODELL_STAND, modellLesen } from "../_pglite-modell.js";
import { bauen, modellTexte } from "../_pglite-modell-bau.mjs";

/** L'empreinte d'une base PAR NOM : le catalogue, les lignes par table, la session. */
const ABDRUCK = [
  ["fonctions", "select p.oid::regprocedure::text f, n.nspname, prosrc, proacl::text, proconfig::text, prosecdef, provolatile, prorettype::regtype::text r, pg_get_function_arguments(p.oid) a from pg_proc p join pg_namespace n on n.oid = pronamespace order by 1"],
  ["relations", "select c.oid::regclass::text r, n.nspname, relkind, relacl::text, relrowsecurity, relforcerowsecurity, pg_get_userbyid(relowner) o, reloptions::text from pg_class c join pg_namespace n on n.oid = relnamespace where n.nspname <> 'pg_toast' order by 1, 2"],
  ["colonnes", "select attrelid::regclass::text r, attnum, attname, atttypid::regtype::text t, attnotnull, atthasdef, attacl::text from pg_attribute a join pg_class c on c.oid = attrelid join pg_namespace n on n.oid = relnamespace where attnum > 0 and n.nspname <> 'pg_toast' order by 1, 2"],
  ["défauts", "select adrelid::regclass::text r, adnum, pg_get_expr(adbin, adrelid) from pg_attrdef order by 1, 2"],
  ["policies", "select polrelid::regclass::text r, polname, polcmd, polpermissive, (select array_agg(pg_get_userbyid(x) order by 1) from unnest(polroles) x)::text roles, pg_get_expr(polqual, polrelid) q, pg_get_expr(polwithcheck, polrelid) w from pg_policy order by 1, 2"],
  ["triggers", "select tgrelid::regclass::text r, tgname, tgfoid::regprocedure::text f, tgtype, tgenabled from pg_trigger where not tgisinternal order by 1, 2"],
  ["contraintes", "select conrelid::regclass::text r, conname, contype, pg_get_constraintdef(oid) d from pg_constraint order by 1, 2, 4"],
  ["index", "select indrelid::regclass::text r, pg_get_indexdef(indexrelid) d from pg_index i join pg_class c on c.oid = indrelid join pg_namespace n on n.oid = relnamespace where n.nspname <> 'pg_toast' order by 1, 2"],
  ["rôles", "select rolname, rolsuper, rolinherit, rolbypassrls, rolcanlogin from pg_roles order by rolname"],
  ["privilèges par défaut", "select pg_get_userbyid(defaclrole) r, defaclnamespace::regnamespace::text n, defaclobjtype, defaclacl::text from pg_default_acl order by 1, 2, 3"],
  ["schémas", "select nspname, nspacl::text from pg_namespace where nspname !~ '^pg_t' order by 1"],
  ["extensions", "select extname, extnamespace::regnamespace::text from pg_extension order by extname"],
  ["session", "select name, setting from pg_settings where source = 'session' order by name"],
  ["qui", "select current_user, session_user, current_setting('search_path')"],
  ["cron", "select jobname, schedule, command, active from cron.job order by jobname"],
];
/** Les OID eux-mêmes : identiques tant que la base n'a rien créé APRÈS l'image (au rechargement, Postgres repart
 *  d'un compteur d'OID plus haut, comme après tout redémarrage — les objets créés ensuite ont un autre numéro). */
const OIDS = "select 'p' k, oid, proname n from pg_proc union all select 'c', oid, relname from pg_class union all select 't', oid, typname from pg_type order by 1, 2";
async function abdruck(db) {
  const a = {};
  for (const [nom, sql] of ABDRUCK) a[nom] = (await db.query(sql)).rows;
  const tables = (await db.query("select n.nspname s, c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind = 'r' and n.nspname not in ('pg_catalog', 'information_schema', 'pg_toast') order by 1, 2")).rows;
  a.lignes = {};
  for (const { s, t } of tables) a.lignes[`${s}.${t}`] = Number((await db.query(`select count(*) n from "${s}"."${t}"`)).rows[0].n);
  return a;
}
const gleich = (a, b) => {
  expect(Object.keys(b)).toEqual(Object.keys(a));
  for (const k of Object.keys(a)) {
    if (!Array.isArray(a[k])) { expect(b[k], k).toEqual(a[k]); continue; }
    // ligne à ligne : un écart se lit sur SA ligne, pas sur 4 800
    const sa = a[k].map((x) => JSON.stringify(x)), sb = b[k].map((x) => JSON.stringify(x));
    const nurA = sa.filter((x, i) => x !== sb[i]).slice(0, 3), nurB = sb.filter((x, i) => x !== sa[i]).slice(0, 3);
    expect({ k, nurA, nurB, n: sb.length }).toEqual({ k, nurA: [], nurB: [], n: sa.length });
  }
};

let T;
beforeAll(async () => {
  T = await modellTexte();
  // le modèle de CET arbre, fabriqué ici s'il n'est pas déjà prêt (une fabrique en cours ailleurs : on l'attend)
  for (let i = 0; i < 90 && !(await bauen()); i++) await new Promise((r) => setTimeout(r, 1000));
}, 240000);
afterAll(() => { vi.useRealTimers(); });

async function vrai(texte) { const db = new Echt({ extensions: { pgcrypto } }); for (const t of texte) await db.exec(t); return db; }
async function banc(texte) { const db = new PGlite({ extensions: { pgcrypto } }); for (const t of texte) await db.exec(t); return db; }

describe("LOT H · la base modèle des bancs PGlite", () => {
  it("le modèle de cet arbre existe et couvre toute la suite officielle", () => {
    const m = modellLesen("ext:pgcrypto");
    expect(m, "pas de modèle lisible").toBeTruthy();
    expect(m.glieder.size).toBe(T.texte.length);
    expect(m.bilder.map((b) => b.rang)).toContain(T.texte.length);
    expect(m.bilder.map((b) => b.rang)).toContain(T.nMig);
  });

  it("① la base née de l'image complète est la base rejouée en vrai, catalogue, lignes et session", async () => {
    const a = await vrai(T.texte);
    const avant = MODELL_STAND.geladen;
    const b = await banc(T.texte);
    const eb = await abdruck(b);
    expect(MODELL_STAND.geladen, "la base du banc n'est pas née d'une image").toBe(avant + 1);
    expect(MODELL_STAND.letzte).toMatchObject({ notiert: T.texte.length, bild: T.texte.length });
    const ea = await abdruck(a);
    expect(ea.fonctions.length).toBeGreaterThan(1000);
    expect(Object.keys(ea.lignes).length).toBeGreaterThan(100);
    gleich(ea, eb);
    gleich({ oids: (await a.query(OIDS)).rows }, { oids: (await b.query(OIDS)).rows });
    await a.close(); await b.close();
  }, 240000);

  it("② une migration sautée : départ de l'image d'AVANT elle, le reste joué en vrai — même base que le rejeu entier de cette liste", async () => {
    const saut = T.nMig - 5;   // texte[saut] est une migration récente (rang saut + 1)
    const liste = T.texte.slice(0, T.nMig).filter((_, i) => i !== saut);
    const a = await vrai(liste).catch((e) => e);
    const b = await banc(liste).then(async (db) => { await db.query("select 1"); return db; }).catch((e) => e);
    expect(MODELL_STAND.letzte.notiert, "noté au-delà de la migration sautée").toBe(saut);
    expect(MODELL_STAND.letzte.bild).toBeLessThanOrEqual(saut);
    expect(MODELL_STAND.letzte.bild).toBeGreaterThan(0);
    if (a instanceof Error || b instanceof Error) {
      // la liste sans cette migration ne se joue pas : les deux voies tombent, sur le même message
      expect(String(b && b.message)).toBe(String(a && a.message));
    } else {
      gleich(await abdruck(a), await abdruck(b));
      await a.close(); await b.close();
    }
  }, 240000);

  it("③ un texte changé d'un caractère n'est pas noté : la base naît là, sans image au-delà", async () => {
    const liste = T.texte.slice(0, 40); liste[39] = liste[39] + "\n-- un caractère de plus";
    const db = await banc(liste);
    expect(MODELL_STAND.letzte).toMatchObject({ notiert: 39, grund: "exec" });
    expect(MODELL_STAND.letzte.bild).toBeLessThanOrEqual(39);
    await db.close();
  }, 120000);

  it("④ deux bases nées de la même image ne se voient pas, et l'image ne garde rien", async () => {
    const a = await banc(T.texte); const b = await banc(T.texte);
    await a.exec("create table public.lot_h_nur_a (x int); insert into public.lot_h_nur_a values (1)");
    await a.query("insert into public.app_state (key, value) values ('lot-h:nur-a', '1')");
    expect((await b.query("select to_regclass('public.lot_h_nur_a') t")).rows[0].t).toBeNull();
    expect((await b.query("select count(*)::int n from public.app_state where key = 'lot-h:nur-a'")).rows[0].n).toBe(0);
    await a.close(); await b.close();
    const c = await banc(T.texte);
    expect((await c.query("select to_regclass('public.lot_h_nur_a') t")).rows[0].t).toBeNull();
    await c.close();
  }, 120000);

  it("⑤ horloge feinte : rien n'est noté, la base naît vide et joue tout (les migrations datent par now())", async () => {
    vi.useFakeTimers({ now: new Date("2031-05-05T05:05:05Z"), toFake: ["Date"] });
    try {
      const avant = { ...MODELL_STAND };
      const db = await banc(T.texte.slice(0, 3));
      await db.query("select 1");
      expect(MODELL_STAND.frisch).toBe(avant.frisch + 1);
      expect(MODELL_STAND.geladen).toBe(avant.geladen);
      await db.close();
    } finally { vi.useRealTimers(); }
  }, 120000);

  it("⑥ un texte faux tombe à son appel, avec le message de Postgres — pas plus tard, pas ailleurs", async () => {
    const db = new PGlite({ extensions: { pgcrypto } });
    for (const t of T.texte.slice(0, 5)) await db.exec(t);
    await expect(db.exec("select lot_h_fonction_inexistante()")).rejects.toThrow(/lot_h_fonction_inexistante/);
    expect((await db.query("select 1 as un")).rows[0].un).toBe(1);
    await db.close();
  }, 120000);

  it("les options qu'on ne sait pas reproduire rendent la PGlite d'origine", async () => {
    const db = new PGlite("memory://lot-h");
    expect(db instanceof Echt).toBe(true);
    expect(Object.getPrototypeOf(db)).toBe(Echt.prototype);
    await db.close();
  });
});
