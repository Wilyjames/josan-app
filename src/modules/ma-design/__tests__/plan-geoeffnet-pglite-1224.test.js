// ============================================================
//  JUMEAU-1 · 24.12.2026 — « quand la personne a ouvert son plan », côté base
//  (migration 20261224009600_ma_plan_geoeffnet_1224.sql). PGlite, toutes les migrations, les droits du dépôt. DONNÉES INVENTÉES.
//   ① la personne écrit POUR ELLE SEULE, horodaté serveur ; rejouer garde la première heure, une ouverture comptée par heure au plus ;
//   ② elle ne lit que ses lignes et n'écrit rien en direct ;
//   ③ qui voit les Zusagen (ansicht.unbest) lit ; une personne non ; un compte du bureau n'écrit rien ;
//   ④ aucune écriture dans app_state.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000d9601", MA2 = "00000000-0000-4000-8000-0000000d9602", EL = "00000000-0000-4000-8000-0000000d9603", BUERO = "00000000-0000-4000-8000-0000000d9604";
const W1 = "21.12-27.12.26", W2 = "28.12-03.01.27";
let db, appStateVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0])[0];
async function als(sub, fn, role = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role })]);
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return String(e.message || e); } };
const melden = (tag) => wert("select public.ma_plan_geoeffnet_melden($1)", [tag]);
const lesen = (tags) => wert("select public.ma_plan_geoeffnet_lesen($1::text[])", [tags]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-PG1', 'Erste Öffnung') returning id");
  const M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-PG2', 'Zweite Öffnung') returning id");
  for (const [id, n] of [[MA1, "pg1"], [MA2, "pg2"], [EL, "pgel"], [BUERO, "pgbu"]]) await db.query(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'pg1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-PG1', $5),
      ($2, 'pg2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-PG2', $6),
      ($3, 'pgel@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null),
      ($4, 'pgbu@beispiel.de', 'disposition', 'buchhaltung', '{}', true, null, null)`, [MA1, MA2, EL, BUERO, M1, M2]);
  appStateVorher = await wert("select count(*)::int from public.app_state");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_plan_geoeffnet : la personne dit qu'elle a ouvert son plan", () => {
  it("① écrit pour elle seule, heure du serveur ; rejouer garde la première heure et ne compte pas deux fois dans l'heure", async () => {
    const a = await als(MA1, () => melden(W1));
    expect(a).toMatchObject({ tag: W1, anzahl: 1 });
    expect(Math.abs(Date.parse(a.erstAm) - Date.now())).toBeLessThan(120000);
    const b = await als(MA1, () => melden(W1));
    expect(b.erstAm).toBe(a.erstAm); expect(b.anzahl).toBe(1);
    await db.query("update public.ma_plan_geoeffnet set zuletzt_am = now() - interval '2 hours', erst_am = now() - interval '3 hours' where profile_id = $1", [MA1]);
    const c = await als(MA1, () => melden(W1));
    expect(c.anzahl).toBe(2); expect(Date.parse(c.erstAm)).toBeLessThan(Date.parse(c.zuletztAm));
    await als(MA2, () => melden(W1)); await als(MA1, () => melden(W2));
    expect(await wert("select count(*)::int from public.ma_plan_geoeffnet")).toBe(3);
    expect(await q("select distinct mitarbeiter_id from public.ma_plan_geoeffnet where profile_id = $1", [MA1])).toEqual([{ mitarbeiter_id: "MA-PG1" }]);
  });
  it("① une semaine mal écrite est refusée ; sans connexion : refus", async () => {
    expect(await fehler(() => als(MA1, () => melden("w51")))).toMatch(/Woche unbekannt/);
    expect(await fehler(() => als(MA1, () => melden(null)))).toMatch(/Woche unbekannt/);
    expect(await fehler(() => melden(W1))).toMatch(/nicht angemeldet/);
  });
  it("② la personne ne lit que ses lignes et n'écrit rien en direct", async () => {
    expect(await als(MA2, () => wert("select count(*)::int from public.ma_plan_geoeffnet"))).toBe(1);
    expect(await als(MA1, () => wert("select count(*)::int from public.ma_plan_geoeffnet"))).toBe(2);
    expect(await fehler(() => als(MA2, () => db.query("insert into public.ma_plan_geoeffnet (profile_id, woche_tag, mitarbeiter_id) values ($1, $2, 'MA-PG2')", [MA2, W2])))).toMatch(/permission denied|row-level security/);
    const vor = JSON.stringify(await q("select * from public.ma_plan_geoeffnet order by profile_id, woche_tag"));
    await fehler(() => als(MA2, () => db.query("update public.ma_plan_geoeffnet set anzahl = 99")));
    await fehler(() => als(MA2, () => db.query("delete from public.ma_plan_geoeffnet")));
    expect(JSON.stringify(await q("select * from public.ma_plan_geoeffnet order by profile_id, woche_tag"))).toBe(vor);
  });
  it("③ qui voit les Zusagen lit, par semaine demandée ; une personne et un profil sans ce droit non ; le bureau n'écrit rien", async () => {
    const l = await als(EL, () => lesen([W1]));
    expect(l.map((x) => x.mitarbeiterId)).toEqual(["MA-PG1", "MA-PG2"]);
    expect(l[0]).toMatchObject({ tag: W1, anzahl: 2 }); expect(Object.keys(l[0]).sort()).toEqual(["anzahl", "erstAm", "mitarbeiterId", "tag", "zuletztAm"]);
    expect(await als(EL, () => lesen([W1, W2]))).toHaveLength(3);
    expect(await als(EL, () => lesen([]))).toEqual([]);
    expect(await als(EL, () => lesen(null))).toEqual([]);
    expect(await fehler(() => als(MA1, () => lesen([W1])))).toMatch(/keine Berechtigung/);
    expect(await fehler(() => als(BUERO, () => lesen([W1])))).toMatch(/keine Berechtigung/);
    expect(await fehler(() => als(EL, () => melden(W1)))).toMatch(/nur für Mitarbeiter/);
    // un compte de personne qui ne porte que l'id des Stammdaten (sans mitarbeiter_uuid) écrit aussi
    await db.query("update public.profiles set mitarbeiter_uuid = null where id = $1", [MA2]);
    expect(await als(MA2, () => melden(W2))).toMatchObject({ tag: W2, anzahl: 1 });
    expect((await als(EL, () => lesen([W2]))).map((x) => x.mitarbeiterId)).toEqual(["MA-PG1", "MA-PG2"]);
    expect(await als(EL, () => wert("select count(*)::int from public.ma_plan_geoeffnet"))).toBe(0);
  });
  it("④ rien n'est écrit dans app_state ; la table dit sa classe", async () => {
    expect(await wert("select count(*)::int from public.app_state")).toBe(appStateVorher);
    expect(await wert("select klasse from public.tabellen_klassen where tabelle = 'ma_plan_geoeffnet'")).toBe("betrieb");
  });
});
