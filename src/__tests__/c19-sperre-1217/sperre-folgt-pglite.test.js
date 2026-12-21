// ============================================================
//  C19 (17.12.2026) · LE VERROU SUIT — 20261217420000_c19_sperre_folgt sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (monde de banc _welt.js, privilèges par défaut de la plateforme).
//  Le monde rejoue les actes d'exploitation de la prod (scripts/lib/betriebsakte.mjs) dans leur ordre : porte e42_40
//  armée avant Q7, rejeu de nachziehen du 17.12 avant C19 ; la clé sicherheit:sperre_folgt_1217 est allumée dès
//  qu'une migration POSTÉRIEURE à C19 arrive (une table qu'elle crée doit naître verrouillée, sans geste à la main).
//   ① LA GARDE : après tout l'arbre, aucune table atteignable par authenticated, sous RLS, sans konto_gueltig_sperre ;
//   ② clé AUS : une table neuve exposée reste sans verrou (comme hier), la sonde la nomme, q7_sperre_nachzug inchangée ;
//   ③ clé AN : la policy suit, quel que soit l'ordre d'écriture (RLS tardive, GRANT tardif, droit de colonne seul) ;
//   ④ porte e42_40 AUS : rien, même clé AN ;
//   ⑤ ne bloque jamais un DDL : nachziehen cassé → le DDL passe, aucun verrou, la sonde le montre ;
//   ⑥ DDL d'un autre rôle : passe, et la table publique qu'il expose est verrouillée ;
//   ⑦ le fichier : additif, aucune paie ; l'inverse retire trigger et fonctions, puis la migration se rejoue.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { betriebsakteVor } from "../../../scripts/lib/betriebsakte.mjs";

const DATEI = "20261217420000_c19_sperre_folgt.sql";
const VERSION = DATEI.split("_")[0];
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const CLE = "sicherheit:sperre_folgt_1217";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const an = () => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [CLE]);
const aus = () => q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
const luecken = async () => (await q("select public.konto_gueltig_sperre_luecken() t")).map((r) => r.t);
const verrou = async (t) => (await q("select count(*)::int n from pg_policy where polrelid = to_regclass($1) and polname = 'konto_gueltig_sperre'", [t]))[0].n;
const nachzug = async (t) => (await q("select count(*)::int n from public.q7_sperre_nachzug where tabelle = $1", [t]))[0].n;
const porte = (b) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e42_40'", [b]);

