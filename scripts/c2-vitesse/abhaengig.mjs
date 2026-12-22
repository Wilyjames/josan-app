// C2-VITESSE — fermeture des dépendances d'une fonction (fonctions appelées, tables lues, horloge, aléa) dans le monde PGlite.
//   node scripts/c2-vitesse/abhaengig.mjs fn1,fn2   → JSON { funktionen, tabellen, zeit, volatil }
import { weltBauen } from "../r33/boot-bank/welt.mjs";
const start = process.argv[2].split(",");
const { db } = await weltBauen({ log: () => {} });
const alleFn = new Set((await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'")).rows.map((r) => r.proname));
const alleTab = new Set((await db.query("select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind in ('r','v','m','p')")).rows.map((r) => r.relname));
const gesehen = new Set(), tab = new Set(), zeit = new Set(), dyn = new Set(), vol = [];
const offen = [...start];
while (offen.length) {
  const f = offen.pop(); if (gesehen.has(f)) continue; gesehen.add(f);
  const r = (await db.query("select p.prosrc, p.provolatile from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [f])).rows;
  for (const { prosrc, provolatile } of r) {
    const src = prosrc.replace(/--[^\n]*/g, "");
    if (provolatile === "v") vol.push(f);
    for (const m of src.matchAll(/public\.([a-z0-9_]+)/g)) { if (alleFn.has(m[1])) offen.push(m[1]); if (alleTab.has(m[1])) tab.add(m[1]); }
    if (/\b(now|current_date|current_timestamp|statement_timestamp|clock_timestamp|localtimestamp|transaction_timestamp)\b/i.test(src)) zeit.add(f);
    if (/\bexecute\b/i.test(src)) dyn.add(f);
    if (/\b(current_setting|auth\.uid|auth\.jwt|request\.jwt)/i.test(src)) zeit.add(f + "(session)");
  }
}
console.log(JSON.stringify({ funktionen: [...gesehen].sort(), tabellen: [...tab].sort(), zeit: [...zeit].sort(), execute: [...dyn].sort(), volatil: vol.sort() }, null, 1));
process.exit(0);
