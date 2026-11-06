// SONDE T3 jetable — rejeu : quelles définitions changent. DONNÉES INVENTÉES.
import { it } from "vitest";
import fs from "node:fs";
import { basisAufbauen, DF_ALLE } from "./_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
it("rejeu", async () => {
  const db = await basisAufbauen({});
  const q = async (t) => (await db.query(t)).rows;
  const snap = async () => Object.fromEntries([
    ...(await q(`select p.oid::regprocedure::text k, md5(pg_get_functiondef(p.oid)) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname='public' and p.prokind='f'`)).map((r) => ["f:" + r.k, r.h]),
    ...(await q(`select tablename||'.'||policyname k, md5(coalesce(qual,'')||coalesce(with_check,'')||cmd||array_to_string(roles,',')) h from pg_policies where schemaname='public'`)).map((r) => ["p:" + r.k, r.h]),
    ...(await q(`select 'g:'||oid::regprocedure::text k, md5(coalesce(array_to_string(proacl,','),'')) h from pg_proc where pronamespace='public'::regnamespace`)).map((r) => [r.k, r.h])]);
  const a = await snap(); const fehler = []; const snaps = [];
  for (let i = 0; i < 2; i++) { for (const f of DF_ALLE) { try { await spielen(db, f); } catch (e) { fehler.push(f + ": " + e.message.slice(0, 200)); } } snaps.push(await snap()); }
  const diff = (x, y) => [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((k) => x[k] !== y[k]);
  const d1 = diff(a, snaps[0]), d2 = diff(snaps[0], snaps[1]);
  const defs = {};
  for (const k of d1.filter((k) => k.startsWith("p:"))) defs[k] = await q(`select qual from pg_policies where tablename||'.'||policyname = '${k.slice(2)}'`);
  fs.writeFileSync("/tmp/claude-0/-home-user-josan-app/924d47fe-9cef-56dd-8315-ab7e5fe27af1/scratchpad/rejeu-t3.json", JSON.stringify({ fehler, d1, d2, defs }, null, 1));
  await db.close();
}, 1800000);
