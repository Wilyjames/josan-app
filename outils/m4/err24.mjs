const { refs } = await import((process.env.REPO || process.cwd()) + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const [w = "production", hours = "24"] = process.argv.slice(2);
const end = new Date(), start = new Date(Date.now() - Number(hours) * 3600e3);
const sql = "select event_message from logs where event_message like '% | 5__ | %' or event_message like '%rror%' or event_message like '%FATAL%' or event_message like '%denied%' or event_message like '%failed%' limit 1000";
const u = `https://api.supabase.com/v1/projects/${refs[w]}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: h }); const j = await r.json();
if (j.error || !j.result) { console.log(r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
const norm = (s) => s.replace(/"(actor_username|email|actor_id|user_id|ip_address|user_agent|request_id|audit_log_id|time|created_at|timestamp|id)":"[^"]*"/g, '"$1":"…"')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, "<mail>").replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "<uuid>").replace(/\d+/g, "#");
const c = new Map();
for (const { event_message: m } of j.result) { let k = m; try { const o = JSON.parse(m); k = [o.level, o.msg, o.error, o.component, o.status].filter(Boolean).join(" | ") || m; } catch {} k = norm(k).slice(0, 180); c.set(k, (c.get(k) || 0) + 1); }
console.log(w, hours + " h :", j.result.length, "lignes d'erreur (plafond 1000)");
[...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, n]) => console.log(String(n).padStart(4), "|", k));
