// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (c) — le check-in à statut côté base
//  (migration 20261108208100_ma_checkin_status.sql), PGlite, toutes les
//  migrations, les droits du dépôt joués tels quels. DONNÉES INVENTÉES.
//   ① le Mitarbeiter écrit POUR LUI SEUL : sa référence (son maId), horodaté
//     serveur, premier geste gardé, feierabend après vor Ort ;
//   ② il ne lit que ses lignes, n'écrit rien en direct ;
//   ③ l'Einsatzleitung (schreiben.plan) lit ; un Mitarbeiter non ;
//   ④ clef neuve : aucune écriture dans app_state (state:anwesen intact).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000c6001";
const MA2 = "00000000-0000-4000-8000-0000000c6002";
const EL = "00000000-0000-4000-8000-0000000c6003";
const REF1 = "02.11-08.11.26:0:5:MA-CS1";
const REF2 = "02.11-08.11.26:0:5:MA-CS2";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0])[0];
async function als(sub, fn, role = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role })]);
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return String(e.message || e); } };
const melden = (ref, st, start = null) => wert("select public.ma_status_melden($1, $2, $3::timestamptz, 'BS Probe')", [ref, st, start]);
let appStateVorher;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-CS1', 'Erster Status') returning id");
  const M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-CS2', 'Zweiter Status') returning id");
  for (const [id, n] of [[MA1, "cs1"], [MA2, "cs2"], [EL, "csel"]]) await db.query(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'cs1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-CS1', $4),
      ($2, 'cs2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-CS2', $5),
      ($3, 'csel@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null)`, [MA1, MA2, EL, M1, M2]);
  appStateVorher = await wert("select count(*)::int from public.app_state");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_checkin_status · le Mitarbeiter pour lui seul", () => {
  it("unterwegs puis vor Ort : horodatés par le serveur, minuten = écart au début", async () => {
    const u = await als(MA1, () => melden(REF1, "unterwegs"));
    expect(u).toMatchObject({ ref: REF1, status: "unterwegs", vorOrtAm: null, feierabendAm: null });
    expect(u.unterwegsAm).toBeTruthy();
    const v = await als(MA1, () => melden(REF1, "vor_ort", new Date(Date.now() - 7 * 60000).toISOString()));
    expect(v.vorOrtAm).toBeTruthy();
    expect(v.minuten).toBeGreaterThanOrEqual(6);
    expect(v.minuten).toBeLessThanOrEqual(8);
    expect(v.unterwegsAm).toBe(u.unterwegsAm);   // le premier geste est gardé
  });
  it("rejouer « vor Ort » ne déplace ni l'heure ni les minutes", async () => {
    const avant = await als(MA1, () => q("select vor_ort_am, minuten from public.ma_checkin_status"));
    await als(MA1, () => melden(REF1, "vor_ort", new Date().toISOString()));
    expect(await als(MA1, () => q("select vor_ort_am, minuten from public.ma_checkin_status"))).toEqual(avant);
  });
  it("feierabend exige vor Ort ; ensuite il passe", async () => {
    expect(await als(MA2, () => fehler(() => melden(REF2, "feierabend")))).toMatch(/erst vor Ort melden/);
    const f = await als(MA1, () => melden(REF1, "feierabend"));
    expect(f.feierabendAm).toBeTruthy();
  });
  it("jamais pour un autre : la référence d'un collègue, un statut inconnu, un compte sans fiche, l'anonyme", async () => {
    expect(await als(MA1, () => fehler(() => melden(REF2, "unterwegs")))).toMatch(/nur für die eigene Schicht/);
    expect(await als(MA1, () => fehler(() => melden(REF1, "anwesend")))).toMatch(/Status unbekannt/);
    expect(await als(MA1, () => fehler(() => melden("kaputt", "unterwegs")))).toMatch(/Schicht unbekannt/);
    expect(await als(EL, () => fehler(() => melden(REF1, "unterwegs")))).toMatch(/nur für Mitarbeiter/);
    expect(await als(null, () => fehler(() => melden(REF1, "unterwegs")), "anon")).toMatch(/permission denied/);
  });
  it("il ne lit que ses lignes et n'écrit rien en direct", async () => {
    expect((await als(MA2, () => q("select zuweisung_ref from public.ma_checkin_status")))).toEqual([]);
    expect((await als(MA1, () => q("select zuweisung_ref from public.ma_checkin_status"))).map((x) => x.zuweisung_ref)).toEqual([REF1]);
    expect(await als(MA2, () => fehler(() => q("insert into public.ma_checkin_status (profile_id, zuweisung_ref) values ($1, $2)", [MA2, REF2])))).toBeTruthy();
    await als(MA1, () => q("update public.ma_checkin_status set minuten = 0"));
    expect(await wert("select minuten from public.ma_checkin_status where profile_id = $1", [MA1])).toBeGreaterThanOrEqual(6);
  });
});

describe("ma_status_lesen · l'Einsatzleitung", () => {
  it("einsatzleiter lit les statuts du jour ; un Mitarbeiter est refusé", async () => {
    const l = await als(EL, () => wert("select public.ma_status_lesen(null)"));
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ ref: REF1, mitarbeiterId: "MA-CS1", baustelle: "BS Probe" });
    expect(l[0].feierabendAm).toBeTruthy();
    expect(await als(MA1, () => fehler(() => q("select public.ma_status_lesen(null)")))).toMatch(/keine Berechtigung/);
  });
  it("clef neuve : aucune écriture dans app_state (state:anwesen, zeitbefund intacts)", async () => {
    expect(await wert("select count(*)::int from public.app_state")).toBe(appStateVorher);
  });
});
