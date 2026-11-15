const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const [s] = process.argv.slice(2); const start = new Date(s), end = new Date();
const sql = "select timestamp, event_message from logs where event_message like '%plan_woche_schreiben_zeile%' order by timestamp asc limit 500";
const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: h }); const j = await r.json(); const rows = j.result || [];
console.log(r.status, "lignes", rows.length);
for (const x of rows) console.log(typeof x.timestamp==="number"?new Date(x.timestamp/1000).toISOString():x.timestamp, (x.event_message||"").slice(0,40));
