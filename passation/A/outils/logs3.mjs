const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const [w = "production", hours = "1", sql = "select * from logs limit 1"] = process.argv.slice(2);
const end = new Date(), start = new Date(Date.now() - Number(hours) * 3600e3);
const u = `https://api.supabase.com/v1/projects/${refs[w]}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const r = await fetch(u, { headers: h }); console.log(r.status, (await r.text()).slice(0, 2500));
