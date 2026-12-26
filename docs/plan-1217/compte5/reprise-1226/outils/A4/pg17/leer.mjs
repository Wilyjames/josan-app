import fs from "node:fs"; import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
const W="/tmp/claude-0/s/783197278975/scratchpad/w/";
const { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } = await import(W+"scripts/lib/migrations-bootstrap.mjs");
const M=process.env.MIG||W+"supabase/migrations"; const db=new PGlite(); await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
for (const f of await migrationsReihenfolge(M)) { try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(M,f),"utf8"))); } catch(e){ console.log(f,e.message); process.exit(1); } }
console.log("ok"); await db.close();
