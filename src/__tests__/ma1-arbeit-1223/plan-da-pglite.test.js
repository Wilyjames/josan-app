// 20261223561000 · plan_da() : « il n'y a pas encore de plan » n'est pas « pas le droit de le lire ». PGlite, toutes les migrations, DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
const DAT = "20261223561000_plan_da_1224", ZURUECK = readFileSync(`supabase/rollback/${DAT}_inverse.sql`, "utf8"), NEU = readFileSync(`supabase/migrations/${DAT}.sql`, "utf8");
let db;
const frage = async (rolle, sub) => { await db.exec("begin"); try {
  await db.query("select set_config('request.jwt.claims', $1, true)", [sub ? JSON.stringify({ sub, role: rolle }) : ""]); await db.exec(`set local role ${rolle}`);
  return (await db.query("select public.plan_da() as da")).rows[0].da; } finally { await db.exec("rollback"); } };
const ma = () => frage("authenticated", KONTEN.ma.sub);
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("plan_da", () => {
  it("maison neuve : false ; une semaine, dans la liste, au magasin ou dans la table : true", async () => {
    await db.exec("delete from public.app_state where key = 'plan:index' or key like 'plan:week:%'"); await db.exec("update public.plan_wochen set deleted_at = now() where deleted_at is null");
    expect(await ma()).toBe(false);
    await db.exec("insert into public.app_state (key, value) values ('plan:index', '[]')"); expect(await ma()).toBe(false);
    await db.exec(`update public.app_state set value = '["21.12-27.12.26"]' where key = 'plan:index'`); expect(await ma()).toBe(true);
    await db.exec("delete from public.app_state where key = 'plan:index'"); await db.exec("insert into public.app_state (key, value) values ('plan:week:21.12-27.12.26', '{}')"); expect(await ma()).toBe(true);
    await db.exec("delete from public.app_state where key like 'plan:week:%'"); expect(await ma()).toBe(false);
  });
  it("sans compte : refusé ; le corps ne rend qu'un oui ou un non", async () => {
    await expect(frage("anon", null)).rejects.toThrow(/permission denied/); expect(await frage("authenticated", null)).toBe(null);
  });
  it("retour en arrière, puis de nouveau : la fonction part et revient, rien d'autre", async () => {
    const zahl = async () => (await db.query("select count(*)::int n from pg_proc where pronamespace = 'public'::regnamespace")).rows[0].n, vorher = await zahl();
    await db.exec(ZURUECK); expect(await zahl()).toBe(vorher - 1); await db.exec(NEU); await db.exec(NEU); expect(await zahl()).toBe(vorher);
  });
});
