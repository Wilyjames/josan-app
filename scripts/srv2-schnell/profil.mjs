// SRV2-SCHNELL — où part le temps : pg_stat_user_functions (self_time) autour d'un appel.  --monde <tar> --q "<sql>" [--konto chefin] [--n 5] [--sql a.sql]
import fs from "node:fs";
import { mondeLaden } from "./monde.mjs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const db = await mondeLaden(arg("monde")); const N = Number(arg("n", 5));
for (const f of String(arg("sql", "")).split(",").filter(Boolean)) await db.exec(fs.readFileSync(f, "utf8"));
await db.exec("set track_functions = 'all'");
await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === arg("konto", "chefin")).id, role: "authenticated" })]);
for (const sql of arg("q").split(";;")) {
  await db.exec("reset role; select pg_stat_reset(); set role authenticated");
  const t = []; for (let i = 0; i <= N; i++) { const a = performance.now(); await db.query(sql); t.push(performance.now() - a); }
  await db.exec("reset role; select pg_stat_force_next_flush()");
  console.log("\n==", sql.slice(0, 110), "| kalt", t[0].toFixed(0), "med", t.slice(1).sort((a, b) => a - b)[N >> 1].toFixed(1));
  for (const r of (await db.query("select funcname, calls, total_time, self_time from pg_stat_user_functions order by self_time desc limit " + arg("top", 14))).rows)
    console.log("  ", r.funcname.padEnd(44), String(Math.round(Number(r.calls) / (N + 1))).padStart(6), "x  self", (r.self_time / (N + 1)).toFixed(2).padStart(8), " total", (r.total_time / (N + 1)).toFixed(2).padStart(8));
}
process.exit(0);
