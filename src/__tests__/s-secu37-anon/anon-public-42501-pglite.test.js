// ============================================================
//  M2.s-secu37 · 13.11.2026 — POINT 1 : le rôle anon n'a RIEN dans le schéma public, sauf ce que la
//  connexion exige. Mesure lecture seule du 13.11 (agrégats, sql-mondes) :
//    staging : table 416/0, vue 6/0, séquence 17/0, fonction 1578/1 ;
//    prod (après le 36, mesure lancée par M2, bus …6411) : table 412/0, vue 6/0, séquence 17/0, fonction 1578/1.
//  La seule fonction ouverte est public.konto_vor_anfrage() : le db_pre_request de PostgREST, appelé sous le
//  rôle de la requête, anon compris (20261111424110) ; elle ne lit rien pour anon et rend void.
//  L'écran de connexion (src/AuthGate.jsx) ne parle qu'à /auth/v1 (signInWithPassword, resetPasswordForEmail,
//  updateUser) ; la lecture de profiles part APRÈS la session (rôle authenticated). La garde client
//  (rest-ohne-sitzung ③) laisse passer /auth/v1. Aucun droit à retirer : PAS de migration au 37.
//  Ce banc REJOUE toutes les migrations sur PGlite et vérifie la même chose, objet par objet :
//    ① aucune table, vue ou séquence de public n'ouvre un droit à anon ;
//    ② anon exécute UNE seule fonction de public : konto_vor_anfrage() ;
//    ③ anon → 42501 en lecture, écriture et RPC (échantillon nommé + toutes les tables en SELECT) ;
//    ④ konto_vor_anfrage() reste appelable par anon (sinon toute requête REST anonyme casse, cas 424100).
//    ⑤ aucun objet de public n'appartient à supabase_admin ; pg_default_acl de postgres sur public : rien pour anon.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../m2-s-droits/_welt.js";

let db; const M = {};
/** SQLSTATE d'une requête jouée sous anon, dans une transaction toujours annulée (le rollback précède le reset). */
async function alsAnon(sql) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set local role anon");
    return await code(db.query(sql));
  } finally { await db.exec("rollback"); await db.exec("reset role"); }
}
const DROITS = ["SELECT", "INSERT", "UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER"];

beforeAll(async () => {
  db = await weltAufbauen();
  M.rel = (await db.query(`select c.relname, c.relkind::text k,
      (select string_agg(pr, ',') from unnest($1::text[]) pr where has_table_privilege('anon', c.oid, pr)) d
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r','p','v','m','S') order by 1`, [DROITS])).rows;
  M.fn = (await db.query(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'EXECUTE') order by 1`)).rows.map((r) => r.f);
  M.tabellen = M.rel.filter((r) => r.k === "r" || r.k === "p").map((r) => r.relname);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("anon · schéma public fermé (s-secu37, point 1)", () => {
  it("⓪ témoin : le monde porte les tables de l'app", () => {
    expect(M.tabellen.length).toBeGreaterThan(300);
    for (const t of ["profiles", "app_state", "app_config", "notifications"]) expect(M.tabellen, t).toContain(t);
  });
  it("① aucune table, vue ou séquence n'ouvre un droit à anon", () => {
    expect(M.rel.filter((r) => r.d).map((r) => `${r.k} ${r.relname} : ${r.d}`)).toEqual([]);
  });
  it("② anon n'exécute qu'une fonction de public : konto_vor_anfrage()", () => {
    expect(M.fn).toEqual(["konto_vor_anfrage()"]);
  });
  it("③ anon → 42501 : SELECT sur chaque table, écriture et RPC sur un échantillon", async () => {
    const pas42501 = [];
    for (const t of M.tabellen) {
      const c = await alsAnon(`select 1 from public."${t}" limit 1`);
      if (c !== "42501") pas42501.push(`${t} → ${c}`);
    }
    expect(pas42501).toEqual([]);
    const ecr = [
      ["insert app_state", `insert into public.app_state (key, value) values ('s37-anon', '{}'::jsonb)`],
      ["update app_config", `update public.app_config set value = value where key = 'read_from'`],
      ["delete notifications", `delete from public.notifications where false`],
      ["rpc konto_gueltig", `select public.konto_gueltig()`],
    ];
    for (const [n, sql] of ecr) expect(await alsAnon(sql), n).toBe("42501");
  });
  it("④ konto_vor_anfrage() reste appelable par anon (pre-request de PostgREST)", async () => {
    expect(await alsAnon("select public.konto_vor_anfrage()")).toBe("ok");
  });
  // ⑤ garde-fous demandés par M2.chef-serveur-2 (…yb2f) et A.mig (…lpvm), sans migration :
  //   (a) aucun objet de public (relkind r,p,v,m,S et pg_proc) n'appartient à supabase_admin — c'est ce qui rend
  //       ses privilèges par défaut (déclarés en staging, ouverts à anon) sans effet ;
  //   (b) les privilèges par défaut de postgres sur public ne donnent rien à anon (ni r, ni a, ni w, ni X).
  //   Même lecture, agrégée, en staging et en prod (DEMANDE à M1) : travail/s-secu37/pg-default-acl.sql (bus).
  it("⑤ aucun objet de public n'appartient à supabase_admin ; les droits par défaut de postgres sur public ignorent anon", async () => {
    const adm = (await db.query(`select
        (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind in ('r','p','v','m','S')
             and pg_get_userbyid(c.relowner) = 'supabase_admin')::int rel,
        (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and pg_get_userbyid(p.proowner) = 'supabase_admin')::int fn`)).rows[0];
    expect(adm).toEqual({ rel: 0, fn: 0 });
    const acl = (await db.query(`select pg_get_userbyid(d.defaclrole) owner, d.defaclobjtype::text t, a.privilege_type p
      from pg_default_acl d join pg_namespace n on n.oid = d.defaclnamespace, aclexplode(d.defaclacl) a
      where n.nspname = 'public' and a.grantee = (select oid from pg_roles where rolname = 'anon')
        and pg_get_userbyid(d.defaclrole) = 'postgres' order by 1, 2, 3`)).rows;
    expect(acl.map((r) => `${r.owner} ${r.t} ${r.p}`)).toEqual([]);
  });
});
