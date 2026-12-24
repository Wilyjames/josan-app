// ============================================================
//  20261223680000 : die Plansperre insgesamt steht im Stand je Person (653000 hatte sie vergessen). ERFUNDENE DATEN.
//  Der Weg « Schlüssel von Hand, nächster Durchgang » ist in haupt-serveur-pglite geprüft ; hier : vorher / nachher, nur zwei Namen mehr, Rechte, Umkehr, zweimal.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const N = "20261223680000_plansperre_haupt_je_person_1224", HAUPT = "plansperre.haupt_1223", MA = "e0000000-0000-4000-8000-000001680001";
const INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const fn = async () => (await q("select prosrc s, proacl::text a, prosecdef d, provolatile v, proconfig::text c from pg_proc where oid = 'public.waechter_ablauf_stand_je_ma_1223()'::regprocedure"))[0];
// in einer Transaktion steht die Uhr : nur der Schlüssel kann den Stand ändern
const siehtSchluessel = async () => { await db.exec("begin"); try {
  const stand = async () => (await q("select public.waechter_ablauf_stand_je_ma_1223() ->> $1 s", [MA]))[0].s, a = await stand(); expect(a).toMatch(/^[0-9a-f]{32}$/); expect(await stand()).toBe(a);
  await q("update public.app_config set value = value || jsonb_build_object($1::text, 'aus') where key = 'read_from'", [HAUPT]); return (await stand()) !== a;
} finally { await db.exec("rollback"); } };

beforeAll(async () => { db = await basisAufbauen({ ohne: [`${N}.sql`] }); await q("insert into public.mitarbeiter (id, name) values ($1, 'Testperson Stand')", [MA]); }, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("20261223680000 · Plansperre insgesamt, je Person", () => {
  it("vorher übersieht der Stand den Schlüssel ; nachher sieht er ihn ; sonst dasselbe, zurück und wieder hin", async () => {
    const vor = await fn(); expect(await siehtSchluessel()).toBe(false);
    await spielen(db, `${N}.sql`); const nach = await fn(); expect(await siehtSchluessel()).toBe(true);
    expect({ ...nach, s: nach.s.replace(` c.value -> '${HAUPT}',`, "").replace(" 'plansperre_haupt_ein',", "") }).toEqual(vor);
    await spielen(db, `${N}.sql`); expect(await fn()).toEqual(nach);
    await db.exec(INV); await db.exec(INV); expect(await fn()).toEqual(vor);
    await spielen(db, `${N}.sql`); expect(await fn()).toEqual(nach);
  });
});
