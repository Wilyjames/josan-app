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

// ------------------------------------------------------------
//  24.09.2026 · LES DEUX MONDES NE DOIVENT PLUS DIVERGER.
//
//  MESURE du jour : à 14 h 12 la production servait index-B1m_uECL.js et le
//  staging index-CHFQuPkj.js, un paquet de plusieurs heures plus ancien. Un
//  SEUL build sert pourtant les deux mondes depuis le 10.09. La cause n'est
//  pas technique : `npm run deploy` ne publie que la production, et la
//  commande courte finit toujours par être prise. ORDRE DE LE PROPRIÉTAIRE, verbatim :
//  « ca ne doit plus diverger ».
//
//  Un staging en retard ne ment pas seulement sur lui-même : il ment sur
//  toutes les preuves qu'on y prend. On ferme donc la porte, au lieu
//  d'afficher un avertissement de plus — un avertissement finit ignoré.
//
//  La décision elle-même est PURE et se mesure au banc n°459
//  (scripts/lib/divergenz.mjs) ; ici on ne fait que lui apporter les faits.
// ------------------------------------------------------------
//  24.09, LE SOIR — UNE PORTE DE SORTIE N EST PAS UN CONTRÔLE DE FABRICATION.
//  Trouvé par la fenêtre Repair en relisant : sa chaîne jouait la garde
//  `produktion` DÈS LA CONSTRUCTION, comme pré-contrôle des adresses et des
//  clefs du dist. Avec la porte des deux mondes greffée au même endroit, ce
//  pré-contrôle refusait TOUJOURS : à cet instant il n'existe ni témoin ni
//  staging à jour, et c'est normal. J'avais boulonné un contrôle d'ÉTAT DU
//  MONDE sur un contrôle de CONTENU DU PAQUET ; les deux ne se jouent pas au
//  même moment. `--nur-bau` rend donc le premier usage possible, et il DIT
//  qu'il n'a pas jugé les mondes, pour que personne ne prenne son vert pour
//  une autorisation de publier.
const NUR_BAU = process.argv.includes("--nur-bau");

if (CIBLE === "produktion" && NUR_BAU) {
  console.log("ℹ  Contrôle du BUILD seul (--nur-bau) : les deux mondes n'ont PAS été comparés.");
  console.log("   Ce vert dit que le paquet est sain, pas qu'on peut le publier.");
  console.log("   La porte des deux mondes se joue une seule fois, juste avant wrangler.");
} else if (CIBLE === "produktion") {
  const { entscheide, LESUNGEN_NOETIG } = await import("./lib/divergenz.mjs");
  const { paketAusDist, zeugeLesen, JOURNAL_DATEI } = await import("./lib/divergenz-datei.mjs");

  // L'adresse réellement servie par le Worker de staging. Elle n'a PAS de route
  // sur josan-cockpit.de : staging.josan-cockpit.de ne se résout pas, et s'en
  // servir donnerait un refus fantôme à chaque bascule.
  const STAGING_URL = "https://josan-app-staging.josan-cockpit.workers.dev";

  const racine = process.cwd();
  const paket = paketAusDist(racine);
  const zeuge = zeugeLesen(racine);
  const iMotiv = process.argv.indexOf("--nur-produktion");
  const motiv = iMotiv >= 0 ? String(process.argv[iMotiv + 1] || "").trim() : "";

  const stagingPaketLesen = async () => {
    try {
      const r = await fetch(`${STAGING_URL}/?v=${Date.now()}${Math.random()}`,
        { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) return "";
      const m = (await r.text()).match(/index-[A-Za-z0-9_-]+\.js/);
      return m ? m[0] : "";
    } catch { return ""; }
  };

  // Chemin rapide : quand le témoin local est frais, le bord n'a plus rien à
  // dire — et c'est le cas normal d'un `npm run deploy:beide`.
  const schnell = entscheide({ paket, zeuge, jetzt: Date.now(), stagingLesungen: [], motiv: "" });
  const lesungen = [];
  if (!schnell.ok) {
    process.stdout.write("  … lecture du staging (trois fois, le bord converge lentement) ");
    for (let k = 0; k < LESUNGEN_NOETIG; k++) {
      if (k) await new Promise((r) => setTimeout(r, 4000));
      lesungen.push(await stagingPaketLesen());
      process.stdout.write(".");
    }
    process.stdout.write("\n");
  }

  const urteil = entscheide({ paket, zeuge, jetzt: Date.now(), stagingLesungen: lesungen, motiv });

  if (!urteil.ok) {
    console.error("\n╔══════════════════════════════════════════════════════╗");
    console.error("║  DÉPLOIEMENT REFUSÉ — LES DEUX MONDES DIVERGERAIENT  ║");
    console.error("╚══════════════════════════════════════════════════════╝");
    console.error(urteil.grund);
    console.error("");
    console.error("Publier les DEUX mondes avec le même build :");
    console.error("    npm run deploy:beide");
    console.error("");
    console.error("Et si la production seule est vraiment voulue, il faut l'écrire,");
    console.error("AVANT de publier, car le motif doit exister avant le geste :");
    console.error("    node scripts/deploy-guard.mjs produktion --nur-produktion \"le motif\"");
    console.error("    npx wrangler deploy");
    console.error("Le motif est obligatoire, il est affiché et journalisé.");
    console.error("");
    console.error("Deux choses à savoir avant de relancer :");
    console.error("  · relancer tout de suite ne changera RIEN. Les trois lectures ci-dessus");
    console.error("    couvrent douze secondes, et le bord de Cloudflare met plusieurs minutes");
    console.error("    à converger. Ce repli ne vaut que pour un staging stable depuis");
    console.error("    longtemps ; juste après une bascule, c'est le témoin qui tranche.");
    console.error("  · si le staging a bien reçu ce build, mais il y a plus de trente minutes");
    console.error("    (une suite complète jouée entre les deux, par exemple), le témoin a");
    console.error("    expiré et le refus est JUSTE : republier le staging, ou écrire un motif.");
    console.error("");
    process.exitCode = 1;
  } else if (urteil.weg === "motiv") {
    // Le journal est écrit AVANT le wrangler de production, qui est une commande
    // séparée : il enregistre donc une INTENTION, pas un fait accompli. Le dire,
    // plutôt que de laisser croire à une bascule qui a peut-être échoué ensuite.
    const ligne = `${new Date().toISOString()} PRODUKTION SEULE (intention, avant wrangler)`
      + ` paket=${paket} ${urteil.grund}`;
    try { fs.appendFileSync(path.join(racine, JOURNAL_DATEI), ligne + "\n", "utf8"); } catch { /* le journal ne bloque pas */ }
    console.warn("");
    console.warn("⚠  PRODUCTION SEULE, ASSUMÉE — le staging restera derrière.");
    console.warn("   " + urteil.grund);
    console.warn("   Écrit dans " + JOURNAL_DATEI + ".");
    console.warn("");
  } else {
    console.log(`✓ Les deux mondes resteront identiques — ${urteil.grund}`);
  }
}
