import fs from "node:fs"; import path from "node:path";
const wt = process.argv[2], out = process.argv[3], ohne = process.argv[4] || "";
const { SUPABASE_DEKOR, ohneSupabaseExtension, VORHER } = await import(path.join(wt, "scripts/lib/migrations-bootstrap.mjs"));
const MIG = path.join(wt, "supabase/migrations");
const liste = fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort()
  .filter(f => !Object.values(VORHER).includes(f)).flatMap(f => VORHER[f] ? [VORHER[f], f] : [f]);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "000_decor.sql"), "create extension if not exists pgcrypto;\n" + SUPABASE_DEKOR);
let i = 1;
for (const f of liste) { if (ohne && f.startsWith(ohne)) continue;
  fs.writeFileSync(path.join(out, String(i++).padStart(4, "0") + "_" + f), ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
fs.writeFileSync(path.join(out, "9998_seed.sql"), fs.readFileSync(path.join(wt, "supabase/seed.sql"), "utf8"));
fs.writeFileSync(path.join(out, "9999_rechte.sql"), "grant usage on schema public to authenticated, anon;\ngrant select, insert, update, delete on all tables in schema public to authenticated;\n");
console.log(i - 1, "migrations");
