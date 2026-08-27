// ============================================================
//  V10 · LA GARDE DES MIGRATIONS (Wortlaut 184 — l'étage 1 des trois).
//
//  Décision de Wilfrid du 27.08 soir (« ok va y selon ton vorschlag ») :
//  la vérification des migrations vit à TROIS étages — la dérive en
//  continu (ICI, couloir C de la ronde, zéro token), le territoire
//  (chaque Revier éprouve le sien à l'écran), l'épreuve finale
//  (Wortlaut 183, complète, avant le reset final).
//
//  CE QUE CETTE GARDE MESURE, toutes les 30 minutes, sans un token :
//   ① la LISTE : chaque migration du dépôt est appliquée en base
//     (supabase_migrations.schema_migrations), et la base ne porte
//     aucune migration inconnue du dépôt ;
//   ② l'EMPREINTE des droits effectifs : GRANTs par rôle, RLS et
//     policies (leurs expressions, pas seulement leurs noms), droits
//     d'exécution des fonctions — comparée à la référence versionnée
//     (docs/AUTOPILOT/V10/MIGRATIONS-REFERENZ.json).
//
//  L'INTELLIGENCE DE LA RÉFÉRENCE : une empreinte qui change PARCE QUE
//  de nouvelles migrations du dépôt ont été appliquées est une
//  ÉVOLUTION LÉGITIME — la garde re-pose la référence elle-même, en le
//  disant. Une empreinte qui change SANS migration nouvelle est une
//  DÉRIVE (un réglage changé à la console, un droit rouvert à la main) :
//  sortie rouge, la ronde dépose le constat, la série juge. La leçon
//  n371 en mécanisme : plus jamais neuf jours d'angle mort.
//
//  Sortie : docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
//  Exit 0 = rien à signaler (ou référence née / re-posée avec motif) ;
//  exit 1 = dérive ou liste trouée, le détail dans la sortie.
// ============================================================
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const REFERENZ_DATEI = join(repo, "docs", "AUTOPILOT", "V10", "MIGRATIONS-REFERENZ.json");
const RAPPORT_DATEI = join(repo, "docs", "AUTOPILOT", "V10", "MIGRATIONS-WACHE-LETZTER-LAUF.json");

// ---- décisions pures, testables à froid ----

/** Compare la liste du dépôt à celle de la base. */
export function vergleicheListen(depot, basis) {
  const d = new Set(depot), b = new Set(basis);
  return {
    fehltInBasis: depot.filter((v) => !b.has(v)),     // écrite, jamais appliquée
    fremdInBasis: basis.filter((v) => !d.has(v)),     // appliquée, inconnue du dépôt
  };
}

/** Le verdict de la garde : rien / évolution légitime / dérive. */
export function wacheVerdikt({ referenz, listen, abdruck, depotListe }) {
  const gruende = [];
  if (listen.fehltInBasis.length)
    gruende.push(`${listen.fehltInBasis.length} migration(s) du depot JAMAIS appliquee(s) en base : ${listen.fehltInBasis.join(", ")}`);
  if (listen.fremdInBasis.length)
    gruende.push(`${listen.fremdInBasis.length} migration(s) en base INCONNUE(S) du depot : ${listen.fremdInBasis.join(", ")}`);
  if (!referenz) return { verdikt: "REFERENZ_NEU", gruende };
  if (referenz.abdruck === abdruck) return { verdikt: gruende.length ? "ROT" : "GRUEN", gruende };
  // L'empreinte a changé. Des migrations nouvelles depuis la référence ?
  const neue = depotListe.filter((v) => !referenz.migrationen.includes(v));
  if (neue.length && !gruende.length)
    return { verdikt: "REFERENZ_EVOLUTION", gruende: [`empreinte changee, expliquee par ${neue.length} migration(s) nouvelle(s) du depot : ${neue.join(", ")}`] };
  gruende.push("l'empreinte des droits a change SANS migration nouvelle du depot : DERIVE (reglage console, droit rouvert a la main ?)");
  return { verdikt: "ROT", gruende };
}

// ---- le monde : la base, le jeton, le dépôt ----

function jetonLesen() {
  try {
    const j = execFileSync("powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
      { encoding: "utf8" }).trim();
    return j.startsWith("sbp_") ? j : null;
  } catch { return null; }
}

