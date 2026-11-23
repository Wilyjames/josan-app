const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const [w="production", mins="30"] = process.argv.slice(2);
const end = new Date(), start = new Date(Date.now() - Number(mins) * 60e3);
const sql = "select toStartOfMinute(timestamp) as m, count(*) as n, sum(case when event_message like '%/rest/v1/notifications%' then 1 else 0 end) as notif, sum(case when event_message like '%/rest/v1/%' then 1 else 0 end) as rest from logs group by m order by m";
const u = `https://api.supabase.com/v1/projects/${refs[w]}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN } }); const j = await r.json();
if (j.error || !j.result) { console.log(r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
for (const x of j.result) console.log(String(x.m).slice(11,16)||x.m, x.n, x.rest, x.notif);
