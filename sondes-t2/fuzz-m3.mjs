import { readFileSync } from "node:fs";
const { PGlite } = await import(process.argv[2] + "/node_modules/@electric-sql/pglite/dist/index.js");
const root = process.argv[2];
const { clean } = await import(root + "/src/lib/format.js");
const { r7NameNorm } = await import(root + "/src/lib/reparatur/r7IstMaId.js");
const sql = readFileSync(root + "/docs/IST-MAID/r7-comptage-ist-maid-sur.sql", "utf8");
const KL = sql.match(/'\[[^\]]*\]\+'/)[0];
const db = new PGlite();
const enc = (await db.query("show server_encoding")).rows[0].server_encoding;
const ESP = ["\t","\n","\v","\f","\r"," "," "," ",..."           "," "," "," "," ","　","﻿"];
const NON = ["\u0085","᠎","​","‌","‍","⁠","­","-","_","."];
const LET = ["a","B","é","Ö","ß","Anna","Carl","x"];
let seed = 20261106; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const pick = (a) => a[rnd(a.length)];
const cases = [];
for (const e of ESP) cases.push(e, e + "Anna" + e, "An" + e + e + "na", e + e);
for (const e of NON) cases.push(e + "Anna" + e);
for (let i = 0; i < 3000; i++) { let s = ""; const L = rnd(9); for (let j = 0; j < L; j++) { const r = rnd(10); s += r < 5 ? pick(ESP) : r < 7 ? pick(NON) : pick(LET); } cases.push(s); }
let diffClean = 0, diffLower = 0, ex = [];
for (let i = 0; i < cases.length; i += 500) {
  const lot = cases.slice(i, i + 500);
  const r = await db.query(`select x, regexp_replace(regexp_replace(coalesce(x,''), ${KL}, ' ', 'g'), '^ | $', '', 'g') as c,
     lower(regexp_replace(regexp_replace(coalesce(x,''), ${KL}, ' ', 'g'), '^ | $', '', 'g')) as l
     from unnest($1::text[]) with ordinality t(x, n) order by n`, [lot]);
  r.rows.forEach((row, j) => {
    const s = lot[j];
    if (row.c !== clean(s)) { diffClean++; if (ex.length < 5) ex.push(["clean", JSON.stringify(s), JSON.stringify(row.c), JSON.stringify(clean(s))]); }
    if (row.l !== r7NameNorm(s)) { diffLower++; if (ex.length < 8) ex.push(["lower", JSON.stringify(s), JSON.stringify(row.l), JSON.stringify(r7NameNorm(s))]); }
  });
}
console.log(JSON.stringify({ enc, n: cases.length, diffClean, diffLower, ex }));
// témoin : l'ancienne règle btrim diverge
const t = await db.query("select btrim(E'\\tAnna\\u00a0') as b"); console.log("temoin btrim:", JSON.stringify(t.rows[0].b), "clean:", JSON.stringify(clean("\tAnna ")));
process.exit(diffClean ? 1 : 0);
