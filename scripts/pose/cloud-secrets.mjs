// ============================================================
//  LE .env D'UN CONTENEUR — 26.10.2026.
//
//  POURQUOI CE SCRIPT EXISTE. Chez Cloudflare, les identifiants Supabase sont
//  CUITS dans le build (scripts/deploy-guard.mjs le dit en tete) : c'est le
//  `.env` present au moment du `npm run build` qui decide a quelle base l'app
//  parlera. Or `.env` est ignore par git (.gitignore:16-17) — il n'a jamais
//  voyage, et c'est voulu. Une session cloud clone donc un arbre SANS `.env`,
//  compile un paquet sans adresse ni clef, et le garde-fou le refuse avant
//  wrangler : « Le build ne porte pas les DEUX mondes », puis « AUCUNE CLEF ».
//  C'etait la seule raison pour laquelle on ne pouvait pas poser depuis le
//  cloud.
//
//  CE QU'IL FAIT. Il prend les valeurs dans l'ENVIRONNEMENT du conteneur (les
//  secrets de l'environnement cloud, poses une fois pour toutes par le propriétaire
//  dans son interface) et en ecrit le `.env` que le build attend. Rien d'autre :
//  il ne compile pas, il ne publie pas, il ne joint aucun service.
//
//  CE QU'IL N'IMPRIME JAMAIS. Aucune valeur de clef, ni entiere, ni tronquee,
//  ni sa longueur. Les adresses, si : le paquet publie les porte de toute
//  facon, et le garde-fou les affiche deja.
//
//  QUATRE REFUS, parce qu'un `.env` a moitie juste est pire qu'un `.env`
//  absent — l'absence se voit, la moitie passe :
//   · une variable manquante est NOMMEE, et rien n'est ecrit ;
//   · une adresse qui n'a pas la forme d'un hote Supabase : refus, sinon le
//     garde dira « le build parle a une base INCONNUE » apres dix minutes de
//     compilation ;
//   · deux mondes a la MEME adresse, ou a la MEME clef : c'est un monde qui
//     parle avec les identifiants de l'autre. Le garde exige deja deux clefs
//     distinctes ; on le dit ici, avant le build, pas apres ;
//   · VITE_VAPID_PUBLIC_KEY vide n'est PAS un detail. Sans elle,
//     `src/modules/notifications/push.js:121` rend « kein_schluessel » et la
//     carte Profil > Benachrichtigungen dit « noch nicht eingerichtet » : une
//     pose depuis le cloud retirerait le push a tout le monde, en silence, et
//     personne ne relierait la panne a la pose. Il faut donc l'ecrire pour
//     s'en passer (--ohne-push), et le script dit alors ce que ca coute.
//
//  UN `.env` DEJA PRESENT N'EST JAMAIS ECRASE sans qu'on le demande
//  (--ueberschreiben), et ce n'est pas une politesse : sur le poste de
//  le propriétaire, c'est le sien qui fait foi, et un ecrasement silencieux par un
//  environnement incomplet ferait parler la production a la base de test.
//
//  USAGE :  node scripts/pose/cloud-secrets.mjs               (ecrit ./.env)
//           node scripts/pose/cloud-secrets.mjs --pruefen     (juge, n'ecrit rien)
//           node scripts/pose/cloud-secrets.mjs --ziel /tmp/x (essai ailleurs)
//           --ueberschreiben   remplace un .env deja la
//           --ohne-push        assume un build sans push, et le dit
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const drapeau = (nom) => args.includes(nom);
const option = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? String(args[i + 1] || "").trim() : "";
};

const PRUEFEN = drapeau("--pruefen");
const UEBERSCHREIBEN = drapeau("--ueberschreiben");
const OHNE_PUSH = drapeau("--ohne-push");
const ZIEL = path.resolve(process.cwd(), option("--ziel") || ".env");

