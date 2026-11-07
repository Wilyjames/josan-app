// RELECTURE C.aud-droits (l2r1) : 209950 — diff COMPLET du catalogue (fonctions, triggers de toutes tables,
// ACL de tables/fonctions/séquences, policies) avant/après, dans l'ordre de la prod. Seuls 2 triggers sondes admis.
import { it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
const DIR = "supabase/migrations";
const NEU = fs.readdirSync(DIR).find((f) => /_wache_sonden_lohndroits_angleichen\.sql$/.test(f));
const SONDE_ALT = "20261107192700_ln_l123_probe_lotb_angleichen.sql";
const GARDES = ["20261107152700_lohndroits_d3_kraftstoff_konto.sql", "20261107152900_lohndroits_d6_lohnabzug_monat_sperre.sql"];
const katalog = async (db) => {
  const q = async (s) => (await db.query(s)).rows.map((r) => r.k);
  return new Set([
    ...await q("select 'fn:'||p.oid::regprocedure::text||':'||md5(pg_get_functiondef(p.oid))||':'||coalesce(p.proacl::text,'') k from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind in ('f','p')"),
    ...await q("select 'tg:'||c.relname||'.'||t.tgname||':'||md5(pg_get_triggerdef(t.oid))||':'||t.tgenabled::text k from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal"),
    ...await q("select 'acl:'||c.relkind::text||':'||c.relname||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity::text k from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','S','p','m')"),
    ...await q("select 'pol:'||tablename||'.'||policyname||':'||md5(coalesce(qual,'')||coalesce(with_check,'')||cmd||roles::text) k from pg_policies where schemaname='public'"),
  ]);
};
it("209950 : seul ajout = 2 triggers probe_trg_17_lohndroits_* sur dokumente_wache_probe ; rien d'autre ne bouge", async () => {
  const PROD = new Set(JSON.parse(fs.readFileSync("supabase/baseline/manifest-produktion.json", "utf8")).migrationen);
  const alle = (await migrationsReihenfolge(DIR)).filter((f) => PROD.has(f.split("_")[0]) && f !== NEU && !GARDES.includes(f));
  const i = alle.indexOf(SONDE_ALT);
  const prod = [...alle.slice(0, i + 1), ...GARDES, ...alle.slice(i + 1)];
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of prod) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  const vor = await katalog(db);
  await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, NEU), "utf8")));
  const nach = await katalog(db);
  const weg = [...vor].filter((x) => !nach.has(x)), neu = [...nach].filter((x) => !vor.has(x));
  process.stdout.write(`\n[209950] katalog ${vor.size}→${nach.size} ; weg=${JSON.stringify(weg)} ; neu=${JSON.stringify(neu.map((x) => x.split(":").slice(0, 2).join(":")))}\n`);
  expect(weg).toEqual([]);
  expect(neu.map((x) => x.split(":")[1]).sort()).toEqual(["dokumente_wache_probe.probe_trg_17_lohndroits_kraftstoff_konto", "dokumente_wache_probe.probe_trg_17_lohndroits_lohnabzug_monat"]);
  await db.close();
}, 900000);
