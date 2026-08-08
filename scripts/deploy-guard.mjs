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

// 1) QUELLE BASE le build embarque-t-il ? (on lit ce qui est cuit, pas .env)
const hotes = [...new Set([...code.matchAll(/([a-z0-9]{20})\.supabase\.co/g)].map((m) => m[0]))];
if (!hotes.length)
  stop("Aucune URL Supabase trouvée dans dist/ — build incomplet ou cassé ?");
if (hotes.length > 1)
  stop(`Le build contient PLUSIEURS bases : ${hotes.join(", ")}\n`
    + "Un build ne doit parler qu'à une seule. Recompiler proprement.");

const hote = hotes[0];
const attendu = ATTENDU[CIBLE];
if (hote !== attendu.hote) {
  const autre = Object.entries(ATTENDU).find(([, v]) => v.hote === hote);
  stop(`Le build compilé parle à   ${hote}\n`
    + `mais on s'apprête à publier ${CIBLE} (${attendu.worker}),\n`
    + `qui doit parler à           ${attendu.hote}\n\n`
    + (autre ? `→ Ce build est celui de « ${autre[0]} ».\n` : "")
    + `→ Recompiler : npm run build${CIBLE === "staging" ? ":staging" : ""}`);
}

// 2) Le marqueur d'environnement dit-il la même chose ?
//    Le minifieur réécrit les chaînes en ACCENTS GRAVES — les chercher entre
//    guillemets ne trouvait jamais rien, et l'avertissement se déclenchait à
//    chaque fois. Un garde-fou qui crie toujours n'est plus lu : on accepte
//    les trois écritures.
const entoure = (v) => [`"${v}"`, `'${v}'`, "`" + v + "`"].some((f) => code.includes(f));
if (!entoure(CIBLE))
  stop(`Le build parle bien à ${hote}, mais le marqueur VITE_UMGEBUNG=« ${CIBLE} »\n`
    + "est INTROUVABLE dans le bundle. Soit .env" + (CIBLE === "staging" ? ".staging" : "")
    + " ne le porte pas,\nsoit le build est plus ancien que ce fichier. Recompiler.");

// Et surtout : l'AUTRE marqueur ne doit pas s'y trouver.
const autre = Object.keys(ATTENDU).find((k) => k !== CIBLE);
if (entoure(autre))
  stop(`Le bundle contient AUSSI le marqueur « ${autre} ».\n`
    + "Deux environnements dans un même build — recompiler proprement.");

console.log(`✓ Build vérifié : il parle à ${hote} — cohérent avec « ${CIBLE} » `
  + `(${attendu.worker}).`);
