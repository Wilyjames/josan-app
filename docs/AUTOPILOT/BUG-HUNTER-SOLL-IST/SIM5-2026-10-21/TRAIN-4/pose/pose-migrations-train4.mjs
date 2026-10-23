// Train 4 : pose les TROIS migrations du manifeste, lues dans l ARBRE DE POSE (tete bd56ec5ea), sur le monde donne.
// Usage : node pose-migrations-train4.mjs staging | produktion
// Chaque migration porte ses auto-controles ; une migration deja au registre est sautee et dite.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
const repo = "C:/Users/wilfr/josan-app/.claude/worktrees/lauf4-m6-deckung-rot-90ffa2";
const arbre = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";
const TETE = "bd56ec5ea";
const REFS = { staging: "sbiwnyrmfroabvnbjslj", produktion: "uvtruhrykxkvjutbzkup" };
const MANIFESTE = [
  "20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql",
  "20261023030000_sim5_app_state_key_pattern_idx.sql",
  "20261023040000_sim5_schreibrechte_garde_escalade.sql",
];
const monde = process.argv[2];
if (!REFS[monde]) throw new Error("monde attendu : staging | produktion");
const ref = REFS[monde];
const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")], { encoding: "utf8", timeout: 60000, windowsHide: true }).trim();
if (!token.startsWith("sbp_")) throw new Error("jeton indisponible");
const tete = execFileSync("git", ["-C", arbre, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
if (tete !== TETE) throw new Error(`arbre de pose sur ${tete}, attendu ${TETE} : rien n'est pose`);
async function sql(query) {
  let fehler;
  for (let i = 1; i <= 4; i++) {
    try {
      const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query }), signal: AbortSignal.timeout(180000) });
      const b = await r.text();
      if (!r.ok) throw new Error(`SQL ${r.status}: ${b.slice(0, 400)}`);
      return b ? JSON.parse(b) : null;
    } catch (e) { fehler = e; if (String(e.message).startsWith("SQL 4")) throw e; console.log(`  essai ${i}/4 echoue (${String(e.message).slice(0, 90)}), reprise dans 10 s...`); await new Promise((r) => setTimeout(r, 10000)); }
  }
  throw fehler;
}
const heure = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin" });
console.log(`${heure()} ${monde.toUpperCase()} (${ref}) — train 4, ${MANIFESTE.length} migrations depuis l arbre ${tete}`);
const deja = new Set((await sql("select version from supabase_migrations.schema_migrations")).map((r) => r.version));
let posees = 0, sautees = 0;
for (const f of MANIFESTE) {
  const version = f.slice(0, 14), name = f.slice(15).replace(/\.sql$/, "");
  if (deja.has(version)) { console.log(`  ${version} deja au registre : sautee`); sautees++; continue; }
  const texte = readFileSync(path.join(arbre, "supabase/migrations", f), "utf8");
  if (/^\s*create\s+index\s+concurrently/im.test(texte)) throw new Error(`${f} : CONCURRENTLY ne passe pas par cette porte`);
  await sql(texte);
  await sql(`insert into supabase_migrations.schema_migrations(version, name) values ('${version}','${name.replace(/'/g, "''")}') on conflict do nothing`);
  console.log(`  ${heure()} ${version} POSEE et inscrite au registre (${name})`);
  posees++;
}
console.log(`${heure()} FIN : ${posees} posees, ${sautees} sautees. Controles :`);
console.log("  index app_state_key_prefix_idx :", JSON.stringify(await sql("select count(*) n from pg_indexes where indexname='app_state_key_prefix_idx'")), "(attendu 1)");
console.log("  garde schreibrechte (fonction) :", JSON.stringify(await sql("select count(*) n from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and proname='app_state_schreibrechte_garde'")), "(attendu 1)");
console.log("  garde schreibrechte (trigger) :", JSON.stringify(await sql("select count(*) n from pg_trigger where tgname='app_state_schreibrechte_garde_trg'")), "(attendu 1)");
console.log("  glocke_senden presente :", JSON.stringify(await sql("select count(*) n from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and proname='glocke_senden'")), "(attendu 1)");
