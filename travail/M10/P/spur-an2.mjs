import fs from "node:fs";
const ev = JSON.parse(fs.readFileSync(process.env.P + "/spur.json", "utf8"));
const cnt = new Map(); for (const e of ev) if (e.name === "FunctionCall") cnt.set(`${e.pid}:${e.tid}`, (cnt.get(`${e.pid}:${e.tid}`) || 0) + 1);
const main = [...cnt].sort((a, b) => b[1] - a[1])[0][0];
const m = ev.filter((e) => `${e.pid}:${e.tid}` === main && e.ph === "X");
const klick = ev.find((e) => e.name === "TimeStamp" && e.args && e.args.data && e.args.data.message === "KLICK");
const t0 = klick.ts;
const tasks = m.filter((e) => e.name === "RunTask").sort((a, b) => a.ts - b.ts);
const [a, b] = process.env.FENSTER.split(",").map(Number);
for (const t of tasks) {
  const rel = (t.ts - t0) / 1000; if (rel < a || rel > b) continue;
  const c = m.filter((e) => e !== t && e.name !== "RunTask" && e.ts >= t.ts && e.ts + (e.dur || 0) <= t.ts + t.dur && (e.dur || 0) > 300);
  const top = [...new Set(c.map((e) => e.name))].slice(0, 5).join(",");
  const tf = c.find((e) => e.name === "TimerFire"); const fc = c.find((e) => e.name === "FunctionCall" && e.args && e.args.data);
  console.log(`${rel.toFixed(1)} +${(t.dur / 1000).toFixed(1)} ${top} ${fc ? (fc.args.data.functionName || "") + "@" + (fc.args.data.url || "").split("/").pop() + ":" + fc.args.data.lineNumber : ""}`);
}
