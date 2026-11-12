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
import { homedir } from "node:os";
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
/** 24.09.2026 — l'adresse d'un monde peut aussi venir de l'ENVIRONNEMENT.
 *  Un poste qui n'a pas de `.env` (un conteneur qui vient de cloner) portait
 *  `refs.staging === undefined`, et toute requête mourait sur « monde inconnu »
 *  — un message qui accuse le monde alors que c'est le fichier qui manque.
 *  Le `.env` reste la source normale : il passe EN PREMIER. */
const ausUmgebung = (nom) => {
  const v = String(process.env[nom] || "").trim();
  const m = v.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/i);
  return m ? m[1] : undefined;
};

export const refs = {
  production: lireRef(".env", "VITE_SUPABASE_URL_PRODUKTION") || lireRef(".env", "VITE_SUPABASE_URL")
    || ausUmgebung("VITE_SUPABASE_URL_PRODUKTION") || ausUmgebung("VITE_SUPABASE_URL"),
  staging: lireRef(".env", "VITE_SUPABASE_URL_STAGING") || lireRef(".env.staging", "VITE_SUPABASE_URL")
    || ausUmgebung("VITE_SUPABASE_URL_STAGING"),
};

// ============================================================
//  24.09.2026 — LE JETON SE LIT TARD, ET PAS QUE PAR POWERSHELL.
//
//  DEUX DÉFAUTS EN UNE LIGNE. Le jeton était lu À L'IMPORT, par
//  `powershell.exe` : (1) hors de Windows, l'import LUI-MÊME levait, et les
//  sept modules qui importent cette porte — dont la séquence finale du bloc
//  BE, qui l'appelle en processus fils — mouraient avant d'avoir dit ce
//  qu'ils voulaient faire ; (2) même sous Windows, un outil qui n'avait
//  besoin que de `refs` dérangeait le Credential Manager pour rien.
//
//  Le jeton se lit donc À LA PREMIÈRE REQUÊTE, et d'où il se trouve :
//  SUPABASE_ACCESS_TOKEN (ce que `supabase` lui-même lit), puis le fichier
//  que `supabase login` dépose (~/.supabase/access-token), puis le pont
//  PowerShell du Credential Manager — l'ordre normal du poste de le propriétaire
//  reste le dernier recours parce qu'il est le plus cher, pas parce qu'il
//  vaut moins.
//
//  LES GARDES NE BOUGENT PAS : le jeton ne s'imprime pas, ne part dans aucun
//  fichier et ne quitte pas ce processus. On ne dit jamais sa valeur — au
//  plus, d'où il vient, et seulement quand aucun des trois ne répond.
// ============================================================
let jetonZwischen = null;

export function jeton() {
  if (jetonZwischen) return jetonZwischen;
  const ausDerUmgebung = String(process.env.SUPABASE_ACCESS_TOKEN || "").trim();
  if (ausDerUmgebung) { jetonZwischen = ausDerUmgebung; return jetonZwischen; }
  const datei = join(homedir(), ".supabase", "access-token");
  try {
    const t = readFileSync(datei, "utf8").trim();
    if (t) { jetonZwischen = t; return jetonZwischen; }
  } catch { /* pas de fichier : on essaie le pont suivant */ }
  if (process.platform === "win32") {
    const t = execFileSync("powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
      { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
    if (t) { jetonZwischen = t; return jetonZwischen; }
  }
  throw new Error("aucun jeton Supabase : ni SUPABASE_ACCESS_TOKEN dans l'environnement, "
    + `ni ${datei} (que « supabase login » dépose)`
    + (process.platform === "win32" ? ", ni le Credential Manager (jeton-lesen.ps1)" : ""));
}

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

// ============================================================
//  LAUF 3 · jour 1 (08.10.2026) — LA CAUSE DE L'INCONNU SE DISTINGUE.
//
//  Le worktree du lauf n'a pas de `.env` (il est ignoré par git, donc un
//  worktree ne le reçoit jamais : « un worktree n'est pas un arbre complet »).
//  `refs.staging` valait donc `undefined`, et la mesure du volume mourait sur
//  « monde "staging" inconnu — attendu production ou staging » : un message
//  qui NOMME comme inconnu un monde qui est précisément l'un des deux
//  attendus. Le nom était bon, c'est le FICHIER qui manquait ; la phrase
//  envoyait chercher la faute là où elle n'était pas.
//
//  Le repli par l'environnement (plus haut, 24.09) avait déjà été ajouté pour
//  ce cas, mais le message, lui, accusait toujours le monde.
//
//  Maintenant les deux causes se disent séparément : un nom hors des deux
//  mondes est un nom fautif ; un nom juste sans adresse est une SOURCE
//  ABSENTE, et le message dit quel fichier, à quelle racine, et quelles clefs
//  y sont attendues.
// ============================================================
/** Les deux seuls noms de monde. Un nom hors de cette liste est une faute d'appel. */
export const MONDES = ["production", "staging"];

/** Pur : le motif du refus pour un nom de monde sans adresse lisible. */
export function motifMondeSansAdresse(env, racine = repo) {
  if (!MONDES.includes(env)) {
    return `monde « ${env} » inconnu — attendu ${MONDES.join(" ou ")}`;
  }
  const clefs = env === "production"
    ? "VITE_SUPABASE_URL_PRODUKTION (ou VITE_SUPABASE_URL)"
    : "VITE_SUPABASE_URL_STAGING (ou VITE_SUPABASE_URL dans .env.staging)";
  return `monde « ${env} » sans adresse : le nom est bon, c'est la SOURCE qui manque.`
    + ` Aucun ${clefs} lisible dans ${racine}/.env, ni dans l'environnement.`
    + ` Un worktree n'hérite pas du .env du dépôt (il est ignoré par git) : copies-y celui de l'arbre principal.`;
}

/** Une requête sur un monde nommé. Le rouge DIT le monde et le code. */
export async function sql(env, query, { fristMs = FRIST_MS } = {}) {
  const ref = refs[env];
  if (!ref) throw new Error(motifMondeSansAdresse(env));
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton()}`, "Content-Type": "application/json" },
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
