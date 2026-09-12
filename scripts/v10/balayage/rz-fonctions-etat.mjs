// Quelles fonctions de bord le serveur porte, et depuis quand. Lecture seule.
import { refs, token } from "../../../.codex_staging_sync/_verif/sql.mjs";
const env = process.argv[2] || "staging";
const r = await fetch(`https://api.supabase.com/v1/projects/${refs[env]}/functions`, {
  headers: { Authorization: `Bearer ${token}` } });
const j = await r.json();
if (!Array.isArray(j)) { console.log(env, JSON.stringify(j).slice(0, 300)); process.exit(1); }
for (const f of j) {
  console.log(` ${f.slug.padEnd(18)} v${String(f.version).padStart(3)}  maj ${new Date(f.updated_at).toISOString().slice(0, 16)}  ${f.status}`);
}
