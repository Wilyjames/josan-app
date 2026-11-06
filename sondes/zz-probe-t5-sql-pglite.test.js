import { describe, it, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });
describe("PROBE T5 SQL", () => {
  it("signature, droits, appelants, rejeu", async () => {
    const sig = async () => q(`select p.oid::regprocedure::text sig, p.prosecdef, p.proconfig, p.pronargdefaults, p.prosrc ilike '%antraege%' antr from pg_proc p where proname in ('bestaetigung_offen','bestaetigung_erinnern') order by 1`);
    console.log("PROBE5-SIG", JSON.stringify(await sig()));
    const f = migrationsListe().find((x) => String(x).includes("20261106120600"));
    await spielen(db, f); await spielen(db, f);
    console.log("PROBE5-REJEU", JSON.stringify((await sig()).map((r) => r.sig)));
    for (const rolle of ["anon", "authenticated"]) for (const fn of ["public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)", "public.bestaetigung_erinnern(timestamptz)", "public.ma_fristen_glocken(date)"])
      console.log("PROBE5-GRANT", rolle, fn, (await q(`select has_function_privilege($1,$2,'execute') ok`, [rolle, fn]))[0].ok);
    console.log("PROBE5-CALLERS", JSON.stringify((await q(`select proname from pg_proc where prosrc ilike '%bestaetigung_offen(%' and proname <> 'bestaetigung_offen'`)).map((r) => r.proname)));
    let e6 = null; try { await q(`select public.bestaetigung_offen(now(), '{}'::jsonb, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb)`); } catch (e) { e6 = e.message; }
    console.log("PROBE5-6ARGS", e6);
    console.log("PROBE5-KEY", JSON.stringify((await q(`select public.namens_schluessel(E'Jon\\u00a0Doe') nbsp, public.namens_schluessel('ÖZIL Ärger') umlaut`))[0]));
  });
});
