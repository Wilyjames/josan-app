// ============================================================
//  W2 (27.10.2026) — les trois photos complètes ne se lisent plus que par
//  config.write. Migration 20261027030200 : trois lignes ARMÉES de
//  app_state_lesematrix ; une partie backup:vor_wiederherstellung:t:<clé>
//  jugée comme sa tête. Ce banc lit PAR LA PORTE REST (rôle authenticated,
//  RLS active) pour chaque profil :
//   ① administrator et geschaeftsfuehrung (config.write) lisent les trois,
//     et les parties ;
//   ② tous les autres profils : zéro ligne — même la paie, même la Dispo ;
//   ③ l'écriture : administrator écrit ; disposition plus ;
//   ④ les voisines : sauvegardes horodatées et bandeau d'interruption suivent
//     config.write depuis W4 (20261027040010) ; state:azkkorrektur ne bouge pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const SUB = "00000000-0000-4000-8000-00000000b4c1";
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

const GESPERRT = ["backup:admin_reset:latest", "backup:werksreset:latest", "backup:vor_wiederherstellung:latest",
  "backup:vor_wiederherstellung:t:state:lohn"];
const OFFEN = ["backup:woche-ersetzen:2026-10-24T10-41-56-023Z", "backup:wiederherstellung_abbruch"];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const k of [...GESPERRT, ...OFFEN])
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value`, [k, JSON.stringify({ erstelltAm: "2026-10-02", keys: {} })]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("backup:* complets · lecture réservée à config.write", () => {
  it("① administrator et geschaeftsfuehrung lisent les trois photos et les parties", async () => {
    for (const rolle of ["administrator", "geschaeftsfuehrung"]) {
      expect(await darf(rolle, "config.write"), rolle).toBe(true);
      for (const k of GESPERRT) expect(await liest(rolle, k), `${rolle} ${k}`).toBe(true);
    }
  });

  it("② les autres profils ne les voient plus", async () => {
    for (const rolle of ["disposition", "lohn", "einsatzleiter", "projektmanager", "mitarbeiter", "verwaltung", "teamleiter"]) {
      expect(await darf(rolle, "config.write"), rolle).toBe(false);
      for (const k of GESPERRT) expect(await liest(rolle, k), `${rolle} ${k}`).toBe(false);
    }
  });

  it("③ administrator écrit, disposition plus", async () => {
    const schreibbar = async (rolle, k) => als(rolle, async () =>
      (await q("select public.app_state_schreibbar($1) s", [k]))[0].s);
    for (const k of GESPERRT) {
      expect(await schreibbar("administrator", k), k).toBe(true);
      expect(await schreibbar("disposition", k), k).toBe(false);
    }
  });

  // 27.10.2026 — W4 (20261027040010, décision confirmée par la coordination) :
  // la famille backup:* entière passe à config.write ; les voisines suivent.
  it("④ les voisines : depuis W4, la famille backup:* suit config.write ; le reste ne bouge pas", async () => {
    for (const k of OFFEN) {
      expect(await liest("disposition", k), k).toBe(false);
      expect(await liest("administrator", k), k).toBe(true);
    }
    expect((await q("select public.app_state_lese_urteil('state:material') u"))[0].u).toBeNull();
    expect((await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:azkkorrektur'"))[0])
      .toEqual({ permission: "lohn.select", scharf: true });
  });
});
