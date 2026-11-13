const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const [w, hours, pat] = process.argv.slice(2);
const end = new Date(), start = new Date(end - hours * 3600e3);
const sql = `select timestamp, event_message from logs where event_message like '%${pat}%' order by timestamp desc limit 20`;
const u = `https://api.supabase.com/v1/projects/${refs[w]}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN } });
const j = await r.json();
if (!j.result) { console.log(r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
for (const x of j.result) console.log(String(x.timestamp), x.event_message.replace(/(apikey|authorization)[^|]*/gi, "").slice(0, 160));
