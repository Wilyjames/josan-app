// ============================================================
//  M10-A16c (04.12) intégration 6 — DÉCISION M10 96 : le dernier corps posé de netz_motor_ausfuehren porte les 18 lignes
//  « -- lot t6b » (20261204200800) ET la ligne « -- lot T17 » (20261204201950, régénérée sur le corps de 200800).
//  PGlite, TOUTE la chaîne de migrations dans l'ordre de pose (aucune exclue). Aucune donnée de personne, aucune donnée de paie.
//   ① la définition lue en base (pg_get_functiondef) : 18 lignes t6b + 1 ligne T17 ; sans la ligne T17 = corps de 200800 à l'octet
//   ② inverse dans l'ordre inverse strict (201990⁻¹ puis 201950⁻¹) : ausfuehren = corps de 200800 à l'octet (les lignes t6b restent)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const K800 = lies("supabase/migrations/20261204200800_netz_signal_kanal.sql");
const MIG = lies("supabase/migrations/20261204201950_netz_verantwortung_motor.sql");
const INV = lies("supabase/rollback/20261204201950_netz_verantwortung_motor_inverse.sql");
const INV1990 = lies("supabase/rollback/20261204201990_netz_schritt_ende_greffe_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); if (i < 0) return null; const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const SIG = "public.netz_motor_ausfuehren(uuid,text)";
const zeilen = (t, m) => t.split("\n").filter((z) => z.includes(m)).length;

let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
const body = async () => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG])).s;

beforeAll(async () => { db = await weltAufbauen(); }, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("décision M10 96 : netz_motor_ausfuehren porte « -- lot t6b » ET « -- lot T17 »", () => {
  it("① chaîne entière : définition lue en base = 18 lignes t6b + 1 ligne T17 ; sans la ligne T17 = corps de 200800 à l'octet ; = le fichier 201950", async () => {
    const def = (await eins("select pg_get_functiondef($1::regprocedure) d", [SIG])).d;
    expect(zeilen(def, "-- lot t6b")).toBe(18);
    expect(zeilen(def, "-- lot T17")).toBe(1);
    expect(zeilen(korpus(K800, "netz_motor_ausfuehren"), "-- lot t6b")).toBe(18);
    const b = await body();
    expect(b).toBe(korpus(MIG, "netz_motor_ausfuehren"));
    expect(b.split("\n").filter((z) => !z.includes("-- lot T17")).join("\n")).toBe(korpus(K800, "netz_motor_ausfuehren"));
  });
  it("② ordre inverse strict (201990⁻¹ puis 201950⁻¹) : ausfuehren = corps de 200800 à l'octet, lignes t6b gardées", async () => {
    await db.exec("begin");
    try {
      await db.exec(INV1990);
      await db.exec(INV);
      const b = await body();
      expect(b).toBe(korpus(K800, "netz_motor_ausfuehren"));
      expect(zeilen(b, "-- lot t6b")).toBe(18);
      expect(zeilen(b, "-- lot T17")).toBe(0);
    } finally { await db.exec("rollback"); }
  }, 600_000);
});