function refLesen() {
  try {
    const env = readFileSync(join(repo, ".env"), "utf8");
    const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
    return m ? m[1] : null;
  } catch { return null; }
}

async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!r.ok) throw new Error(`API ${r.status} sur la requete (${query.slice(0, 60)}...)`);
  return r.json();
}

// ---- le main ----
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const depotListe = readdirSync(join(repo, "supabase", "migrations"))
    .filter((f) => f.endsWith(".sql")).map((f) => f.replace(/_.*$/, "").replace(".sql", "")).sort();

  const jeton = jetonLesen();
  const ref = refLesen();
  if (!jeton || !ref) {
    console.log(`GARDE MIGRATIONS: ACCES PERDU — ${!jeton ? "jeton sbp_ absent du coffre Windows (npx supabase login)" : "ref projet introuvable dans .env"}.`);
    console.log("La garde ne garde RIEN tant que l'acces manque : c'est un fait a juger, pas un saut silencieux.");
    process.exit(1);
  }

  let basisListe, grants, rls, policies, funktionen;
  try {
    basisListe = (await sql(jeton, ref, "select version from supabase_migrations.schema_migrations order by version"))
      .map((r) => String(r.version)).sort();
    grants = await sql(jeton, ref,
      "select grantee, table_name, privilege_type from information_schema.role_table_grants where table_schema='public' and grantee in ('anon','authenticated') order by 1,2,3");
    rls = await sql(jeton, ref,
      "select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' order by 1");
    policies = await sql(jeton, ref,
      "select tablename, policyname, cmd, roles::text as rollen, coalesce(qual,'') as qual, coalesce(with_check,'') as check_ from pg_policies where schemaname='public' order by 1,2");
    funktionen = await sql(jeton, ref,
      "select p.proname, r.rolname, has_function_privilege(r.rolname, p.oid, 'execute') as darf from pg_proc p join pg_namespace n on n.oid=p.pronamespace cross join pg_roles r where n.nspname='public' and r.rolname in ('anon','authenticated') order by 1,2");
  } catch (e) {
    console.log(`GARDE MIGRATIONS: la base ne repond pas — ${e.message}`);
    process.exit(1);
  }

  const stoff = JSON.stringify({ grants, rls, policies, funktionen });
  const abdruck = createHash("sha256").update(stoff).digest("hex");
  const listen = vergleicheListen(depotListe, basisListe);
  const referenz = existsSync(REFERENZ_DATEI) ? JSON.parse(readFileSync(REFERENZ_DATEI, "utf8")) : null;
  const v = wacheVerdikt({ referenz, listen, abdruck, depotListe });

  const rapport = {
    joue_le: new Date().toISOString(), verdikt: v.verdikt, gruende: v.gruende,
    migrationen_depot: depotListe.length, migrationen_basis: basisListe.length,
    abdruck, grants: grants.length, rls: rls.length, policies: policies.length,
  };
  writeFileSync(RAPPORT_DATEI, JSON.stringify(rapport, null, 2));

  if (v.verdikt === "REFERENZ_NEU" || v.verdikt === "REFERENZ_EVOLUTION") {
    writeFileSync(REFERENZ_DATEI, JSON.stringify({
      posee_le: new Date().toISOString(), motif: v.verdikt,
      migrationen: depotListe, abdruck,
      detail: { grants: grants.length, rls: rls.length, policies: policies.length },
    }, null, 2));
    console.log(`GARDE MIGRATIONS: ${v.verdikt === "REFERENZ_NEU" ? "reference NEE" : "reference RE-POSEE (evolution legitime)"} — ${depotListe.length} migrations, empreinte ${abdruck.slice(0, 12)}…`);
    for (const g of v.gruende) console.log("  " + g);
    process.exit(v.gruende.length && v.verdikt === "REFERENZ_NEU" ? 1 : 0);
  }
  if (v.verdikt === "ROT") {
    console.log("GARDE MIGRATIONS: ROUGE.");
    for (const g of v.gruende) console.log("  " + g);
    process.exit(1);
  }
  console.log(`GARDE MIGRATIONS: vert — ${depotListe.length} migrations appliquees, empreinte des droits stable (${abdruck.slice(0, 12)}…).`);
}
