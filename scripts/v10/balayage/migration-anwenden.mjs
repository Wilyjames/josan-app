// ============================================================
//  V10 · BALAYAGE — APPLIQUER UNE MIGRATION EN PRODUCTION.
//
//  La maison avait la GARDE des migrations (migrations-wache.mjs) : elle
//  compare ce que le dépôt porte à ce que la base a reçu, et rougit quand les
//  deux divergent. Elle n'avait pas son frère : ce qui POSE la migration.
//  Faute de cet outil, chaque application passait par un script jetable
//  réécrit à la main — c'est-à-dire par du code que personne ne relit.
//
//  CE QU'IL A DÉJÀ POSÉ (l'en-tête d'avant s'arrêtait à trois migrations et
//  au nombre 54 ; il en a posé TROIS de plus ce matin — un en-tête qui
//  raconte un état disparu se met à jour, jamais ne s'efface) —
//  en production, comptes de rôle réels :
//    · 02.09 18h · 20260902180000_n403_suite_schreibrecht (K-1423) : le droit
//      d'écrire state:verwaltung, neuf rôles sur seize le perdent ;
//    · 02.09 19h · 20260902190000_q23_lohn_lesen_einsatzleitung (K-1427) :
//      l'Einsatzleitung LIT la paie sans l'écrire — permissions 242 → 246,
//      migrations 52 → 53 ;
//    · 03.09 04h · 20260903031700_rolle_aus_drole_drei_profile : la
//      traduction drole → rolle avait perdu trois profils (unterkunft,
//      fahrgemeinschaft, projektmanager) ; ils obtiennent enfin leur claim
//      user_role — migrations 53 → 54 ;
//    · 03.09 matin · 20260903090000_q13_drei_profile_rechte (Q13) : les
//      permissions miroir des trois profils ci-dessus — unterkunft 0 → 3,
//      fahrgemeinschaft 0 → 4, projektmanager 0 → 3, et jamais un euro de
//      paie ; 54 → 55 ;
//    · 03.09 matin · 20260903091000_q15_lohnsatz_select (Q15) : la
//      permission `lohnsatz.select` naît — les taux nominatifs restent aux
//      trois rôles d'hier, l'Einsatzleitung garde les euros du suivi ;
//      55 → 56 ;
//    · 03.09 matin · 20260903092000_renvoi26_kosten_zuordnung_manuell_text :
//      la RPC attendait deux uuid et l'application lui envoyait du texte
//      (« kp-1 », « Karlsruhe Gbf ») ; l'ancienne signature est déposée, la
//      neuve (text, text, text) la remplace ; 56 → 57.
//  La garde des migrations se tient donc à 57 : tout écart mesuré par
//  migrations-wache.mjs se lit contre ce nombre, empreinte des droits
//  e1334423811b… (référence re-posée le 03.09 à 06:13:56 UTC, motif
//  REFERENZ_EVOLUTION, 552 GRANTs · 74 RLS · 128 policies).
//
//  CE QUE LA TROISIÈME A APPRIS AUX NOMBRES QUE CET OUTIL IMPRIME (03.09) :
//  une migration peut être vraie sans bouger un seul compte de l'état
//  ci-dessous. 20260903031700 ne remplace qu'un corps de fonction et ne
//  remplit que des `profiles.rolle` nulles : clefs, permissions et policies
//  app_state sortent IDENTIQUES, seul `migrations` monte de un. AVANT et
//  APRÈS égaux sur trois colonnes ne veulent donc pas dire « rien n'a été
//  fait ».
//
//  ET CE QUE LES TROIS DU MATIN ONT RÉGLÉ (03.09) : les trois profils rendus
//  au serveur avaient un rôle et ZÉRO permission — c'était la question Q13,
//  posée à Wilfrid et NON un défaut de cet outil. Elle est TRANCHÉE et POSÉE
//  depuis (20260903090000) : la colonne `permissions` de l'état ci-dessous
//  est donc celle qui bouge quand ces migrations-là passent, pendant que
//  20260903092000 ne bouge que `clefs`/`migrations` — elle ne fait que
//  remplacer une signature de fonction. Laquelle des quatre a déplacé
//  l'empreinte des droits (elle a bougé : 6e27776a48da… → e1334423811b…),
//  la lecture des fichiers ne le dit pas ; c'est écrit en clair dans
//  l'en-tête de migrations-wache.mjs plutôt que deviné ici.
//
//  CE QU'IL FAIT, ET RIEN D'AUTRE :
//    1. il refuse toute version qui n'est pas un FICHIER de supabase/migrations
//       (aucun SQL ne peut lui être dicté depuis la ligne de commande) ;
//    2. il s'arrête si la version est déjà inscrite en base (idempotent) ;
//    3. il compte AVANT, exécute, inscrit la version dans
//       supabase_migrations.schema_migrations, RELIT que l'inscription a pris,
//       compte APRÈS ;
//    4. il n'imprime jamais un secret : ni le jeton, ni la clé, ni le contenu
//       des lignes — seulement des nombres et des noms de rôle ;
//    5. il ne laisse JAMAIS l'opérateur ignorer un état à moitié posé : si
//       quoi que ce soit casse après l'exécution du SQL, il DIT que la base a
//       reçu la migration et donne l'inscription à refaire à la main.
//
//  Même chemin d'accès que la garde : le jeton sbp_ du coffre Windows par
//  jeton-lesen.ps1, la référence du projet lue dans .env, le SQL exécuté par
//  l'API de gestion Supabase. Tous les chemins sont ABSOLUS, dérivés de
//  import.meta.url : la leçon K-0997 (un chemin relatif a fabriqué R08/ et
//  UserswilfrJosanV10profil/ à la racine du dépôt) vaut ici aussi.
//
//  Usage : node scripts/v10/balayage/migration-anwenden.mjs <version> [--pruefen] [--staging]
//          <version> : les 14 chiffres, OU le nom de fichier entier
//                      (20260902190000_q23_lohn_lesen_einsatzleitung.sql).
//          --pruefen : dit ce qui serait fait, n'écrit rien.
//          --staging : lit .env.staging et vise exclusivement la base de test.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename, join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const DIR = join(repo, "supabase", "migrations");
const NUR_PRUEFEN = process.argv.includes("--pruefen");
const IST_STAGING = process.argv.includes("--staging");

