// ============================================================
//  HOTFIX 15.11 · L'ARCHIVAGE DES SEMAINES EST RETIRÉ (ordre du propriétaire).
//  Monde complet (toutes les migrations) : la garde T21 « woche_archiviert »
//  n'est plus dans plan_woche_schreiben (ni _monat_vorher), la fonction
//  plan_woche_archivieren n'existe plus, et une semaine s'écrit et se relit
//  comme avant. DONNÉES INVENTÉES. Aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const ADMIN = "00000000-0000-4000-8000-0000000f1115";
const tag = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)), p: [Array.from({ length: 7 }, () => ["Helfer", `Person ${p}`, ""])], m: [] });
async function als(db, sql, p) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows[0]; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

describe("HOTFIX 15.11 · archivage des semaines retiré", () => {
  let db;
  beforeAll(async () => {
    db = await r32Base();
    await db.query("insert into auth.users (id, email) values ($1, 'admin@a15.test') on conflict do nothing", [ADMIN]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'admin@a15.test', 'disposition', $2) on conflict (id) do nothing", [ADMIN, ROLLE_ZU_DROLE.administrator]);
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
    // même si une ancienne clé restait allumée, plus rien ne doit garder ni archiver
    await db.query(`update public.app_config set value = value || '{"planung:woche_archivieren":"an","planung:archivierte_woche_gesperrt":"an"}'::jsonb where key = 'read_from'`);
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("① la garde T21 n'est plus dans les fonctions d'écriture du plan", async () => {
    const d = (await db.query(`select coalesce(string_agg(pg_get_functiondef(p::regprocedure), E'\n'), '') d
      from unnest(array[to_regprocedure('public.plan_woche_schreiben(text,jsonb,jsonb)'),
                        to_regprocedure('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)')]) p where p is not null`)).rows[0].d;
    expect(d.length).toBeGreaterThan(100);
    expect(d).not.toContain("/* 20261112431170");
    expect(d).not.toContain("woche_archiviert");
  });

  it("② plan_woche_archivieren n'existe plus", async () => {
    const r = (await db.query("select to_regprocedure('public.plan_woche_archivieren(text,text)') is null weg")).rows[0];
    expect(r.weg).toBe(true);
  });

  it("③ une semaine s'écrit et se relit comme avant", async () => {
    const T = "a15-woche";
    const r = await als(db, "select public.plan_woche_schreiben($1, $2, null) r", [T, JSON.stringify({ monday: "2026-11-02", blocks: [kasten("A")] })]).then((x) => x.r);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const l = await als(db, "select public.plan_woche_lesen($1) r", [T]).then((x) => x.r);
    expect(JSON.stringify(l.woche)).toContain("Baustelle A");
  });
});

describe("HOTFIX 15.11 · le Wochenplan n'enregistre ni n'archive", () => {
  let db;
  beforeAll(async () => { db = await r32Base(); }, 300000);
  afterAll(async () => { if (db) await db.close(); });
  it("④ journal d'audit, corbeille et archive du chat : éteints sur plan_wochen, plan_bloecke, schichten", async () => {
    const rows = (await db.query(`select c.relname tab, t.tgname trg, t.tgenabled en from pg_trigger t join pg_class c on c.oid = t.tgrelid
      where c.relname in ('plan_wochen','plan_bloecke','schichten') and not t.tgisinternal
        and t.tgname in ('trg_99_audit','trg_93_plan_bloecke_papierkorb','trg_93_schichten_papierkorb','trg_74_chat_archiv')`)).rows;
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.en, `${r.tab}.${r.trg}`).toBe("D");
  });
  it("⑤ les droits et les versions restent allumés", async () => {
    const rows = (await db.query(`select t.tgname trg, t.tgenabled en from pg_trigger t join pg_class c on c.oid = t.tgrelid
      where c.relname = 'schichten' and t.tgname in ('trg_00_spalten_check','trg_10_version')`)).rows;
    for (const r of rows) expect(r.en, r.trg).toBe("O");
  });
});
