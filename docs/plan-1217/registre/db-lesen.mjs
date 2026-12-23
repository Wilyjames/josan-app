// REGISTRE « rien n'est oublié » : partie 2, ce qui est VRAIMENT posé. Lecture seule. Seul COORD2 a l'accès ; le résultat est sur le bus.
// Écrit stand-prod.json et stand-staging.json : migrations posées, interrupteurs (nom et valeur), fonctions Edge (nom, version, date), paquet servi.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url)), T = process.env.SUPABASE_ACCESS_TOKEN;
const ORTE = { prod: ["uvtruhrykxkvjutbzkup", "https://josan-cockpit.de/"], staging: ["sbiwnyrmfroabvnbjslj", "https://josan-app-staging.josan-cockpit.workers.dev/"] };
const api = async (weg, init = {}) => { const r = await fetch(`https://api.supabase.com/v1/projects/${weg}`, { ...init, headers: { Authorization: `Bearer ${T}`, "Content-Type": "application/json" } }); if (!r.ok) throw new Error(`${weg.split("/").slice(1).join("/")} ${r.status}`); return r.json(); };
const sql = (ref, query) => api(`${ref}/database/query`, { method: "POST", body: JSON.stringify({ query }) });
for (const [ort, [ref, url]] of Object.entries(ORTE)) {
  const [mig, cfg, fn, html] = await Promise.all([
    sql(ref, "select version v from supabase_migrations.schema_migrations order by 1"),
    sql(ref, "select k, v from public.app_config c, jsonb_each_text(c.value) as e(k, v) where c.key = 'read_from' order by 1"),
    api(`${ref}/functions`), fetch(url, { headers: { "cache-control": "no-cache" } }).then((r) => r.text()).catch(() => "")]);
  const out = { am: new Date().toISOString(), paket: (/index-[A-Za-z0-9_-]+\.js/.exec(html) || [null])[0], migrationen: mig.map((x) => x.v), schalter: Object.fromEntries(cfg.map((x) => [x.k, String(x.v).slice(0, 12)])), funktionen: fn.map((f) => ({ name: f.slug, version: f.version, am: new Date(f.updated_at).toISOString() })) };
  fs.writeFileSync(path.join(HIER, `stand-${ort}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log(ort, out.paket, "| migrations", out.migrationen.length, "| interrupteurs", Object.keys(out.schalter).length, "| fonctions", out.funktionen.map((f) => `${f.name} v${f.version}`).join(", "));
}
