// PRODUCTION, train 2 (mot de pose de le propriétaire donne d'avance, §0 bis 22.10 22 h 43) : pose 20261022130000
// (plan_woche_lesen/schreiben en une requete + index mitarbeiter_namens_schluessel_idx), lue DANS L'ARBRE DE POSE (tete cc61e6dc6).
// La migration porte ses propres auto-controles (elle leve si elle n'est pas celle du fichier).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
const repo = "C:/Users/wilfr/josan-app/.claude/worktrees/lauf4-m6-deckung-rot-90ffa2";
const arbre = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";
const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")], { encoding: "utf8", timeout: 60000, windowsHide: true }).trim();
if (!token.startsWith("sbp_")) throw new Error("jeton indisponible");
const tete = execFileSync("git", ["-C", arbre, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
if (tete !== "cc61e6dc6") throw new Error(`arbre de pose sur ${tete}, attendu cc61e6dc6 : rien n'est pose`);
const ref = "uvtruhrykxkvjutbzkup"; // PRODUCTION
async function sql(query) {
  let fehler;
  for (let i = 1; i <= 4; i++) {
    try {
      const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query }), signal: AbortSignal.timeout(120000) });
      const b = await r.text();
      if (!r.ok) throw new Error(`SQL ${r.status}: ${b.slice(0, 300)}`);
      return b ? JSON.parse(b) : null;
    } catch (e) { fehler = e; console.log(`  essai ${i}/4 echoue (${String(e.message).slice(0, 90)}), reprise dans 10 s...`); await new Promise((r) => setTimeout(r, 10000)); }
  }
  throw fehler;
}
const ETAT = "select (select count(*) from pg_indexes where indexname='mitarbeiter_namens_schluessel_idx') idx, (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('plan_woche_lesen','plan_woche_schreiben') and p.prosrc like '%cpu_2210%') fn_cpu2210, (select count(*) from supabase_migrations.schema_migrations where version='20261022130000') registre";
const TEMPS = "select left(query,40) fn, calls, round(mean_exec_time::numeric,0) ms_moy from pg_stat_statements where query ilike '%plan_woche_lesen%' or query ilike '%plan_woche_schreiben%' order by calls desc limit 4";
console.log("PRODUCTION AVANT :", JSON.stringify(await sql(ETAT)), JSON.stringify(await sql(TEMPS)));
const mig = readFileSync(path.join(arbre, "supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql"), "utf8");
if (!mig.includes("cpu_2210_eine_abfrage")) throw new Error("migration lue incomplete");
await sql(mig);
console.log("MIGRATION 20261022130000 POSEE EN PRODUCTION (ses auto-controles n'ont pas leve).");
await sql("insert into supabase_migrations.schema_migrations(version, name) values ('20261022130000','cpu_2210_plan_woche_schreiben_schneller') on conflict do nothing");
console.log("PRODUCTION APRES :", JSON.stringify(await sql(ETAT)), "(attendu idx 1, fn_cpu2210 2, registre 1)");
