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

// ------------------------------------------------------------
//  13.09.2026 · UNE ADRESSE SANS CLEF NE JOINT RIEN, ET LE GARDE DISAIT « BON ».
//
//  CE QUI L'A FAIT NAITRE. Le 13.09 au soir, deux fenetres ont cru la
//  production a terre apres une bascule : leur sonde cherchait la clef dans
//  `index-*.js` seulement, et sous la forme d'un JWT `eyJ…`. Les deux mesures
//  etaient fausses deux fois — la clef vit dans le morceau `supabase-*.js`, et
//  cette maison est passee aux clefs `sb_publishable_*`. Le paquet etait sain.
//
//  MAIS LA PEUR ETAIT LEGITIME, ET LE TROU EXISTE. Ce garde verifiait les deux
//  ADRESSES et l'aiguillage, jamais les CLEFS. Un `.env` sans
//  VITE_SUPABASE_KEY_* compile un paquet qui porte les deux mondes, passe ce
//  garde en annoncant « verifie », et livre une application incapable d'ouvrir
//  une session : l'ecran reste sur son attente, sans un mot, pour tout le monde.
//  C'est la panne que les deux fenetres ont cru voir ; elle etait possible.
//
//  ON NE SUPPOSE PAS LA FORME DE LA CLEF. Les deux formes vivantes sont
//  acceptees — `sb_publishable_…` (la forme actuelle) et `eyJ…` (l'ancien JWT) —
//  parce qu'un garde qui n'en connait qu'une rouge a tort le jour ou la maison
//  change de forme, et c'est exactement l'erreur qu'on vient de payer.
//  On exige DEUX clefs DISTINCTES : une par monde. Une seule clef pour deux
//  adresses veut dire qu'un monde parle avec la clef de l'autre.
//
//  RIEN N'EST IMPRIME DE LA CLEF : ni sa valeur, ni un fragment. Seulement
//  combien il y en a, et dans quel fichier — de quoi diagnostiquer sans livrer.
// ------------------------------------------------------------
//  ET ON NE JUGE PAS SUR LA FORME QUAND ON PEUT JUGER SUR LA VALEUR. Un motif
//  dit « il y a quelque chose qui ressemble a une clef » ; la valeur du `.env`
//  dit « c'est LA clef de cette maison ». Quand `.env` est lisible, c'est lui
//  qui fait foi, et le motif ne sert plus que de repli (integration continue,
//  poste sans `.env`). Aucune valeur n'est imprimee, ni entiere ni tronquee.
const envText = (() => { try { return fs.readFileSync(path.resolve(process.cwd(), ".env"), "utf8"); } catch { return ""; } })();
const envWert = (nom) => {
  const m = envText.match(new RegExp("^" + nom + String.raw`\s*=\s*"?([^"\r\n]+)`, "m"));
  return m ? m[1].trim() : "";
};
const ATTENDUE = [["produktion", envWert("VITE_SUPABASE_KEY_PRODUKTION")], ["staging", envWert("VITE_SUPABASE_KEY_STAGING")]]
  .filter(([, v]) => v.length >= 20);

const CLEF = /(?:sb_publishable_[A-Za-z0-9_-]{10,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})/g;
const clefs = new Set();
const porteurs = new Set();
const trouvees = new Map();
for (const f of fichiers) {
  const t = fs.readFileSync(f, "utf8");
  for (const m of t.matchAll(CLEF)) { clefs.add(m[0]); porteurs.add(path.basename(f)); }
  for (const [monde, v] of ATTENDUE) if (t.includes(v)) trouvees.set(monde, path.basename(f));
}
const manque = ATTENDUE.filter(([m]) => !trouvees.has(m)).map(([m]) => m);
if (ATTENDUE.length === 2 && manque.length)
  stop(`Le build porte les deux ADRESSES mais PAS la clef de : ${manque.join(", ")} —
une adresse sans sa clef ne joint rien : l'application resterait sur son ecran
d'attente, sans un mot, pour tout le monde.
La clef attendue est celle de .env (VITE_SUPABASE_KEY_PRODUKTION / _STAGING) et
elle n'est pas dans dist/. Compiler depuis un arbre qui porte .env :
  npm run build
(les valeurs ne sont jamais imprimees ici)`);
// Le repli, et lui seul : quand `.env` n'est pas lisible (integration continue,
// poste sans secrets), on retombe sur la FORME, qui vaut moins mais vaut mieux
// que rien. Jamais les deux a la fois : la valeur a deja tranche plus haut.
if (ATTENDUE.length !== 2 && clefs.size < 2)
  stop(`Le build porte les deux ADRESSES mais ${clefs.size === 0 ? "AUCUNE CLEF" : "UNE SEULE CLEF"} —
une adresse sans sa clef ne joint rien : l'application resterait sur son ecran
d'attente, sans un mot, pour tout le monde.
Il en faut DEUX, une par monde. Verifier que .env porte VITE_SUPABASE_KEY_PRODUKTION
ET VITE_SUPABASE_KEY_STAGING, puis recompiler : npm run build
(formes acceptees : sb_publishable_… ou eyJ….…. — jamais imprimees ici)`);

const attendu = ATTENDU[CIBLE];
console.log(`✓ Build unique vérifié : il porte les deux mondes (${hotes.join(", ")}) et choisit par l'hôte`
  + ` — publication « ${CIBLE} » (${attendu.worker}).`);
console.log(`✓ Deux clefs distinctes présentes (${[...porteurs].join(", ")}) — jamais imprimées.`);
