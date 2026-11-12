// Pose les migrations d'un train, lues dans l'ARBRE DE POSE, sur le monde donne.
//
// Usage :  node pose-migrations.mjs <tete-courte> staging|produktion [fichier.sql ...]
//   - sans liste de fichiers : TOUTES les migrations de l'arbre qui ne sont pas encore au
//     registre `supabase_migrations.schema_migrations` sont posees, dans l'ordre de leur nom ;
//   - avec une liste (le manifeste du train) : seulement celles-la, dans l'ordre donne ;
//   - une migration deja au registre est SAUTEE et dite (une meme migration portee par deux
//     branches fondues ne se pose donc qu'une fois) ;
//   - `create index concurrently` est REFUSE : il ne passe pas par cette porte (a poser a la
//     main par le terminal de le propriétaire) ;
//   - la tete attendue est verifiee avant tout geste, et l'etat est relu avant et apres.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const repo = "C:/Users/wilfr/josan-app/.claude/worktrees/lauf4-m6-deckung-rot-90ffa2";
const arbre = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";
const REFS = { staging: "sbiwnyrmfroabvnbjslj", produktion: "uvtruhrykxkvjutbzkup" };

const [tete, monde, ...liste] = process.argv.slice(2);
if (!tete || !REFS[monde]) throw new Error("usage : node pose-migrations.mjs <tete-courte> staging|produktion [fichier.sql ...]");
const ref = REFS[monde];

const ist = execFileSync("git", ["-C", arbre, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
if (ist !== tete) throw new Error(`arbre de pose sur ${ist}, attendu ${tete} : rien n'est pose`);
const sale = execFileSync("git", ["-C", arbre, "status", "--short"], { encoding: "utf8" }).trim();
if (sale) throw new Error(`arbre de pose non propre :\n${sale}\nrien n'est pose`);

const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")], { encoding: "utf8", timeout: 60000, windowsHide: true }).trim();
if (!token.startsWith("sbp_")) throw new Error("jeton indisponible");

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
    } catch (e) {
      fehler = e;
      if (String(e.message).startsWith("SQL 4")) throw e;   // une erreur de la migration ne se rejoue pas
      console.log(`  essai ${i}/4 echoue (${String(e.message).slice(0, 90)}), reprise dans 10 s...`);
      await new Promise((r) => setTimeout(r, 10000));
    }
  }
  throw fehler;
}

const heure = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin" });
const dossier = path.join(arbre, "supabase/migrations");
const fichiers = (liste.length ? liste : readdirSync(dossier).filter((f) => f.endsWith(".sql")).sort());

console.log(`${heure()} ${monde.toUpperCase()} (${ref}) — arbre ${ist}, ${fichiers.length} migration(s) candidate(s)`);
const deja = new Set((await sql("select version from supabase_migrations.schema_migrations")).map((r) => r.version));
let posees = 0, sautees = 0;
for (const f of fichiers) {
  const version = f.slice(0, 14);
  const name = f.slice(15).replace(/\.sql$/, "");
  if (!/^\d{14}$/.test(version)) { console.log(`  ${f} : nom sans horodatage, ignoree`); continue; }
  if (deja.has(version)) { console.log(`  ${version} deja au registre : sautee (${name})`); sautees++; continue; }
  const texte = readFileSync(path.join(dossier, f), "utf8");
  if (/^\s*create\s+(unique\s+)?index\s+concurrently/im.test(texte)) {
    throw new Error(`${f} : CONCURRENTLY ne passe pas par cette porte — a poser a la main, puis relancer`);
  }
  await sql(texte);
  await sql(`insert into supabase_migrations.schema_migrations(version, name) values ('${version}','${name.replace(/'/g, "''")}') on conflict do nothing`);
  console.log(`  ${heure()} ${version} POSEE et inscrite au registre (${name})`);
  posees++;
}
console.log(`${heure()} FIN : ${posees} posee(s), ${sautees} sautee(s).`);
console.log("registre (10 dernieres) :", JSON.stringify(await sql("select version from supabase_migrations.schema_migrations order by version desc limit 10")));
