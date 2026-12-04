import fs from "node:fs";
const ev = JSON.parse(fs.readFileSync(process.env.P + "/spur.json", "utf8"));
// main renderer thread = thread with most RunTask / FunctionCall
const cnt = new Map(); for (const e of ev) if (e.name === "FunctionCall") cnt.set(`${e.pid}:${e.tid}`, (cnt.get(`${e.pid}:${e.tid}`) || 0) + 1);
const main = [...cnt].sort((a, b) => b[1] - a[1])[0][0];
const m = ev.filter((e) => `${e.pid}:${e.tid}` === main && e.ph === "X");
const klick = ev.find((e) => e.name === "TimeStamp" && e.args && e.args.data && e.args.data.message === "KLICK");
const t0 = klick ? klick.ts : m[0].ts;
const tasks = m.filter((e) => e.name === "RunTask" || e.name === "ThreadControllerImpl::RunTask").sort((a, b) => a.ts - b.ts);
// list idle gaps between tasks > 0 and tasks > 15 ms with their main children
const kinder = (t) => { const c = new Map(); for (const e of m) if (e !== t && e.ts >= t.ts && e.ts + (e.dur || 0) <= t.ts + t.dur && e.dur > 2000 && e.name !== "RunTask") c.set(e.name, Math.max(c.get(e.name) || 0, e.dur)); return [...c].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, d]) => `${k}:${(d / 1000).toFixed(0)}`).join(" "); };
const vonBis = (process.env.FENSTER || "0,400").split(",").map(Number);
let last = null;
for (const t of tasks) {
  const rel = (t.ts - t0) / 1000;
  if (rel < vonBis[0] || rel > vonBis[1]) continue;
  if (t.dur > +(process.env.MIN || 8) * 1000) console.log(`${rel.toFixed(0)} +${(t.dur / 1000).toFixed(0)} gap_before=${last === null ? "-" : ((t.ts - last) / 1000).toFixed(0)}  ${kinder(t)}`);
  last = t.ts + t.dur;
}
