// SRV3-GRUND — chaque tâche de cron, dans un vrai PostgreSQL local : durée et octets de WAL, trois passages (le 3e = à vide).
//   PG_MODUL=… node scripts/srv3-grund/takte.mjs --db <base jetable> [--nur regex]
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: arg("db", "monde") }); await c.connect();
await c.query("set statement_timeout = '20s'");
const nur = new RegExp(arg("nur", ".")); const out = [];
for (const j of (await c.query("select jobname, schedule, command, active from cron.job order by jobname")).rows) {
  if (!nur.test(j.jobname)) continue; const z = [];
  for (let i = 0; i < 3; i++) {
    const l = (await c.query("select pg_current_wal_insert_lsn() l")).rows[0].l; const a = performance.now(); let f = "";
    try { await c.query(j.command); } catch (e) { f = " ! " + e.message.slice(0, 70); }
    const ms = performance.now() - a; const w = Number((await c.query("select pg_wal_lsn_diff(pg_current_wal_insert_lsn(), $1) w", [l])).rows[0].w);
    z.push(`${ms.toFixed(0).padStart(6)} ms ${(w / 1024).toFixed(0).padStart(6)} Ko${f}`);
  }
  out.push([Number(z[2].trim().split(" ")[0]), `${j.active ? " " : "x"} ${j.jobname.padEnd(40)} ${j.schedule.padEnd(15)} ${z.join(" | ")}`]);
}
out.sort((a, b) => b[0] - a[0]); for (const o of out) console.log(o[1]);
await c.end();
