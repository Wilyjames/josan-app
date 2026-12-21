// ============================================================
//  L3 · 20.11.2026 (M6) — LA WÄCHTER-UHR S'ALLUME. PGlite, toutes les migrations.
//  Migration 20261120233000_l3_waechter_uhr_aktiv.sql ; ordre du propriétaire 20.11 ~23:27Z.
//   ① après la migration : aktiv = true, uebernommen reste vide
//   ② le tick ne rend plus « aus » : il lance ses tâches (gelaufen / teilweise)
//   ③ rejouée : passe, et ne réécrit pas une ligne déjà allumée
//   ④ une famille dans uebernommen : la migration S'ARRÊTE (23514), la ligne ne bouge pas
//  ROUGE D'ABORD : L3_OHNE=1 (le monde s'arrête AVANT la migration) → ① et ② tombent.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261120233000_l3_waechter_uhr_aktiv.sql";
const SQL = () => fs.readFileSync(new URL("../../../supabase/migrations/" + MIG, import.meta.url), "utf8");
let db;
const zeile = async () => (await db.query("select aktiv, uebernommen from public.waechter_uhr where id = 1")).rows[0];
const code = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const ohne = process.env.L3_OHNE === "1";
  for (const f of migrationsListe()) if (ohne ? f < MIG : f <= MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("L3 · waechter_uhr.aktiv", () => {
  it("① après la migration : aktiv = true, uebernommen vide", async () => {
    expect(await zeile()).toEqual({ aktiv: true, uebernommen: [] });
  });

  it("② le tick ne rend plus « aus »", async () => {
    const r = (await db.query("select public.waechter_uhr_ticken() as r")).rows[0].r;
    expect(["gelaufen", "teilweise"]).toContain(r);
    const l = (await db.query("select letzter_lauf is not null as lief from public.waechter_uhr where id = 1")).rows[0];
    expect(l.lief).toBe(true);
  });

  it("③ rejouée : passe et ne réécrit pas une ligne déjà allumée", async () => {
    const vorher = (await db.query("select geaendert_am from public.waechter_uhr where id = 1")).rows[0].geaendert_am;
    expect(await code(SQL())).toBe("ok");
    const nachher = (await db.query("select geaendert_am from public.waechter_uhr where id = 1")).rows[0].geaendert_am;
    expect(String(nachher)).toBe(String(vorher));
    expect(await zeile()).toEqual({ aktiv: true, uebernommen: [] });
  });

  it("④ une famille dans uebernommen : la migration s'arrête (23514)", async () => {
    await db.exec("update public.waechter_uhr set aktiv = false where id = 1");
    await db.exec("alter table public.waechter_uhr drop constraint if exists waechter_uhr_nichts_uebernommen");
    await db.exec("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung'] where id = 1");
    expect(await code(SQL())).toBe("23514");
    expect(await zeile()).toEqual({ aktiv: false, uebernommen: ["ks-beleg-mahnung"] });
  });
});
