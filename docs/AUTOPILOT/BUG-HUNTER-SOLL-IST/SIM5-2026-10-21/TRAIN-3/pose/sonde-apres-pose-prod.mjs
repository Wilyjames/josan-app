// LECTURE SEULE apres la pose : le build servi par les DEUX mondes = le build local ? sante, charge et annulations en production.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
const repo = "C:/Users/wilfr/josan-app/.claude/worktrees/lauf4-m6-deckung-rot-90ffa2";
const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")], { encoding: "utf8", timeout: 60000, windowsHide: true }).trim();
const ATTENDU = { nom: "index-B41FnQFB.js", octets: 2055877, md5: "dcce6db9060e" };
for (const [monde, base] of [["staging", "https://josan-app-staging.josan-cockpit.workers.dev"], ["production", "https://josan-cockpit.de"]]) {
  try {
    const h = await fetch(`${base}/?x=${Date.now()}`, { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(30000) });
    const html = await h.text(); const m = html.match(/assets\/(index-[A-Za-z0-9_-]+\.js)/);
    const j = await fetch(`${base}/assets/${m[1]}`, { signal: AbortSignal.timeout(60000) }); const buf = Buffer.from(await j.arrayBuffer());
    const md5 = createHash("md5").update(buf).digest("hex").slice(0, 12);
    const ok = m[1] === ATTENDU.nom && buf.length === ATTENDU.octets && md5 === ATTENDU.md5;
    console.log(`${monde} : index.html ${h.status} → ${m[1]}, ${buf.length} octets, md5 ${md5} : ${ok ? "CONFORME au build local (tete de pose)" : "DIFFERENT du build local !"}`);
  } catch (e) { console.log(`${monde} : ERREUR ${String(e.message).slice(0, 100)}`); }
}
const ref = "uvtruhrykxkvjutbzkup";
async function sql(q) { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: q }), signal: AbortSignal.timeout(60000) }); const b = await r.text(); if (!r.ok) throw new Error(b.slice(0, 160)); return JSON.parse(b); }
try {
  const h = await fetch(`https://api.supabase.com/v1/projects/${ref}/health?services=auth,rest,db,realtime`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
  console.log("production sante :", (await h.json()).map((s) => `${s.name}:${s.status}`).join(" "));
  const a = (await sql("select xact_commit, xact_rollback, extract(epoch from now()) t from pg_stat_database where datname='postgres'"))[0];
  await new Promise((r) => setTimeout(r, 10000));
  const b = (await sql("select xact_commit, xact_rollback, extract(epoch from now()) t from pg_stat_database where datname='postgres'"))[0];
  const dt = b.t - a.t; console.log(`production tx/s sur ${dt.toFixed(0)} s : commit ${((b.xact_commit - a.xact_commit) / dt).toFixed(1)}, rollback ${((b.xact_rollback - a.xact_rollback) / dt).toFixed(1)}`);
  console.log("production migration 130000 :", JSON.stringify(await sql("select (select count(*) from pg_indexes where indexname='mitarbeiter_namens_schluessel_idx') idx, (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('plan_woche_lesen','plan_woche_schreiben') and p.prosrc like '%cpu_2210%') fn_cpu2210")));
  console.log("production connexions / requetes longues :", JSON.stringify(await sql("select (select count(*) from pg_stat_activity) conn, (select count(*) from pg_stat_activity where state='active' and now()-query_start > interval '5 seconds' and query not like 'START_REPLICATION%') longues")));
} catch (e) { console.log("production sondes : ERREUR", String(e.message).slice(0, 120)); }
