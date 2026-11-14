// ============================================================
//  A.mig · 14.11.2026 · train 42 · GF-05 — 20261113433790 : lohn.urlaubkuerzung_entscheiden aussi à la
//  Geschäftsführung, derrière read_from["lohn:urlaub_kuerzung_entscheidung"] = "an" (interrupteur de B5).
//   ⓪ sans le droit au catalogue (base d'aujourd'hui : 433060 absente) : rien, pas d'erreur ;
//   ① droit posé (B5 étape 1 SIMULÉE : catalogue + lohn + administrator), AUS : rien ne change ;
//   ② AN : la Geschäftsführung a le droit ; lohn / administrator inchangés ; standard + chefin ;
//   ③ rejeu : une seule ligne, chefin une seule fois au standard ; aucune fonction posée, la
//     vérification de droit reste fermée à anon / authenticated.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433790_gf05_urlaubkuerzung_recht_gf.sql"), "utf8");
const R = "lohn.urlaubkuerzung_entscheiden";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"lohn:urlaub_kuerzung_entscheidung":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'lohn:urlaub_kuerzung_entscheidung' where key = 'read_from'");
const hat = async (k) => (await q("select public.hat_recht_fuer($1, $2) h", [KONTEN[k].sub, R]))[0].h;
const zeilen = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [R])).map((z) => z.r);
const standard = async () => (await q("select standard from public.rechte_katalog where recht = $1", [R]))[0]?.standard;
const fnZahl = async () => (await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'"))[0].n;

beforeAll(async () => { db = await weltAufbauen(); }, 600000);

describe("GF-05 · 433790 · urlaubkuerzung_entscheiden aussi à la GF", () => {
  it("⓪ droit absent du catalogue : rien, sans erreur (même interrupteur AN)", async () => {
    await schalter(true);
    await db.exec(MIG);
    expect(await standard()).toBeUndefined();
    expect(await zeilen()).toEqual([]);
    await schalter(false);
  });
  it("① B5 étape 1 simulée, AUS : rien ne change", async () => {
    await db.exec("set session_replication_role = replica");
    await q(`insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar)
      values ($1, 'sonder', 'Lohn', 'Kürzung entscheiden', 'banc', array['master','lohn'], array['master'])`, [R]);
    await q("insert into public.role_permissions (rolle, permission) values ('lohn', $1), ('administrator', $1)", [R]);
    await db.exec("set session_replication_role = origin");
    await schalter(false);
    await db.exec(MIG);
    expect(await zeilen()).toEqual(["administrator", "lohn"]);
    expect(await standard()).toEqual(["master", "lohn"]);
    expect(await hat("chefin")).toBe(false);
    expect(await hat("lohn")).toBe(true);
  });
  it("② AN : la Geschäftsführung reçoit le droit, rien n'est retiré", async () => {
    await schalter(true);
    await db.exec(MIG);
    expect(await zeilen()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(await standard()).toEqual(["master", "lohn", "chefin"]);
    expect(await hat("chefin")).toBe(true);
    expect(await hat("lohn")).toBe(true);
    expect(await hat("master")).toBe(true);
    expect(await hat("verwaltung")).toBe(false);
  });
  it("③ rejeu idempotent ; aucune fonction posée ; vérification de droit fermée", async () => {
    const vor = await fnZahl();
    await db.exec(MIG);
    await db.exec(MIG);
    expect(await zeilen()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(await standard()).toEqual(["master", "lohn", "chefin"]);
    expect(await fnZahl()).toBe(vor);
    const x = (await q(`select r, has_function_privilege(r, 'public.hat_recht_fuer(uuid, text)', 'EXECUTE') e
      from unnest(array['anon','authenticated']) r order by 1`)).map((z) => [z.r, z.e]);
    expect(x).toEqual([["anon", false], ["authenticated", false]]);
    await schalter(false);
  });
});
