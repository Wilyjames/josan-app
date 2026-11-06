import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile } from "node:fs/promises";
const buf = await readFile(process.argv[2]);
const db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([buf]) });
const sql = await readFile(process.argv[3], "utf8");
const r = await db.query(sql);
for (const row of r.rows) console.log(Object.values(row).map(v=>typeof v==="object"?JSON.stringify(v):v).join(" | "));
console.error("rows:", r.rows.length); process.exit(0);
