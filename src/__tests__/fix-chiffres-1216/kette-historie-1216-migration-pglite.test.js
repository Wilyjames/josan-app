// ============================================================
//  FIX-CHIFFRES 16.12.2026 — 20261216110000 (hotfix:kette_historie_1216) : KW 49–50, maillons 4–6 à 0 → null, avec trace.
//  Monde INVENTÉ (les nombres de l'audit 1). ① fichier additif ; ② clé AUS : rien ne change ; ③ clé AN : 4–6 à 0 → null,
//  trace, rien d'autre touché (maillons 1–3, autre semaine, un chiffre ≠ 0) ; rejouée : idempotente ; ④ l'inverse remet 0.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "supabase/migrations/20261216110000_kette_historie_kw49_50_nullen.sql";
const INV = "supabase/rollback/20261216110000_kette_historie_kw49_50_nullen_inverse.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const stand = async () => Object.fromEntries((await q("select montag::text m, glied g, stunden::float8 s from public.zwilling_kette_woche order by 1, 2")).map((r) => [`${r.m}|${r.g}`, r.s]));
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const spur = async (g) => (await q("select count(*)::int n from public.zwilling_kette_woche_verlauf where grund = $1", [g]))[0].n;

beforeAll(async () => {
  db = await weltAufbauen();
  const zeilen = [["2026-11-30", [648, 628, 599, 0, 0, 0, null]], ["2026-12-07", [404, 404, 365.8, 0, 0, 0, null]], ["2026-11-23", [500, 480, 470, 0, 0, 0, null]]];
  for (const [m, g] of zeilen) for (let i = 0; i < 7; i += 1) await q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1, $2, $3)", [m, i + 1, g[i]]);
  await q("update public.zwilling_kette_woche set stunden = 12 where montag = '2026-12-07' and glied = 5");   // un chiffre saisi depuis
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261216110000", () => {
  it("① additif : ni DELETE, ni DROP, ni TRUNCATE ; gardé par la clé", () => {
    for (const f of [MIG, INV]) expect(/\b(delete\s+from|drop\s|truncate)\b/i.test(lies(f).replace(/^--.*$/gm, ""))).toBe(false);
    expect(lies(MIG)).toContain("'hotfix:kette_historie_1216' = 'an'");
  });
  it("② clé AUS : rien ne change", async () => {
    const vor = await stand();
    await db.exec(lies(MIG));
    expect(await stand()).toEqual(vor);
  });
  it("③ clé AN : 4–6 à 0 de KW 49 et 50 → null, tracés ; le reste intact ; rejouée : rien de plus", async () => {
    await schalter({ "hotfix:kette_historie_1216": "an" });
    await db.exec(lies(MIG));
    const s = await stand();
    for (const k of ["2026-11-30|4", "2026-11-30|5", "2026-11-30|6", "2026-12-07|4", "2026-12-07|6"]) expect(s[k]).toBe(null);
    expect(s["2026-12-07|5"]).toBe(12);
    expect(s["2026-11-30|3"]).toBe(599);
    expect(s["2026-11-23|4"]).toBe(0);
    expect(await spur("FIX-CHIFFRES 1216 B1: 0 vor jeder Erfassung -> nicht gemessen")).toBe(5);
    await db.exec(lies(MIG));
    expect(await spur("FIX-CHIFFRES 1216 B1: 0 vor jeder Erfassung -> nicht gemessen")).toBe(5);
  });
  it("④ l'inverse remet 0 là où la migration a mis null, et trace le retour", async () => {
    await db.exec(lies(INV));
    const s = await stand();
    for (const k of ["2026-11-30|4", "2026-11-30|5", "2026-11-30|6", "2026-12-07|4", "2026-12-07|6"]) expect(s[k]).toBe(0);
    expect(s["2026-12-07|5"]).toBe(12);
    expect(await spur("FIX-CHIFFRES 1216 B1 Rückweg")).toBe(5);
  });
});
