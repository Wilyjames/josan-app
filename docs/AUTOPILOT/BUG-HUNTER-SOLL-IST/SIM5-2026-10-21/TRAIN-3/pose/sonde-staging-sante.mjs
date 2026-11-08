// LECTURE SEULE : sante du projet STAGING (et sante publique de la production, sans SQL) : services, latence auth/rest, activite SQL, charge.
import { execFileSync } from "node:child_process";
import path from "node:path";
const repo = "C:/Users/wilfr/josan-app/.claude/worktrees/lauf4-m6-deckung-rot-90ffa2";
const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")], { encoding: "utf8", timeout: 60000, windowsHide: true }).trim();
if (!token.startsWith("sbp_")) throw new Error("jeton indisponible");
const H = { Authorization: `Bearer ${token}` };
const refs = { staging: "sbiwnyrmfroabvnbjslj", produktion: "uvtruhrykxkvjutbzkup" };
async function chrono(label, fn) { const t = Date.now(); try { const r = await fn(); console.log(`${label}: ${r} (${Date.now() - t} ms)`); } catch (e) { console.log(`${label}: ERREUR ${String(e.message || e).slice(0, 120)} (${Date.now() - t} ms)`); } }
for (const [monde, ref] of Object.entries(refs)) {
  console.log(`\n=== ${monde} (${ref}) ===`);
  await chrono("health services", async () => { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/health?services=auth,rest,db,realtime,storage`, { headers: H, signal: AbortSignal.timeout(20000) }); return `${r.status} ${(await r.text()).slice(0, 400)}`; });
  await chrono("projet (status, compute)", async () => { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}`, { headers: H, signal: AbortSignal.timeout(20000) }); const j = await r.json(); return JSON.stringify({ status: j.status, region: j.region, infra: j.infra_compute_size || j.compute_size || null }); });
  await chrono("GET /auth/v1/health (public)", async () => { const r = await fetch(`https://${ref}.supabase.co/auth/v1/health`, { signal: AbortSignal.timeout(15000) }); return `${r.status} ${(await r.text()).slice(0, 120)}`; });
  await chrono("GET /rest/v1/ sans cle (public, 401 attendu)", async () => { const r = await fetch(`https://${ref}.supabase.co/rest/v1/`, { signal: AbortSignal.timeout(15000) }); return `${r.status}`; });
  if (monde !== "staging") continue;
  async function sql(query) { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ query }), signal: AbortSignal.timeout(30000) }); const b = await r.text(); if (!r.ok) throw new Error(`SQL ${r.status}: ${b.slice(0, 160)}`); return JSON.parse(b); }
  await chrono("pg_stat_activity par etat", async () => JSON.stringify(await sql("select state, wait_event_type, count(*) n from pg_stat_activity where backend_type='client backend' group by 1,2 order by 3 desc")));
  await chrono("requetes > 5 s", async () => JSON.stringify(await sql("select pid, usename, state, extract(epoch from now()-query_start)::int s, left(query,90) q from pg_stat_activity where state<>'idle' and now()-query_start > interval '5 seconds' order by 4 desc limit 8")));
  await chrono("verrous en attente", async () => JSON.stringify(await sql("select count(*) n from pg_locks where not granted")));
  const a = (await sql("select xact_commit, xact_rollback, extract(epoch from now()) t from pg_stat_database where datname='postgres'"))[0];
  await new Promise((r) => setTimeout(r, 5000));
  const b = (await sql("select xact_commit, xact_rollback, extract(epoch from now()) t from pg_stat_database where datname='postgres'"))[0];
  const dt = b.t - a.t; console.log(`tx/s sur ${dt.toFixed(1)} s : commit ${((b.xact_commit - a.xact_commit) / dt).toFixed(1)} rollback ${((b.xact_rollback - a.xact_rollback) / dt).toFixed(1)}`);
  await chrono("taille db / connexions max", async () => JSON.stringify(await sql("select pg_size_pretty(pg_database_size('postgres')) taille, current_setting('max_connections') max_conn, (select count(*) from pg_stat_activity) conn")));
}
