// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224013400 : « que voit ce compte ? », le mot « teil » sans calculer la part (PGlite, monde de banc).
//   Toutes les clés, tous les comptes, valeurs pleines, vides, illisibles et d'une autre forme : les mêmes mots avant et après.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224013400_lese_sicht_teil_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db, K; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const BUERO = KONTEN.filter((k) => k.role === "disposition");
const sicht = (k, l) => als(k, async () => { try { return (await q("select public.planspiel_lese_sicht_1223(null, $1) r", [l]))[0].r.schluessel; } catch (e) { return e.code; } });
const lauf = async () => { const o = {}; for (const k of BUERO) o[k.drole] = await sicht(k, K); return o; };
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  const mehr = ["state:fuelreq", "app:stammdaten", "state:antraege", "state:verwaltung", "state:fuhrpark", "state:unterkunft", "state:notation", "state:lohnkonfig", "state:conf", "state:conf2", "state:abw", "state:tausch", "state:material", "state:gibtsnicht", "chat:konv:x", "push:x"];
  await frei(async () => { for (const k of mehr) if (k !== "state:gibtsnicht") await q("insert into public.app_state (key, value) values ($1, '{\"a\":[{\"id\":\"1\",\"maId\":\"m1\"}]}') on conflict do nothing", [k]); });
  K = [...new Set([...mehr, ...(await q("select key from public.app_state where key not like 'plan:week:%' order by 1")).map((x) => x.key)])].slice(0, 190);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("Lesesicht : das Wort ohne die Rechnung", () => {
  it("① jede Taste, jedes Konto, sechs Formen des Werts : dieselben Worte", async () => {
    const worte = {}; let gespart = 0;
    for (const wert of [null, "{}", "[]", "null", "\"x\"", "kaputt {"]) {
      if (wert != null) await frei(() => q("update public.app_state set value = $1 where key = any($2) and key not in ('app:config')", [wert, K]));
      await db.exec(INV); const vor = await lauf(); await db.exec(MIG); expect(await lauf(), String(wert)).toEqual(vor);
      for (const [r, o] of Object.entries(vor)) for (const [k, w] of Object.entries(o)) { worte[w] = (worte[w] || 0) + 1; if (w === "teil") { const da = await als(BUERO.find((x) => x.drole === r), async () => (await q("select public.app_state_eigen_da_1224($1) d", [k]))[0].d); if (da) gespart++; } }
    }
    expect(worte.teil).toBeGreaterThan(20); expect(worte.offen).toBeGreaterThan(50); expect(worte.zu).toBeGreaterThan(20); expect(gespart).toBeGreaterThan(worte.teil / 2);
  }, 900000);
  it("② noch einmal gesetzt ; zurück ; ein fremder Text bleibt ; ohne Sitzung zu", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); await db.exec(INV); expect(await stand()).toBe(vor);
    const a = new Map(JSON.parse(vor).map((x) => [x.f, x.d])); expect(JSON.parse(nach).filter((x) => a.get(x.f) !== x.d).map((x) => x.f)).toEqual(["app_state_eigen_da_1224(text)", "planspiel_lese_sicht_1223(text[],text[])"]);
    await db.exec(MIG); expect(await stand()).toBe(nach); expect((await q("select has_function_privilege('anon', 'public.app_state_eigen_da_1224(text)', 'execute') f"))[0].f).toBe(false); expect((await q("select public.app_state_eigen_da_1224('state:fuelreq') d"))[0].d).toBe(false);
  }, 300000);
});