const stop = (msg) => {
  console.error("\n╔══════════════════════════════════════════════════════════╗");
  console.error("║  .env NON ECRIT                                          ║");
  console.error("╚══════════════════════════════════════════════════════════╝");
  console.error(msg + "\n");
  process.exit(1);
};

// ------------------------------------------------------------
//  CE QU'ON ATTEND DE L'ENVIRONNEMENT. Les memes noms que `.env.example`,
//  pour qu'il n'y ait pas deux vocabulaires : ce qui est ecrit dans le modele
//  suivi par git est ce qu'on demande au conteneur.
// ------------------------------------------------------------
const HOTE_SUPABASE = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/;

const ATTENDU = [
  { nom: "VITE_SUPABASE_URL_PRODUKTION", genre: "adresse" },
  { nom: "VITE_SUPABASE_KEY_PRODUKTION", genre: "clef" },
  { nom: "VITE_SUPABASE_URL_STAGING", genre: "adresse" },
  { nom: "VITE_SUPABASE_KEY_STAGING", genre: "clef" },
  { nom: "VITE_VAPID_PUBLIC_KEY", genre: "clef-push" },
];

// ------------------------------------------------------------
//  QUI FAIT FOI, ET DANS QUEL ORDRE — corrige le 26.10 en jouant la chaine.
//
//  Mon premier jet demandait l'environnement d'abord : sur le poste de le propriétaire,
//  qui a deja son `.env`, la chaine mourait a l'etape ① en reclamant cinq
//  variables dont elle n'avait aucun besoin. Le fichier est l'autorite quand il
//  existe ; l'environnement n'est que la SOURCE dont on le fabrique quand il
//  manque. Un conteneur au deuxieme passage est dans le meme cas que le poste.
//
//  Mais « present » n'est pas « complet » : un `.env` auquel manque la clef du
//  staging passerait ici et se ferait refuser dix minutes plus tard, par le
//  garde-fou, apres la compilation. On lit donc les NOMS qu'il porte — jamais
//  une valeur, rien n'est imprime — et on le dit tout de suite.
// ------------------------------------------------------------
//  Le motif est celui du garde-fou (`envWert`, scripts/deploy-guard.mjs) : une
//  COPIE, qui devient perimee le jour ou le garde change de lecture. C'est
//  ecrit ici pour qu'on le sache.
const valeurDans = (texte, nom) => {
  const m = texte.match(new RegExp("^" + nom + String.raw`\s*=\s*"?([^"\r\n]+)`, "m"));
  return m ? m[1].trim() : "";
};

if (fs.existsSync(ZIEL) && !UEBERSCHREIBEN) {
  const deja = fs.readFileSync(ZIEL, "utf8");
  const vides = ATTENDU
    .filter(({ nom, genre }) => !(genre === "clef-push" && OHNE_PUSH))
    .filter(({ nom }) => !valeurDans(deja, nom))
    .map(({ nom }) => nom);
  if (vides.length)
    stop(`${ZIEL} existe, mais le garde-fou n'y lira pas :\n`
      + vides.map((n) => "  · " + n).join("\n")
      + `\n\nUn .env incomplet ne se voit qu'apres la compilation, par un refus du\n`
      + `garde-fou. Deux issues : completer ce fichier a la main, ou le remplacer\n`
      + `par ce que porte l'environnement du conteneur (--ueberschreiben).\n`
      + (vides.includes("VITE_VAPID_PUBLIC_KEY")
        ? `\nSeule la clef VAPID manque : --ohne-push l'assume, et dit ce qu'elle coute.\n`
        : ""));
  console.log(`ℹ  ${ZIEL} existe et porte les ${ATTENDU.length - (OHNE_PUSH ? 1 : 0)} valeurs attendues :`);
  console.log(`   c'est LUI qui fait foi, je n'y touche pas. (aucune valeur imprimee)`);
  console.log(`   Pour le remplacer par ce que porte l'environnement : --ueberschreiben`);
  process.exit(0);
}

