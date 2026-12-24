// ============================================================
//  ZWILLING-SMART-3 (24.12.2026) · 20261224013500_vernetzung_frist_minute_1224 (PGlite, arbre entier, monde de banc, cron de banc).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224013500_vernetzung_frist_minute_1224", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const plan = async () => (await q("select schedule from cron.job where jobname = 'vernetzung-tick'"))[0]?.schedule ?? null;
const auftrag = (k, wann, geste = "t.g", status = "einspruch_frist") => q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, einspruch_bis) values ($1, $2, 'T.frist', 4, $3, now() + $4::interval)", [k, geste, status, wann]);
const status = async () => Object.fromEntries((await q("select schluessel, status from public.zwilling_auftraege where ablauf = 'T.frist'")).map((r) => [r.schluessel, r.status]));
const tick = async () => (await q("select public.vernetzung_tick() as n"))[0].n;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(`drop schema if exists cron cascade; create schema cron;
    create table cron.job (jobid bigint generated always as identity primary key, jobname text unique, schedule text, command text);
    create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command returning jobid $$;`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await q("delete from public.zwilling_auftraege where ablauf = 'T.frist' or status = 'einspruch_frist'"); await karte({ "vernetzung:ausfuehrer_1217": "an", "concept:vernetzung_1217": "an" }); });

describe("20261224013500 · les délais à la minute", () => {
  it("le job passe à la minute, seulement s'il existe ; rejouable ; l'inverse rend 15 min", async () => {
    await db.exec(MIG); expect(await plan()).toBe(null);
    await q("select cron.schedule('vernetzung-tick', '*/15 * * * *', 'select public.vernetzung_tick()')");
    await db.exec(MIG); await db.exec(MIG); expect(await plan()).toBe("* * * * *"); expect((await q("select count(*)::int n from cron.job"))[0].n).toBe(1);
    await db.exec(INV); await db.exec(INV); expect(await plan()).toBe("*/15 * * * *"); expect((await q("select to_regprocedure('public.vernetzung_naechste_frist(text[])') as f"))[0].f).toBe(null);
    await db.exec(MIG); expect(await plan()).toBe("* * * * *");
  });
  it("seuls les délais finis deviennent « faellig » ; rien de fini : 0, rien ne bouge", async () => {
    await auftrag("bald", "5 minutes"); expect(await tick()).toBe(0); expect(await status()).toEqual({ bald: "einspruch_frist" });
    await auftrag("um", "-1 second"); await auftrag("nein", "-1 hour", "t.g", "verworfen");
    expect(await tick()).toBe(1); expect(await status()).toEqual({ bald: "einspruch_frist", um: "faellig", nein: "verworfen" }); expect(await tick()).toBe(0);
  });
  it("les exécuteurs éteints : rien ne devient « faellig »", async () => {
    await auftrag("um", "-1 minute"); await karte({ "vernetzung:ausfuehrer_1217": "aus" }); expect(await tick()).toBe(0); expect((await status()).um).toBe("einspruch_frist");
  });
  it("rien de fini : la clé n'est même pas lue (sortie immédiate)", async () => {
    await db.exec("begin; create or replace function public.vernetzung_ausfuehrer_an() returns boolean language plpgsql stable as $f$ begin raise exception 'gelesen'; end $f$;");
    try { expect(await tick()).toBe(0); } finally { await db.exec("rollback"); }
  });
  it("la prochaine fin : ces gestes seulement, et jamais sans session du bureau ; ni l'anonyme, ni le tic pour l'app", async () => {
    await karte({ "zwilling:regler_1213": "an" });
    await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', '', true)", [JSON.stringify({ role: "authenticated" })]); await expect(q("select public.vernetzung_naechste_frist(array['t.g'])")).rejects.toThrow(/Büro/); } finally { await db.exec("rollback"); }
    const r = (await q("select has_function_privilege('anon', 'public.vernetzung_naechste_frist(text[])', 'execute') a, has_function_privilege('authenticated', 'public.vernetzung_naechste_frist(text[])', 'execute') b, has_function_privilege('authenticated', 'public.vernetzung_tick()', 'execute') c"))[0];
    expect(r).toEqual({ a: false, b: true, c: false });
    await auftrag("spaet", "3 hours"); await auftrag("frueh", "1 hour"); await auftrag("andere", "1 minute", "t.x");
    await db.exec("begin; create or replace function public.zwilling_regler_garde() returns uuid language sql stable as $f$ select gen_random_uuid() $f$;");
    try {
      const n = (await q("select round(extract(epoch from public.vernetzung_naechste_frist(array['t.g']) - now()) / 60)::int m, public.vernetzung_naechste_frist(array['t.nix']) x, public.vernetzung_naechste_frist(null) y"))[0];
      expect(n).toEqual({ m: 60, x: null, y: null });
    } finally { await db.exec("rollback"); }
  });
});
