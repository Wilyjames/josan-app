// Z0 · 24.12.2026 — lire la base inventée du banc (fichier welt-….tar) : node scripts/z0-smart-v5/schau.mjs <welt.tar> "<sql>" …
import fs from "node:fs"; import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
const db = new PGlite({ extensions: { pgcrypto }, parsers: { 1082: (v) => v }, loadDataDir: new Blob([fs.readFileSync(process.argv[2])]) });
for (const s of process.argv.slice(3)) { try { console.log(JSON.stringify((await db.query(s)).rows).slice(0, 3000)); } catch (e) { console.log("FEHLER", e.message.slice(0, 200)); } }
await db.close(); process.exit(0);
