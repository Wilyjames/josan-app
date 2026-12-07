const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const end = new Date(), start = new Date(Date.now() - 3 * 3600e3);
const sql = "select event_message from logs where event_message like '%/functions/v1/%' limit 300";
const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: h }); const j = await r.json();
if (j.error || !j.result) { console.log(r.status, JSON.stringify(j).slice(0, 400)); process.exit(1); }
const c=new Map(); for (const x of j.result){ const k=x.event_message.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g,"<uuid>").replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g,"<mail>").replace(/https:\/\/[a-z0-9]+\.supabase\.co/,"<projet>").slice(0,110); c.set(k,(c.get(k)||0)+1);} console.log(j.result.length); for (const [k,n] of [...c].sort((a,b)=>b[1]-a[1]).slice(0,15)) console.log(n,k);
