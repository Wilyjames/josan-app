import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../scripts/lib/migrations-bootstrap.mjs";
const MIG = path.resolve("supabase/migrations");
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
const t=Date.now();
for (const f of await migrationsReihenfolge(MIG)) {
  try { await db.exec(ohneSupabaseExtension(await readFile(path.join(MIG, f), "utf8"))); }
  catch(e){ console.error("FAIL", f, e.message); process.exit(1); }
}
console.error("migrations ok", (Date.now()-t)/1000);
const dump = await db.dumpDataDir("gzip");
await writeFile(process.argv[2], Buffer.from(await dump.arrayBuffer()));
