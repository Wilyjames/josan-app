const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const end = new Date(), start = new Date(Date.now() - 24 * 3600e3);
const sql = "select timestamp, event_message from logs where event_message like 'permission denied%' limit 1000";
const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const j = await (await fetch(u, { headers: h })).json();
if (!j.result) { console.log(JSON.stringify(j).slice(0, 300)); process.exit(1); }
const c = new Map();
for (const { timestamp: t, event_message: m } of j.result) {
  const hh = new Date(typeof t === 'number' ? t / 1000 : t).toISOString().slice(11, 16);
  let k = m.slice(0, 70);
  k = k + " @" + hh; c.set(k, (c.get(k) || 0) + 1);
}
[...c.entries()].sort().forEach(([k, n]) => console.log(String(n).padStart(4), k));
