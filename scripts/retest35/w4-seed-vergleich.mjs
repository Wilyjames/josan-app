#!/usr/bin/env node
// ============================================================
//  RETEST 3.5 · Zusatz (Koordinator, #20 issuecomment-6465638614) — NUR PGlite.
//  Zustand A = 3.4-Basis mit 20261028030000_w4_rechte_einheit.sql @ 2168e92e2 (ALT) + seed + 22
//  Zustand B = 3.4-Basis mit derselben Datei @ HEAD (NEU)                       + seed + 22
//  Gleiche Reihenfolge, einzig die w4-Datei unterscheidet sich. Verglichen: JEDE
//  Tabelle in public, Inhalt zeilenweise (ohne timestamp/timestamptz/uuid-Spalten — Zufall/Uhr;
//  im Journal event_log zusätzlich ohne Serien-id), als Multimenge,
//  plus das Katalog-Manifest. Zusätzlich: der Unterschied ALT/NEU direkt nach
//  der w4-Datei (vor den 22) — das ist das, was die 22 nachholen müssen.
//    node scripts/retest35/w4-seed-vergleich.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";
import { MANIFEST_SQL } from "../db-manifest.mjs";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const W4 = "20261028030000_w4_rechte_einheit.sql";
const BASIS = "2168e92e2";
const NEU = new Set(execSync(`git diff --name-only --diff-filter=A ${BASIS} HEAD -- supabase/migrations/`, { encoding: "utf8" })
  .split("\n").filter(Boolean).map((f) => path.basename(f)));
const alt = ohneSupabaseExtension(execSync(`git show ${BASIS}:supabase/migrations/${W4}`, { encoding: "utf8", maxBuffer: 64 << 20 }));
const datei = (f) => ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"));

async function bauen(w4Text, mitNeuen, ohne = []) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const alle = await migrationsReihenfolge(MIG);
  for (const f of alle.filter((x) => !NEU.has(x))) await db.exec(f === W4 ? w4Text : datei(f));
  await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8"));
  if (mitNeuen) for (const f of alle.filter((x) => NEU.has(x) && !ohne.some((o) => x.startsWith(o)))) await db.exec(datei(f));
  return db;
}
// Uhrzeit des Aufbaus, eingebettet in jsonb (event_log.payload.geaendert_am, divergenz_marken.tabellen_stand.am).
const ZEIT = /"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[^"]*"/g;
async function inhalt(db) {
  const tabs = (await db.query(`select c.relname n from pg_class c where c.relnamespace = 'public'::regnamespace
    and c.relkind in ('r','p') and not c.relispartition order by 1`)).rows.map((r) => r.n);
  const out = {};
  for (const n of tabs) {
    const ts = (await db.query(`select coalesce(array_agg(attname::text), '{}') a from pg_attribute where attrelid = $1::regclass
      and attnum > 0 and not attisdropped and (atttypid in ('timestamptz'::regtype, 'timestamp'::regtype, 'uuid'::regtype)
      or ($2 and attname in ('id', 'ref_id', 'idempotenz_key')))`, ["public." + n, /^event_log/.test(n)])).rows[0].a;
    out[n] = (await db.query(`select (to_jsonb(t) - $1::text[])::text z from public."${n}" t`, [ts])).rows.map((r) => r.z.replace(ZEIT, '"<ts>"')).sort();
  }
  return out;
}
async function manifest(db) {
  const m = {};
  for (const r of (await db.query(MANIFEST_SQL)).rows) m[r.s + "|" + r.k] = r.v;
  return m;
}
function vergleich(a, b) {
  const out = {};
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const A = new Set(a[n] || []), B = new Set(b[n] || []);
    const nurA = [...A].filter((z) => !B.has(z)), nurB = [...B].filter((z) => !A.has(z));
    if (nurA.length || nurB.length) out[n] = { nurAlt: nurA, nurNeu: nurB };
  }
  return out;
}

const bericht = { kopf: execSync("git rev-parse --short=9 HEAD", { encoding: "utf8" }).trim(), neueMigrationen: NEU.size };
// ① direkt nach der w4-Datei (Basis + seed, ohne die 22): was der Seed-Unterschied IST
{
  const a = await bauen(alt, false), b = await bauen(datei(W4), false);
  const d = vergleich(await inhalt(a), await inhalt(b));
  bericht.ohne22 = Object.fromEntries(Object.entries(d).map(([n, x]) => [n, { nurAlt: x.nurAlt.length, nurNeu: x.nurNeu.length }]));
  await a.close(); await b.close();
}
// ② mit den 22: muss gleich sein
{
  const a = await bauen(alt, true), b = await bauen(datei(W4), true);
  const d = vergleich(await inhalt(a), await inhalt(b));
  const ma = await manifest(a), mb = await manifest(b);
  bericht.mit22 = d;
  bericht.mit22Schema = Object.keys({ ...ma, ...mb }).filter((k) => ma[k] !== mb[k]);
  bericht.zeilen = { role_permissions: (await a.query("select count(*)::int n from public.role_permissions")).rows[0].n,
    rechte_katalog: (await a.query("select count(*)::int n from public.rechte_katalog")).rows[0].n,
    ansicht_rechte: (await a.query("select count(*)::int n from public.ansicht_rechte")).rows[0].n };
  await a.close(); await b.close();
}
// ③ die 22 OHNE 180300 und 180900: bleibt der Seed-Unterschied stehen, holen genau diese zwei ihn nach.
{
  const ohne = ["20261029180300", "20261029180900"];
  const a = await bauen(alt, true, ohne), b = await bauen(datei(W4), true, ohne);
  const d = vergleich(await inhalt(a), await inhalt(b));
  bericht.mit20OhneDie2 = Object.fromEntries(Object.entries(d).map(([n, x]) => [n, { nurAlt: x.nurAlt.length, nurNeu: x.nurNeu.length }]));
  await a.close(); await b.close();
}
const aus = path.join(ROOT, "docs", "AUTOPILOT", "RETEST35", "w4-seed-vergleich.json");
fs.writeFileSync(aus, JSON.stringify(bericht, null, 1) + "\n");
console.log("ohne die 22 (Seed-Unterschied):", JSON.stringify(bericht.ohne22));
console.log("mit den 22: Tabellen mit Abweichung", Object.keys(bericht.mit22).length, JSON.stringify(Object.fromEntries(Object.entries(bericht.mit22).map(([n, x]) => [n, [x.nurAlt.length, x.nurNeu.length]]))),
  "· Schema", bericht.mit22Schema.length, "· Zeilen", JSON.stringify(bericht.zeilen));
console.log("die 22 ohne 180300/180900:", JSON.stringify(bericht.mit20OhneDie2));
process.exit(Object.keys(bericht.mit22).length || bericht.mit22Schema.length ? 1 : 0);
