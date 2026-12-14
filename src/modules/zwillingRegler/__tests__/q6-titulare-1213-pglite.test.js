// ============================================================
//  Z1 · Q6 15.14 (13.12.2026) — 20261213640500_q6_titulare, sur l'arbre ENTIER des migrations.
//   ① additif : une fonction neuve, rien de re-posé (zwilling_regler_titulare intacte), aucune table, aucune écriture
//   ② clés et droits : Regler AUS → 55000 ; Q6 AUS → 55000 ; hors bureau et bureau hors Leitung → 42501
//   ③ la Leitung lit, par profil du bureau, les comptes qui le portent (nom, absent booléen — jamais un motif) ; le compte
//      désactivé n'apparaît jamais ; même lecture que celle de concept_reste
//   ④ inverse : porte fermée
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640500_q6_titulare.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
const CR = "zwilling:concept_reste_1213";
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
const tit = (H, k = "chefin") => H.als(k, "select public.zwilling_q6_titulare() r");

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("une fonction neuve, rien de re-posé, aucune table, aucune écriture ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_q6_titulare"]);
    expect(code).toMatch(/returns jsonb language plpgsql stable/);
    expect(code).not.toMatch(/public\.lohn|lohn_\w+\s*\(/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clés et droits", () => {
  it("Regler AUS → 55000 ; Q6 AUS → 55000 ; hors bureau et bureau hors Leitung → 42501", async () => {
    const H = helfer(W);
    await H.ohne(RG, Q6, CR);
    await H.schalter({ [Q6]: "an" });
    expect(await tit(H)).toBe("55000");
    await H.schalter({ [RG]: "an" });
    for (const v of [null, "aus", "AN"]) {
      if (v == null) await H.ohne(Q6); else await H.schalter({ [Q6]: v });
      expect(await tit(H), String(v)).toBe("55000");
    }
    await H.schalter({ [Q6]: "an" });
    for (const k of ["ma", "inaktiv", "ohne", "anon", "lnb", "einsatzleiter", "lohn"]) expect(await tit(H, k), k).toBe("42501");
  });
});

describe("③ les titulaires nommés", () => {
  it("par profil du bureau, les comptes qui le portent ; jamais le désactivé ; la même lecture que concept_reste", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const t = await tit(H);
    const buero = (await H.q("select public.zwilling_buero_profile() b"))[0].b;
    expect(t.map((x) => x.profil)).toEqual(buero);
    const namen = Object.fromEntries((await H.q("select id::text id, name from public.profiles")).map((p) => [p.id, p.name]));
    for (const z of t) {
      if (KONTEN[z.profil]) expect(z.titulare.map((x) => x.name), z.profil).toContain(namen[KONTEN[z.profil].sub] || "Ohne Namen");
      expect(z.titulare.every((x) => typeof x.abwesend === "boolean" && Object.keys(x).sort().join() === "abwesend,name")).toBe(true);
    }
    const inaktiv = namen[KONTEN.inaktiv.sub];
    if (inaktiv) expect(J(t)).not.toContain(J(inaktiv));
    for (const k of ["chefin", "master"]) expect(Array.isArray(await tit(H, k)), k).toBe(true);
    await H.schalter({ [CR]: "an" });
    expect(await tit(H)).toEqual(await H.als("chefin", "select public.zwilling_regler_titulare() r"));
  });
});

describe("④ l'inverse", () => {
  it("la porte se ferme (42501)", async () => {
    const H = helfer(W);
    await W.exec(INV);
    expect(await tit(H)).toBe("42501");
  });
});
