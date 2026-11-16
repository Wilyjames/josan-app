// =============================================================================
// EXT-33 · M04 (Audit 26.10) — la base RECONSTRUITE (scripts/lib/migrations-
// bootstrap.mjs, la procédure de db-test, db-manifest et de ce banc) porte le
// socle `profiles` MESURÉ sur Staging @ ad11ace5f (Deploy, #20 6523842960,
// scripts/ext33-messung-m04-d01.mjs staging, lecture seule, catalogue) :
// RLS activée, 3 policies, 3 index uniques, 17 colonnes.
// Rouge avant le fix : sans le rôle supabase_auth_admin du décor,
// 20261026200100 ne pose pas auth_admin_liest_profile (2 policies au lieu de 3).
// Écarts NOMMÉS (moteur) : PGlite est PostgreSQL 18, Staging 17.6 ; les
// extensions de la plateforme n'existent pas toutes en WASM.
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { M04_SQL } from "../../../scripts/ext33-messung-m04-d01.mjs";

const MIGRATIONS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../supabase/migrations");

// Staging, mesuré le 30.10 13:25Z (6523842960) — catalogue seulement.
const STAGING = {
  server_major: 17,
  profiles_rls: true,
  profiles_policies: 3,
  profiles_unique: 3,
  profiles_spalten: 17,
};

let m04;
beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(MIGRATIONS)) await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8")));
  m04 = (await db.query(M04_SQL)).rows[0].m04;
  await db.close();
}, 300000);

describe("EXT-33 M04 — la fixture porte le socle profiles de Staging", () => {
  it("① RLS activée sur profiles", () => {
    expect(m04.profiles_rls).toBe(STAGING.profiles_rls);
  });
  it("② 3 policies, dont celle du hook JWT (supabase_auth_admin)", () => {
    expect(m04.profiles_policies.length).toBe(STAGING.profiles_policies);
    const auth = m04.profiles_policies.find((p) => p.name === "auth_admin_liest_profile");
    expect(auth, "auth_admin_liest_profile absente : rôle supabase_auth_admin manquant au décor").toBeTruthy();
    expect(auth).toMatchObject({ cmd: "SELECT", roles: ["supabase_auth_admin"], permissive: "PERMISSIVE" });
  });
  it("③ 3 index uniques et 17 colonnes", () => {
    expect(m04.profiles_unique.length).toBe(STAGING.profiles_unique);
    expect(m04.profiles_spalten.length).toBe(STAGING.profiles_spalten);
  });
  it("④ écart de moteur nommé : PGlite 18, Staging 17 (le banc le sait)", () => {
    const major = Number(String(m04.server_version).split(".")[0]);
    expect(major).toBeGreaterThanOrEqual(STAGING.server_major);
  });
});
