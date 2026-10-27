// ============================================================
//  W2 (27.10.2026) — state:tankbelegzuordnung : un salarié n'écrit que la
//  Zuordnung de SES justificatifs. Migration 20261027040000 (trg_21).
//  Par la porte REST (rôle authenticated, RLS active) :
//   ① le salarié attribue SON Beleg (Beleg → transaktion → anfrage.maId) ;
//   ② il ne change ni ne retire celle d'un autre ; un Beleg inconnu : refus ;
//     effacer la clé : refus ;
//   ③ le Kraftstoff-Büro (kraftstoff.bearbeiten) écrit toute la carte ;
//   ④ les autres clés ne sont pas touchées par la règle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const MA = "00000000-0000-4000-8000-00000000e101";
const KS = "00000000-0000-4000-8000-00000000e102";
const KEY = "state:tankbelegzuordnung";
async function als(sub, rolle, fn) {
  const claims = JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const lesen = async () => JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
const schreiben = (sub, rolle, wert) => als(sub, rolle, () => q(
  "update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(wert)]));
const Z = (b) => ({ baustelleKey: "KW|0", baustelle: "Probe " + b, note: "", von: "x", ts: "2026-10-27T00:00:00Z" });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, rolle, ref] of [[MA, "mitarbeiter", "ma-a"], [KS, "kraftstoff", null]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, id + "@t"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id) values ($1, $2, $3, $4)", [id, id + "@t", rolle, ref]);
    await db.exec(`update public.profiles set rolle = '${rolle}' where id = '${id}'`);
  }
  const fuel = {
    anfragen: [{ id: "a1", maId: "ma-a" }, { id: "a2", maId: "ma-b" }],
    transaktionen: [{ id: "t1", anfrageId: "a1" }, { id: "t2", anfrageId: "a2" }],
    belege: [{ id: "b1", transaktionId: "t1" }, { id: "b2", transaktionId: "t2" }],
  };
  await q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1), ($2, $3, 1)",
    [JSON.stringify(fuel), KEY, JSON.stringify({ b2: Z("b2") })]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:tankbelegzuordnung · le salarié n'attribue que ses Belege", () => {
  it("① le salarié attribue son Beleg", async () => {
    expect(await fehler(schreiben(MA, "mitarbeiter", { b2: Z("b2"), b1: Z("b1") }))).toBeNull();
    expect(Object.keys(await lesen()).sort()).toEqual(["b1", "b2"]);
  });

  it("② ni celui d'un autre, ni un Beleg inconnu, ni l'effacement", async () => {
    expect(await fehler(schreiben(MA, "mitarbeiter", { b1: Z("b1") }))).toMatch(/nur seine eigenen Tankbelege/);
    expect(await fehler(schreiben(MA, "mitarbeiter", { b1: Z("b1"), b2: { ...Z("b2"), note: "fremd" } }))).toMatch(/nur seine eigenen/);
    expect(await fehler(schreiben(MA, "mitarbeiter", { b1: Z("b1"), b2: Z("b2"), b9: Z("b9") }))).toMatch(/nur seine eigenen/);
    // effacer : refusé (par la RLS ou par la règle), la clé reste
    await fehler(als(MA, "mitarbeiter", () => q("delete from public.app_state where key = $1", [KEY])));
    expect(Object.keys(await lesen()).sort()).toEqual(["b1", "b2"]);
  });

  it("③ le Kraftstoff-Büro écrit toute la carte", async () => {
    expect(await fehler(schreiben(KS, "kraftstoff", { b1: { ...Z("b1"), note: "Büro" } }))).toBeNull();
    expect(await lesen()).toEqual({ b1: { ...Z("b1"), note: "Büro" } });
  });

  it("④ les autres clés ne passent pas par la règle", async () => {
    expect(await fehler(als(MA, "mitarbeiter", () => q(
      "insert into public.app_state (key, value, version) values ('state:probe_tb', '{}', 1)")))).toBeNull();
  });
});
