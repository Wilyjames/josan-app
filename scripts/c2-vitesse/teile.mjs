// C2-VITESSE — temps de morceaux SQL dans le monde de banc (données INVENTÉES). node teile.mjs --cles f --q "sql1" --q "sql2" ; --def name1,name2 : écrit les définitions
import fs from "node:fs";
import { weltBauen, KONTEN } from "../r33/boot-bank/welt.mjs";
import { weltGross } from "./gross.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const QS = process.argv.flatMap((a, i) => a === "--q" ? [process.argv[i + 1]] : []);
const { db } = await weltBauen({ log: () => {} });
const cles = fs.readFileSync(arg("cles"), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
for (const k of cles) rf[k] = "an";
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(rf)]);
if (Number(arg("gross", 0))) console.error("[gross] " + JSON.stringify(await weltGross(db, Number(arg("gross")))));
for (const n of String(arg("def", "")).split(",").filter(Boolean)) {
  const r = await db.query(`select p.oid::regprocedure::text sig, pg_get_functiondef(p.oid) d from pg_proc p where p.proname=$1`, [n]);
  for (const x of r.rows) console.log("----- " + x.sig + "\n" + x.d);
}
const konto = KONTEN.find((k) => k.drole === arg("konto", "chefin"));
await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.id, role: "authenticated" })]);
for (const q of QS) {
  const t = [];
  let out = "";
  for (let i = 0; i < 4; i++) { const t0 = performance.now(); try { const r = await db.query(q); out = JSON.stringify(r.rows).slice(0, Number(process.env.OUTMAX || 300)); } catch (e) { out = "ERR " + e.message.slice(0, 200); } if (i) t.push(performance.now() - t0); }
  t.sort((a, b) => a - b);
  console.log(`${t[1].toFixed(1)} ms  ${q.slice(0, 140)}\n      → ${out}`);
}
process.exit(0);
