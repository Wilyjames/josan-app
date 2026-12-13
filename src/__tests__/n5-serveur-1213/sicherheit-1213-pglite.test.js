// ============================================================
//  N5 (Z1, 13.12.2026) · serveur-1213.md §3 « Sécurité », exécuté sur PGlite (toutes les migrations du dépôt).
//    ① pg_net : seules des fonctions SECURITY DEFINER appellent net.http_* (aucune INVOKER) ;
//    ② 20261213500500 : anon / authenticated perdent EXECUTE net.http_*, SELECT sur net.*, USAGE net ; une
//      fonction SECURITY DEFINER appelée par authenticated envoie toujours ; inverse = droits d'avant ; rejouable ;
//    ③ le reste d'audit de staging (audit_gs_glocke_gelesen) passe sous RLS, sans grant ; inverse ;
//    ④ audit-rls redit sur la base du jour : aucune table de public sans RLS ; aucune SECURITY DEFINER sans
//      search_path ; les fonctions N5 fermées à anon (et à authenticated sauf la restauration gardée) ;
//    ⑤ Werksreset : 42804 reproduit (geaendert_von uuid ← texte) — la transaction entière échoue, RIEN n'est
//      vidé (échec sûr). NON corrigé ici : la fonction efface des données en prod et touche urlaub_konto
//      (congés, paie) : décision de la propriétaire (rapport N5).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, BUERO } from "../lot-f-lesen-1111/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213500500_n5_netz_und_auditrest_haerten.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213500500_n5_netz_und_auditrest_haerten_inverse.sql"), "utf8");
let W;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const netzRechte = async () => (await eins(`select
    bool_or(has_function_privilege(r, p.oid, 'execute')) filter (where r = 'anon') anon_exec,
    bool_or(has_function_privilege(r, p.oid, 'execute')) filter (where r = 'authenticated') auth_exec,
    has_schema_privilege('anon', 'net', 'usage') anon_usage, has_schema_privilege('authenticated', 'net', 'usage') auth_usage,
    has_table_privilege('authenticated', 'net._http_response', 'select') auth_sel
  from pg_proc p, unnest(array['anon', 'authenticated']) r where p.pronamespace = 'net'::regnamespace and p.proname like 'http\\_%'`));

beforeAll(async () => { W = await welt(); }, 900000);
afterAll(async () => { await W?.db.close(); });

describe("① ② pg_net", () => {
  it("① les appelants de net.http_* sont tous SECURITY DEFINER", async () => {
    const r = await q(`select p.proname, p.prosecdef from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname not in ('pg_catalog', 'information_schema', 'net') and p.prosrc ~ 'net\\.(http_|_http_response|http_request_queue)'`);
    expect(r.length).toBeGreaterThan(0);
    expect(r.filter((x) => !x.prosecdef)).toEqual([]);
  });
  it("② ouverts comme en prod → la pose ferme ; une SECURITY DEFINER envoie toujours ; inverse ; rejouable", async () => {
    await W.db.exec(INV);   // les droits de prod (réglage par défaut de Supabase)
    expect(await netzRechte()).toEqual({ anon_exec: true, auth_exec: true, anon_usage: true, auth_usage: true, auth_sel: true });
    await W.db.exec(MIG);
    expect(await netzRechte()).toEqual({ anon_exec: false, auth_exec: false, anon_usage: false, auth_usage: false, auth_sel: false });
    await W.db.exec(MIG);
    expect((await netzRechte()).auth_exec).toBe(false);
    // le chemin des tâches de l'app : une fonction SECURITY DEFINER (propriétaire postgres) appelée par authenticated
    await q(`create or replace function public.n5_netz_probe() returns bigint language sql security definer set search_path = public, pg_temp
      as $$ select net.http_post('https://example.invalid/n5', '{}'::jsonb) $$`);
    await q("grant execute on function public.n5_netz_probe() to authenticated");
    const r = await W.als(BUERO, async () => (await q("select public.n5_netz_probe() id"))[0]);
    expect(Number(r.id)).toBeGreaterThan(0);
    const direkt = await W.als(BUERO, async () => q("select net.http_post('https://example.invalid/x', '{}'::jsonb)"));
    expect(direkt.code).toBe("42501");
    await q("drop function public.n5_netz_probe()");
  });
});

describe("③ le reste d'audit de staging", () => {
  it("sous RLS, sans grant ; inverse : sans RLS ; absente : rien", async () => {
    await q("create table public.audit_gs_glocke_gelesen (id bigserial primary key, x text)");
    await q("grant select on public.audit_gs_glocke_gelesen to authenticated");
    await W.db.exec(MIG);
    const r = await eins(`select c.relrowsecurity rls, has_table_privilege('authenticated', c.oid, 'select') a, has_table_privilege('anon', c.oid, 'select') n
      from pg_class c where c.oid = 'public.audit_gs_glocke_gelesen'::regclass`);
    expect(r).toEqual({ rls: true, a: false, n: false });
    await W.db.exec(INV);
    expect((await eins("select relrowsecurity r from pg_class where oid = 'public.audit_gs_glocke_gelesen'::regclass")).r).toBe(false);
    await q("drop table public.audit_gs_glocke_gelesen");   // la table de banc
    await W.db.exec(MIG);
  });
});

describe("④ audit-rls, redit", () => {
  it("aucune table de public sans RLS ; aucune SECURITY DEFINER sans search_path ; fonctions N5 fermées", async () => {
    expect(await q("select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition and not c.relrowsecurity")).toEqual([]);
    expect(await q(`select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')`)).toEqual([]);
    const n5 = await q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('sicherung_tabellen_schreiben_schlank', 'sicherung_schlank_rotieren',
        'sicherung_taeglich', 'app_state_datei_muster', 'app_state_datei_waisen_berechnen', 'dokument_sperrregel', 'kv_zeilen_lesen', 'wiederherstellung_tabellen') order by 1`);
    expect(n5.filter((x) => x.anon)).toEqual([]);
    expect(n5.filter((x) => x.auth).map((x) => x.proname)).toEqual(["dokument_sperrregel", "kv_zeilen_lesen", "wiederherstellung_tabellen"]);
  });
});

describe("⑤ Werksreset", () => {
  it("42804 reproduit ; la transaction entière échoue : rien n'est vidé", async () => {
    await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'banc_n5', gen_random_uuid(), now(), 1, 'teamleiter')");
    const vor = Number((await eins("select count(*) n from public.erinnerungen")).n);
    const r = await W.als(BUERO, async () => q("select public.werksreset_tabellen('Banc N5', 'Banc N5 : reproduction', false)"));
    expect(r.code, r.fehler).toBe("42804");
    expect(Number((await eins("select count(*) n from public.erinnerungen")).n)).toBe(vor);
  });
});
