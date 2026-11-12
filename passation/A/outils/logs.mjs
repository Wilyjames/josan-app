const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const w = process.argv[2] || "production";
const end = new Date(), start = new Date(Date.now() - 24 * 3600e3);
const q = async (sql) => {
  const u = `https://api.supabase.com/v1/projects/${refs[w]}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
  const r = await fetch(u, { headers: h }); const t = await r.text();
  try { const j = JSON.parse(t); return j.result || j; } catch { return r.status + " " + t.slice(0, 200); }
};
console.log("== edge 5xx par fonction (24 h)");
console.log(JSON.stringify(await q(`select m.function_id as f, r.status_code as code, count(*) as n from function_edge_logs cross join unnest(metadata) as m cross join unnest(m.response) as r where r.status_code >= 500 group by f, code order by n desc limit 20`)));
console.log("== postgres ERROR/FATAL (24 h)");
console.log(JSON.stringify(await q(`select p.error_severity as sev, p.sql_state_code as code, count(*) as n from postgres_logs cross join unnest(metadata) as m cross join unnest(m.parsed) as p where p.error_severity in ('ERROR','FATAL','PANIC') group by sev, code order by n desc limit 20`)));
console.log("== api 5xx (24 h)");
console.log(JSON.stringify(await q(`select r.status_code as code, count(*) as n from edge_logs cross join unnest(metadata) as m cross join unnest(m.response) as r where r.status_code >= 500 group by code order by n desc limit 10`)));
