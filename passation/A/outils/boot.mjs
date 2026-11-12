const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const w = process.argv[2];
for (const f of ["konfig", "assistent-ki", "admin-accounts", "notify", "push-dispatch", "backfill"]) {
  const r = await fetch(`https://${refs[w]}.supabase.co/functions/v1/${f}`, { method: "OPTIONS", headers: { Origin: "https://josan-cockpit.de", "Access-Control-Request-Method": "POST" } });
  const t = (await r.text()).slice(0, 80).replace(/\s+/g, " ");
  console.log(w, f.padEnd(15), "OPTIONS", r.status, t);
}
