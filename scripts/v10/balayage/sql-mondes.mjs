// ============================================================
//  LA PORTE SQL DES DEUX MONDES — chez nous, et plus chez Codex.
//
//  17.09.2026. Six outils de balayage ouvraient leur porte SQL en important
//  `.codex_staging_sync/_verif/sql.mjs` : un dossier de travail d'un autre
//  agent, ignoré par git, donc absent de tout clone du dépôt. Trois d'entre
//  eux le faisaient par un import STATIQUE — `rz-fonctions-etat`,
//  `rz-fonction-lire`, `rz-fonction-deployer` — et ne démarraient donc pas du
//  tout sans ce dossier. Les trois autres le chargeaient paresseusement et se
//  contentaient de perdre le staging en silence.
//
//  LA DÉPENDANCE ÉTAIT GRATUITE. Ce fichier de vingt et une lignes ne lisait
//  que deux choses, et les deux vivent DANS le dépôt : les adresses des deux
//  mondes dans `.env`, et le jeton par `scripts/v10/balayage/jeton-lesen.ps1`.
//  Rien de ce qu'il apportait ne lui appartenait. On le rapatrie donc, à
//  l'identique de ce qu'il RENDAIT — `refs`, `token`, `sql` — pour que les six
//  appelants ne changent que leur ligne d'import.
//
//  UNE CORRECTION AU PASSAGE, ET C'EST UN PIÈGE CONNU DE LA MAISON. L'original
//  bâtissait sa recherche ainsi :
//      new RegExp(name + "\s*=\s*\"?https:\/\/([a-z0-9]+)\.supabase\.co")
//  Dans une chaîne ordinaire, `\s` vaut « s » et `\.` vaut « . » : le motif
//  réellement compilé était `NAMEs*=s*"?https://([a-z0-9]+).supabase.co`. Il
//  fonctionnait par chance, `s*` acceptant zéro « s » — mais il aurait accepté
//  aussi `VITE_SUPABASE_URL_PRODUKTIONsss=`, et il refusait une espace autour
//  du signe égal, qu'un `.env` a parfaitement le droit de porter. On écrit le
//  motif en `String.raw`, où une barre oblique inverse reste ce qu'elle est.
//
//  LE JETON NE S'IMPRIME JAMAIS, ne part dans aucun fichier et ne quitte pas
//  ce processus. Même garde que partout ailleurs dans ce dossier.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

/** L'adresse d'un monde, lue dans un fichier d'environnement du dépôt. */
const lireRef = (fichier, nom) => {
  try {
    const m = readFileSync(join(repo, fichier), "utf8")
      .match(new RegExp("^" + nom + String.raw`\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co`, "mi"));
    return m ? m[1] : undefined;
  } catch { return undefined; }
};

//  10.09.2026 — UN SEUL BUILD, DEUX MONDES : `.env` porte
//  VITE_SUPABASE_URL_PRODUKTION et VITE_SUPABASE_URL_STAGING. Les anciennes
//  clefs restent en repli, pour les postes qui n'ont pas encore migré.
export const refs = {
  production: lireRef(".env", "VITE_SUPABASE_URL_PRODUKTION") || lireRef(".env", "VITE_SUPABASE_URL"),
  staging: lireRef(".env", "VITE_SUPABASE_URL_STAGING") || lireRef(".env.staging", "VITE_SUPABASE_URL"),
};

export const token = execFileSync("powershell.exe",
  ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
  { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();

//  24.09.2026 — LE PLAFOND DU CLIENT N EST PAS UNE MESURE. Abandonner un
//  appel n'arrête pas le serveur : il finit, et il commite. Un appelant qui
//  coupe avant lui lit un échec là où il y a eu une écriture. Le plafond par
//  défaut reste celui de toujours (trois minutes, largement au dessus du
//  `statement_timeout` de deux minutes de nos deux mondes, qui coupe donc le
//  premier). Une requête qui pose elle même un `statement_timeout` plus haut
//  — la photo A des tables de la séquence finale du bloc BE — demande ici un
//  plafond au dessus du sien, en quatrième argument, pour que le serveur
//  reste le seul à couper.
export const FRIST_MS = 180_000;
const frist = (ms) => {
  const n = Number(ms);
  return Number.isFinite(n) && n > 0 ? Math.min(900_000, Math.max(30_000, n)) : FRIST_MS;
};

/** Une requête sur un monde nommé. Le rouge DIT le monde et le code. */
export async function sql(env, query, { fristMs = FRIST_MS } = {}) {
  const ref = refs[env];
  if (!ref) throw new Error(`monde « ${env} » inconnu — attendu production ou staging, et .env doit porter son adresse`);
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(frist(fristMs)),
  });
  const b = await r.text();
  if (!r.ok) throw new Error(`${env} ${r.status}: ${b.slice(0, 400)}`);
  return JSON.parse(b);
}

//  usage : node scripts/v10/balayage/sql-mondes.mjs <production|staging> "<sql>" [plafond_ms]
if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("sql-mondes.mjs") && process.argv[2]) {
  console.log(JSON.stringify(await sql(process.argv[2], process.argv[3], { fristMs: frist(process.argv[4]) }), null, 1));
}
