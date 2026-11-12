const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const end = new Date(), start = new Date(Date.now() - 3600e3);
for (const t of ["logs", "function_logs", "edge_function_logs", "postgres", "api_logs", "pg_logs"]) {
  const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(`select count(*) as n from ${t}`)}`;
  const r = await fetch(u, { headers: h }); console.log(t, r.status, (await r.text()).slice(0, 200));
}
