// outil d'exploration (non commité) : node _m2tmp-build.mjs fichier.sql
import fs from "node:fs";
import { basisAufbauen } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const txt = fs.readFileSync(process.argv[2], "utf8");
for (const q of txt.split(/^---$/m)) {
  if (!q.trim()) continue;
  try { const r = await db.query(q); console.log("#", q.trim().split("\n")[0].slice(0, 100), "→", r.rows.length);
    for (const row of r.rows) console.log(Object.values(row).map((v) => (v === null ? "∅" : typeof v === "object" ? JSON.stringify(v) : String(v))).join(" | ")); }
  catch (e) { console.log("ERR", e.message); }
}
