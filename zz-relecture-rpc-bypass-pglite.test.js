import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { packWeek } from "../../../lib/woche.js";
const MA = "00000000-0000-4000-8000-00000000a001", KONTO = "00000000-0000-4000-8000-00000000a0a1", BAU = "00000000-0000-4000-8000-00000000b001";
const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
let db, zids = [];
const w = { tag: TAG, monday: MON, blocks: [{ titles: Array(7).fill("B"), addr: "", rechnr: "", mat: [],
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}` })),
  pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: "Anna Muster", abgerechnet: "", auto: "" })) }] }] };
async function alsMa(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
describe("contournement", () => {
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR); for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8")); await supabaseTischrechte(db);
    await db.query("insert into public.mitarbeiter (id, name) values ($1, 'Anna Muster')", [MA]);
    await db.query("insert into auth.users (id, email) values ($1, 'a@x.test')", [KONTO]);
    await db.query("insert into public.profiles (id, email, role) values ($1, 'a@x.test', 'mitarbeiter')", [KONTO]);
    await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
    await db.query("insert into public.baustellen (id, name) values ($1, 'B')", [BAU]);
    await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(w))]);
    await db.query("insert into public.app_state (key, value) values ('state:wa', '{}')");
    for (let d = 0; d < 3; d++) {
      const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, $2, '07:00','15:00', $3) returning id`, [BAU, `2026-11-${9 + d}`, `plan:${TAG}:b0:t${d}`]);
      zids.push((await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1,$2) returning id", [s.rows[0].id, MA])).rows[0].id);
    }
  }, 180000);
  const st = async (id) => (await db.query("select status from public.zuweisungen where id=$1", [id])).rows[0].status;
  it("B1 schicht_bestaetigen sur Schicht non envoyée → 42501", async () => {
    let err = null; try { await alsMa(() => db.query("select public.schicht_bestaetigen($1)", [zids[0]])); } catch (e) { err = e; }
    console.log("B1", err && err.code, err && err.message, await st(zids[0]));
    expect(err && err.code).toBe("42501");
  });
  it("B2 UPDATE direct de zuweisungen.status par le MA (PostgREST)", async () => {
    let err = null, n = null;
    try { n = await alsMa(() => db.query("update public.zuweisungen set status = 'bestaetigt' where id = $1", [zids[1]])); } catch (e) { err = e; }
    console.log("B2", err ? err.code + " " + err.message : "affected=" + n.affectedRows, await st(zids[1]));
  });
  it("B3 schicht_ablehnen / schicht_pendeln sur Schicht cachée", async () => {
    const r = [];
    for (const q of ["select public.schicht_ablehnen($1, 'x')", "select public.schicht_pendeln($1)"]) {
      try { await alsMa(() => db.query(q, [zids[2]])); r.push("ok:" + await st(zids[2])); } catch (e) { r.push(e.code); }
    }
    console.log("B3", JSON.stringify(r));
  });
});
