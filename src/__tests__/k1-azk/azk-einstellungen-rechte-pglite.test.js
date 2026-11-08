// ============================================================
//  K1-AZK (30.10.2026) — state:azkeinstellungen hat DIESELBEN Lese- und
//  Schreibrechte wie state:azkkorrektur (Migration 20261031099860).
//  Für JEDE Rolle der Datenbank, über die REST-Porte (authenticated, RLS) :
//   ① lesen : gleich wie state:azkkorrektur ; ein Profil ohne lohn.select
//     (projektmanager) liest nichts ;
//   ② schreiben (app_state_schreibbar) : gleich wie state:azkkorrektur ;
//   ③ die Lesezeile ist scharf, mit dem Recht der Korrekturen.
//  Auf ad11ace5f rot (keine Zeile : jeder liest), mit der Migration grün.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db, rollen;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const SUB = "00000000-0000-4000-8000-00000000a2c9";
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
const schreibbar = (rolle, key) => als(rolle, async () => (await q("select public.app_state_schreibbar($1) s", [key]))[0].s);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [k, v] of [["state:azkkorrektur", [{ id: "a1", maId: "m1", name: "Probe", monat: "2026-10", stunden: 2, grund: "x" }]],
    ["state:azkeinstellungen", [{ id: "e1", ziel: "m1", name: "Probe", ab: "2026-10", werte: { wochenstunden: 38 }, akteur: "x", ts: "2026-10-30T00:00:00Z" }]]])
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
  rollen = (await q("select unnest(enum_range(null::public.rolle))::text r")).map((x) => x.r);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K1-AZK · state:azkeinstellungen = Rechte von state:azkkorrektur", () => {
  it("① jede Rolle liest genau dann, wenn sie die Korrekturen liest", async () => {
    expect(rollen.length).toBeGreaterThan(5);
    for (const r of rollen) expect(await liest(r, "state:azkeinstellungen"), r).toBe(await liest(r, "state:azkkorrektur"));
    expect(await liest("lohn", "state:azkeinstellungen")).toBe(true);
    expect(await liest("projektmanager", "state:azkeinstellungen")).toBe(false);
  });
  it("② jede Rolle schreibt genau dann, wenn sie die Korrekturen schreibt", async () => {
    for (const r of rollen) expect(await schreibbar(r, "state:azkeinstellungen"), r).toBe(await schreibbar(r, "state:azkkorrektur"));
    expect(await schreibbar("lohn", "state:azkeinstellungen")).toBe(true);
    expect(await schreibbar("projektmanager", "state:azkeinstellungen")).toBe(false);
  });
  it("③ die Lesezeile ist scharf, mit dem Recht der Korrekturen", async () => {
    const [a] = await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:azkkorrektur'");
    const [b] = await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:azkeinstellungen'");
    expect(b).toEqual(a);
  });
});
