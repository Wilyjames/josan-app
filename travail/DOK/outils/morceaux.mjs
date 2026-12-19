import { sql } from "/home/user/wt-cmp/scripts/v10/balayage/sql-mondes.mjs";
import { readFileSync } from "node:fs";
const body = readFileSync(process.argv[2], "utf8");
const r = await sql("production", "begin transaction read only;\n" + body + "\nrollback;");
console.log(JSON.stringify(r, null, 1));
