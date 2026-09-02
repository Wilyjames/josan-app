// ============================================================
//  V10 · BALAYAGE — APPLIQUER UNE MIGRATION EN PRODUCTION.
//
//  La maison avait la GARDE des migrations (migrations-wache.mjs) : elle
//  compare ce que le dépôt porte à ce que la base a reçu, et rougit quand les
//  deux divergent. Elle n'avait pas son frère : ce qui POSE la migration.
//  Faute de cet outil, chaque application passait par un script jetable
//  réécrit à la main — c'est-à-dire par du code que personne ne relit.
//
//  CE QU'IL FAIT, ET RIEN D'AUTRE :
//    1. il refuse toute version qui n'est pas un FICHIER de supabase/migrations
//       (aucun SQL ne peut lui être dicté depuis la ligne de commande) ;
//    2. il s'arrête si la version est déjà inscrite en base (idempotent) ;
//    3. il compte AVANT, exécute, inscrit la version dans
//       supabase_migrations.schema_migrations, compte APRÈS ;
//    4. il n'imprime jamais un secret : ni le jeton, ni la clé, ni le contenu
//       des lignes — seulement des nombres et des noms de rôle.
//
//  Même chemin d'accès que la garde : le jeton sbp_ du coffre Windows par
//  jeton-lesen.ps1, la référence du projet lue dans .env, le SQL exécuté par
//  l'API de gestion Supabase.
//
//  Usage : node scripts/v10/balayage/migration-anwenden.mjs <version> [--pruefen]
//          --pruefen : dit ce qui serait fait, n'écrit rien.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const DIR = join(repo, "supabase", "migrations");
const NUR_PRUEFEN = process.argv.includes("--pruefen");
const VERSION = (process.argv[2] || "").replace(/[^0-9]/g, "");

function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8" }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refLesen() {
  const m = readFileSync(join(repo, ".env"), "utf8")
    .match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!m) throw new Error("reference du projet introuvable dans .env");
  return m[1];
}
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${texte.slice(0, 300)}`);
  try { return JSON.parse(texte); } catch { return texte; }
}

/** L'état que TOUTE migration de ce dépôt peut changer, en nombres seulement. */
const ETAT = `select
  (select count(*)::int from public.app_state)                                as clefs,
  (select count(*)::int from public.role_permissions)                         as permissions,
  (select count(*)::int from pg_policies
     where schemaname = 'public' and tablename = 'app_state')                 as policies_app_state,
  (select count(*)::int from supabase_migrations.schema_migrations)           as migrations`;

const main = async () => {
  if (!VERSION) throw new Error("usage : node scripts/v10/balayage/migration-anwenden.mjs <version>");
  const datei = readdirSync(DIR).find((f) => f.startsWith(VERSION + "_") && f.endsWith(".sql"));
  if (!datei) throw new Error(`aucune migration ${VERSION}_*.sql dans supabase/migrations`);
  const nom = datei.replace(/^\d+_/, "").replace(/\.sql$/, "");
  const migration = readFileSync(join(DIR, datei), "utf8");

  const jeton = jetonLesen();
  const ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · migration ${datei} (${migration.length} caracteres)`);

  const deja = await sql(jeton, ref, `select version from supabase_migrations.schema_migrations where version = '${VERSION}'`);
  if (Array.isArray(deja) && deja.length) { console.log("DEJA APPLIQUEE en base — rien a faire."); return; }

  const avant = (await sql(jeton, ref, ETAT))[0];
  console.log("AVANT :", JSON.stringify(avant));
  if (NUR_PRUEFEN) { console.log("--pruefen : rien n'a ete ecrit."); return; }

  await sql(jeton, ref, migration);
  console.log("MIGRATION EXECUTEE.");
  const tag = "$mig" + Math.floor(Math.random() * 1e6) + "$";
  await sql(jeton, ref, `insert into supabase_migrations.schema_migrations (version, name, statements)
    values ('${VERSION}', '${nom}', array[${tag}${migration}${tag}]) on conflict do nothing`);
  console.log("INSCRITE dans supabase_migrations.schema_migrations.");
  console.log("APRES :", JSON.stringify((await sql(jeton, ref, ETAT))[0]));
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
