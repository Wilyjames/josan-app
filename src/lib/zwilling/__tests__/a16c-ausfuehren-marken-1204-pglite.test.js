// ============================================================
//  M10-A16c (04.12) intégration 6 — DÉCISION M10 96 : le dernier corps posé de netz_motor_ausfuehren porte les 18 lignes
//  « -- lot t6b » (20261204200800) ET la ligne « -- lot T17 » (20261204201950, régénérée sur le corps de 200800).
//  PGlite, TOUTE la chaîne de migrations dans l'ordre de pose (aucune exclue). Aucune donnée de personne, aucune donnée de paie.
//   ① la définition lue en base (pg_get_functiondef) : 18 lignes t6b + 1 ligne T17 ; sans la ligne T17 = corps de 200800 à l'octet
//   ② inverse dans l'ordre inverse strict (201990⁻¹ puis 201950⁻¹) : ausfuehren = corps de 200800 à l'octet (les lignes t6b restent)
//   ③ relecture M40-R2 §16 R2 : avec 201990 posée, l'inverse de 201950 REFUSE 55000 (ticken porte « -- lot T1-greffe ») et ne change
//      rien ; après 201990⁻¹ il passe (ticken = 200400 à l'octet) ; sans 201990 : banc a16-verantwortung-motor ③ (monde sans 201990)
//   ④ même mécanisme pour T6b : avec 201950 posée, l'inverse de 200800 REFUSE 55000 (ausfuehren porte « -- lot T17 ») ; après
//      201990⁻¹ puis 201950⁻¹ il passe (ausfuehren = corps de 000400 à l'octet)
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
const T1 = lies("supabase/migrations/20261204200400_netz_schritt_ende.sql");
const INV800 = lies("supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql");
const P400 = lies("supabase/migrations/20261202000400_netz_perf_lauf.sql");
const zeilen = (t, m) => t.split("\n").filter((z) => z.includes(m)).length;

let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
const body = async () => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG])).s;

// rot-o (11.12, PIN) : + 20261208034000/034100 (Zwilling « mein Fokus » : exigent 201990, 20261207210500 et netz_schritt_profil_offen des lots écartés de ce monde) — elles sortent avec eux, ajout de liste comme 162200f00f / 6c08d235ae ; aucune assertion touchée
// ROUGES 1218 : + 20261216400100 (ADAPT-JUMEAU-2, en prod) réécrit EXPRÈS « v.nr < 8 » de netz_motor_ausfuehren / _ticken en « v.nr < public.jumeau_nr_max(…) » (borne 40 clé AN) ;
// ce banc juge la chaîne des corps de 1204 : 400100 sort de son monde, comme dans netz-signal-kanal-1204 et netz-ende-fakten-1208 (400100 a son propre banc) ; aucune assertion changée
beforeAll(async () => { db = await weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql"] }); }, 1_800_000);   // PROFIL (06.12) lot 1 : sans 20261206120500 (repose ticken et ausfuehren après l'intégration 6, en dépend ; jugée par netz-profil-empfang-1206-pglite) — assertions inchangées (hier : weltAufbauen())   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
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
  it("③ R2 : 201990 posée → l'inverse de 201950 refuse 55000 sans rien changer ; après 201990⁻¹ il passe, ticken = corps de 200400", async () => {
    const vorher = (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s;
    expect(zeilen(vorher, "-- lot T1-greffe")).toBeGreaterThan(0);
    await db.exec("begin");
    try {
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    } finally { await db.exec("rollback"); }
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s).toBe(vorher);
    expect(await body()).toBe(korpus(MIG, "netz_motor_ausfuehren"));
    await db.exec("begin");
    try {
      await db.exec(INV1990);
      await db.exec(INV);
      expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s).toBe(korpus(T1, "netz_motor_ticken"));
    } finally { await db.exec("rollback"); }
  }, 600_000);
  it("④ 201950 posée → l'inverse de 200800 refuse 55000 sans rien changer ; après 201990⁻¹ puis 201950⁻¹ il passe, ausfuehren = corps de 000400", async () => {
    await db.exec("begin");
    try {
      await expect(db.exec(INV800)).rejects.toMatchObject({ code: "55000" });
    } finally { await db.exec("rollback"); }
    expect(await body()).toBe(korpus(MIG, "netz_motor_ausfuehren"));
    await db.exec("begin");
    try {
      await db.exec(INV1990);
      await db.exec(INV);
      await db.exec(INV800);
      expect(await body()).toBe(korpus(P400, "netz_motor_ausfuehren"));
    } finally { await db.exec("rollback"); }
  }, 600_000);
});
