// ============================================================
//  M2.t-urgent · PREUVE D'UNION T14 × ARCHIVAGE (branche m2/t14-union-archiv-1112).
//  20261111429970 (chef-serveur-2) GREFFE plan_woche_schreiben (motif
//  « end if; /* aud_b */ ») ; 20261112429980 (T14) RENOMME ce corps en
//  plan_woche_schreiben_monat_vorher et pose une enveloppe neuve.
//   a) ordre des numéros (429970 puis 429980) : la greffe est dans le corps
//      renommé ; une semaine archivée reste refusée (woche_archiviert) APRÈS
//      l'enveloppe ; un mois clos sur une semaine archivée : refusé, rien
//      d'écrit ; le rollback de T14 (drop + rename) garde la greffe.
//   b) ordre inverse (429980 puis 429970) : l'enveloppe T14 porte le motif en
//      tête ; la greffe y tombe, AVANT l'interrupteur T14 ; l'archivée est
//      refusée même T14 AUS. Rejeu des deux, dans les deux ordres : une garde.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const T14 = "20261112429980_m2_t14_plan_monat_zu_server.sql";
const ARCHIV = "20261111429970_plan_woche_archivieren.sql";
const ADMIN = "00000000-0000-4000-8000-0000000f1a00";
const MONDAY = "2026-10-26";
const tag = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)), p: [Array.from({ length: 7 }, () => ["Helfer", `Person ${p}`, ""])], m: [] });

