// Lecture seule : sonde wbfs (M9), une requête à la fois. usage : node sonde.mjs <monde> <fichier.sql>
import fs from "node:fs";
const { sql } = await import("/home/user/wt-dg-t19/scripts/v10/balayage/sql-mondes.mjs");
const [m, f] = process.argv.slice(2);
if (m !== "staging" && m !== "production") process.exit(2);
const q = fs.readFileSync(f, "utf8").replace(/;\s*$/, "");
const r = await sql(m, `begin transaction read only; ${q}; rollback;`, { fristMs: 60000 });
console.log(JSON.stringify(r));
