// ============================================================
//  RETEST KOLLISIONS-SPUR (29.10.2026, K3-KOLLISION-SPUR ; Koordinator #20
//  6492572997 Punkt 2) — scripts/kollision/retest-spur.mjs auf einer PGlite
//  aller Migrationen, mit zwei Konten (zwei `sub`) :
//   ① Schalter steht anders als die Phase : Exit 3, nichts geschrieben ;
//   ② AUS : echte CAS-Kollisionen, gemeldet, der Zaehler bleibt gleich → Exit 0 ;
//   ③ AN : der Zaehler steigt um die gemeldeten Schluessel, gefaltet → Exit 0 ;
//   ④ ein Zaehler mit Inhalt (Marke, uuid) faellt auf → Exit 1 ;
//   ⑤ der Laeufer : nur Staging (Prod → Exit 2), ohne Geheimnisse → Exit 2,
//     `schwaerzen` nimmt Token, Passwort und JWT aus jeder Ausgabe.
// ============================================================
// process : globale Node — eslint.config.js, bloc des bancs (F22b)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { nurLesend, PRODUKTION, STAGING } from "../../../scripts/kollision/messung.mjs";
import { retest, schwaerzen, TEST_KEY, TEST_GEFALTET } from "../../../scripts/kollision/retest-spur.mjs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const lesenFn = async (sql) => q(nurLesend(sql));
const schalter = (w) => q("insert into public.app_config (key, value) values ('kollision_spur', to_jsonb($1::text)) on conflict (key) do update set value = excluded.value", [w]);
const zaehler = async () => (await q("select coalesce(sum(n),0)::int n from public.kv_kollision_zaehler where schluessel_gefaltet = $1", [TEST_GEFALTET]))[0].n;

/** Ein Konto, wie die App es sieht : JEDE Operation als `authenticated` mit seiner sub (RLS von app_state
 *  wie auf Staging) ; app_state wie supabase.js (CAS auf version), dann die RPC. */
async function als(uid, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
function konto(uid) {
  return {
    uid,
    lesen: (key) => als(uid, async () => { const r = await q("select version from public.app_state where key = $1", [key]); return r.length ? Number(r[0].version) : null; }),
    anlegen: (key, value) => als(uid, () => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [key, value])),
    casSchreiben: (key, value, v) => als(uid, async () => (await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, value, v])).length === 1),
    zaehlen: (keys) => als(uid, async () => (await q("select public.kollision_zaehlen($1::text[]) r", [keys]))[0].r),
  };
}
const A = konto("00000000-0000-4000-8000-00000000c0a1"), B = konto("00000000-0000-4000-8000-00000000c0b2");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [k, drole] of [[A, "master"], [B, "chefin"]]) {   // die zwei Testkonten des Skripts : master und chefin
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.uid, drole + ".spur@test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing", [k.uid, drole + ".spur@test", drole]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Retest Kollisions-Spur · Skript", () => {
  it("① Schalter steht anders als die Phase : Exit 3, nichts geschrieben", async () => {
    const r = await retest({ phase: "an", lesenFn, konten: [A, B] });
    expect(r.exit).toBe(3);
    expect(r.schalter).toBe("aus");
    expect(await q("select 1 from public.app_state where key = $1", [TEST_KEY])).toEqual([]);
  });

  it("② AUS : Kollisionen echt, gemeldet, Zaehler gleich", async () => {
    const r = await retest({ phase: "aus", runden: 3, lesenFn, konten: [A, B] });
    expect(r.schritte.filter((s) => !s.ok)).toEqual([]);
    expect(r.exit).toBe(0);
    expect(r.schritte.find((s) => s.name.startsWith("②")).kollisionen).toBe(3);
    expect(r.zaehler).toEqual({ vorher: 0, nachher: 0 });
    expect(await zaehler()).toBe(0);
  });

  it("③ AN : der Zaehler steigt um die gemeldeten Schluessel (ein Aufruf je Konto, gebuendelt)", async () => {
    await schalter("an");
    const r = await retest({ phase: "an", runden: 3, lesenFn, konten: [A, B] });
    expect(r.schritte.filter((s) => !s.ok)).toEqual([]);
    expect(r.exit).toBe(0);
    expect(r.zaehler).toEqual({ vorher: 0, nachher: 2 });
    expect(r.schritte.find((s) => s.name.startsWith("③")).aufrufe).toBe(2);
    const r2 = await retest({ phase: "an", runden: 1, lesenFn, konten: [A, B] });
    expect(r2.zaehler).toEqual({ vorher: 2, nachher: 3 });
    expect(await q("select schluessel_gefaltet s from public.kv_kollision_zaehler")).toEqual([{ s: TEST_GEFALTET }]);
  });

  it("④ ein Zaehler mit Inhalt faellt auf", async () => {
    await q("insert into public.kv_kollision_zaehler values ('INHALT-DARF-NICHT-IN-DEN-ZAEHLER', current_date, 1)");
    const r = await retest({ phase: "an", runden: 1, lesenFn, konten: [A, B] });
    expect(r.exit).toBe(1);
    expect(r.schritte.find((s) => s.name.startsWith("⑤")).ok).toBe(false);
    await q("delete from public.kv_kollision_zaehler where schluessel_gefaltet like 'INHALT%'");
  });

  it("⑤ Laeufer : nur Staging, Geheimnisse noetig, Ausgabe geschwaerzt", () => {
    const lauf = (args, env = {}) => spawnSync(process.execPath, ["scripts/kollision/retest-spur.mjs", ...args],
      { encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
    const prod = lauf(["--ref", PRODUKTION, "--phase", "aus"], { SUPABASE_ACCESS_TOKEN: "sbp_geheim1234567890", JOSAN_V10_KAMPAGNE_PASSWORT: "pw-geheim" });
    expect(prod.status).toBe(2);
    expect(prod.stdout + prod.stderr).not.toMatch(/geheim/);
    expect(lauf(["--ref", STAGING, "--phase", "aus"]).status).toBe(2);
    expect(lauf(["--ref", STAGING, "--phase", "vielleicht"], { SUPABASE_ACCESS_TOKEN: "x", JOSAN_V10_KAMPAGNE_PASSWORT: "y" }).status).toBe(2);
    const t = schwaerzen("token sbp_abcdefghij12345 pw Passwort-123 jwt eyJhbGciOiJIUzI1.eyJzdWIiOiIxMjM0NTY3.abcdefgh", ["Passwort-123"]);
    expect(t).not.toMatch(/sbp_abc|Passwort-123|eyJhbG/);
  });
});
