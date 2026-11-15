const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const ref = refs[process.argv[2] || "production"];
for (const p of [`/v1/projects/${ref}`, `/v1/projects/${ref}/config/disk`, `/v1/projects/${ref}/config/disk/util`, `/v1/projects/${ref}/config/disk/autoscale`, `/v1/projects/${ref}/billing/addons`]) {
  const r = await fetch("https://api.supabase.com" + p, { headers: h }); const t = await r.text();
  console.log(p.replace(ref, "<ref>"), r.status, t.replace(/"(email|name)":"[^"]*"/g, '"$1":"…"').slice(0, 700));
}
