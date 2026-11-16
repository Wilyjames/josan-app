const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const end = new Date(), start = new Date(Date.now() - 0.7 * 3600e3);
const sql = "select timestamp, event_message, parsed.user_name, parsed.application_name, parsed.query from postgres_logs cross join unnest(metadata) as m cross join unnest(m.parsed) as parsed where event_message like '%app_config%' limit 10";
const sql2 = "select timestamp, substr(event_message,1,260) as msg from logs where timestamp > timestamp_sub(current_timestamp(), interval 40 minute) and event_message like '%Mobile%' and event_message like '%rest/v1%' order by timestamp desc limit 25";
for (const q of [sql2]) {
const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(q)}`;
const j = await (await fetch(u, { headers: h })).json();
if (j.error) { console.log(JSON.stringify(j.error).slice(0,300)); continue; }
for (const r of j.result) console.log(String(r.timestamp), "|", r.msg);
}
