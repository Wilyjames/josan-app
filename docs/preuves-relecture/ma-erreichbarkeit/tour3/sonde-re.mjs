import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
console.log((await db.query("select version() v")).rows[0].v);
const RE = String.raw`(?<!\\)((?:\\\\)*)\\u0000`;
const cas = {
  "vrai NUL (JS \\u0000)": JSON.stringify({ g: "x\u0000y" }),
  "barre litterale + u0000 (\\\\u0000)": JSON.stringify({ g: "C:\\u0000" }),
  "barre echappee + vrai NUL (\\\\\\u0000)": JSON.stringify({ g: "a\\\u0000" }),
  "2 barres litterales + u0000 (4 barres)": JSON.stringify({ g: "\\\\u0000" }),
  "2 barres litterales + NUL (5 barres)": JSON.stringify({ g: "\\\\\u0000" }),
  "3 barres litterales + u0000 (6 barres)": JSON.stringify({ g: "\\\\\\u0000" }),
  "NUL en tete de chaine": "\"\\u0000\"",
  "NUL NUL colles": JSON.stringify({ g: "\u0000\u0000" }),
  "NUL dans une cle": JSON.stringify({ ["k\u0000"]: 1 }),
  "barre lit + NUL + u0000 lit": JSON.stringify({ g: "\\\u0000\\u0000" }),
  "\\\\u0000 suivi de hex": JSON.stringify({ g: "\\u00001" }),
};
for (const [nom, txt] of Object.entries(cas)) {
  const r = await db.query(`select regexp_replace($1, $2, '\\1', 'g') t`, [txt, RE]);
  const out = r.rows[0].t;
  let cast;
  try { cast = (await db.query(`select ($1::text)::jsonb j`, [out])).rows[0].j; cast = JSON.stringify(cast); } catch (e) { cast = "ERREUR " + e.message; }
  const attendu = JSON.stringify(JSON.parse(txt, (k, v) => typeof v === "string" ? v.replace(/\u0000/g, "") : v)).replace(/\u0000/g, "");
  console.log(nom.padEnd(42), "| in", txt, "| out", out, "| jsonb", cast, cast === attendu || (cast && !cast.startsWith("ERREUR")) ? "" : "<<<");
}
// la forme EXACTE de la migration (littéral SQL)
const sqlLit = (await db.query(String.raw`select regexp_replace('{"g":"C:\\u0000","h":"x\u0000"}', '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') t`)).rows[0].t;
console.log("litteral migration:", sqlLit, (await db.query("select $1::jsonb j",[sqlLit])).rows[0].j);
await db.close();
