const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const [w, s, e, pat, notpat] = process.argv.slice(2);
const sql = `select timestamp, event_message from logs where event_message like '%${pat}%'` + (notpat ? ` and event_message not like '%${notpat}%'` : "") + ` order by timestamp desc limit 40`;
const u = `https://api.supabase.com/v1/projects/${refs[w]}/analytics/endpoints/logs?iso_timestamp_start=${s}&iso_timestamp_end=${e}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN } });
const j = await r.json();
if (!j.result) { console.log(r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
console.log("n=" + j.result.length);
for (const x of j.result) console.log(String(x.timestamp), x.event_message.replace(/(apikey|authorization)[^|]*/gi, "").slice(0, 110));