const lu = new Map();
const manquent = [];
for (const { nom, genre } of ATTENDU) {
  const v = String(process.env[nom] || "").trim();
  if (!v) {
    if (genre === "clef-push" && OHNE_PUSH) continue;
    manquent.push(nom);
    continue;
  }
  lu.set(nom, v);
}

if (manquent.length)
  stop(`Ces variables ne sont pas dans l'environnement :\n`
    + manquent.map((n) => "  · " + n).join("\n")
    + `\n\nElles vivent dans les secrets de l'environnement cloud, pas dans le depot.\n`
    + `Mode d'emploi : docs/POSE-DEPUIS-LE-CLOUD.md\n`
    + (manquent.includes("VITE_VAPID_PUBLIC_KEY")
      ? `\nVITE_VAPID_PUBLIC_KEY manque : sans elle le paquet publie retire le push\n`
        + `a tout le monde, sans un mot. Pour l'assumer quand meme : --ohne-push.\n`
      : ""));

// ------------------------------------------------------------
//  LA FORME, AVANT LE BUILD. Dix minutes de compilation pour s'entendre dire
//  « base INCONNUE » est un cout qu'on n'a pas a payer deux fois.
// ------------------------------------------------------------
const refs = new Map();
for (const { nom, genre } of ATTENDU) {
  const v = lu.get(nom);
  if (v === undefined) continue;
  if (/[\r\n"]/.test(v))
    stop(`${nom} porte un retour a la ligne ou un guillemet. Une valeur qui ne tient\n`
      + `pas sur une ligne ne se met pas dans un .env : la relire a la source.`);
  if (genre === "adresse") {
    const m = v.match(HOTE_SUPABASE);
    if (!m)
      stop(`${nom} n'a pas la forme d'un hote Supabase.\n`
        + `Attendu : https://<vingt-signes>.supabase.co\n`
        + `(la valeur n'est pas imprimee ici)`);
    refs.set(nom, m[1]);
  } else if (v.length < 20) {
    stop(`${nom} fait moins de vingt signes — ce n'est pas une clef publiable.\n`
      + `Formes vivantes : sb_publishable_… ou eyJ…. . (jamais imprimees ici)`);
  }
}

const refProd = refs.get("VITE_SUPABASE_URL_PRODUKTION");
const refStag = refs.get("VITE_SUPABASE_URL_STAGING");
if (refProd && refStag && refProd === refStag)
  stop(`Les deux mondes portent la MEME adresse (${refProd}.supabase.co).\n`
    + `Un seul build sert staging ET production, et il choisit par le nom d'hote :\n`
    + `avec une seule adresse, le staging ecrirait dans la base de production.`);
if (lu.get("VITE_SUPABASE_KEY_PRODUKTION") === lu.get("VITE_SUPABASE_KEY_STAGING"))
  stop(`Les deux mondes portent la MEME clef. Il en faut une par monde : une clef\n`
    + `partagee veut dire qu'un monde parle avec les identifiants de l'autre, et\n`
    + `le garde-fou du deploiement le refusera (il exige deux clefs distinctes).`);

// ------------------------------------------------------------
//  LE FICHIER. Les deux anciennes variables (repli du monde de production,
//  lues par src/supabase.js:40-42) sont DERIVEES de celles de production, pas
//  redemandees a l'environnement : deux sources pour une meme valeur, c'est
//  un jour ou elles divergent.
// ------------------------------------------------------------
const q = (nom) => `${nom}="${lu.get(nom) || ""}"`;
const contenu = [
  `# .env ecrit le ${new Date().toISOString()} par scripts/pose/cloud-secrets.mjs,`,
  `# depuis l'environnement du conteneur. Modele suivi par git : .env.example.`,
  `# Ignore par git (.gitignore:16-17) : il ne doit jamais etre commite.`,
  `# Les clefs sont PUBLIABLES (faites pour le navigateur, RLS protege les donnees).`,
  ``,
  q("VITE_SUPABASE_URL_PRODUKTION"),
  q("VITE_SUPABASE_KEY_PRODUKTION"),
  q("VITE_SUPABASE_URL_STAGING"),
  q("VITE_SUPABASE_KEY_STAGING"),
  ``,
  `# Le monde se choisit a l'execution par le nom d'hote (src/lib/umgebung.js).`,
  `# Cette ligne ne sert plus qu'au serveur de dev Vite sur localhost.`,
  `VITE_UMGEBUNG="produktion"`,
  ``,
  `# Repli historique du monde de production (src/supabase.js:40-42), DERIVE des`,
  `# valeurs ci-dessus — jamais redemande a l'environnement.`,
  q("VITE_SUPABASE_URL_PRODUKTION").replace("_URL_PRODUKTION", "_URL"),
  q("VITE_SUPABASE_KEY_PRODUKTION").replace("_KEY_PRODUKTION", "_KEY"),
  ``,
  `# Moitie PUBLIQUE de la paire VAPID (src/modules/notifications/push.js).`,
  OHNE_PUSH && !lu.has("VITE_VAPID_PUBLIC_KEY")
    ? `VITE_VAPID_PUBLIC_KEY=""`
    : q("VITE_VAPID_PUBLIC_KEY"),
  ``,
].join("\n");

if (PRUEFEN) {
  console.log(`✓ L'environnement porte de quoi ecrire un .env complet :`);
  console.log(`  produktion ${refProd}.supabase.co · staging ${refStag}.supabase.co`);
  console.log(`  deux clefs distinctes, et ${lu.has("VITE_VAPID_PUBLIC_KEY") ? "la clef VAPID" : "AUCUNE clef VAPID (--ohne-push)"}.`);
  console.log(`  Rien n'a ete ecrit (--pruefen). Cible qui serait ecrite : ${ZIEL}`);
  process.exit(0);
}

fs.writeFileSync(ZIEL, contenu, { encoding: "utf8", mode: 0o600 });

// ------------------------------------------------------------
//  ON RELIT CE QU'ON VIENT D'ECRIRE, AVEC LE MOTIF DU GARDE-FOU. Ecrire un
//  fichier n'est pas prouver qu'il sera lu : le garde lit `.env` pour juger les
//  clefs du dist SUR LEUR VALEUR et non sur leur forme. Si son motif ne
//  retrouvait pas ce qu'on vient d'ecrire, il retomberait sans un mot sur son
//  repli — un controle plus faible, et personne ne le saurait.
// ------------------------------------------------------------
const relu = fs.readFileSync(ZIEL, "utf8");
const illisibles = [...lu.keys()].filter((n) => valeurDans(relu, n) !== lu.get(n));
if (illisibles.length) {
  fs.rmSync(ZIEL, { force: true });
  stop(`Le fichier ecrit n'est pas relu a l'identique par le motif du garde-fou :\n`
    + illisibles.map((n) => "  · " + n).join("\n")
    + `\nIl a ete retire plutot que laisse en place : un .env que le garde ne sait\n`
    + `pas lire le fait retomber en silence sur un controle plus faible.`);
}

console.log(`✓ ${ZIEL} ecrit (${Buffer.byteLength(contenu)} octets, droits 600).`);
console.log(`  produktion ${refProd}.supabase.co · staging ${refStag}.supabase.co`);
console.log(`  ${lu.size} valeurs prises dans l'environnement, aucune imprimee ici.`);
console.log(`  Relu a l'identique par le motif du garde-fou (il jugera sur la VALEUR).`);
if (!lu.has("VITE_VAPID_PUBLIC_KEY"))
  console.log(`⚠  SANS clef VAPID : le paquet publie dira « noch nicht eingerichtet »\n`
    + `   dans Profil > Benachrichtigungen, et personne ne recevra de push.`);