async function welt(db) {
  const r = ROLLEN_16.find(([x]) => x === "administrator")[0];
  await db.query("insert into auth.users (id, email) values ($1, 'admin@t14u.test') on conflict do nothing", [ADMIN]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t14u.test', 'disposition', $2) on conflict (id) do nothing", [ADMIN, ROLLE_ZU_DROLE[r]]);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.query(`update public.app_config set value = value || '{"planung:monat_zu_server":"ein","plan.woche_archivieren":"ein"}'::jsonb where key = 'read_from'`);
}
const monat = (db, status) => db.query(`insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({ "2026-10": { status } })]);
async function schreiben(db, t, woche, gelesen) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    return (await db.query("select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null])).rows[0].r;
  } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function lesen(db, t) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query("select public.plan_woche_lesen($1) r", [t])).rows[0].r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const tabelle = async (db, t) => (await db.query(`select w.deleted_at is not null archiviert,
    (select count(*)::int from public.plan_bloecke b where b.woche_id = w.id) bloecke,
    (select count(*)::int from public.schichten s join public.plan_bloecke b on b.id = s.block_id where b.woche_id = w.id) schichten
  from public.plan_wochen w where w.tag = $1`, [t])).rows[0];

describe("a) 429970 puis 429980 (l'ordre des numéros)", () => {
  let db;
  beforeAll(async () => { db = await r32Base(); await welt(db); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("la greffe d'archivage est dans le corps renommé, l'enveloppe T14 est neuve", async () => {
    const vorher = (await db.query("select pg_get_functiondef('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'::regprocedure) d")).rows[0].d;
    const huelle = (await db.query("select pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure) d")).rows[0].d;
    expect(vorher.split("/* 20261111429970").length - 1).toBe(1);
    expect(huelle).toContain("plan_woche_schreiben_monat_vorher");
    expect(huelle.split("/* 20261111429970").length - 1, "l'enveloppe porte la marque (commentaire), pas une seconde garde").toBe(1);
    expect(huelle).not.toContain("woche_archiviert");
  });
  it("une semaine archivée reste refusée APRÈS l'enveloppe (mois ouvert)", async () => {
    const T = "u-a1";
    await monat(db, "offen");
    expect(await schreiben(db, T, { monday: "2026-11-02", blocks: [kasten("X")] }, null)).toMatchObject({ ok: true });
    const l = await lesen(db, T);
    await db.query("update public.plan_wochen set deleted_at = now() where tag = $1", [T]);
    const vor = await tabelle(db, T);
    const r = await schreiben(db, T, { ...l.woche, blocks: [kasten("Y")] }, l.gelesen);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "woche_archiviert" });
    expect(await tabelle(db, T)).toEqual(vor);
  });
  it("un mois fermé reste refusé sur une semaine archivée, rien n'est écrit", async () => {
    const T = "u-a2";
    await monat(db, "offen");
    expect(await schreiben(db, T, { monday: MONDAY, blocks: [kasten("Z")] }, null)).toMatchObject({ ok: true });
    const l = await lesen(db, T);
    await db.query("update public.plan_wochen set deleted_at = now() where tag = $1", [T]);
    await monat(db, "geschlossen");
    const vor = await tabelle(db, T);
    const w = structuredClone(l.woche); w.blocks[0].d[0][0] = "05:00-23:00";
    const r = await schreiben(db, T, w, l.gelesen);
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(["woche_archiviert", "monat_geschlossen"]).toContain(r.code);
    expect(await tabelle(db, T)).toEqual(vor);
  });
  it("le mois fermé seul (semaine non archivée) : monat_geschlossen", async () => {
    const T = "u-a3";
    await monat(db, "offen");
    expect(await schreiben(db, T, { monday: MONDAY, blocks: [kasten("W")] }, null)).toMatchObject({ ok: true });
    await monat(db, "geschlossen");
    const l = await lesen(db, T);
    const w = structuredClone(l.woche); w.blocks[0].d[1][0] = "05:00-23:00";
    expect(await schreiben(db, T, w, l.gelesen)).toMatchObject({ ok: false, code: "monat_geschlossen" });
  });
  it("le rollback de T14 (drop + rename + grant) garde la greffe : l'archivée reste refusée", async () => {
    await db.exec(`drop trigger if exists trg_14_plan_week_monat_zu on public.app_state;
      drop trigger if exists trg_14_plan_week_monat_zu_weg on public.app_state;
      drop function public.plan_woche_schreiben(text, jsonb, jsonb);
      alter function public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb) rename to plan_woche_schreiben;
      grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;`);
    const def = (await db.query("select pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure) d")).rows[0].d;
    expect(def.split("/* 20261111429970").length - 1).toBe(1);
    const T = "u-a1";
    const l = await lesen(db, T);
    const r = await schreiben(db, T, { monday: "2026-11-02", blocks: [kasten("R")] }, l.gelesen);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "woche_archiviert" });
    await monat(db, "offen");
    expect(await schreiben(db, "u-a4", { monday: "2026-11-02", blocks: [kasten("N")] }, null)).toMatchObject({ ok: true });
  });
});

describe("b) 429980 puis 429970 (ordre inverse)", () => {
  let db;
  beforeAll(async () => { db = await r32Base({ ohne: [ARCHIV, T14] }); await spielen(db, T14); await spielen(db, ARCHIV); await welt(db); }, 300000);
  afterAll(async () => { if (db) await db.close(); });
  it("la greffe tombe dans l'enveloppe T14, en tête (avant l'interrupteur T14), une seule fois", async () => {
    const huelle = (await db.query("select pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure) d")).rows[0].d;
    expect(huelle.split("/* 20261111429970").length - 1).toBe(1);
    expect(huelle.indexOf("woche_archiviert")).toBeLessThan(huelle.indexOf("plan_monat_zu_server_ein"));
  });
  it("une semaine archivée est refusée, AUSSI quand T14 est AUS", async () => {
    await monat(db, "offen");
    expect(await schreiben(db, "u-b1", { monday: "2026-11-02", blocks: [kasten("B")] }, null)).toMatchObject({ ok: true });
    const l = await lesen(db, "u-b1");
    await db.query("update public.plan_wochen set deleted_at = now() where tag = 'u-b1'");
    expect(await schreiben(db, "u-b1", { ...l.woche, blocks: [kasten("C")] }, l.gelesen)).toMatchObject({ ok: false, code: "woche_archiviert" });
    await db.query(`update public.app_config set value = value - 'planung:monat_zu_server' where key = 'read_from'`);
    expect(await schreiben(db, "u-b1", { ...l.woche, blocks: [kasten("D")] }, l.gelesen)).toMatchObject({ ok: false, code: "woche_archiviert" });
    await db.query(`update public.app_config set value = value || '{"planung:monat_zu_server":"ein"}'::jsonb where key = 'read_from'`);
  });
  it("le mois fermé : monat_geschlossen (semaine non archivée)", async () => {
    await monat(db, "offen");
    expect(await schreiben(db, "u-b2", { monday: MONDAY, blocks: [kasten("E")] }, null)).toMatchObject({ ok: true });
    await monat(db, "geschlossen");
    const l = await lesen(db, "u-b2");
    const w = structuredClone(l.woche); w.blocks[0].d[0][0] = "05:00-23:00";
    expect(await schreiben(db, "u-b2", w, l.gelesen)).toMatchObject({ ok: false, code: "monat_geschlossen" });
  });
  it("rejeu des deux fichiers (les deux ordres) : sans erreur, une seule garde", async () => {
    await spielen(db, ARCHIV); await spielen(db, T14); await spielen(db, ARCHIV);
    const alle = (await db.query(`select string_agg(pg_get_functiondef(p.oid), '') d from pg_proc p
      where p.proname in ('plan_woche_schreiben', 'plan_woche_schreiben_monat_vorher')`)).rows[0].d;
    expect((alle.match(/'woche_archiviert'/g) || []).length, "une seule garde d'archivage").toBe(1);
  });
});

describe("a') rejeu dans l'ordre des numéros", () => {
  let db;
  beforeAll(async () => { db = await r32Base(); }, 300000);
  afterAll(async () => { if (db) await db.close(); });
  it("429970 puis 429980 rejoués : sans erreur, une seule garde", async () => {
    await spielen(db, ARCHIV); await spielen(db, T14); await spielen(db, ARCHIV);
    const alle = (await db.query(`select string_agg(pg_get_functiondef(p.oid), '') d from pg_proc p
      where p.proname in ('plan_woche_schreiben', 'plan_woche_schreiben_monat_vorher')`)).rows[0].d;
    expect((alle.match(/'woche_archiviert'/g) || []).length).toBe(1);
  });
});
