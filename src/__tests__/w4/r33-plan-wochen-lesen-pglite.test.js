// ============================================================
//  R3.3 · PERF P1 (27.10.2026) — 20261029160000 plan_wochen_lesen.
//   ① pour chaque rôle (master, statistiker sans droit plan, mitarbeiter),
//     la réponse groupée = la réponse de plan_woche_lesen tag par tag ;
//   ② doublons et NULL écartés, tag inconnu = « pas de semaine » ;
//   ③ plafond 60 (22023) ; anon n'exécute pas ; SECURITY INVOKER jusqu'au
//     03.11.2026 — LOT A (20261103170200) : SECURITY DEFINER, le droit
//     (plan.select/plan.write) vérifié UNE fois en tête, comme plan_woche_lesen
//     (DEFINER aussi) ; ① et ② disent que rien n'est rendu de plus.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const U = { master: "00000000-0000-4000-8000-0000033b0001", statistiker: "00000000-0000-4000-8000-0000033b0002", ma: "00000000-0000-4000-8000-0000033b0003" };
const TAGS = ["05.10-11.10.26", "12.10-18.10.26"];
let db;
const als = async (sub, sql, p = []) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows; } finally { await db.exec("reset role"); }
};
function woche(tag, i) {
  const b = emptyBlock(); b.titles[0] = "Baustelle " + i; b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "Kunde " + i };
  return packWeek({ tag, monday: new Date(2026, 9, 5 + 7 * i).toISOString(), blocks: [b] });
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [k, id] of Object.entries(U)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, k + "@r33.test"]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [id, k + "@r33.test", k === "ma" ? "mitarbeiter" : "disposition", k === "ma" ? null : k]);
  }
  for (const [i, tag] of TAGS.entries()) {
    const r = await als(U.master, "select public.plan_woche_schreiben($1, $2::jsonb, null) r", [tag, JSON.stringify(woche(tag, i))]);
    expect(r[0].r.ok, JSON.stringify(r[0].r)).toBe(true);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261029160000 · plan_wochen_lesen", () => {
  it("① = plan_woche_lesen tag par tag, pour chaque rôle", async () => {
    for (const sub of Object.values(U)) {
      const gruppe = (await als(sub, "select public.plan_wochen_lesen($1::text[]) r", [[...TAGS, "01.01-07.01.26"]]))[0].r;
      for (const tag of [...TAGS, "01.01-07.01.26"]) {
        const eine = (await als(sub, "select public.plan_woche_lesen($1) r", [tag]))[0].r;
        expect(gruppe[tag], sub + " " + tag).toEqual(eine);
      }
    }
    const m = (await als(U.master, "select public.plan_wochen_lesen($1::text[]) r", [TAGS]))[0].r;
    expect(m[TAGS[0]].woche, "master lit la semaine").toBeTruthy();
    const s = (await als(U.ma, "select public.plan_wochen_lesen($1::text[]) r", [TAGS]))[0].r;
    expect(s[TAGS[0]].grund, "mitarbeiter : pas plus de droit qu'une par une").toBe("kein_recht");
  });

  it("② doublons et NULL écartés", async () => {
    const r = (await als(U.master, "select public.plan_wochen_lesen(array[$1, $1, null]::text[]) r", [TAGS[0]]))[0].r;
    expect(Object.keys(r)).toEqual([TAGS[0]]);
    expect((await als(U.master, "select public.plan_wochen_lesen(null) r"))[0].r).toEqual({});
  });

  it("③ plafond, anon, definer (LOT A : le droit une fois, en tête)", async () => {
    const viele = Array.from({ length: 61 }, (_, i) => "t" + i);
    await expect(als(U.master, "select public.plan_wochen_lesen($1::text[])", [viele])).rejects.toThrow(/höchstens 60/);
    const anon = (await db.query("select has_function_privilege('anon', 'public.plan_wochen_lesen(text[])', 'execute') a")).rows[0].a;
    expect(anon).toBe(false);
    const auth = (await db.query("select has_function_privilege('authenticated', 'public.plan_wochen_lesen(text[])', 'execute') a")).rows[0].a;
    expect(auth).toBe(true);
    const def = (await db.query("select prosecdef from pg_proc where proname = 'plan_wochen_lesen'")).rows[0].prosecdef;
    expect(def, "LOT A 20261103170200 : SECURITY DEFINER (droit vérifié en tête, ① ② = plan_woche_lesen)").toBe(true);
    const src = fs.readFileSync("supabase/migrations/20261103170200_lot_a_plan_wochen_lesen_schneller.sql", "utf8");
    expect(src).toMatch(/if not \(public\.authorize\('plan\.select'\) or public\.authorize\('plan\.write'\)\) then/);
  });
});