describe("C19 — konto_gueltig_sperre suit toute table nouvelle", () => {
  beforeAll(async () => {
    let cle = false;
    W = await weltAufbauen({
      vorMigration: async (db, f) => {
        await betriebsakteVor(db, f);
        if (!cle && f.split("_")[0] > VERSION) {
          cle = true;
          await db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
            on conflict (key) do update set value = public.app_config.value || excluded.value`, [CLE]);
        }
      },
    });
    await an();
  }, 600000);
  afterAll(async () => { if (W) await W.close(); });

  it("① la garde : après tout l'arbre (actes de la prod rejoués), aucune table exposée sans konto_gueltig_sperre", async () => {
    expect((await q("select count(*)::int n from pg_event_trigger where evtname = 'c19_konto_gueltig_sperre_folgt' and evtenabled = 'O'"))[0].n).toBe(1);
    expect((await q("select scharf from public.app_state_c15_schalter where tuer = 'e42_40'"))[0].scharf).toBe(true);
    expect(await luecken(), "tables atteignables par authenticated, sous RLS, sans verrou").toEqual([]);
  });

  it("② clé AUS : une table neuve exposée reste sans verrou, la sonde la nomme, aucune trace", async () => {
    await aus();
    await W.exec("create table public.c19_banc_aus (id int primary key); alter table public.c19_banc_aus enable row level security; grant select on public.c19_banc_aus to authenticated");
    expect(await verrou("public.c19_banc_aus")).toBe(0);
    expect(await nachzug("public.c19_banc_aus")).toBe(0);
    expect(await luecken()).toEqual(["public.c19_banc_aus"]);
    await W.exec("drop table public.c19_banc_aus");
    await an();
  });

  it("③ clé AN : la policy suit, dans les trois ordres d'écriture", async () => {
    // a) GRANT d'abord (les privilèges par défaut sur authenticated sont retirés depuis 20260912070000), RLS tardive
    await W.exec("create table public.c19_banc_a (id int primary key); grant select on public.c19_banc_a to authenticated");
    expect(await verrou("public.c19_banc_a"), "pas de RLS : pas encore de verrou").toBe(0);
    await W.exec("alter table public.c19_banc_a enable row level security");
    expect(await verrou("public.c19_banc_a")).toBe(1);
    expect(await nachzug("public.c19_banc_a")).toBe(1);
    // b) fermée d'abord, RLS, puis GRANT tardif
    await W.exec("create table public.c19_banc_b (id int primary key); revoke all on public.c19_banc_b from anon, authenticated; alter table public.c19_banc_b enable row level security");
    expect(await verrou("public.c19_banc_b"), "fermée : pas de verrou").toBe(0);
    await W.exec("grant select on public.c19_banc_b to authenticated");
    expect(await verrou("public.c19_banc_b")).toBe(1);
    // c) droit de colonne seulement
    await W.exec("create table public.c19_banc_c (id int primary key, x text); revoke all on public.c19_banc_c from anon, authenticated; alter table public.c19_banc_c enable row level security; grant select (x) on public.c19_banc_c to authenticated");
    expect(await verrou("public.c19_banc_c")).toBe(1);
    // la policy posée est celle de nachziehen : restrictive, pour authenticated
    const p = (await q("select polpermissive, polroles::regrole[]::text r from pg_policy where polrelid = 'public.c19_banc_a'::regclass and polname = 'konto_gueltig_sperre'"))[0];
    expect(p.polpermissive).toBe(false);
    expect(p.r).toBe("{authenticated}");
    expect(await luecken()).toEqual([]);
    await W.exec("drop table public.c19_banc_a, public.c19_banc_b, public.c19_banc_c");
  });

  it("④ porte e42_40 AUS : rien, même clé AN", async () => {
    await porte(false);
    await W.exec("create table public.c19_banc_porte (id int primary key); grant select on public.c19_banc_porte to authenticated; alter table public.c19_banc_porte enable row level security");
    expect(await verrou("public.c19_banc_porte")).toBe(0);
    await W.exec("drop table public.c19_banc_porte");
    await porte(true);
  });

  it("⑤ ne bloque jamais un DDL : nachziehen cassé → le DDL passe, la sonde montre le trou", async () => {
    await W.exec("alter function public.konto_gueltig_sperre_nachziehen() rename to c19_banc_kaputt");
    try {
      await W.exec("create table public.c19_banc_kaputt (id int primary key); grant select on public.c19_banc_kaputt to authenticated; alter table public.c19_banc_kaputt enable row level security");
      expect((await q("select to_regclass('public.c19_banc_kaputt') is not null x"))[0].x).toBe(true);
      expect(await verrou("public.c19_banc_kaputt")).toBe(0);
      expect(await luecken()).toEqual(["public.c19_banc_kaputt"]);
    } finally {
      await W.exec("alter function public.c19_banc_kaputt() rename to konto_gueltig_sperre_nachziehen");
    }
    await W.exec("alter table public.c19_banc_kaputt disable row level security; alter table public.c19_banc_kaputt enable row level security");
    expect(await verrou("public.c19_banc_kaputt"), "réparé : le DDL suivant pose le verrou").toBe(1);
    await W.exec("drop table public.c19_banc_kaputt");
  });

  it("⑥ DDL d'un autre rôle : passe, et la table publique qu'il expose est verrouillée", async () => {
    await W.exec(`create role c19_fremd nologin; create schema c19_fremd authorization c19_fremd; grant create, usage on schema public to c19_fremd`);
    await W.exec("set role c19_fremd");
    try {
      await W.exec("create table c19_fremd.x (id int); create table public.c19_banc_fremd (id int primary key); alter table public.c19_banc_fremd enable row level security; grant select on public.c19_banc_fremd to authenticated");
    } finally { await W.exec("reset role"); }
    expect(await verrou("public.c19_banc_fremd")).toBe(1);
    await W.exec("drop table public.c19_banc_fremd; drop schema c19_fremd cascade; revoke create, usage on schema public from c19_fremd; drop role c19_fremd");
  });

  it("⑦ le fichier : additif, aucune paie ; l'inverse retire tout, la migration se rejoue", () => {
    const ohneKommentar = MIG.replace(/--.*$/gm, "");
    expect(ohneKommentar).not.toMatch(/\b(drop\s+table|delete\s+from|truncate)\b/i);
    expect(ohneKommentar).not.toMatch(/lohn/i);
    expect(ohneKommentar).toMatch(/security definer\s+set search_path = ''/);
    return (async () => {
      await W.exec(INV);
      expect((await q("select count(*)::int n from pg_event_trigger where evtname = 'c19_konto_gueltig_sperre_folgt'"))[0].n).toBe(0);
      expect((await q("select to_regprocedure('public.konto_gueltig_sperre_folgt()') is null a, to_regprocedure('public.konto_gueltig_sperre_luecken()') is null b, to_regprocedure('public.c19_sperre_folgt_an()') is null c"))[0])
        .toEqual({ a: true, b: true, c: true });
      await W.exec("create table public.c19_banc_inv (id int primary key); grant select on public.c19_banc_inv to authenticated; alter table public.c19_banc_inv enable row level security");
      expect(await verrou("public.c19_banc_inv"), "sans trigger : comme hier").toBe(0);
      await W.exec("drop table public.c19_banc_inv");
      await W.exec(MIG);
      await W.exec(MIG);   // idempotente
      expect(await luecken()).toEqual([]);
    })();
  });
});
