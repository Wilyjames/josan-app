// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-29 : une semaine archivée reste fermée à
//  l'écriture quand la clé T21 est retirée, si read_from["planung:archivierte_woche_gesperrt"]
//  = "an" (AUS par défaut = aujourd'hui). Migration 20261113432890_a2m_plan_woche_archiv_garde.sql.
//  Décor repris du banc T21 (src/__tests__/t21/archivierte-woche-schreibschutz-pglite.test.js).
//  DONNÉES INVENTÉES, PGlite locale. Rouge sans la migration : M_ROT=1.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
// ACTE A.mig 15.11.2026 (hotfix 20261113433840, ordre du propriétaire : archivage des semaines retiré) : ce banc
// prouve l'ANCIENNE garde / l'ancien geste T21 ; son monde écarte donc 433840 (le retrait est prouvé par
// src/__tests__/a-mig-1115/archiv-weg-pglite.test.js). Aucune assertion changée.
const ARCHIV_WEG = "20261113433840_archiv_weg_plan_woche.sql";
import { setzen } from "../w4/_ma-schreiben.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

export const MIG = "20261113432890_a2m_plan_woche_archiv_garde.sql";
const ROT = process.env.M_ROT === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000f31${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

const tag = (p, d) => [d < 5 ? "07:00-16:00" : "", `Kunde ${p}`, `A-${p}${d}`,
  "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const zeile = (fn, name) => Array.from({ length: 7 }, () => [fn, name, ""]);
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)), p: [zeile("Vorarbeiter", `Person ${p}1`)], m: [] });
const woche = (t) => ({ monday: "2026-11-02", blocks: ["A", "B"].map((x) => kasten(t + x)) });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schreibenAls = (rolle, t, w) => als(rolle, async () =>
  (await q("select public.plan_woche_schreiben($1, $2, null) r", [t, JSON.stringify(w)]))[0].r);
const archivAls = (rolle, t) => als(rolle, async () => (await q("select public.plan_woche_archivieren($1, null) r", [t]))[0].r);
const zurueckAls = (rolle, id) => als(rolle, async () => (await q("select public.papierkorb_wiederherstellen($1) r", [id]))[0].r);
const korb = (t) => q("select * from public.papierkorb where schluessel = $1 and teil = 'woche' order by entfernt_am", ["plan:week:" + t]);
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = case when $2 then public.app_config.value || $1::jsonb
                                               else public.app_config.value - 'planung:woche_archivieren' end`,
  [JSON.stringify({ "planung:woche_archivieren": "an" }), an]);
const zaehlen = async () => (await q(`select (select count(*) from public.plan_bloecke)::int b,
  (select count(*) from public.schichten)::int s, (select count(*) from public.plan_wochen)::int w,
  (select count(*) from public.plan_wochen where deleted_at is null)::int lebend`))[0];
const lebend = async (t) => (await q("select count(*)::int n from public.plan_wochen where tag = $1 and deleted_at is null", [t]))[0].n;
const abdruck = async () => (await q(`select
  (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.plan_bloecke t) b,
  (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.schichten t) s,
  (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.plan_wochen t) w`))[0];
const lesenAls = async (t) => als("administrator", async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const mitEmpreinte = (rolle, t, l, neu) => als(rolle, async () => (await q("select public.plan_woche_schreiben($1, $2, $3) r",
  [t, JSON.stringify({ ...l.woche, blocks: l.woche.blocks.map((b, i) => (i === 0 ? kasten(neu) : b)) }), JSON.stringify(l.gelesen)]))[0].r);
let alt = {};
const PRUEF = "public.plan_woche_schreiben(text,jsonb,jsonb)";
const def = async () => (await q(`select pg_get_functiondef('${PRUEF}'::regprocedure) d`))[0].d;
// avec T14 (431130) dans l'ordre inverse, la garde vit dans l'ancien corps renommé : on compte les deux.
const VORHER = "public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)";
const defs = async () => (await q(`select coalesce(string_agg(pg_get_functiondef(p::regprocedure), E'\n' order by p), '') d
  from unnest(array[to_regprocedure('${PRUEF}'), to_regprocedure('${VORHER}')]) p where p is not null`))[0].d;

beforeAll(async () => {
  db = await r32Base({ ohne: [...(ROT ? [MIG] : []), ARCHIV_WEG] });
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.a2m29@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.a2m29@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (const t of ["W1", "W2", "W3"]) expect(await schreibenAls("administrator", t, woche(t))).toMatchObject({ ok: true });
  await setzen(db, "plan:index", ["W1", "W2", "W3"]);
  await schalter(true);
  alt = { W1: await lesenAls("W1"), W2: await lesenAls("W2") };   // client resté ouvert : lu AVANT l'archivage
  expect(alt.W1.gelesen).toBeTruthy();
  expect(await archivAls("administrator", "W1")).toMatchObject({ ok: true, tag: "W1" });
  expect(await archivAls("administrator", "W2")).toMatchObject({ ok: true, tag: "W2" });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const schalterNeu = (an) => q(`update public.app_config set value = case when $1 then value || '{"planung:archivierte_woche_gesperrt":"an"}'::jsonb
  else value - 'planung:archivierte_woche_gesperrt' end where key = 'read_from'`, [an]);

describe("A2-sql-29 · une semaine archivée reste fermée, clé T21 retirée (clé neuve EIN)", () => {
  it("① T21 AUS + clé neuve EIN : client resté ouvert → woche_archiviert, rien n'est écrit", async () => {
    await schalter(false); await schalterNeu(true);
    const a0 = await abdruck();
    const r = await mitEmpreinte("administrator", "W1", alt.W1, "W1neu");
    expect(r, JSON.stringify(r)).toEqual({ ok: false, code: "woche_archiviert", kaesten: [], tag: "W1" });
    expect(await abdruck()).toEqual(a0);
  });
  it("② T21 AUS + clé neuve AUS : l'écriture d'aujourd'hui à l'identique", async () => {
    await schalter(false); await schalterNeu(false);
    expect(await mitEmpreinte("administrator", "W2", alt.W2, "W2neu")).toMatchObject({ ok: true });
  });
  it("③ clé neuve EIN : une semaine non archivée s'écrit normalement", async () => {
    await schalter(false); await schalterNeu(true);
    const l = await lesenAls("W3");
    const r = await als("administrator", async () => (await q("select public.plan_woche_schreiben('W3', $1, $2) r",
      [JSON.stringify(l.woche), JSON.stringify(l.gelesen)]))[0].r);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  });
  it("④ la greffe : une seule marque, rejouée deux fois sans effet ; ni delete, ni grant", async () => {
    const d0 = await defs();
    expect(d0.split("/* 20261113432520").length - 1).toBe(1);
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|create\s+trigger|\bgrant\b|\brevoke\b/i);
    for (let i = 0; i < 2; i++) await db.exec(sql);
    expect(await defs()).toBe(d0);
  });
});
