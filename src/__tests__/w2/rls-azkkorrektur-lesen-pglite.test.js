// ============================================================
//  W2 (27.10.2026) — state:azkkorrektur ne se lit plus que par la paie.
//  Migration 20261027001300 : une ligne ARMÉE de app_state_lesematrix
//  (lohn.select). Ce banc lit la clé PAR LA PORTE REST (rôle authenticated,
//  RLS active) pour chaque profil :
//   ① les profils de la paie (lohn.select) la lisent — l'audience de
//     state:nachweis, que le même écran (NachweisTab) lit à côté ;
//   ② projektmanager, mitarbeiter, verwaltung, teamleiter : zéro ligne ;
//   ③ l'écriture : la paie écrit toujours ; un projektmanager, qui pouvait
//     écrire (la matrice d'écriture retombait sur la lecture), ne le peut plus ;
//   ④ les voisines ne bougent pas (state:nachweis, une clé ordinaire).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const SUB = "00000000-0000-4000-8000-00000000a2c1";
async function als(rolle, fn) {
  const claims = JSON.stringify({ sub: SUB, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const liest = (rolle, key) => als(rolle, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const darf = async (rolle, perm) => (await q("select 1 from public.role_permissions where rolle::text = $1 and permission = $2", [rolle, perm])).length > 0;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [k, v] of [["state:azkkorrektur", [{ id: "a1", maId: "m1", name: "Probe", monat: "2026-10", stunden: 2, grund: "x" }]],
    ["state:nachweis", {}], ["state:material", { inventar: [] }]])
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:azkkorrektur · lecture réservée à la paie", () => {
  it("① les profils lohn.select lisent, comme state:nachweis", async () => {
    for (const rolle of ["lohn", "geschaeftsfuehrung", "administrator"]) {
      expect(await darf(rolle, "lohn.select"), rolle).toBe(true);
      expect(await liest(rolle, "state:azkkorrektur"), rolle).toBe(true);
    }
    for (const rolle of ["einsatzleiter", "qualitaetsmanagement"])
      expect(await liest(rolle, "state:azkkorrektur"), rolle).toBe(await liest(rolle, "state:nachweis"));
  });

  it("② les autres profils ne la voient plus", async () => {
    for (const rolle of ["projektmanager", "mitarbeiter", "verwaltung", "teamleiter"]) {
      expect(await darf(rolle, "lohn.select"), rolle).toBe(false);
      expect(await liest(rolle, "state:azkkorrektur"), rolle).toBe(false);
    }
  });

  it("③ la paie écrit, le projektmanager plus", async () => {
    const schreibbar = async (rolle) => als(rolle, async () =>
      (await q("select public.app_state_schreibbar('state:azkkorrektur') s"))[0].s);
    expect(await schreibbar("lohn")).toBe(true);
    expect(await schreibbar("projektmanager")).toBe(false);
  });

  it("④ les voisines ne bougent pas", async () => {
    expect(await liest("projektmanager", "state:material")).toBe(true);
    expect(await liest("projektmanager", "state:nachweis")).toBe(false);
    expect((await q("select scharf from public.app_state_lesematrix where grundschluessel = 'state:azkkorrektur'"))[0].scharf).toBe(true);
  });
});
