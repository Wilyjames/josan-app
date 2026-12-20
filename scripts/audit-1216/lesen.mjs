// =============================================================================
// scripts/audit-1216/lesen.mjs — AUDIT-1 16.12 : une requête agrégée en LECTURE SEULE.
//   node scripts/audit-1216/lesen.mjs --ref prod "<select …>"
// · Passe par `nurLesend` + « begin transaction read only; … ; rollback; » + read_only:true.
// · N'imprime que le résultat (comptes agrégés). Le jeton ne s'imprime jamais.
// =============================================================================
import process from "node:process";
import { nurLesend, PRODUKTION, STAGING } from "../domaenen/verlauf-messung.mjs";

export async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--ref");
  const ref = process.argv[i + 1] === "prod" ? PRODUKTION : process.argv[i + 1] === "staging" ? STAGING : null;
  if (!ref) { console.error("--ref staging|prod"); process.exit(2); }
  const sql = process.argv[process.argv.length - 1];
  try { console.log(JSON.stringify(await lesen(ref, sql))); } catch (e) { console.log("FEHLER", String(e.message).slice(0, 300)); }
}
