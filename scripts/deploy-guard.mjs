// ============================================================
//  LE GARDE-FOU DU DÉPLOIEMENT — 08.08.2026.
//
//  POURQUOI. Chez Cloudflare, les identifiants Supabase sont CUITS dans le
//  build : c'est le fichier `.env` utilisé au moment du `npm run build` qui
//  décide de la base à laquelle l'app parlera. Rien, ensuite, ne le rappelle.
//
//  Le seul accident vraiment grave de ce montage est donc silencieux :
//  compiler avec `.env.staging` puis publier sur josan-cockpit.de — la
//  production se met alors à écrire dans la base de test, et personne ne le
//  voit tant qu'un chiffre ne manque pas. L'inverse est pire encore : un
//  build de production publié sur le staging fait « essayer » sur les vraies
//  données.
//
//  CE QUE FAIT CE SCRIPT. Il regarde le build DÉJÀ COMPILÉ (dist/) — pas le
//  fichier .env, pas l'intention : ce qui va réellement partir. Il y cherche
//  l'URL Supabase et le marqueur d'environnement, les compare à la cible
//  demandée, et sort en erreur au moindre désaccord.
//
//  USAGE :  node scripts/deploy-guard.mjs produktion
//           node scripts/deploy-guard.mjs staging
//  Appelé automatiquement par `npm run deploy` et `npm run deploy:staging`.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const CIBLE = (process.argv[2] || "").trim();
const ATTENDU = {
  produktion: { hote: "uvtruhrykxkvjutbzkup.supabase.co", worker: "josan-app" },
  staging: { hote: "sbiwnyrmfroabvnbjslj.supabase.co", worker: "josan-app-staging" },
};

const stop = (msg) => {
  console.error("\n╔══════════════════════════════════════════════════════════╗");
  console.error("║  DÉPLOIEMENT REFUSÉ                                      ║");
  console.error("╚══════════════════════════════════════════════════════════╝");
  console.error(msg + "\n");
  process.exit(1);
};

if (!ATTENDU[CIBLE])
  stop(`Cible inconnue : « ${CIBLE} ». Attendu : produktion ou staging.`);

const dist = path.resolve(process.cwd(), "dist");
if (!fs.existsSync(dist))
  stop("Aucun dossier dist/ — il faut compiler avant de publier.");

// Le bundle : tous les .js compilés, lus une fois.
const fichiers = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name.endsWith(".js")) fichiers.push(f);
  }
})(dist);
const code = fichiers.map((f) => fs.readFileSync(f, "utf8")).join("\n");

// ------------------------------------------------------------
//  10.09.2026 · UN SEUL BUILD, DEUX MONDES. Le bundle ne porte plus UNE base
//  et UN marqueur cuits pour une cible : il porte les DEUX adresses et
//  l'aiguillage par nom d'hôte (src/lib/umgebung.js), et le même `dist`
//  part vers les deux Workers. Ce que le garde-fou vérifie désormais :
//   1) les deux mondes attendus sont dans le bundle, et aucun autre ;
//   2) l'aiguillage par hôte y est (sinon un hôte staging parlerait à la
//      production, sans un mot).
//  La cible ne sert plus qu'à nommer le Worker qu'on publie.
// ------------------------------------------------------------
const hotes = [...new Set([...code.matchAll(/([a-z0-9]{20})\.supabase\.co/g)].map((m) => m[0]))];
if (!hotes.length)
  stop("Aucune URL Supabase trouvée dans dist/ — build incomplet ou cassé ?");
const fehlen = Object.entries(ATTENDU).filter(([, v]) => !hotes.includes(v.hote));
if (fehlen.length)
  stop("Le build ne porte pas les DEUX mondes — il manque : "
    + fehlen.map(([k, v]) => `${k} (${v.hote})`).join(", ") + "\n"
    + "Un seul build sert staging ET production : .env doit porter\n"
    + "VITE_SUPABASE_URL_PRODUKTION / _KEY_PRODUKTION et VITE_SUPABASE_URL_STAGING / _KEY_STAGING.\n"
    + "→ Recompiler : npm run build");
const fremd = hotes.filter((h) => !Object.values(ATTENDU).some((v) => v.hote === h));
if (fremd.length)
  stop(`Le build parle à une base INCONNUE : ${fremd.join(", ")} — recompiler proprement.`);
if (!code.includes("josan-cockpit.de") || !code.includes(".workers.dev"))
  stop("L'aiguillage par nom d'hôte (src/lib/umgebung.js) est INTROUVABLE dans le bundle —\n"
    + "sans lui, un hôte staging parlerait à la production. Recompiler.");

const attendu = ATTENDU[CIBLE];
console.log(`✓ Build unique vérifié : il porte les deux mondes (${hotes.join(", ")}) et choisit par l'hôte`
  + ` — publication « ${CIBLE} » (${attendu.worker}).`);
