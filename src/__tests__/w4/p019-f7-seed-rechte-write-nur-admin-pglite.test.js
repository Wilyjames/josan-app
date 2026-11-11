// ============================================================
//  P019-F7 (11.11.2026) · supabase/seed.sql ne défait pas une décision.
//
//  Faute (docs/PARCOURS-1111/019.md, F7) : seed.sql redonnait `rechte.write`
//  à la Geschäftsführung et au Teamleiter, que la migration 20261028030100 ④
//  leur retire (Inhaber 27.10.2026 : « La modification des droits dans l'app
//  doit être EXCLUSIVEMENT réservée à l'admin »). La production (migrations
//  seules) n'a pas ces lignes ; mais tout monde qui joue les migrations PUIS
//  seed.sql (scripts/r33/boot-bank/welt.mjs, `supabase db reset`, base de dev,
//  branche de preview) montrait au Teamleiter « Sie können hier ändern: …,
//  Rechte » et 754 cases actives.
//
//  Ce banc joue TOUTES les migrations puis seed.sql, dans PGlite (en
//  processus, aucune base touchée), et tient deux lois :
//   ① après seed.sql, `rechte.write` reste à l'Administrator seul, et le
//     serveur le dit (hat_recht) pour la Geschäftsführung et le Teamleiter ;
//   ② seed.sql n'ajoute AUCUNE ligne de role_permissions aux migrations :
//     le monde de banc a les droits de la production, ni plus ni moins.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const GF = "00000000-0000-4000-8000-000000004701";
const TL = "00000000-0000-4000-8000-000000004702";
const ADMIN = "00000000-0000-4000-8000-000000004703";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeilen = async () => (await q("select rolle::text || '|' || permission as k from public.role_permissions order by 1")).map((r) => r.k);
const halter = async () => (await q("select rolle::text as r from public.role_permissions where permission = 'rechte.write' order by 1")).map((x) => x.r);
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

const stand = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  stand.migrationen = await zeilen();
  stand.halterMigrationen = await halter();
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  stand.seed = await zeilen();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${GF}', 'gf.p019f7@test'), ('${TL}', 'tl.p019f7@test'), ('${ADMIN}', 'admin.p019f7@test');
    insert into public.profiles (id, email, role, drole) values
      ('${GF}', 'gf.p019f7@test', 'disposition', 'chefin'),
      ('${TL}', 'tl.p019f7@test', 'disposition', 'teamleiter'),
      ('${ADMIN}', 'admin.p019f7@test', 'disposition', 'master');
  `);
}, 300000);   // décor PGlite : toutes les migrations
afterAll(async () => { if (db) await db.close(); });

describe("P019-F7 — seed.sql garde `rechte.write` à l'Administrator seul", () => {
  it("témoin : après les migrations seules (= production), Administrator seul", () => {
    expect(stand.halterMigrationen).toEqual(["administrator"]);
  });

  it("① après seed.sql : toujours Administrator seul", async () => {
    expect(await halter()).toEqual(["administrator"]);
  });

  it("① le serveur le dit : hat_recht('rechte.write') faux pour Geschäftsführung et Teamleiter, vrai pour l'Administrator", async () => {
    const hat = async (rolle, sub) => (await als(rolle, sub, () => q("select public.hat_recht('rechte.write') as v")))[0].v;
    expect(await hat("geschaeftsfuehrung", GF)).toBe(false);
    expect(await hat("teamleiter", TL)).toBe(false);
    expect(await hat("administrator", ADMIN)).toBe(true);
  });

  it("② seed.sql n'ajoute aucune ligne de role_permissions aux migrations (monde de banc = droits de la production)", () => {
    const vor = new Set(stand.migrationen);
    expect(stand.seed.filter((k) => !vor.has(k))).toEqual([]);
    expect(stand.seed.length).toBe(stand.migrationen.length);
  });
});
