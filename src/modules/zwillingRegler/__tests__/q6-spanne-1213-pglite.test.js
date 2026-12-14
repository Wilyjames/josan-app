// ============================================================
//  Z1 · Q6 15.6 (13.12.2026) — 20261213640100_q6_leitstand_spanne, sur l'arbre ENTIER des migrations.
//   ① additif : deux fonctions neuves, aucune table, aucune fonction existante re-posée, aucune paie ; inverse sans effacement
//   ② clés : Leitstand AUS → 55000 ; Q6 AUS (absente, « aus », « AN ») → 55000 ; hors bureau → 42501 ; aide interne fermée
//   ③ borne : 1..26 semaines, hors borne 22023 ; 26 semaines lisent ce que la porte d'hier (12) ne lit pas
//   ④ inverse : la porte se ferme, les lignes restent
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640100_q6_leitstand_spanne.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const LS = "zwilling:leitstand_voll_1213";
const Q6 = "zwilling:q6_konzept_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const minus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : deux fonctions neuves, aucune table, rien de re-posé, aucune paie ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table|create\s+table)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]).sort()).toEqual(["zwilling_kette_woche_spanne", "zwilling_q6_an"]);
    expect(code).not.toMatch(/lohn/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clés et droits", () => {
  it("Leitstand AUS → 55000 ; Q6 AUS/« aus »/« AN » → 55000 ; hors bureau → 42501 ; l'aide interne est fermée", async () => {
    const H = helfer(W);
    const lies26 = (k = "chefin") => H.als(k, "select public.zwilling_kette_woche_spanne(26) r");
    await H.ohne(LS, Q6);
    await H.schalter({ [Q6]: "an" });
    expect(await lies26()).toBe("55000");
    await H.schalter({ [LS]: "an" });
    await H.ohne(Q6);
    expect(await lies26()).toBe("55000");
    for (const v of ["aus", "AN"]) { await H.schalter({ [Q6]: v }); expect(await lies26(), v).toBe("55000"); }
    await H.schalter({ [Q6]: "an" });
    for (const k of ["ma", "ohne", "anon"]) expect(await lies26(k), k).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_q6_an() r")).toBe("42501");
    expect(await lies26()).toMatchObject({ wochen: 26 });
  });
});

describe("③ la borne", () => {
  it("1..26 ; hors borne 22023 ; 26 semaines lisent au-delà des 12 de la porte d'hier", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", [Q6]: "an" });
    const mo = String((await H.q("select public.zwilling_montag_heute()::text m"))[0].m);
    for (const [n, h] of [[3, 100], [15, 80], [30, 60]]) {
      await H.q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date, 1, $2) on conflict (montag, glied) do update set stunden = excluded.stunden", [minus(mo, 7 * n), h]);
    }
    for (const n of [0, 27, -1, null]) expect(await H.als("chefin", "select public.zwilling_kette_woche_spanne($1::int) r", [n]), String(n)).toBe("22023");
    const sp = await H.als("lohn", "select public.zwilling_kette_woche_spanne(26) r");
    const montage = sp.zeilen.map((z) => String(z.montag).slice(0, 10));
    expect(montage).toContain(minus(mo, 21));
    expect(montage).toContain(minus(mo, 105));
    expect(montage).not.toContain(minus(mo, 210));
    const hier = await H.als("lohn", "select public.zwilling_kette_woche_lesen() r");
    expect(hier.zeilen.map((z) => String(z.montag).slice(0, 10))).not.toContain(minus(mo, 105));
    const vier = await H.als("lohn", "select public.zwilling_kette_woche_spanne(4) r");
    expect(vier.zeilen.map((z) => String(z.montag).slice(0, 10))).toEqual([minus(mo, 21)]);
  });
});

describe("④ l'inverse", () => {
  it("la porte se ferme (42501), les lignes restent", async () => {
    const H = helfer(W);
    const vor = Number((await H.q("select count(*)::int n from public.zwilling_kette_woche"))[0].n);
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_kette_woche_spanne(26) r")).toBe("42501");
    expect(Number((await H.q("select count(*)::int n from public.zwilling_kette_woche"))[0].n)).toBe(vor);
  });
});
