// ============================================================
//  M2.s-edge · S-EDGE-16 (= PR-gf-c-04) — la migration 20261111427100 jouée sur
//  PGlite : deux bascules de deux domaines au même moment gardent TOUTES LES
//  DEUX ; seul un compte Dispo actif qui porte sonder.vollzugriff écrit ; seul
//  service_role appelle. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ADM = "00000000-0000-4000-8000-0000000e1271", LOHN = "00000000-0000-4000-8000-0000000e1272", AUS = "00000000-0000-4000-8000-0000000e1273";
const setzen = async (d, w, uid) => (await q(`select public.konfig_read_from_setzen($1, $2, $3) k`, [d, w, uid]))[0].k;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, drole, aktiv] of [[ADM, "master", true], [LOHN, "lohn", true], [AUS, "master", false]]) {
    await db.query(`insert into auth.users (id, email) values ($1, $2) on conflict do nothing`, [id, id + "@x.invalid"]);
    await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1, $2, 'disposition', $3, array[$3], $4)
      on conflict (id) do update set role = 'disposition', drole = excluded.drole, droles = excluded.droles, aktiv = excluded.aktiv`, [id, id + "@x.invalid", drole, aktiv]);
  }
  await db.exec(`delete from public.app_config where key = 'read_from'`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("S-EDGE-16 · konfig_read_from_setzen", () => {
  it("témoin : l'Administrator porte sonder.vollzugriff, la Lohn non", async () => {
    expect((await q(`select public.hat_recht_fuer($1, 'sonder.vollzugriff') x`, [ADM]))[0].x).toBe(true);
    expect((await q(`select coalesce(public.hat_recht_fuer($1, 'sonder.vollzugriff'), false) x`, [LOHN]))[0].x).toBe(false);
  });
  it("carte absente : elle naît ; deux bascules de deux domaines au même moment : les deux restent", async () => {
    expect(await setzen("planung", "tables", ADM)).toEqual({ planung: "tables" });
    const [a, b] = await Promise.all([setzen("chat", "tables", ADM), setzen("verlauf", "dual", ADM)]);
    const karte = (await q(`select value from public.app_config where key = 'read_from'`))[0].value;
    expect(karte).toEqual({ planung: "tables", chat: "tables", verlauf: "dual" });
    expect([a, b].some((k) => k.chat === "tables" && k.verlauf === "dual")).toBe(true);
    expect((await q(`select geaendert_von from public.app_config where key = 'read_from'`))[0].geaendert_von).toBe(ADM);
  });
  it("un autre réglage de la carte (non-domaine) n'est pas touché", async () => {
    await q(`update public.app_config set value = value || '{"glocke_fremde_fest":"ein"}' where key = 'read_from'`);
    const k = await setzen("chat", "kv", ADM);
    expect(k.glocke_fremde_fest).toBe("ein");
    expect(k.chat).toBe("kv");
  });
  it("sans droit, désactivé, valeur ou domaine faux : refus, la carte ne bouge pas", async () => {
    const vor = (await q(`select value from public.app_config where key = 'read_from'`))[0].value;
    await expect(setzen("chat", "tables", LOHN)).rejects.toThrow(/Berechtigung/);
    await expect(setzen("chat", "tables", AUS)).rejects.toThrow(/Berechtigung/);
    await expect(setzen("chat", "alles", ADM)).rejects.toThrow(/ungültige/);
    await expect(setzen("x'; drop", "kv", ADM)).rejects.toThrow(/ungültige/);
    await expect(setzen("chat", "kv", null)).rejects.toThrow(/ungültige/);
    expect((await q(`select value from public.app_config where key = 'read_from'`))[0].value).toEqual(vor);
  });
  it("seul service_role exécute", async () => {
    const r = async (rolle) => (await q(`select has_function_privilege($1, 'public.konfig_read_from_setzen(text,text,uuid)', 'EXECUTE') x`, [rolle]))[0].x;
    expect(await r("authenticated")).toBe(false);
    expect(await r("anon")).toBe(false);
    expect(await r("service_role")).toBe(true);
  });
});
