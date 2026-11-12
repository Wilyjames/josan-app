const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const end = new Date(), start = new Date(Date.now() - 24 * 3600e3);
const sql = "select event_message from logs limit 1000";
const u = `https://api.supabase.com/v1/projects/${refs.production}/analytics/endpoints/logs?iso_timestamp_start=${start.toISOString()}&iso_timestamp_end=${end.toISOString()}&sql=${encodeURIComponent(sql)}`;
const j = await (await fetch(u, { headers: h })).json();
if (!j.result) { console.log(JSON.stringify(j).slice(0, 300)); process.exit(1); }
const c = new Map();
for (const { event_message: m } of j.result) {
  let k; try { const o = JSON.parse(m); k = "json:" + Object.keys(o).slice(0, 4).join(",") + " level=" + (o.level || o.severity || "-"); } catch { k = "texte:" + m.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, "<m>").replace(/[0-9a-f-]{36}/g, "<u>").replace(/\d+/g, "#").slice(0, 50); }
  c.set(k, (c.get(k) || 0) + 1);
}
console.log("échantillon", j.result.length);
[...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).forEach(([k, n]) => console.log(String(n).padStart(4), k));
