import fs from "node:fs";
const { sql } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const [monde, ...files] = process.argv.slice(2);
for (const f of files) {
  const txt = fs.readFileSync(f, "utf8").split("\n").filter(l => !/^\s*--/.test(l)).join("\n");
  const stmts = txt.split(/;\s*\n/).map(s => s.trim()).filter(s => /^select\b|^with\b/i.test(s));
  console.log(`##### ${monde} ${f.split("/").pop()} (${stmts.length} requêtes)`);
  let i = 0;
  for (const s of stmts) {
    i++;
    try { const r = await sql(monde, s, { fristMs: 30000 }); console.log(`-- [${i}]`, JSON.stringify(r).slice(0, 1500)); }
    catch (e) { console.log(`-- [${i}] ERREUR`, String(e.message || e).slice(0, 300)); }
  }
}
