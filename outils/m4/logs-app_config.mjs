const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const end = new Date(), start = new Date(Date.now() - 6 * 3600e3);
const sql = "select timestamp, event_message from logs where event_message like '%app_config%' order by timestamp desc limit 20";
const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: h }); const j = await r.json();
if (j.error || !j.result) { console.log(r.status, JSON.stringify(j).slice(0, 400)); process.exit(1); }
for (const x of j.result) console.log(String(x.timestamp), "|", (x.event_message||"").replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g,"<mail>").replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g,"<uuid>").slice(0,600));
