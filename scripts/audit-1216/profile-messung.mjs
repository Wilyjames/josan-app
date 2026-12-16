// =============================================================================
// scripts/audit-1216/profile-messung.mjs — AUDIT-2 16.12 : profils, titulaires, droits — COMPTES AGRÉGÉS.
//   node scripts/audit-1216/profile-messung.mjs --ref <staging|prod> [--nur name1,name2] [--json]
// · NUR LESEND : chaque requête passe par `nurLesend` (scripts/domaenen/verlauf-messung.mjs),
//   enveloppée dans « begin transaction read only; … ; rollback; » avec read_only:true.
// · Sortie : comptes seulement (par profil, par colonne). Aucun id, aucun nom, aucune adresse,
//   aucun texte libre. Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// · Paie : aucune table lohn* n'est lue.
// =============================================================================
import process from "node:process";
import { nurLesend, PRODUKTION, STAGING } from "../domaenen/verlauf-messung.mjs";
import { ABFRAGEN } from "./profile-abfragen.mjs";

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--ref");
  const wahl = i > 0 ? process.argv[i + 1] : "";
  const ref = wahl === "prod" ? PRODUKTION : wahl === "staging" ? STAGING : null;
  if (!ref) { console.error("--ref staging|prod"); process.exit(2); }
  const j = process.argv.indexOf("--nur");
  const nur = j > 0 ? new Set(process.argv[j + 1].split(",")) : null;
  const aus = {};
  for (const [name, sql] of Object.entries(ABFRAGEN)) {
    if (nur && !nur.has(name)) continue;
    try { aus[name] = await lesen(ref, sql); } catch (e) { aus[name] = { fehler: String(e.message || e).slice(0, 200) }; }
  }
  console.log(JSON.stringify(aus, null, process.argv.includes("--json") ? 0 : 1));
}