// 03.09.2026 — l'argument se lisait en argv[2] et se nettoyait par
// replace(/[^0-9]/g,"") : deux pièges mesurés sur les noms du dépôt.
//  ① « --pruefen 20260902190000 » (le drapeau d'abord, ce que fait la main)
//     donnait une version VIDE ;
//  ② coller le nom du fichier, le geste naturel, donnait un FAUX numéro :
//     "20260902190000_q23_lohn_lesen_einsatzleitung.sql" → "2026090219000023"
//     (le 23 de q23 recollé), puis « aucune migration ... .sql ».
// On prend donc le premier argument qui n'est pas un drapeau et on ne garde
// que sa RUNE DE TÊTE de chiffres, sur le nom de base seul.
export function versionLesen(argv) {
  const arg = argv.slice(2).find((a) => !a.startsWith("--"));
  if (!arg) return "";
  const m = basename(String(arg)).match(/^\d+/);
  return m ? m[0] : "";
}
const VERSION = versionLesen(process.argv);

function jetonLesen() {
  // 03.09.2026 — execFileSync sans timeout : un powershell qui reste pendu
  // (coffre Windows verrouillé, invite d'identité) tenait le tick pour
  // toujours. Toute attente de ce fichier est désormais BORNÉE.
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
/** ============================================================
 *  13.09.2026 — CE LECTEUR CHERCHAIT L'ADRESSE DU STAGING LA OU ELLE N'EST PAS.
 *
 *  Il lisait `VITE_SUPABASE_URL` dans `.env.staging`. Or ce fichier ne porte
 *  qu'une ligne, `VITE_UMGEBUNG` : les DEUX adresses vivent dans `.env`, sous
 *  `VITE_SUPABASE_URL_STAGING` et `VITE_SUPABASE_URL_PRODUKTION`. La commande
 *  echouait donc sur « reference du projet introuvable », sans dire ou elle
 *  avait cherche ni ce qu'elle attendait.
 *
 *  On essaie les deux formes, dans l'ordre, et le rouge NOMME ce qu'il a
 *  cherche : un outil qui dit « introuvable » sans dire ou envoie chercher.
 *  ============================================================ */
function refLesen() {
  const RE = (nom) => new RegExp(nom + "\\s*=\\s*\"?https:\\/\\/([a-z0-9]+)\\.supabase\\.co");
  const lire = (datei) => { try { return readFileSync(join(repo, datei), "utf8"); } catch { return ""; } };
  const essais = IST_STAGING
    ? [[".env.staging", "VITE_SUPABASE_URL"], [".env", "VITE_SUPABASE_URL_STAGING"]]
    : [[".env", "VITE_SUPABASE_URL"], [".env", "VITE_SUPABASE_URL_PRODUKTION"]];
  for (const [datei, nom] of essais) {
    const m = lire(datei).match(RE(nom));
    if (m) return m[1];
  }
  throw new Error("reference du projet introuvable — cherche "
    + essais.map(([d, n]) => `${n} dans ${d}`).join(", puis "));
}
async function sql(jeton, ref, query) {
  // 03.09.2026 — fetch sans borne : une API muette (réseau coupé au milieu de
  // la nuit) laissait le script attendre sans fin, migration à moitié posée.
  // Deux minutes : une migration de ce dépôt s'exécute en secondes.
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${texte.slice(0, 300)}`);
  // 03.09.2026 — ce catch rendait le TEXTE brut sans rien dire : l'appelant
  // faisait ensuite `[0]` sur une chaîne et imprimait « AVANT : undefined ».
  // Une erreur avalée est une erreur qui ment ; on la nomme. On n'imprime pas
  // le corps (il porterait des lignes) : sa longueur suffit à la diagnostiquer.
  try { return JSON.parse(texte); }
  catch { throw new Error(`reponse illisible de l'API (non-JSON, ${texte.length} caracteres)`); }
}

/** L'état que TOUTE migration de ce dépôt peut changer, en nombres seulement. */
const ETAT = `select
  (select count(*)::int from public.app_state)                                as clefs,
  (select count(*)::int from public.role_permissions)                         as permissions,
  (select count(*)::int from pg_policies
     where schemaname = 'public' and tablename = 'app_state')                 as policies_app_state,
  (select count(*)::int from supabase_migrations.schema_migrations)           as migrations`;

// 03.09.2026 — `(await sql(...))[0]` sur une réponse d'une autre forme rendait
// `undefined`, et JSON.stringify(undefined) imprimait « AVANT : undefined » :
// un chiffre manquant qui passait pour un compte. On exige la forme.
async function etatLesen(jeton, ref, quand) {
  const lignes = await sql(jeton, ref, ETAT);
  if (!Array.isArray(lignes) || !lignes.length || typeof lignes[0] !== "object")
    throw new Error(`compte ${quand} illisible : l'API n'a pas rendu une ligne de nombres`);
  return lignes[0];
}

// 03.09.2026 — le texte de la migration était collé dans un dollar-quoting
// « $mig<hasard>$ » jamais vérifié : si le SQL portait par malchance ce même
// marqueur, l'inscription cassait APRÈS l'exécution. On cherche un marqueur
// absent du texte, et la recherche est BORNÉE (jamais de boucle sans fin).
export function tagWaehlen(text, max = 1000) {
  for (let i = 0; i < max; i += 1) {
    const tag = `$mig${i}$`;
    if (!text.includes(tag)) return tag;
  }
  throw new Error("aucun marqueur de dollar-quoting libre dans le texte de la migration");
}

const main = async () => {
  if (!VERSION) throw new Error("usage : node scripts/v10/balayage/migration-anwenden.mjs <version|fichier.sql> [--pruefen] [--staging]");
  const datei = readdirSync(DIR).find((f) => f.startsWith(VERSION + "_") && f.endsWith(".sql"));
  if (!datei) throw new Error(`aucune migration ${VERSION}_*.sql dans supabase/migrations`);
  const nom = datei.replace(/^\d+_/, "").replace(/\.sql$/, "");
  const migration = readFileSync(join(DIR, datei), "utf8");

  const jeton = jetonLesen();
  const ref = refLesen();
  console.log(`cible ${IST_STAGING ? "STAGING" : "PRODUCTION"} · projet ${ref.slice(0, 4)}… · migration ${datei} (${migration.length} caracteres)`);

  const deja = await sql(jeton, ref, `select version from supabase_migrations.schema_migrations where version = '${VERSION}'`);
  if (Array.isArray(deja) && deja.length) { console.log("DEJA APPLIQUEE en base — rien a faire."); return; }

  const avant = await etatLesen(jeton, ref, "AVANT");
  console.log("AVANT :", JSON.stringify(avant));
  if (NUR_PRUEFEN) { console.log(`--pruefen : rien n'a ete ecrit (la migration ${VERSION} SERAIT executee puis inscrite).`); return; }

  // 03.09.2026 — entre l'exécution et l'inscription il y a une fenêtre : la
  // base a reçu le schéma, le registre ne le sait pas encore. Quand ça cassait
  // là, l'opérateur ne lisait qu'un « ROUGE · … » et croyait n'avoir rien fait
  // — la garde (migrations-wache.mjs) rougissait ensuite en « migration du
  // depot JAMAIS appliquee », faux. Le sol est désormais TOUJOURS rendu : ce
  // finally dit l'état réel, quoi qu'il arrive.
  let ausgefuehrt = false;
  let eingetragen = false;
  const tag = tagWaehlen(migration);
  try {
    await sql(jeton, ref, migration);
    ausgefuehrt = true;
    console.log("MIGRATION EXECUTEE.");

    // Le nom vient d'un nom de fichier : il passe par le même dollar-quoting
    // que le corps, plus aucune apostrophe ne peut casser (ni détourner) la
    // requête d'inscription.
    await sql(jeton, ref, `insert into supabase_migrations.schema_migrations (version, name, statements)
      values ('${VERSION}', ${tag}${nom}${tag}, array[${tag}${migration}${tag}]) on conflict do nothing`);

    // 03.09.2026 — « on conflict do nothing » peut ne RIEN faire sans le dire.
    // On relit : l'inscription n'est acquise que si la base la rend.
    const kontrolle = await sql(jeton, ref, `select version from supabase_migrations.schema_migrations where version = '${VERSION}'`);
    eingetragen = Array.isArray(kontrolle) && kontrolle.length > 0;
    if (!eingetragen) throw new Error("l'inscription n'a pas pris : la version reste absente de schema_migrations");
    console.log("INSCRITE dans supabase_migrations.schema_migrations.");
    console.log("APRES :", JSON.stringify(await etatLesen(jeton, ref, "APRES")));
  } finally {
    if (ausgefuehrt && !eingetragen) {
      console.log("ATTENTION — ETAT A MOITIE POSE : le SQL de la migration A ETE EXECUTE en base,");
      console.log("mais la version n'est PAS inscrite dans supabase_migrations.schema_migrations.");
      console.log(`La garde des migrations rougira en disant « ${VERSION} jamais appliquee » : c'est FAUX.`);
      console.log(`A FAIRE : rejouer cet outil (il est idempotent sur l'inscription) ou inscrire ${VERSION} (${nom}) a la main.`);
    }
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
