// ============================================================
//  K3-FIX W1-h · 30.10.2026 — Audit 05-H1 (Server) : PAS DE SAUT DE VERSION
//  À ÉGALITÉ (20261031099850_w1h_plan_woche_gleichstand.sql).
//
//  ① relire puis réécrire la MÊME semaine → ok, geschrieben [], version et
//    updated_at inchangés ;
//  ② un Kasten changé → version + 1 ; ③ seul le kopf changé → + 1 ;
//  ④ structure changée (Kasten retiré) → + 1 ; ⑤ semaine neuve → écrite.
//  ROUGE SANS LE FIX : W1H_OHNE=1 (la base sans 099850).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261031099850_w1h_plan_woche_gleichstand.sql";
const OHNE = process.env.W1H_OHNE === "1";
const ADMIN = "00000000-0000-4000-8000-0000000e1a01";

const tag = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)),
  p: [Array.from({ length: 7 }, () => ["Helfer", `Person ${p}`, ""])], m: [] });
const MONDAY = "2026-11-09";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: ADMIN, user_role: "administrator", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const lesen = (t) => alsAdmin(async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const schreiben = (t, woche, gelesen) => alsAdmin(async () =>
  (await q("select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null]))[0].r);
const stand = async (t) => (await q("select version, updated_at from public.plan_wochen where tag = $1", [t]))[0];
async function neu(t) {
  const r = await schreiben(t, { monday: MONDAY, blocks: ["A", "B"].map((x) => kasten(t + x)) }, null);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  return r;
}
async function nochmal(t, fn = (w) => w) {
  const l = await lesen(t);
  return schreiben(t, fn(structuredClone(l.woche)), l.gelesen);
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [ADMIN, "admin.w1h@test"]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master') on conflict (id) do nothing",
    [ADMIN, "admin.w1h@test"]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("05-H1 · plan_woche_schreiben à égalité", () => {
  it("① même semaine relue et réécrite : version et updated_at restent", async () => {
    const T = "2026-W46g";
    await neu(T);
    const vorher = await stand(T);
    for (let i = 0; i < 3; i++) {
      const r = await nochmal(T);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true, geschrieben: [] });
      expect(Number(r.version)).toBe(Number(vorher.version));
      expect(r.woche.blocks.length).toBe(2);
    }
    const nach = await stand(T);
    expect(Number(nach.version), "kein Versionssprung bei Gleichstand").toBe(Number(vorher.version));
    expect(nach.updated_at).toEqual(vorher.updated_at);
  }, 120000);

  it("② un Kasten changé : version + 1", async () => {
    const T = "2026-W46k";
    await neu(T);
    const v0 = Number((await stand(T)).version);
    const r = await nochmal(T, (w) => { w.blocks[1].a = "Andere Straße 9"; return w; });
    expect(r).toMatchObject({ ok: true, geschrieben: [1] });
    expect(Number((await stand(T)).version)).toBe(v0 + 1);
  }, 120000);

  it("③ seul le kopf changé : version + 1", async () => {
    const T = "2026-W46h";
    await neu(T);
    const v0 = Number((await stand(T)).version);
    const r = await nochmal(T, (w) => ({ ...w, reihenfolge: ["x", "y"] }));
    expect(r).toMatchObject({ ok: true, geschrieben: [] });
    expect(Number((await stand(T)).version)).toBe(v0 + 1);
    expect((await nochmal(T)).ok).toBe(true);
    expect(Number((await stand(T)).version), "danach wieder Gleichstand").toBe(v0 + 1);
  }, 120000);

  it("④ un Kasten retiré : version + 1", async () => {
    const T = "2026-W46s";
    await neu(T);
    const v0 = Number((await stand(T)).version);
    const r = await nochmal(T, (w) => { w.blocks = w.blocks.slice(0, 1); return w; });
    expect(r.ok).toBe(true);
    expect(Number((await stand(T)).version)).toBe(v0 + 1);
    expect((await lesen(T)).woche.blocks.length).toBe(1);
  }, 120000);

  it("⑤ semaine neuve : écrite, version posée", async () => {
    const T = "2026-W46n";
    const r = await neu(T);
    expect(r.geschrieben).toEqual([0, 1]);
    expect(Number((await stand(T)).version)).toBeGreaterThanOrEqual(1);
  }, 120000);
});
