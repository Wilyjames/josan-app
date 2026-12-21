// ============================================================
//  T23 · 12.11.2026 — edge_drossel_zaehlen connaît les domaines
//  « admin_accounts » et « konfig » (migration 20261112402160) ; les anciens
//  domaines et les refus restent. Sans la migration : rouge (22023).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const A = "00000000-0000-4000-8000-0000000a7023";
const zaehlen = async (uid, bereich, max = 2, fenster = 600) =>
  (await q(`select public.edge_drossel_zaehlen($1, $2, $3, $4) r`, [uid, bereich, max, fenster]))[0].r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T23 · edge_drossel_zaehlen : admin_accounts et konfig", () => {
  for (const b of ["admin_accounts", "konfig"])
    it(`${b} : 2 oui puis non`, async () => {
      expect([await zaehlen(A, b), await zaehlen(A, b), await zaehlen(A, b)]).toEqual([true, true, false]);
    });
  it("les domaines d'avant comptent toujours ; un domaine inconnu est refusé", async () => {
    for (const b of ["assistent_ki", "kartenlink", "notify"]) expect(await zaehlen(A, b)).toBe(true);
    await expect(zaehlen(A, "fremd")).rejects.toThrow(/ungültige/);
  });
  it("authenticated ne l'appelle toujours pas", async () => {
    expect((await q(`select has_function_privilege('authenticated', 'public.edge_drossel_zaehlen(uuid,text,int,int)', 'EXECUTE') x`))[0].x).toBe(false);
  });
});
