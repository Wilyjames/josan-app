// ============================================================
//  LE CONDUCTEUR DE LA SEQUENCE FINALE DU BLOC BE (24.09.2026).
//
//  POURQUOI IL EXISTE. Ordre de le propriétaire du 24.09, 04 h 30 : « fais tout pour
//  avoir 100 % de Seitenabdeckung ». Une vingtaine de fonctions des 469 ne
//  se prouvent qu en detruisant le monde de la campagne VT2609 (restaurer,
//  vider le Verlauf, remettre les tableaux a zero, liberer le stockage des
//  LN, rouvrir septembre, basculer la Sperrregel de toute la maison...).
//  le propriétaire a leve le 23.09 l ordre du 13.09 (« ne pas effacer les donnees
//  de test ») pour UNE sequence, sur le staging SEULEMENT :
//
//      photo A  ->  gestes irreversibles ou destructeurs  ->  restauration de A
//
//  Les branches armees des lots sont ecrites et commitees (master-1..-4,
//  verwaltung-1/-2, et celles que d autres agents ajoutent). Ce qui manquait,
//  c est celui qui les joue dans le bon ordre, une a une, en relisant chaque
//  verdict, et qui ne quitte JAMAIS la fenetre sans avoir tente le retour.
//
//  CE QU IL FAIT, DANS CET ORDRE.
//   1. Il lit le plan : docs/AUTOPILOT/VT2609/BE-SCHLUSS.json (le squelette
//      master et verwaltung) plus les fragments des autres agents,
//      docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/*.json. Il les FUSIONNE par regle
//      (`ordnen`) et les VALIDE (`planPruefen`, la meme fonction que le banc
//      v10.be-schluss) : une etape mal placee, une ancre inconnue, une
//      variable interdite, une adresse qui n est pas le staging, et rien ne
//      se joue.
//   2. `--liste` montre chaque etape, ses variables, et l EMPREINTE du plan.
//      Jouer exige `--ja-ich-will <empreinte>` : on ne joue que le plan
//      qu on a lu. Un fragment arrive entre la liste et le lancement change
//      l empreinte, et le conducteur refuse.
//   3. Il refuse de tourner si un autre jeu d ecran vit (be-treiben, be-lauf,
//      schirm.mjs, spielen.mjs, un autre be-schluss) ou si l hote n est pas
//      le staging, et il lit le build servi contre BE-BUILD.txt.
//   4. Il joue chaque etape par UN `be-lauf` separe
//      (`--profil X --anker Y --register-nur PASS,FAIL --ausgabe <fichier>`),
//      avec les variables de CETTE etape seulement : toute variable JOSAN_BE_*
//      heritee du shell est retiree, pour qu un armement oublie dans la
//      console n arme pas l etape d a cote. L hote est force au staging.
//   5. Apres chaque etape, il relit la ligne ecrite (`--ausgabe`, la ligne
//      entiere, `lu` compris) : un PASS depend de la relecture faite par la
//      recette, jamais d un code de sortie.
//   6. Il tient un journal : docs/AUTOPILOT/VT2609/BE-BEFUNDE/schluss-<date>.jsonl
//      (etape, commande, statut, grund), et l etat partage de la sequence
//      dans SEQUENZ-STAND.json (_master-gemeinsam.mjs : chemin et empreinte de
//      la photo A), sous la cle `schluss`.
//
//  LES TROIS REGLES QUI NE SE DISCUTENT PAS.
//   A. PAS DE PHOTO A, PAS DE SEQUENCE. Sans `lu.photo_a.sequenz_bereit ===
//      true`, un fichier d etat qui nomme la meme empreinte et
//      `photoAusStand({ fuerZerstoerung: true })`, on s arrete (code 4) :
//      rien n a ete touche.
//   B. UN FAIL DANS LA FENETRE ARRETE LA FENETRE (code 4), sauf `--weiter`.
//      Mais des qu une etape qui ecrit a ete lancee apres la photo A, on ne
//      sort JAMAIS sans avoir tente la restauration : elle est le retour. Elle
//      se joue apres un FAIL, apres une coupure, apres un autre jeu d ecran
//      surgi en route, et le journal le dit.
//   C. LA RESTAURATION SE JOUE DEUX FOIS, PUIS LE RETOUR. Le premier passage
//      rend A ; le second fait naitre un point de retour ↩ qui ramene a une
//      maison DEJA rendue a A, de sorte que « Letzte Wiederherstellung
//      rueckgaengig » se prouve sans ramener la maison detruite. Si le premier
//      echoue, le second en est la reprise et le retour n est pas joue. Si le
//      retour echoue, une restauration de A de plus repare. Si rien ne rend
//      A : ALARME (code 5), et la marche a suivre a la main.
//
//   D. LES DESTRUCTEURS DE TABLES, SUR LE STAGING SEULEMENT, SOUS LA PHOTO A
//      DES TABLES (decision de le propriétaire du 24.09, « Oui, staging seul », photo
//      A avant et restauration apres, jamais en production). La photo A de
//      l app ne porte que le magasin ; `master-backfill-tables` (PREMIER
//      destructeur : il lit le magasin entier) et `master-werksreset`
//      (DERNIER, la restauration juste derriere) ecrivent les TABLES. Donc :
//       ① juste apres la photo A, le conducteur prend la PHOTO A DES TABLES
//         (`be_schluss_photo.photo_nehmen()`, migration staging-seulement
//         supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql)
//         et la relit (`photo_pruefen()` : les tables vivantes redisent la
//         photo). Sans elle, pas de sequence : code 4, rien n a ete touche ;
//       ② devant chaque destructeur de tables, sa porte (`schlussTor`) : l hote
//         de l etape est le staging et il sert le build attendu, la photo A
//         est intacte et assez recente, la restauration entiere est planifiee
//         APRES lui, et la photo A des tables de CETTE sequence est en base
//         (meme photo_id, pas encore rendue). Une condition manque : l etape
//         n est pas lancee, la fenetre s arrete, la restauration se joue ;
//       ③ le compte des tables avant et apres chaque destructeur de tables
//         (`betriebsdaten_zaehlen()`, lecture seule) va au journal : ce qu il
//         a vraiment fait, qu aucun ecran ne rend ;
//       ④ apres la restauration de A (le magasin), LE RETOUR DES TABLES
//         (`photo_zurueck(photo_id)` : declencheurs a l ecart le temps du
//         retour, parents d abord, identites gardees, colonnes generees
//         recalculees, chaque clef etrangere verifiee, sequences recalees)
//         puis une RELECTURE separee (`photo_pruefen()`) : les empreintes
//         (compte + md5 par table) doivent redire la photo. Avant de le
//         lancer, la base est RELUE, comme devant chaque destructeur : elle
//         doit porter la photo de CETTE sequence, prise et pas rendue, et la
//         requete la NOMME (la base refuse d en rendre une autre). Sinon
//         ALARME TABLES (code 5) et ARRET : aucune relecture ne se joue sur
//         des tables qui ne sont pas celles de A. Ce que la base porte alors
//         se lit (`--tabellen-lesen`), il ne se devine pas.
//      Les requetes sont FIGEES (TABELLEN_SQL, PHOTO_SQL, RECHTE_SQL), sur le
//      monde « staging » et lui seul, par la porte SQL du depot. Une seule
//      compose quoi que ce soit : celle du retour, qui nomme la photo, et
//      l identifiant ne passe qu apres un motif uuid strict (`zurueckSql`).
//      Chacune des trois portes pose au serveur son propre plafond de duree
//      (10 min : sans lui le monde couperait a 2 min, au milieu du travail),
//      et les plafonds du depot restent au dessus. Les fonctions
//      refusent de tourner hors du cluster du staging, et la migration refuse
//      de s y poser. Hors du staging, les deux ancres et leurs variables sont
//      refusees par `planPruefen`. Les recettes (master-1) ont leur propre
//      porte avant tout clic : garde d hote, photo A de la sequence, fenetre
//      ouverte, photo A des tables pas encore rendue. « v2-Rollen setzen »
//      reste JAMAIS (JOSAN_BE_V2ROLLEN) : il n en a pas besoin (BE-SCHLUSS.md).
//      `--tabellen-lesen` relit, sans rien ecrire, les droits des fonctions et
//      la photo en base ; `--tabellen-probe` est l essai a blanc (photo puis
//      retour sans aucun destructeur : empreintes identiques).
//
//  CE QU IL NE FAIT PAS. Il ne juge aucune fonction : la recette decide PASS,
//  FAIL ou BLOCKED sur ce que l ecran RELIT. Il ne touche jamais la
//  production, ne tape aucun mot de passe, n ecrit aucune adresse dans le
//  depot (l adresse d une invitation vient du pupitre), et n assouplit
//  aucune garde : les variables qui en relachent une (plafond d age de la
//  photo, date de cloture de septembre, fichier de photo impose) sont
//  interdites au plan et retirees de l environnement.
//
//  CODES DE SORTIE
//    0  sequence complete, toutes les etapes PASS (un premier temps « spielen »
//       rendu BLOCKED compte quand son second temps « nachlesen » est PASS)
//    1  sequence complete et maison rendue, mais tout n est pas PASS
//    2  usage : plan invalide, empreinte absente ou perimee
//    3  refus avant d agir : autre jeu d ecran, hote, build, detection
//       impossible (ou, en cours de route, build change AVANT tout geste)
//    4  arret sur un FAIL ou sur une porte fermee, ou pas de photo A des
//       tables (la restauration a ete jouee si la fenetre avait ecrit)
//    5  ALARME : la maison n est peut-etre pas rendue a la photo A ; ou ALARME
//       TABLES : les tables ne redisent pas la photo A des tables apres leur
//       retour (ou le retour a echoue ; la photo reste intacte en base)
//
//  USAGE
//    node scripts/v10/kampagne/be-schluss.mjs --liste
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte>
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --weiter
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-restauration
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-nachlesen
//    node scripts/v10/kampagne/be-schluss.mjs --tabellen-lesen    (lecture seule)
//    node scripts/v10/kampagne/be-schluss.mjs --tabellen-probe    (essai a blanc)
//  Voir docs/AUTOPILOT/VT2609/BE-SCHLUSS.md.
// ============================================================
import { spawnSync } from "node:child_process";
import { readFileSync, appendFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { schonGespielt } from "./be-lauf.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const VT = join(REPO, "docs", "AUTOPILOT", "VT2609");
export const SCHLUSS_DATEI = join(VT, "BE-SCHLUSS.json");
export const FRAGMENT_ORDNER = join(VT, "BE-SCHLUSS.d");
const PLAN_DATEI = join(VT, "BE-PLAN.json");
const LOSE_DATEI = join(VT, "BE-LOSE.json");
const BUILD_DATEI = join(VT, "BE-BUILD.txt");
const BEFUNDE = join(VT, "BE-BEFUNDE");
/** docs/AUTOPILOT/local/ est ignore par git : les sorties de be-lauf y restent. */
const AUSGABE_ORDNER = join(REPO, "docs", "AUTOPILOT", "local", "schluss");
const BE_LAUF = join(ICI, "be-lauf.mjs");
const MASTER_GEMEINSAM = join(REPO, "scripts", "v10", "schirm", "proben", "be", "_master-gemeinsam.mjs");

// ------------------------------------------------------------
//  L HOTE : LE STAGING, ET LUI SEUL
// ------------------------------------------------------------
/** La meme adresse que be-treiben (URL) et _master-gemeinsam (STAGING_HOST) ;
 *  le lancement verifie que les deux s accordent avant de jouer. */
export const STAGING_URL = "https://josan-app-staging.josan-cockpit.workers.dev";
export const STAGING_HOST = new URL(STAGING_URL).host;

/** Chaque adresse http(s) qu un texte porte : son hote doit etre le staging. */
export function fremdeHosts(text) {
  const aus = [];
  const re = /https?:\/\/([^/\s"'`<>)]+)/gi;
  let m;
  while ((m = re.exec(String(text || "")))) {
    const host = m[1].toLowerCase().replace(/:\d+$/, "");
    if (host !== STAGING_HOST) aus.push(host);
  }
  return [...new Set(aus)];
}
/** Le domaine de la production (et ses sous-domaines), reconnu pour etre
 *  REFUSE : aucune etape du plan ne peut le nommer. */
const PRODUKTION = /josan-cockpit\.de(?![a-z0-9-])/i;
export const nenntProduktion = (text) => PRODUKTION.test(String(text || "")) || fremdeHosts(text).length > 0;

// ------------------------------------------------------------
//  LE PLAN IMPOSE DU MASTER
// ------------------------------------------------------------
export const PHOTO = "master-backup-herunterladen";
/** Les destructeurs du master, dans l ordre impose : le BACKFILL d abord
 *  (24.09, decision de le propriétaire : il recopie le magasin dans les tables, et
 *  il le lit ENTIER avant que les autres ne le vident ; il n ecrit que des
 *  tables, que la photo A des tables rend), puis la reouverture de septembre
 *  et son point de retour (la reouverture exige que le panneau de septembre
 *  rende les chiffres de A : il faut le lire AVANT que les tableaux soient
 *  vides), le stockage, les chantiers orphelins (avant la remise a zero, qui
 *  viderait ce qu ils balaient), les tableaux, le Verlauf (il porte la
 *  preuve des autres), et la SORTIE D USINE en tout dernier : apres elle la
 *  maison est vide, et plus rien ne se joue avant la restauration de A. */
export const ZERSTOERER = [
  "master-backfill-tables",
  "master-mois-reouvrir", "master-backup-mois-reouvert", "master-speicher-freigeben",
  "master-baustellen-waisen", "master-dashboards-zuruecksetzen", "master-protokolle-leeren",
  "master-werksreset",
];
export const RESTAURER = "master-backup-restaurer";
export const RUECKGAENGIG = "master-backup-rueckgaengig";
/** La restauration : deux passages, puis le retour. */
export const RESTAURATION = [RESTAURER, RESTAURER, RUECKGAENGIG];
export const KONTROLLE = ["master-lupe-datei"];
/** Les ancres que cette fenetre ne joue JAMAIS, quel que soit l hote. Vide
 *  depuis la photo A des tables (24.09) : le backfill, qui ecrit des tables
 *  de reference, le lien profiles.mitarbeiter_uuid et des lignes de saisie
 *  qu aucune sauvegarde de l app ne couvrait, est rendu par elle. La liste
 *  reste : une ancre qu aucun retour ne rend y retournerait. */
export const NIE_ANKER = [];
/** Les DESTRUCTEURS DE TABLES, que la fenetre joue sur le STAGING SEULEMENT
 *  (decision de le propriétaire du 24.09, « Oui, staging seul », photo A avant et
 *  restauration apres), sous la photo A des tables (regle D). Sur tout autre
 *  hote, ils sont refuses comme NIE_ANKER. */
export const NUR_STAGING_ANKER = ["master-backfill-tables", "master-werksreset"];
/** Ceux que la restauration de A doit suivre IMMEDIATEMENT : apres la sortie
 *  d usine la maison est vide, rien ne se joue dedans. */
export const DIREKT_VOR_RESTAURATION = ["master-werksreset"];
/** Les destructeurs qui se jouent en DEUX temps : `spielen` dans la fenetre,
 *  `nachlesen` apres la restauration, qui relit que la maison est revenue. */
export const ZWEI_ZEITEN_FIX = ["master-werksreset"];
/** Les etapes qu aucun cap de duree ne coupe : elles restaurent la maison,
 *  et une page tuee en chemin laisse une maison a moitie rendue. La sortie
 *  d usine n en est pas : elle ne clique aucun retour, sa propre attente est
 *  bornee (30 min), et le cap des destructeurs la couvre. */
export const OHNE_CAP = ["master-backup-mois-reouvert"];
/** REGLE D, LE MONDE DES TABLES : « staging », et lui seul. Chaque requete
 *  part par la porte SQL du depot (scripts/v10/balayage/sql-mondes.mjs, jeton
 *  jamais imprime), dans un processus fils (ce conducteur est synchrone), et
 *  chaque requete est FIGEE ci-dessous : aucune ne se compose a l execution. */
export const TABELLEN_MONDE = "staging";
const SQL_MONDES = join(REPO, "scripts", "v10", "balayage", "sql-mondes.mjs");
/** Le compte des tables de saisie, avant et apres chaque destructeur de
 *  tables, pour le journal. Lecture seule (`betriebsdaten_zaehlen()` est
 *  STABLE : PL/pgSQL y refuse toute ecriture). */
export const TABELLEN_SQL = "select public.betriebsdaten_zaehlen() as z";
/** LA PHOTO A DES TABLES (supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql).
 *  `nehmen` et `zurueck` ecrivent (au staging seul : les fonctions refusent
 *  tout autre cluster) ; `pruefen` lit. Le conducteur n appelle JAMAIS
 *  `photo_nehmen(true)` (le remplacement d une photo pas rendue dont les
 *  tables ont bouge) : c est un geste de le propriétaire, a la main.
 *
 *  LE BUDGET DE DUREE, POSE PAR LA REQUETE ELLE MEME. Les trois portes sont
 *  chacune UNE instruction qui touche les 205 tables de la photo (verrous,
 *  copies ou vidage-rechargement, 836 index, 465 clefs etrangeres verifiees,
 *  deux passes d empreintes : compte et md5 des md5 des lignes triees). Or
 *  `statement_timeout` vaut 2 min sur le staging (relu le 24.09) : sans rien,
 *  c est le MONDE qui couperait, bien avant les plafonds du depot, et un
 *  appel coupe apres le commit se lirait comme un echec. Chaque requete pose
 *  donc son propre plafond avant son select ; `statement_timeout` est USERSET,
 *  et chaque instruction d un corps a plusieurs instructions rearme son
 *  minuteur a son demarrage. Les plafonds du depot (FRIST_LANG) restent au
 *  dessus : le serveur est le seul a couper. `zurueck` est un GABARIT : seul
 *  l identifiant de la photo s y compose, par `zurueckSql`, apres avoir passe
 *  un motif uuid strict. */
export const PHOTO_ZEIT = "10min";
export const PHOTO_SQL = {
  nehmen: `set statement_timeout = '${PHOTO_ZEIT}'; select be_schluss_photo.photo_nehmen() as p`,
  pruefen: `set statement_timeout = '${PHOTO_ZEIT}'; select be_schluss_photo.photo_pruefen() as p`,
  zurueck: `set statement_timeout = '${PHOTO_ZEIT}'; select be_schluss_photo.photo_zurueck('%PHOTO_ID%'::uuid) as p`,
};
/** LA REQUETE DU RETOUR, la seule qui nomme quelque chose : la photo a rendre.
 *  Le conducteur la NOMME toujours, pour que la base refuse de rendre une
 *  autre photo que celle de cette sequence (le fichier d etat peut mentir, la
 *  base non). L identifiant vient de la base, et il ne passe que s il a
 *  exactement la forme d un uuid : rien d autre n entre dans le gabarit. */
export function zurueckSql(photoId) {
  const id = String(photoId == null ? "" : photoId);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) {
    throw new Error(`photo_id illisible (« ${id.slice(0, 40)} ») : le retour des tables n est PAS lance`);
  }
  return PHOTO_SQL.zurueck.replace("%PHOTO_ID%", id);
}
/** La relecture des droits des fonctions de la photo, en lecture seule. */
export const RECHTE_SQL = "select p.proname, p.prosecdef as sd, coalesce(array_to_string(p.proconfig, ' '), '') as konfig, "
  + "pg_get_userbyid(p.proowner) as eigner, "
  + "has_function_privilege('anon', p.oid, 'execute') as anon, "
  + "has_function_privilege('authenticated', p.oid, 'execute') as authenticated, "
  + "has_function_privilege('service_role', p.oid, 'execute') as service_role, "
  + "exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public, "
  + "has_schema_privilege('anon', n.oid, 'usage') as schema_anon, "
  + "has_schema_privilege('authenticated', n.oid, 'usage') as schema_authenticated, "
  + "has_schema_privilege('service_role', n.oid, 'usage') as schema_service_role, "
  + "(select system_identifier::text from pg_control_system()) as cluster "
  + "from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'be_schluss_photo' order by p.proname";
/** L identifiant du cluster du staging, relu en lecture seule le 24.09 (la
 *  production en porte un autre) : la garde de la migration et des fonctions
 *  le porte ; `--tabellen-lesen` verifie qu il lit ce cluster-la. */
export const STAGING_CLUSTER = "7666007964130682852";
/** Les portes de la photo (security definer) et ses aides. Toutes les neuf
 *  sont au PROPRIETAIRE seul : ni anon, ni authenticated, ni public, ni
 *  service_role. Le conducteur passe par l API de gestion, ou `current_user`
 *  est « postgres », le proprietaire : il n a besoin d aucun grant. */
export const PHOTO_TUEREN = ["photo_nehmen", "photo_pruefen", "photo_verwerfen", "photo_zurueck"];
export const PHOTO_HILFEN = ["abdruck", "menge", "reihenfolge", "vergleich", "wache"];

/** La sortie de sql-mondes pour TABELLEN_SQL, lue. Fonction pure : rend
 *  { ok, zeilen, tabellen, am } ou { ok: false, grund }. Un compte qui n a
 *  pas exactement la forme attendue n est pas un compte. */
export function tabellenZaehlungLesen(stdout) {
  let arr;
  try { arr = JSON.parse(String(stdout || "")); } catch { return { ok: false, grund: "la sortie de sql-mondes n est pas du JSON" }; }
  const z = Array.isArray(arr) && arr.length === 1 && arr[0] ? arr[0].z : null;
  if (!z || typeof z !== "object" || !z.tabellen || typeof z.tabellen !== "object" || Array.isArray(z.tabellen)
    || !Number.isFinite(Number(z.zeilen))) {
    return { ok: false, grund: "la sortie de sql-mondes ne porte pas betriebsdaten_zaehlen() (z.zeilen, z.tabellen)" };
  }
  const tabellen = {};
  for (const [t, n] of Object.entries(z.tabellen)) {
    if (!Number.isFinite(Number(n))) return { ok: false, grund: `compte illisible pour la table ${t}` };
    tabellen[t] = Number(n);
  }
  return { ok: true, zeilen: Number(z.zeilen), tabellen, am: z.am || null };
}

/** La sortie de sql-mondes pour une requete de PHOTO_SQL, lue. Fonction
 *  pure : rend { ok: true, ...reponse } ou { ok: false, grund }. */
export function photoAntwortLesen(stdout) {
  let arr;
  try { arr = JSON.parse(String(stdout || "")); } catch { return { ok: false, grund: "la sortie de sql-mondes n est pas du JSON" }; }
  const p = Array.isArray(arr) && arr.length === 1 && arr[0] ? arr[0].p : null;
  if (!p || typeof p !== "object" || Array.isArray(p)) return { ok: false, grund: "la sortie de sql-mondes ne porte pas la reponse de be_schluss_photo (p)" };
  return { ...p, ok: true };
}

/** APRES LA PHOTO A DES TABLES, fonction pure : la photo est-elle prise, et
 *  les tables vivantes la redisent-elles, relues par une AUTRE requete ?
 *  `photo` : la reponse de photo_nehmen ; `pruef` : celle de photo_pruefen.
 *  Rend { ok, grund, photo }. */
export function tabellenPhotoUrteil(photo, pruef) {
  if (!photo || photo.ok !== true) return { ok: false, grund: `la photo des tables n est pas prise : ${(photo && photo.grund) || "reponse absente"}` };
  if (!photo.photo_id || !/^[0-9a-f]{32}$/.test(String(photo.empreinte || "")) || !(Number(photo.tabellen) > 0)) {
    return { ok: false, grund: "la reponse de photo_nehmen n a pas la forme attendue (photo_id, empreinte md5, au moins une table)" };
  }
  if (!pruef || pruef.ok !== true) return { ok: false, grund: `la photo des tables ne se relit pas : ${(pruef && pruef.grund) || "reponse absente"}` };
  if (pruef.da !== true || pruef.photo_id !== photo.photo_id) {
    return { ok: false, grund: `photo_pruefen rend la photo ${pruef.photo_id || "(aucune)"}, pas celle qui vient d etre prise (${photo.photo_id})` };
  }
  if (pruef.status !== "genommen" || pruef.empreinte_photo !== photo.empreinte) {
    return { ok: false, grund: `photo_pruefen ne redit pas la photo prise (statut ${pruef.status}, empreinte ${String(pruef.empreinte_photo || "").slice(0, 12)})` };
  }
  if (pruef.gleich !== true || pruef.empreinte_live !== photo.empreinte) {
    const t = (Array.isArray(pruef.abweichungen) ? pruef.abweichungen : []).map((a) => a && a.tabelle).filter(Boolean);
    return { ok: false, grund: `les tables vivantes ne redisent deja plus la photo (${t.slice(0, 8).join(", ") || "empreinte differente"}) : un autre ecrivain vit sur le staging` };
  }
  return { ok: true, grund: null, photo: { photo_id: photo.photo_id, empreinte: photo.empreinte, tabellen: Number(photo.tabellen),
    zeilen: Number(photo.zeilen), genommen_am: photo.genommen_am || null } };
}

/** APRES LE RETOUR DES TABLES, fonction pure. `photo` : ce que le fichier
 *  d etat porte (schluss.tabellen_photo) ; `zurueck` : la reponse de
 *  photo_zurueck (sa comparaison, faite verrous tenus) ; `pruef` : une
 *  RELECTURE separee (photo_pruefen), apres coup. Les deux doivent redire la
 *  photo de CETTE sequence. Quand l appel du retour s est PERDU, c est la
 *  relecture qui dit ce que la base porte : elle est lue, jamais devinee.
 *  Rend { ok, grund, abweichungen }. */
export function tabellenRueckUrteil(photo, zurueck, pruef) {
  const namen = (x) => (x && Array.isArray(x.abweichungen) ? x.abweichungen.map((a) => a && a.tabelle).filter(Boolean) : []);
  if (!photo || photo.ok !== true || !photo.photo_id || !photo.empreinte) {
    return { ok: false, abweichungen: [], grund: "le fichier d etat ne porte pas la photo A des tables de cette sequence (schluss.tabellen_photo)" };
  }
  if (!zurueck || zurueck.ok !== true) {
    // L APPEL PERDU N EST PAS UN RETOUR QUI N A RIEN FAIT. Le client peut
    // abandonner (plafond du depot, coupure) pendant que le serveur, lui,
    // finit et commite. Ce que la base porte se LIT dans la relecture
    // separee, deja faite ; on ne le deduit pas de l appel qui s est tu.
    const rendu = !!(pruef && pruef.ok === true && pruef.da === true && pruef.photo_id === photo.photo_id
      && pruef.status === "zurueckgegeben" && pruef.gleich === true && pruef.empreinte_live === photo.empreinte);
    if (rendu) {
      return { ok: true, abweichungen: [],
        grund: `l appel du retour ne s est pas rendu (${(zurueck && zurueck.grund) || "reponse absente"}), mais la relecture separee montre les tables RENDUES a la photo A des tables : statut zurueckgegeben, empreinte ${String(photo.empreinte).slice(0, 12)}… redite par les tables vivantes` };
    }
    const etat = !pruef || pruef.ok !== true ? `il ne se relit pas (${(pruef && pruef.grund) || "reponse absente"})`
      : pruef.da !== true ? "la base ne porte AUCUNE photo des tables"
        : `la base porte la photo ${pruef.photo_id} (${pruef.status}), tables vivantes ${pruef.gleich ? "identiques a elle" : `DIFFERENTES (${namen(pruef).slice(0, 8).join(", ") || `empreinte ${String(pruef.empreinte_live || "").slice(0, 12)}…`})`}`;
    return { ok: false, abweichungen: (pruef && pruef.abweichungen) || [],
      grund: `le retour des tables n a pas rendu de reponse : ${(zurueck && zurueck.grund) || "reponse absente"} ; etat de la photo relu : ${etat}` };
  }
  if (zurueck.photo_id !== photo.photo_id) {
    return { ok: false, abweichungen: [], grund: `photo_zurueck a rendu la photo ${zurueck.photo_id || "?"}, pas celle de la sequence (${photo.photo_id})` };
  }
  if (zurueck.gleich !== true || zurueck.empreinte_live !== photo.empreinte) {
    const fehlend = zurueck.fehlend && typeof zurueck.fehlend === "object" && Object.keys(zurueck.fehlend).length ? ` ; lignes de la photo perdues : ${JSON.stringify(zurueck.fehlend)}` : "";
    return { ok: false, abweichungen: zurueck.abweichungen || [],
      grund: `apres le retour, les tables ne redisent pas la photo : ${namen(zurueck).slice(0, 12).join(", ") || "empreinte differente"}${fehlend}` };
  }
  if (!pruef || pruef.ok !== true) {
    return { ok: false, abweichungen: [], grund: `la relecture separee d apres le retour ne se lit pas : ${(pruef && pruef.grund) || "reponse absente"}` };
  }
  if (pruef.da !== true || pruef.photo_id !== photo.photo_id || pruef.status !== "zurueckgegeben" || pruef.gleich !== true || pruef.empreinte_live !== photo.empreinte) {
    return { ok: false, abweichungen: pruef.abweichungen || [],
      grund: `la relecture separee d apres le retour ne redit pas la photo (${namen(pruef).slice(0, 12).join(", ") || `statut ${pruef.status}, empreinte ${String(pruef.empreinte_live || "").slice(0, 12)}`}) : un ecrivain est passe apres le retour ?` };
  }
  return { ok: true, abweichungen: [],
    grund: `tables rendues a la photo A des tables : ${photo.tabellen} table(s), ${zurueck.geloescht} ligne(s) retiree(s), ${zurueck.eingefuegt} remise(s), ${zurueck.aktualisiert} mise(s) a jour ligne a ligne ; empreinte ${String(photo.empreinte).slice(0, 12)}… redite par une relecture separee` };
}

/** LA RELECTURE DES DROITS de la photo (RECHTE_SQL), fonction pure. Rend la
 *  liste des fautes (vide = conforme). */
export function rechteUrteil(zeilen) {
  if (!Array.isArray(zeilen) || !zeilen.length) return ["aucune fonction dans le schema be_schluss_photo : la migration staging-seulement n est pas posee"];
  const f = [];
  const namen = zeilen.map((z) => z.proname).sort();
  const soll = [...PHOTO_TUEREN, ...PHOTO_HILFEN].sort();
  if (JSON.stringify(namen) !== JSON.stringify(soll)) f.push(`fonctions lues : ${namen.join(", ")} ; attendues : ${soll.join(", ")}`);
  for (const z of zeilen) {
    const tuer = PHOTO_TUEREN.includes(z.proname);
    if (tuer && z.sd !== true) f.push(`${z.proname} : pas security definer`);
    if (!/search_path=pg_catalog, pg_temp/.test(String(z.konfig || ""))) f.push(`${z.proname} : search_path non fixe (${z.konfig || "rien"})`);
    // Les QUATRE, service_role compris : une porte qui vide et recharge les
    // 205 tables n a rien a faire au bout de la clef la plus distribuee de
    // l application. Le proprietaire, et lui seul.
    for (const r of ["anon", "authenticated", "public", "service_role"]) if (z[r] !== false) f.push(`${z.proname} : EXECUTE ouvert a ${r}`);
    if (z.schema_anon !== false || z.schema_authenticated !== false || z.schema_service_role !== false) {
      f.push("le schema be_schluss_photo est ouvert a anon, authenticated ou service_role");
    }
    if (String(z.cluster) !== STAGING_CLUSTER) f.push(`le cluster lu (${z.cluster}) n est pas celui du staging`);
  }
  return [...new Set(f)];
}
/** L armement exact de chaque etape fixe. Ni plus, ni moins. */
export const PFLICHT_ENV = {
  [PHOTO]: {},
  // Deux cles, comme la sortie d usine : une variable du pupitre oubliee dans
  // un shell n arme jamais le backfill seule.
  "master-backfill-tables": { JOSAN_BE_BACKFILL: "1", JOSAN_V10_SCHLUSSSEQUENZ: "spielen" },
  "master-mois-reouvrir": { JOSAN_BE_MONAT_OEFFNEN_SEPT: "1" },
  "master-backup-mois-reouvert": { JOSAN_BE_MONAT_RUECKGAENGIG: "1" },
  "master-speicher-freigeben": { JOSAN_BE_SPEICHER_FREIGEBEN: "1" },
  "master-baustellen-waisen": { JOSAN_BE_BAUSTELLEN_WAISEN: "1" },
  "master-dashboards-zuruecksetzen": { JOSAN_BE_DASHBOARDS_RESET: "1" },
  "master-protokolle-leeren": { JOSAN_BE_PROTOKOLLE_LEEREN: "1" },
  // Deux cles, et les deux sont exigees par la recette : une variable du
  // pupitre oubliee dans un shell n arme jamais la sortie d usine seule.
  "master-werksreset": { JOSAN_BE_WERKSRESET: "1", JOSAN_V10_SCHLUSSSEQUENZ: "spielen" },
  [RESTAURER]: { JOSAN_BE_BACKUP_WIEDERHERSTELLEN: "1" },
  [RUECKGAENGIG]: { JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG: "1" },
  "master-lupe-datei": {},
};
/** L armement exact du second temps d un destructeur en deux temps. */
export const PFLICHT_ENV_NACHLESEN = {
  "master-werksreset": { JOSAN_V10_SCHLUSSSEQUENZ: "nachlesen" },
};
/** Les variables qu aucune etape ne pose. v2-Rollen : jamais dans cette
 *  fenetre (il n en a pas besoin, BE-SCHLUSS.md). JOSAN_V10_URL : l hote est
 *  force par le conducteur. Les quatre suivantes RELACHERAIENT une garde des
 *  lots master (photo imposee, dossier different d une etape a l autre,
 *  plafond d age, date de cloture) ; la demo globale est un objet du monde
 *  que la sequence n eteint pas. Une adresse (*_EMAIL) ne s ecrit jamais
 *  dans le depot. */
export const NIE_ENV = [
  "JOSAN_BE_V2ROLLEN", "JOSAN_BE_MONAT_SCHLIESSEN",
  "JOSAN_V10_URL", "JOSAN_BE_BACKUP_DATEI", "JOSAN_BE_BACKUP_ORDNER", "JOSAN_BE_SICHERUNG_MAX_STUNDEN",
  "JOSAN_BE_SEPT_GESCHLOSSEN_AM", "JOSAN_BE_DEMO_AUS",
];
/** Les variables permises sur le STAGING SEULEMENT, et l ancre qui seule
 *  peut les porter. Ailleurs, ou sur une autre ancre : refusees. */
export const NUR_STAGING_ENV = { JOSAN_BE_BACKFILL: ["master-backfill-tables"], JOSAN_BE_WERKSRESET: ["master-werksreset"] };
/** Ce que le plan refuse sur un hote donne : sur le staging, NIE_* ; sur tout
 *  autre (ou un hote inconnu), NIE_* plus NUR_STAGING_*. */
export function verboten(host) {
  const staging = host === STAGING_HOST;
  return {
    anker: staging ? [...NIE_ANKER] : [...NIE_ANKER, ...NUR_STAGING_ANKER],
    env: staging ? [...NIE_ENV] : [...NIE_ENV, ...Object.keys(NUR_STAGING_ENV)],
  };
}
const ENV_NAME = /^JOSAN_(BE|V10)_[A-Z0-9_]+$/;
const PHASE_ENV = "JOSAN_V10_SCHLUSSSEQUENZ";
const ROLLEN = ["photo", "geste", "zerstoerer", "restauration", "nachlesen", "kontrolle"];
const FIX_ROLLE = new Map([[PHOTO, "photo"], ...ZERSTOERER.map((a) => [a, "zerstoerer"]),
  [RESTAURER, "restauration"], [RUECKGAENGIG, "restauration"], ...KONTROLLE.map((a) => [a, "kontrolle"])]);
/** L armement qu une etape fixe doit porter, selon son temps. */
const pflichtEnv = (s) => (rolleVon(s) === "nachlesen" && ZWEI_ZEITEN_FIX.includes(s.anker)
  ? PFLICHT_ENV_NACHLESEN[s.anker] : PFLICHT_ENV[s.anker]);

// ------------------------------------------------------------
//  CE QU UNE ETAPE ECRIT : LE MAGASIN, OU AU DEHORS
// ------------------------------------------------------------
/** « magasin » : le magasin de la maison (state:*, file:*, plan:*, app:*),
 *  que la photo A porte et que la restauration rend. « hors » : ce qu aucune
 *  restauration ne reprend (un compte dans l Auth, un e-mail, le stockage
 *  local du navigateur). « rien » : une lecture. Chaque element de
 *  `schreibt` commence par « magasin », « hors-magasin », « rien », ou par
 *  une cle du magasin ; sinon « inconnu », et le plan est refuse. */
export function klasse(schreibt) {
  const liste = (Array.isArray(schreibt) ? schreibt : [schreibt])
    .map((s) => String(s == null ? "" : s).trim()).filter(Boolean);
  if (!liste.length) return "inconnu";
  const art = (s) => {
    const k = s.toLowerCase();
    if (/^hors-magasin\b/.test(k)) return "hors";
    if (/^magasin\b/.test(k) || /^(state|file|plan|app):/.test(k)) return "magasin";
    if (/^rien\b/.test(k)) return "rien";
    return "inconnu";
  };
  const arten = liste.map(art);
  if (arten.includes("inconnu")) return "inconnu";
  if (arten.includes("hors")) return "hors";
  if (arten.includes("magasin")) return "magasin";
  return "rien";
}

/** Le role d une etape. Le squelette le porte ; un fragment l omet : son
 *  etape est un « geste » de la fenetre, ou une « nachlesen » d apres la
 *  restauration, selon `vor`. */
export function rolleVon(s) {
  if (s && s.rolle) return s.rolle;
  return s && s.vor === "nachlesen" ? "nachlesen" : "geste";
}
const phaseVon = (s) => String((s && s.env && s.env[PHASE_ENV]) || "");
const schluessel = (s) => `${s.profil}:${s.anker}`;

// ------------------------------------------------------------
//  LECTURE ET FUSION
// ------------------------------------------------------------
/** Le squelette et les fragments, tels quels. Un fichier illisible est une
 *  ERREUR du plan, jamais un fichier ignore. */
export function schlussLesen({ datei = SCHLUSS_DATEI, ordner = FRAGMENT_ORDNER } = {}) {
  const fehler = [];
  let basis = [];
  try {
    const j = JSON.parse(readFileSync(datei, "utf8"));
    basis = Array.isArray(j) ? j : (j && j.schritte);
    if (!Array.isArray(basis)) { fehler.push(`${datei} : aucune liste « schritte »`); basis = []; }
  } catch (e) { fehler.push(`${datei} illisible : ${String((e && e.message) || e).slice(0, 160)}`); }
  const fragmente = [];
  if (existsSync(ordner)) {
    for (const name of readdirSync(ordner).filter((n) => n.endsWith(".json")).sort()) {
      try {
        const j = JSON.parse(readFileSync(join(ordner, name), "utf8"));
        const s = Array.isArray(j) ? j : (j && j.schritte);
        if (!Array.isArray(s)) { fehler.push(`fragment ${name} : aucune liste « schritte »`); continue; }
        fragmente.push({ name, schritte: s });
      } catch (e) { fehler.push(`fragment ${name} illisible : ${String((e && e.message) || e).slice(0, 160)}`); }
    }
  }
  return { basis, fragmente, fehler };
}

/** Squelette puis fragments (par nom de fichier), chaque etape marquee de sa source. */
export function zusammenfuehren(basis, fragmente = []) {
  return [
    ...(basis || []).map((s) => ({ ...s, quelle: "BE-SCHLUSS.json" })),
    ...fragmente.flatMap((f) => (f.schritte || []).map((s) => ({ ...s, quelle: `BE-SCHLUSS.d/${f.name}` }))),
  ];
}

/** Le contexte du plan : profil, page et lot de chaque ancre (BE-PLAN.json,
 *  BE-LOSE.json). Sans BE-LOSE, le lot vaut 0 : l ordre retombe sur la page.
 *  `host` est l hote ou le plan se jouera : celui que le conducteur force a
 *  chaque etape (`umgebungFuer`), donc le staging. `planPruefen` refuse les
 *  ancres « staging seulement » a tout autre hote, et a un hote absent. */
export function planKontext({ plan = PLAN_DATEI, lose = LOSE_DATEI } = {}) {
  const p = JSON.parse(readFileSync(plan, "utf8"));
  const profilVon = new Map(), pdfVon = new Map(), lotVon = new Map(), lotDatei = new Map();
  for (const z of p.zeilen || []) { profilVon.set(z.anker, z.profil); pdfVon.set(z.anker, Number(z.pdf) || 0); }
  if (existsSync(lose)) {
    for (const l of JSON.parse(readFileSync(lose, "utf8"))) {
      for (const a of l.anker || []) { lotVon.set(a.anker, Number(l.nr) || 0); lotDatei.set(a.anker, l.datei); }
    }
  }
  return { profilVon, pdfVon, lotVon, lotDatei, host: new URL(umgebungFuer({}, {}).JOSAN_V10_URL).host };
}

/** LA REGLE DE FUSION, fonction pure. Rend les etapes dans l ordre ou elles
 *  se jouent :
 *   0 la photo A ;
 *   1 les gestes de la fenetre qui n ecrivent QUE dans le magasin (ou rien) ;
 *   2 les gestes qui ecrivent au dehors (irreversibles : si la fenetre
 *     s arrete sur un FAIL, ils n ont pas encore eu lieu) ;
 *   3 les destructeurs du master, dans l ordre de ZERSTOERER (ils viennent
 *     apres les gestes, qui ont besoin du monde entier) ;
 *   4 la restauration : restaurer, restaurer, rueckgaengig ;
 *   5 les relectures d apres restauration, dans l ordre de leur premier temps ;
 *   6 le controle final.
 *  Dans 1 et 2 : `rang` (defaut 0), puis lot par lot (profil dans l ordre de
 *  sa premiere apparition, numero de lot, page), puis l ordre d entree. */
export function ordnen(schritte, ktx = {}) {
  const pdfVon = ktx.pdfVon || new Map(), lotVon = ktx.lotVon || new Map();
  const stufe = (s) => {
    const r = rolleVon(s);
    if (r === "geste") return klasse(s.schreibt) === "hors" ? 2 : 1;
    return { photo: 0, zerstoerer: 3, restauration: 4, nachlesen: 5, kontrolle: 6 }[r] ?? 9;
  };
  const profilRang = new Map();
  for (const s of schritte) if (!profilRang.has(s.profil)) profilRang.set(s.profil, profilRang.size);
  const mit = schritte.map((s, i) => ({ s, i, st: stufe(s) }));
  const fenster = mit.filter((x) => x.st === 1 || x.st === 2).sort((a, b) => a.st - b.st
    || (Number(a.s.rang) || 0) - (Number(b.s.rang) || 0)
    || (profilRang.get(a.s.profil) - profilRang.get(b.s.profil))
    || ((lotVon.get(a.s.anker) || 0) - (lotVon.get(b.s.anker) || 0))
    || ((pdfVon.get(a.s.anker) || 0) - (pdfVon.get(b.s.anker) || 0))
    || a.i - b.i);
  const zer = mit.filter((x) => x.st === 3).sort((a, b) => ZERSTOERER.indexOf(a.s.anker) - ZERSTOERER.indexOf(b.s.anker) || a.i - b.i);
  const rest = mit.filter((x) => x.st === 4).sort((a, b) => (a.s.anker === RUECKGAENGIG) - (b.s.anker === RUECKGAENGIG) || a.i - b.i);
  // Les seconds temps des DESTRUCTEURS passent en tete des relectures : ils
  // relisent que la maison est revenue a A avant qu un autre second temps
  // n y pose ou n y retire quoi que ce soit.
  const platz = new Map();
  zer.forEach((x, k) => { if (!platz.has(schluessel(x.s))) platz.set(schluessel(x.s), k - zer.length); });
  fenster.forEach((x, k) => { if (!platz.has(schluessel(x.s))) platz.set(schluessel(x.s), k); });
  const nach = mit.filter((x) => x.st === 5).sort((a, b) => (platz.has(schluessel(a.s)) ? platz.get(schluessel(a.s)) : 1e9)
    - (platz.has(schluessel(b.s)) ? platz.get(schluessel(b.s)) : 1e9) || a.i - b.i);
  const kontrolle = mit.filter((x) => x.st === 6).sort((a, b) => KONTROLLE.indexOf(a.s.anker) - KONTROLLE.indexOf(b.s.anker) || a.i - b.i);
  const rest9 = mit.filter((x) => x.st === 9);
  return [...mit.filter((x) => x.st === 0), ...fenster, ...zer, ...rest, ...nach, ...kontrolle, ...rest9].map((x) => x.s);
}

// ------------------------------------------------------------
//  LA VALIDATION : la meme ici et au banc
// ------------------------------------------------------------
/** Rend la liste des fautes du plan ORDONNE (vide = jouable). `ktx.profilVon`
 *  (ancre -> profil, BE-PLAN.json) est obligatoire. `ktx.host` est l hote ou
 *  le plan se jouera (`planKontext` le donne) : les ancres et variables
 *  « staging seulement » sont refusees a tout autre hote, et a un hote absent. */
export function planPruefen(schritte, ktx) {
  const f = [];
  const profilVon = (ktx && ktx.profilVon) || new Map();
  const host = (ktx && ktx.host) || null;
  const verb = verboten(host);
  const wer = (s, i) => `etape ${i + 1} (${s && s.profil}:${s && s.anker}, ${(s && s.quelle) || "?"})`;
  if (!Array.isArray(schritte) || !schritte.length) return ["le plan est vide"];

  schritte.forEach((s, i) => {
    const w = wer(s, i);
    if (!s || typeof s !== "object") { f.push(`${w} : pas un objet`); return; }
    if (typeof s.profil !== "string" || typeof s.anker !== "string") { f.push(`${w} : profil et anker sont obligatoires`); return; }
    if (!profilVon.has(s.anker)) f.push(`${w} : ancre inconnue de BE-PLAN.json`);
    else if (profilVon.get(s.anker) !== s.profil) f.push(`${w} : l ancre appartient au profil « ${profilVon.get(s.anker)} » dans BE-PLAN.json`);
    if (NIE_ANKER.includes(s.anker)) f.push(`${w} : ${s.anker} ne se joue JAMAIS dans la fenetre de la sequence finale`);
    else if (verb.anker.includes(s.anker)) {
      f.push(`${w} : ${s.anker} ne se joue que sur le staging (${STAGING_HOST}), JAMAIS sur « ${host || "un hote non dit"} » : decision de le propriétaire du 24.09, staging seulement`);
    }
    const r = rolleVon(s);
    if (!ROLLEN.includes(r)) f.push(`${w} : role « ${r} » inconnu (${ROLLEN.join(", ")})`);
    if (!["restauration", "nachlesen"].includes(s.vor)) f.push(`${w} : « vor » vaut « restauration » (avant la restauration) ou « nachlesen » (apres elle), pas « ${s.vor} »`);
    const vorSoll = ["nachlesen", "kontrolle"].includes(r) ? "nachlesen" : "restauration";
    if (s.vor && s.vor !== vorSoll) f.push(`${w} : un role « ${r} » se joue avec vor « ${vorSoll} »`);
    // Les roles fixes n appartiennent qu aux ancres fixes du master, et inversement.
    // Un destructeur en deux temps porte aussi un second temps « nachlesen ».
    const fix = FIX_ROLLE.get(s.anker);
    const zweitZeit = r === "nachlesen" && ZWEI_ZEITEN_FIX.includes(s.anker);
    if (fix && r !== fix && !zweitZeit) f.push(`${w} : ${s.anker} est une etape fixe de role « ${fix} », pas « ${r} »`);
    if (!fix && ["photo", "zerstoerer", "restauration", "kontrolle"].includes(r)) f.push(`${w} : le role « ${r} » est reserve aux etapes fixes du master (${[...FIX_ROLLE.keys()].join(", ")})`);
    if (String(s.warum || "").trim().length < 20) f.push(`${w} : « warum » doit dire pourquoi, en une phrase au moins`);
    if (klasse(s.schreibt) === "inconnu") f.push(`${w} : « schreibt » doit commencer par « magasin », « hors-magasin », « rien » ou une cle du magasin (state:, file:, plan:, app:)`);
    // Les variables.
    const env = s.env == null ? {} : s.env;
    if (typeof env !== "object" || Array.isArray(env)) f.push(`${w} : « env » est un objet { VARIABLE: "valeur" }`);
    else {
      for (const [k, v] of Object.entries(env)) {
        if (!ENV_NAME.test(k)) f.push(`${w} : variable « ${k} » hors du motif JOSAN_BE_* / JOSAN_V10_*`);
        if (NIE_ENV.includes(k)) f.push(`${w} : variable « ${k} » interdite au plan`);
        else if (verb.env.includes(k)) f.push(`${w} : variable « ${k} » interdite au plan hors du staging (« ${host || "hote non dit"} »)`);
        else if (NUR_STAGING_ENV[k] && !NUR_STAGING_ENV[k].includes(s.anker)) {
          f.push(`${w} : variable « ${k} » interdite au plan sur une autre ancre que ${NUR_STAGING_ENV[k].join(", ")}`);
        }
        if (/_EMAIL$/.test(k)) f.push(`${w} : « ${k} » est une adresse : elle vient du pupitre (« pupitre »), jamais du depot`);
        if (typeof v !== "string") f.push(`${w} : ${k} doit etre une chaine`);
      }
      const ph = env[PHASE_ENV];
      if (ph != null && !["spielen", "nachlesen"].includes(ph)) f.push(`${w} : ${PHASE_ENV} vaut « spielen » ou « nachlesen »`);
      // Le premier temps d un destructeur en deux temps, et chaque destructeur
      // de tables (sa recette exige la phase), portent aussi « spielen ».
      const spielerZerstoerer = [...new Set([...ZWEI_ZEITEN_FIX, ...NUR_STAGING_ANKER])];
      const spielerRolle = r === "geste" || (r === "zerstoerer" && spielerZerstoerer.includes(s.anker));
      if (ph === "spielen" && !spielerRolle) f.push(`${w} : ${PHASE_ENV}=spielen appartient a un geste de la fenetre (ou a ${spielerZerstoerer.join(", ")})`);
      if (ph === "nachlesen" && r !== "nachlesen") f.push(`${w} : ${PHASE_ENV}=nachlesen appartient a une relecture d apres restauration`);
      if (r === "nachlesen" && ph !== "nachlesen") f.push(`${w} : une relecture d apres restauration porte ${PHASE_ENV}=nachlesen`);
      if (r === "geste" && ph !== "spielen" && !Object.entries(env).some(([k, v]) => /^JOSAN_BE_/.test(k) && v === "1")) {
        f.push(`${w} : un geste de la fenetre qui n arme rien (ni ${PHASE_ENV}=spielen ni JOSAN_BE_*=1) n a rien a y faire`);
      }
      const pflicht = fix ? pflichtEnv(s) : null;
      if (pflicht && JSON.stringify(sortiert(env)) !== JSON.stringify(sortiert(pflicht))) {
        f.push(`${w} : l etape fixe porte exactement ${JSON.stringify(pflicht)}, pas ${JSON.stringify(env)}`);
      }
    }
    for (const feld of ["pupitre", "pupitre_optional"]) {
      if (s[feld] == null) continue;
      if (!Array.isArray(s[feld])) { f.push(`${w} : « ${feld} » est une liste de noms de variables`); continue; }
      for (const k of s[feld]) {
        if (!ENV_NAME.test(String(k))) f.push(`${w} : ${feld} « ${k} » hors du motif JOSAN_BE_* / JOSAN_V10_*`);
        if (NIE_ENV.includes(k) || NUR_STAGING_ENV[k] || k === PHASE_ENV) f.push(`${w} : ${feld} « ${k} » interdit`);
      }
    }
    if (s.spieler != null && !/^[a-z0-9-]+$/.test(String(s.spieler))) f.push(`${w} : « spieler » est un nom de joueur (m01, chefin...)`);
    if (s.tag != null && !/^\d{4}-\d{2}-\d{2}$/.test(String(s.tag))) f.push(`${w} : « tag » est une date AAAA-MM-JJ`);
    if (s.uhr != null && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(String(s.uhr))) f.push(`${w} : « uhr » est une heure ISO avec fuseau`);
    for (const feld of ["cap_min", "rang"]) if (s[feld] != null && !(Number.isFinite(Number(s[feld])) && Number(s[feld]) >= 0)) f.push(`${w} : « ${feld} » est un nombre positif`);
    if (nenntProduktion(JSON.stringify(s))) f.push(`${w} : l etape nomme un hote qui n est pas le staging (${fremdeHosts(JSON.stringify(s)).join(", ") || "la production"})`);
  });

  // L ORDRE IMPOSE.
  const rollen = schritte.map((s) => rolleVon(s || {}));
  const idx = (pred) => schritte.map((s, i) => (pred(s, i) ? i : -1)).filter((i) => i >= 0);
  const photos = idx((s) => s && s.anker === PHOTO);
  if (photos.length !== 1 || photos[0] !== 0) f.push(`la photo A (${PHOTO}) est la PREMIERE etape, une seule fois`);
  const zer = idx((s) => s && ZERSTOERER.includes(s.anker) && rolleVon(s) === "zerstoerer");
  const zerAnker = zer.map((i) => schritte[i].anker);
  if (JSON.stringify(zerAnker) !== JSON.stringify(ZERSTOERER)) f.push(`les destructeurs du master sont exactement, dans cet ordre : ${ZERSTOERER.join(" > ")} (lu : ${zerAnker.join(" > ") || "aucun"})`);
  const rest = idx((s) => s && (s.anker === RESTAURER || s.anker === RUECKGAENGIG));
  const restAnker = rest.map((i) => schritte[i].anker);
  if (JSON.stringify(restAnker) !== JSON.stringify(RESTAURATION)) f.push(`la restauration est exactement ${RESTAURATION.join(" > ")} (lu : ${restAnker.join(" > ") || "aucune"})`);
  const kon = idx((s) => s && KONTROLLE.includes(s.anker));
  if (kon.length !== KONTROLLE.length || kon[kon.length - 1] !== schritte.length - 1) f.push(`le controle final (${KONTROLLE.join(", ")}) est la DERNIERE etape`);
  const reihe = { photo: 0, geste: 1, zerstoerer: 2, restauration: 3, nachlesen: 4, kontrolle: 5 };
  for (let i = 1; i < schritte.length; i++) {
    if ((reihe[rollen[i]] ?? 9) < (reihe[rollen[i - 1]] ?? 9)) {
      f.push(`etape ${i + 1} (${schluessel(schritte[i])}, ${rollen[i]}) vient apres une etape « ${rollen[i - 1]} » : l ordre est photo > gestes > destructeurs > restauration > relectures > controle`);
    }
  }
  // Les gestes : ceux qui n ecrivent que dans le magasin d abord.
  const gesten = idx((s) => rolleVon(s || {}) === "geste");
  let horsGesehen = false;
  for (const i of gesten) {
    const k = klasse(schritte[i].schreibt);
    if (k === "hors") horsGesehen = true;
    else if (horsGesehen) f.push(`etape ${i + 1} (${schluessel(schritte[i])}) n ecrit que dans le magasin mais vient apres un geste qui ecrit au dehors`);
  }
  // Doublons et paires.
  const gesehen = new Map();
  schritte.forEach((s, i) => {
    if (!s || s.anker === RESTAURER) return;
    const k = `${schluessel(s)}|${rolleVon(s)}|${phaseVon(s)}`;
    if (gesehen.has(k)) f.push(`etape ${i + 1} (${schluessel(s)}) double l etape ${gesehen.get(k) + 1}`);
    else gesehen.set(k, i);
  });
  schritte.forEach((s, i) => {
    if (rolleVon(s || {}) !== "nachlesen") return;
    const partner = schritte.findIndex((t) => t && ["geste", "zerstoerer"].includes(rolleVon(t)) && schluessel(t) === schluessel(s) && phaseVon(t) === "spielen");
    if (partner < 0 || partner > i) f.push(`etape ${i + 1} (${schluessel(s)}) relit un premier temps qui n est pas joue avant elle (${PHASE_ENV}=spielen, meme profil et meme ancre)`);
  });
  // LA SORTIE D USINE : la derniere des destructions, et la restauration
  // complete juste derriere elle, sans rien entre les deux.
  for (const a of DIREKT_VOR_RESTAURATION) {
    const i = schritte.findIndex((s) => s && s.anker === a && rolleVon(s) === "zerstoerer");
    if (i < 0) continue;
    const r0 = schritte.findIndex((s) => s && s.anker === RESTAURER);
    if (!(r0 === i + 1)) f.push(`etape ${i + 1} (${schluessel(schritte[i])}) : la restauration de A (${RESTAURER}) doit la suivre IMMEDIATEMENT, rien ne se joue dans une maison videe`);
  }
  return f;
}

/** LA PORTE DU CONDUCTEUR DEVANT UN DESTRUCTEUR DE TABLES (« staging
 *  seulement »), fonction pure. Quatre conditions, toutes exigees, sinon
 *  l etape n est PAS lancee :
 *   ① l hote : celui que l etape recevra (`staging.host`, lu dans
 *     l environnement que le conducteur lui donne) est le staging, et le
 *     staging a repondu en servant le build attendu (`staging.ok`) ;
 *   ② la photo A : le fichier d etat nomme la photo de CETTE sequence
 *     (`schluss.photo_sha`), et `photoAusStand({ fuerZerstoerung: true })`
 *     la relit sur le disque, intacte, recente, couvrant la sequence ;
 *   ③ le retour : la sequence est complete (`modus` « voll ») et la
 *     restauration entiere (restaurer, restaurer, rueckgaengig) est planifiee
 *     APRES cette etape ;
 *   ④ la photo A des tables : le fichier d etat porte celle de CETTE
 *     sequence (`schluss.tabellen_photo`, meme lauf, pas encore rendue), et
 *     la base, relue a cet instant (`tabellen`, reponse de photo_pruefen),
 *     porte la MEME photo, prise et pas rendue. Sans elle, rien ne rendrait
 *     les tables apres l etape.
 *  Rend { ok, grund, pruefungen }. */
export function schlussTor(s, schritte, { staging = null, stand = null, filet = null, modus = "voll", tabellen = null } = {}) {
  const pruefungen = {};
  const nein = [];
  const hostOk = !!(staging && staging.ok === true && staging.host === STAGING_HOST);
  pruefungen.hote = { ok: hostOk, host: (staging && staging.host) || null, build: (staging && staging.build) || null };
  if (!hostOk) nein.push(`hote : ${(staging && staging.grund) || `l etape irait sur « ${(staging && staging.host) || "?"} », le staging est ${STAGING_HOST}`}`);
  const f = filetUrteil(stand, filet);
  pruefungen.photo_a = { ok: f.ok };
  if (!f.ok) nein.push(`photo A : ${f.grund}`);
  const i = (schritte || []).indexOf(s);
  const danach = i >= 0 ? schritte.slice(i + 1).filter((x) => x && (x.anker === RESTAURER || x.anker === RUECKGAENGIG)).map((x) => x.anker) : [];
  const rueckOk = modus === "voll" && i >= 0 && JSON.stringify(danach) === JSON.stringify(RESTAURATION);
  pruefungen.restauration_danach = { ok: rueckOk, modus, danach };
  if (!rueckOk) nein.push(`restauration : ${modus !== "voll" ? `la sequence tourne en mode « ${modus} »` : `apres l etape le plan porte « ${danach.join(" > ") || "rien"} », pas ${RESTAURATION.join(" > ")}`}`);
  const sch = (stand && stand.schluss) || {};
  const tp = sch.tabellen_photo;
  const imStand = !!(tp && tp.ok === true && tp.photo_id && tp.lauf && tp.lauf === sch.lauf && sch.tabellen_zurueck !== true);
  const inDerBasis = !!(imStand && tabellen && tabellen.ok === true && tabellen.da === true
    && tabellen.photo_id === tp.photo_id && tabellen.status === "genommen");
  pruefungen.tabellen_photo = { ok: inDerBasis, im_stand: imStand, photo_id: (tp && tp.photo_id) || null,
    in_der_basis: tabellen && tabellen.ok === true ? { da: tabellen.da, photo_id: tabellen.photo_id || null, status: tabellen.status || null } : null };
  if (!inDerBasis) {
    nein.push(`tables : ${!imStand ? "le fichier d etat ne porte pas la photo A des tables de cette sequence, pas encore rendue (schluss.tabellen_photo)"
      : !tabellen || tabellen.ok !== true ? `la photo A des tables ne se relit pas en base (${(tabellen && tabellen.grund) || "reponse absente"})`
        : `la base porte ${tabellen.da ? `la photo ${tabellen.photo_id} (${tabellen.status})` : "aucune photo"}, pas celle de la sequence (${tp.photo_id}) prise et pas rendue`} : rien ne rendrait les tables apres l etape`);
  }
  return { ok: !nein.length, pruefungen,
    grund: nein.length ? `${s && s.anker} n est PAS lance, rien n est touche par lui : ${nein.join(" ; ")}` : null };
}
const sortiert = (o) => Object.fromEntries(Object.entries(o || {}).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/** L empreinte du plan ordonne : ce qui se joue, et avec quoi. */
export function fingerabdruck(schritte) {
  const kern = schritte.map((s) => ({ profil: s.profil, anker: s.anker, rolle: rolleVon(s), env: sortiert(s.env), vor: s.vor,
    pupitre: s.pupitre || [], pupitre_optional: s.pupitre_optional || [], spieler: s.spieler || null, tag: s.tag || null,
    uhr: s.uhr || null, cap_min: s.cap_min ?? null, nur_offen: !!s.nur_offen }));
  return createHash("sha256").update(JSON.stringify(kern)).digest("hex").slice(0, 12);
}

// ------------------------------------------------------------
//  UNE ETAPE : SA COMMANDE, SON ENVIRONNEMENT, SA LIGNE
// ------------------------------------------------------------
/** Les arguments de be-lauf pour une etape (seulement des drapeaux que
 *  be-lauf connait ; `--ohne-vorspiel` n existe que dans be-treiben). */
export function befehlFuer(s, ausgabe, beLauf = BE_LAUF, { register = true, uhr = null } = {}) {
  const argv = [beLauf, "--profil", s.profil, "--anker", s.anker, "--register-nur", "PASS,FAIL", "--ausgabe", ausgabe];
  if (s.spieler) argv.push("--spieler", s.spieler);
  if (s.tag) argv.push("--tag", s.tag);
  if (s.uhr) argv.push("--uhr", s.uhr);
  else if (uhr) argv.push("--uhr", uhr);
  // 01.10.2026 : une passe de REPARATION repare, elle ne prouve pas ; sa ligne
  // va au journal de la sequence et a `--ausgabe`, jamais au registre.
  if (!register) argv.push("--ohne-register");
  return argv;
}

/** 01.10.2026 (clause 310, PLAN-42 fiche 26) : L HORLOGE QUI AVANCE D UNE
 *  ETAPE A L AUTRE.
 *
 *  MESURE (fenetre du 26.09) : chaque be-lauf remet l horloge de la page a
 *  10:00 (be-lauf.mjs, `--uhr` par defaut `${TAG}T10:00:00+02:00`). Deux
 *  restaurations jouees dans deux be-lauf ecrivaient donc la meme minute sur
 *  la ligne ↩ (« 10:01 »), et `rueckwegFrisch` (master-2.mjs) ne pouvait pas
 *  distinguer un point de retour neuf d un ancien : la passe de reparation a
 *  rendu FAIL sur une restauration reussie.
 *  Pour les trois etapes qui jugent un point de retour par sa minute, et
 *  seulement quand le plan ne fixe pas lui-meme `uhr`, l horloge de la page
 *  part de l heure de BERLIN du moment, sur le jour de campagne de be-lauf :
 *  deux etapes successives ne peuvent plus afficher la meme minute. Pur
 *  (`jetzt` injecte), pour le banc. */
export const BE_LAUF_TAG = "2026-10-07";
export const UHR_VORWAERTS = [RESTAURER, RUECKGAENGIG, "master-backup-mois-reouvert"];
export function uhrFuer(s, jetzt = new Date()) {
  if (!s || s.uhr || !UHR_VORWAERTS.includes(s.anker)) return null;
  const p = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(jetzt);
  const g = (t) => (p.find((x) => x.type === t) || {}).value;
  return `${s.tag || BE_LAUF_TAG}T${g("hour")}:${g("minute")}:00+02:00`;
}

/** 01.10.2026 (clause 310, note du conducteur de PLAN-42) : UNE ETAPE QUI N A
 *  PAS ETE JOUEE N EST PAS UN VERDICT.
 *
 *  MESURE : dans les fenetres du 25 et du 26.09, six puis sept etapes ont rendu
 *  « la recette n a pas ete JOUEE … ecran INDECIS apres 311 s » (le coureur de
 *  schirm.mjs n a pas vu l application se poser, gemeinsam.mjs : `SANS
 *  MESURE`). Le conducteur lance un be-lauf NEUF par etape, et rien n y
 *  rejouait : be-treiben, lui, rejoue une fois. Une etape se rejoue donc UNE
 *  fois, et seulement quand sa ligne dit en toutes lettres que la recette n a
 *  PAS ete jouee : jamais sur un FAIL, un BLOCKED mesure, une ligne absente
 *  (la recette a peut-etre commence : un destructeur rejoue doublerait son
 *  geste), ni apres un depassement du cap (le coureur orphelin tient encore le
 *  profil). Le second essai est juge par la meme regle que le premier. */
export const NICHT_GESPIELT = /n'a pas ete JOUEE|le coureur l'a sautee|ecran INDECIS|SANS MESURE/i;
export function nichtGespielt(r) {
  if (!r || r.abgeschnitten || r.fehler || !r.zeile) return false;
  const st = String(r.zeile.statut || "");
  return (st === "BLOCKED" || st === "OHNE" || st === "") && NICHT_GESPIELT.test(String(r.zeile.grund || ""));
}

/** Les variables du pupitre qu une etape exige et qui manquent. */
export const fehlendePupitre = (s, basis = process.env) =>
  (s.pupitre || []).filter((k) => basis[k] == null || String(basis[k]).trim() === "");

/** L environnement d UNE etape. Du shell, on garde tout SAUF les armements
 *  (JOSAN_BE_*, hors JOSAN_BE_BACKUP_ORDNER qui doit valoir la meme chose a
 *  chaque etape), la phase de sequence et l hote ; puis les variables du
 *  pupitre que l etape nomme ; puis celles de l etape ; puis l hote, force. */
export function umgebungFuer(s, basis = process.env) {
  const env = {};
  for (const [k, v] of Object.entries(basis)) {
    if (/^JOSAN_BE_/i.test(k) && k.toUpperCase() !== "JOSAN_BE_BACKUP_ORDNER") continue;
    if (/^JOSAN_V10_(SCHLUSSSEQUENZ|URL)$/i.test(k)) continue;
    env[k] = v;
  }
  for (const k of [...(s.pupitre || []), ...(s.pupitre_optional || [])]) {
    if (basis[k] != null && String(basis[k]).trim() !== "") env[k] = String(basis[k]);
  }
  Object.assign(env, s.env || {});
  env.JOSAN_V10_URL = STAGING_URL;
  return env;
}

/** La commande telle que le journal la garde : les variables de l etape en
 *  clair, celles du pupitre MASQUEES (une adresse n entre pas au depot). */
export function befehlText(s, argv) {
  const vars = Object.entries(s.env || {}).map(([k, v]) => `${k}=${v}`);
  for (const k of [...(s.pupitre || []), ...(s.pupitre_optional || [])]) vars.push(`${k}=<pupitre>`);
  const rel = argv.slice(1).map((a) => (/[\s"]/.test(a) ? JSON.stringify(a) : a));
  return [...vars, "node scripts/v10/kampagne/be-lauf.mjs", ...rel].join(" ");
}

/** La ligne de verdict de l ancre dans la sortie de be-lauf, ou null. Une
 *  ligne plus vieille que le lancement n est pas le verdict de ce lancement. */
export function zeileAus(datei, anker, seitIso = null) {
  let arr;
  try { arr = JSON.parse(readFileSync(datei, "utf8")); } catch { return null; }
  if (!Array.isArray(arr)) return null;
  const z = arr.find((x) => x && ((x.ref && x.ref.anker) === anker || (Array.isArray(x.be) && x.be[0] === anker)));
  if (!z) return null;
  if (seitIso && String(z.zeit || "") < seitIso) return null;
  return z;
}

/** Ce que le conducteur fait d une ligne. PASS : on continue. BLOCKED : le
 *  geste n a pas eu lieu (ou attend son second temps), on continue. FAIL,
 *  « OHNE », ou aucune ligne : la fenetre s arrete (sauf --weiter). */
export function urteil(zeile) {
  if (!zeile) return { statut: "AUCUNE LIGNE", halt: true, grund: "be-lauf n a ecrit aucune ligne de verdict pour cette ancre (coupe au cap, jete avant d ecrire, ou sortie illisible)" };
  const st = String(zeile.statut || "");
  const grund = String(zeile.grund || "");
  if (st === "PASS") return { statut: "PASS", halt: false, grund };
  if (st === "BLOCKED") return { statut: "BLOCKED", halt: false, grund };
  if (st === "FAIL") return { statut: "FAIL", halt: true, grund };
  return { statut: st || "OHNE", halt: true, grund: grund || "la recette n a rendu aucun verdict" };
}

/** LA PHOTO A EST-ELLE LE FILET ? Trois temoins, et tous doivent dire oui :
 *  la ligne (PASS, `lu.photo_a.sequenz_bereit === true`, fichier d etat
 *  ecrit), le fichier d etat (meme empreinte, meme fichier, bereit, staging),
 *  et `photoAusStand({ fuerZerstoerung: true })` (empreinte recalculee sur le
 *  disque, fraicheur). */
export function photoUrteil(zeile, stand, filet) {
  const u = urteil(zeile);
  if (u.statut !== "PASS") return { ok: false, grund: `la photo A n est pas prise : ${u.statut}${u.grund ? ` : ${u.grund.slice(0, 400)}` : ""}` };
  const p = zeile.lu && zeile.lu.photo_a;
  if (!p) return { ok: false, grund: "PASS sans lu.photo_a : la ligne ne dit pas quelle photo a ete prise" };
  if (p.sequenz_bereit !== true) {
    return { ok: false, grund: `la photo A ne couvre pas la sequence (lu.photo_a.sequenz_bereit = ${JSON.stringify(p.sequenz_bereit)}) : ${p.sequenz_bereit_grund || "motif non ecrit"}` };
  }
  if (p.stand_geschrieben !== true) return { ok: false, grund: `le fichier d etat de la sequence n a pas ete ecrit : ${p.stand_fehler || "motif non ecrit"}` };
  if (!stand) return { ok: false, grund: "SEQUENZ-STAND.json ne se relit pas apres la photo" };
  if (stand.sha256 !== p.sha256 || stand.datei !== p.datei) {
    return { ok: false, grund: `le fichier d etat nomme ${String(stand.datei)} (${String(stand.sha256 || "").slice(0, 16)}…) et la ligne ${String(p.datei)} (${String(p.sha256 || "").slice(0, 16)}…) : ce n est pas la meme photo` };
  }
  if (stand.bereit !== true) return { ok: false, grund: `le fichier d etat dit la photo non prete : ${stand.bereit_grund || "motif non ecrit"}` };
  if (stand.host !== STAGING_HOST) return { ok: false, grund: `la photo a ete prise sur « ${stand.host} », pas sur le staging` };
  if (!filet || !filet.ok) return { ok: false, grund: `photoAusStand refuse la photo comme filet : ${(filet && filet.grund) || "?"}` };
  return { ok: true, datei: p.datei, sha: p.sha256 };
}

/** AVANT DE RESTAURER : la photo du fichier d etat est-elle ENCORE la photo A
 *  de cette sequence ? Une autre prise entre-temps (un geste qui aurait
 *  retelecharge) ferait restaurer la maison detruite. */
export function filetUrteil(stand, filet) {
  const a = stand && stand.schluss && stand.schluss.photo_sha;
  if (!a) return { ok: false, grund: "le fichier d etat ne porte pas l empreinte de la photo A de cette sequence (schluss.photo_sha)" };
  if (stand.sha256 !== a) {
    return { ok: false, grund: `le fichier d etat nomme une autre photo (${String(stand.sha256 || "").slice(0, 16)}…) que la photo A de la sequence (${String(a).slice(0, 16)}…) : la restaurer ne rendrait pas A` };
  }
  if (!filet || !filet.ok) return { ok: false, grund: (filet && filet.grund) || "la photo A ne se relit pas" };
  return { ok: true };
}

/** UNE SEQUENCE D AVANT EST-ELLE RESTEE OUVERTE ? Une fenetre qui a ecrit
 *  apres sa photo A et n a pas ete rendue (conducteur tue, alarme). Relancer
 *  la sequence entiere prendrait alors une NOUVELLE photo, celle de la maison
 *  detruite, et elle deviendrait le filet : on refuse, et on dit le chemin
 *  (--nur-restauration). Rend null quand rien ne reste ouvert. */
export function offeneSequenz(stand) {
  const s = stand && stand.schluss;
  if (!s || !s.beruehrt) return null;
  const tabellenOffen = tabellenNichtZurueck(stand);
  if (s.restauriert && !tabellenOffen) return null;
  const was = !s.restauriert ? "la maison n a pas ete rendue" : "le magasin est rendu, mais PAS les tables (photo A des tables prise, pas rendue)";
  // 25.09.2026 — LE CONSEIL NOMME LE DOSSIER. Ce message a ete suivi a la lettre
  // et la commande a refuse : « rien a restaurer par ce chemin ». Le pupitre
  // avait lu ce fichier d etat sous JOSAN_BE_BACKUP_ORDNER (JosanV10/be-backup),
  // la commande recopiee sans cette variable a lu le dossier temporaire par
  // defaut — un autre fichier, vide. Une commande qu on conseille doit porter
  // tout ce qu il faut pour qu elle fasse ce qu on dit.
  const ordner = process.env.JOSAN_BE_BACKUP_ORDNER ? `JOSAN_BE_BACKUP_ORDNER=${process.env.JOSAN_BE_BACKUP_ORDNER} ` : "";
  return `la sequence ${s.lauf || "?"} a ecrit apres sa photo A (${s.erster_schritt || "?"}, ${s.beruehrt_am || "?"}) et ${was}`
    + `${s.alarm ? ` (alarme : ${s.alarm})` : ""}. D abord : ${ordner}node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-restauration`
    + (ordner ? " (la variable fait partie de la commande : sans elle, un autre fichier d etat est lu)" : "");
}

/** La photo A des tables de la sequence est-elle prise et PAS rendue ? */
export function tabellenNichtZurueck(stand) {
  const s = stand && stand.schluss;
  return !!(s && s.tabellen_photo && s.tabellen_photo.ok === true && s.tabellen_zurueck !== true);
}

/** Le carnet qu un premier temps « spielen » laisse a son second temps
 *  (_verwaltung-gemeinsam.mjs#notizPfad, meme regle de nom). */
export const carnetPfad = (anker, repo = REPO) =>
  join(repo, "scripts", "v10", "tmp", `schluss-${String(anker).replace(/[^a-z0-9-]/gi, "_")}.json`);

// ------------------------------------------------------------
//  UN SEUL JEU D ECRAN
// ------------------------------------------------------------
const JEU = /(?:^|[\\/\s"'])(be-treiben|be-lauf|be-schluss|schirm|spielen)\.mjs(?=$|[\s"'])|kampagne[\\/](tag)\.mjs(?=$|[\s"'])/i;
/** Les autres jeux d ecran parmi `prozesse` ([{ pid, cmd }]), sans `eigene`. */
export function fremdeSpiele(prozesse, eigene = []) {
  const aus = [];
  for (const p of prozesse || []) {
    if (eigene.map(Number).includes(Number(p.pid))) continue;
    const m = JEU.exec(String(p.cmd || ""));
    if (m) aus.push({ pid: Number(p.pid), was: `${m[1] || m[2]}.mjs`, cmd: String(p.cmd).slice(0, 220) });
  }
  return aus;
}

/** Les processus node de la machine, ou null quand on ne sait pas les lire.
 *  TEMOIN POSITIF : la liste doit contenir ce processus-ci ; sinon la lecture
 *  ne voit pas tout (paquet MSIX, droits) et on ne conclut pas « personne ». */
export function prozesseLesen() {
  let liste;
  if (process.platform === "win32") {
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
      "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress"],
    { encoding: "utf8", timeout: 90000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
    if (r.error || r.status !== 0) return null;
    let j;
    try { j = JSON.parse(String(r.stdout || "").trim() || "null"); } catch { return null; }
    liste = (Array.isArray(j) ? j : j ? [j] : []).map((x) => ({ pid: Number(x.ProcessId), cmd: String(x.CommandLine || "") }));
  } else {
    const r = spawnSync("ps", ["-eo", "pid=,args="], { encoding: "utf8", timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
    if (r.error || r.status !== 0) return null;
    liste = String(r.stdout || "").split("\n").map((l) => /^\s*(\d+)\s+(.*)$/.exec(l)).filter(Boolean)
      .map((m) => ({ pid: Number(m[1]), cmd: m[2] }));
  }
  return liste.some((p) => p.pid === process.pid) ? liste : null;
}

// ------------------------------------------------------------
//  LE DEROULE, fonction a effets INJECTES (le banc les simule)
// ------------------------------------------------------------
/** io :
 *   spiele(s, { nr, zusatz }) -> { zeile, exit, dauer_s, abgeschnitten, befehl }
 *   fremde() -> [] | [..] | null          (null : on ne sait pas)
 *   warteAufRuhe() -> [] | [..] | null    (attend qu un autre jeu se termine)
 *   buildGleich() -> true | false | null  (le build servi est-il toujours celui du depart ?)
 *   stagingPruefen(s) -> { ok, host, build, grund }  (regle D : l hote de l etape, avant un
 *                                         destructeur de tables ; absent = porte fermee)
 *   tabellenZaehlen({ phase }) -> { ok, zeilen, tabellen } | { ok: false, grund }
 *                                         (regle D : le compte des tables, « vor » et « nach »
 *                                         un destructeur de tables, pour le journal)
 *   tabellenPhoto() / tabellenPruefen() / tabellenZurueck() -> { ok: true, ...reponse } | { ok: false, grund }
 *                                         (regle D : photo_nehmen, photo_pruefen, photo_zurueck ;
 *                                         absent = pas de photo, pas de sequence)
 *   standLesen() -> objet | null ; photoFilet({ fuerZerstoerung }) -> { ok, grund }
 *   standSchluss(patch, { neu })          (fusionne dans SEQUENZ-STAND.json > schluss ; neu : remplace)
 *   schonPass(s) -> bool                  (dernier verdict du registre PASS)
 *   pupitreFehlt(s) -> [noms]             (variables du pupitre absentes)
 *   log(ereignis)
 *  optionen : { weiter, modus: "voll" | "restauration" | "nachlesen", lauf }
 *  Rend { code, bilan, beruehrt, restauriert, abbruch, alarm }. */
export function sequenzSpielen(schritte, io, { weiter = false, modus = "voll", lauf = "?" } = {}) {
  const bilan = [];
  const photo = schritte.find((s) => rolleVon(s) === "photo");
  const fenster = schritte.filter((s) => ["geste", "zerstoerer"].includes(rolleVon(s)));
  const restaurer = schritte.filter((s) => s.anker === RESTAURER && rolleVon(s) === "restauration");
  const rueck = schritte.find((s) => s.anker === RUECKGAENGIG);
  const nach = schritte.filter((s) => ["nachlesen", "kontrolle"].includes(rolleVon(s)));
  const nrVon = new Map(schritte.map((s, i) => [s, i + 1]));
  let beruehrt = modus === "restauration", restauriert = modus === "nachlesen", abbruch = null, alarm = null;

  const spiel = (s, zusatz = null, { register = true } = {}) => {
    const nr = nrVon.get(s);
    const versuch = (z) => {
      try { return io.spiele(s, { nr, zusatz: z, register }) || {}; }
      catch (x) { return { zeile: null, befehl: null, fehler: String((x && x.message) || x).slice(0, 300) }; }
    };
    let r = versuch(zusatz);
    if (nichtGespielt(r)) {
      // PRECHAUFFAGE : le premier essai a deja ouvert le profil (service
      // worker, magasin, caches) ; on attend que l atelier soit calme et que
      // l hote reponde, puis on rejoue une seule fois.
      io.log({ art: "second-essai", lauf, nr, schritt: schluessel(s), zusatz,
        grund: `la recette n a pas ete jouee au premier essai (« ${String(r.zeile.grund || "").slice(0, 240)} ») : prechauffage puis second et dernier essai` });
      try { if (io.vorwaermen) io.vorwaermen(s); } catch { /* le prechauffage aide, il ne decide rien */ }
      r = { ...versuch(zusatz ? `${zusatz}, second essai` : "second essai"), zweiter_versuch: true };
    }
    const u = urteil(r.zeile);
    if (r.fehler) u.grund = `le lancement de be-lauf a jete : ${r.fehler}`;
    const e = { nr, schritt: schluessel(s), rolle: rolleVon(s), zusatz, statut: u.statut, halt: u.halt, grund: u.grund,
      befehl: r.befehl || null, exit: r.exit ?? null, dauer_s: r.dauer_s ?? null, abgeschnitten: !!r.abgeschnitten, zeile: r.zeile || null,
      zweiter_versuch: !!r.zweiter_versuch, register };
    bilan.push(e);
    io.log({ art: "schritt", lauf, nr, schritt: e.schritt, rolle: e.rolle, zusatz, commande: e.befehl, statut: e.statut,
      grund: e.grund.slice(0, 600), exit: e.exit, dauer_s: e.dauer_s, abgeschnitten: e.abgeschnitten });
    if (io.standSchluss && modus !== "nachlesen") io.standSchluss({ letzter_schritt: `${nr} ${e.schritt}${zusatz ? ` (${zusatz})` : ""} ${e.statut}` });
    return e;
  };
  const saute = (s, warum) => {
    const nr = nrVon.get(s);
    bilan.push({ nr, schritt: schluessel(s), rolle: rolleVon(s), statut: "SAUTE", halt: false, grund: warum });
    io.log({ art: "saute", lauf, nr, schritt: schluessel(s), rolle: rolleVon(s), statut: "SAUTE", grund: warum });
  };
  /** Le compte des tables serveur par l io, sans jamais jeter : un compte
   *  absent, mal forme ou dont la lecture a jete vaut « illisible ». */
  const zaehlen = (phase) => {
    try {
      const r = io.tabellenZaehlen ? io.tabellenZaehlen({ phase }) : null;
      return r && r.ok === true ? r : { ok: false, grund: (r && r.grund) || "aucune lecture des tables (io.tabellenZaehlen absent)" };
    } catch (x) { return { ok: false, grund: `la lecture des tables a jete : ${String((x && x.message) || x).slice(0, 200)}` }; }
  };
  /** Une porte de la photo A des tables par l io, sans jamais jeter. */
  const photoRuf = (was, ...args) => {
    try {
      const r = io[was] ? io[was](...args) : null;
      return r && r.ok === true ? r : { ok: false, grund: (r && r.grund) || `aucune porte de la photo des tables (io.${was} absent)` };
    } catch (x) { return { ok: false, grund: `io.${was} a jete : ${String((x && x.message) || x).slice(0, 300)}` }; }
  };
  /** LE RETOUR DES TABLES (regle D ④), apres la restauration du magasin :
   *  photo_zurueck, puis une relecture separee. Rien a faire sans photo des
   *  tables dans le fichier d etat (une sequence d avant la regle), ni quand
   *  elles sont deja rendues. Rend { gespielt, ok, grund }.
   *
   *  LA BASE EST RELUE AVANT LE GESTE, comme `schlussTor` le fait devant
   *  chaque destructeur : c est le geste le plus destructeur de la sequence
   *  (vider et recharger les 205 tables), et il se joue APRES le Werksreset,
   *  quand plus rien ne rattrape. Le fichier d etat peut porter une photo que
   *  la base n a plus (un `photo_nehmen(true)` a la main, une photo d une
   *  sequence d avant jamais `verwerfen`ee, un SEQUENZ-STAND.json repris) :
   *  ramener le staging a un etat etranger ne se defait pas. La photo est
   *  donc relue ici, et NOMMEE dans la requete : la base refuse aussi de son
   *  cote (photo_zurueck(p_photo_id)). Deux verrous, et pas un seul. */
  const tabellenZurueckgeben = () => {
    const sch = ((io.standLesen() || {}).schluss) || {};
    const tp = sch.tabellen_photo;
    if (!tp || tp.ok !== true) {
      io.log({ art: "tables", lauf, statut: "SANS PHOTO", grund: "le fichier d etat ne porte aucune photo A des tables : rien a rendre cote tables" });
      return { gespielt: false, ok: true, grund: null };
    }
    if (sch.tabellen_zurueck === true) return { gespielt: false, ok: true, grund: "tables deja rendues" };
    const halt = (grund) => {
      io.log({ art: "tables", lauf, statut: "ALARME", grund });
      io.standSchluss({ tabellen_zurueck: false, tabellen_alarm: grund });
      return { gespielt: false, ok: false, grund };
    };
    if (!tp.lauf || tp.lauf !== sch.lauf) {
      return halt(`le fichier d etat porte la photo A des tables d un autre lauf (${tp.lauf || "aucun"} contre ${sch.lauf || "aucun"}) : le retour des tables n est PAS joue`);
    }
    const vorher = photoRuf("tabellenPruefen");
    if (!(vorher.ok === true && vorher.da === true && vorher.photo_id === tp.photo_id && vorher.status === "genommen")) {
      return halt(`${vorher.ok !== true ? `la photo A des tables ne se relit pas en base (${vorher.grund})`
        : `la base porte ${vorher.da ? `la photo ${vorher.photo_id} (${vorher.status})` : "aucune photo"}, pas celle de la sequence (${tp.photo_id}) prise et pas rendue`} : le retour des tables n est PAS joue`);
    }
    const z = photoRuf("tabellenZurueck", tp.photo_id);
    const p = photoRuf("tabellenPruefen");
    const u = tabellenRueckUrteil(tp, z, p);
    io.log({ art: "tables", lauf, statut: u.ok ? "RENDUES" : "ALARME", grund: u.grund,
      retour: z.ok ? { geloescht: z.geloescht, eingefuegt: z.eingefuegt, aktualisiert: z.aktualisiert, sequenzen: z.sequenzen, fehlend: z.fehlend,
        neue_zeilen_behalten: z.neue_zeilen_behalten } : null,
      abweichungen: (u.abweichungen || []).slice(0, 20) });
    io.standSchluss(u.ok ? { tabellen_zurueck: true, tabellen_zurueck_am: new Date().toISOString(), tabellen_alarm: null }
      : { tabellen_zurueck: false, tabellen_alarm: u.grund });
    return { gespielt: true, ok: u.ok, grund: u.grund };
  };
  const fertig = (code, extra = {}) => ({ code, bilan, beruehrt, restauriert, abbruch, alarm, ...extra });

  // ---- 1. LA PHOTO A --------------------------------------------------
  if (modus === "voll") {
    const f0 = io.fremde();
    if (f0 === null || f0.length) {
      const grund = f0 === null ? "les processus de la machine ne se lisent pas (temoin positif absent) : on ne conclut pas qu aucun autre jeu d ecran ne tourne"
        : `un autre jeu d ecran vit : ${f0.map((p) => `${p.was} (pid ${p.pid})`).join(", ")}`;
      io.log({ art: "refus", lauf, grund });
      return fertig(3, { grund });
    }
    const e = spiel(photo);
    const u = photoUrteil(e.zeile, io.standLesen(), io.photoFilet({ fuerZerstoerung: true }));
    if (!u.ok) {
      abbruch = { nr: e.nr, schritt: e.schritt, grund: u.grund };
      io.log({ art: "abbruch", lauf, nr: e.nr, schritt: e.schritt, statut: e.statut, grund: `PAS DE PHOTO A, PAS DE SEQUENCE : ${u.grund}. Rien n a ete touche.` });
      return fertig(4);
    }
    // Une photo neuve, un etat de sequence NEUF : rien de la sequence d avant ne survit.
    io.standSchluss({ lauf, photo_sha: u.sha, photo_datei: u.datei, photo_am: new Date().toISOString(), beruehrt: false, restauriert: false }, { neu: true });
    io.log({ art: "photo", lauf, nr: e.nr, schritt: e.schritt, statut: "PASS", grund: `photo A prise et relue : ${u.datei} (${String(u.sha).slice(0, 16)}…)` });

    // ---- 1 bis. LA PHOTO A DES TABLES (regle D ①) ----------------------
    // Juste apres la photo du magasin, avant tout geste : les tables de A.
    // Sans elle, aucun destructeur de tables ne peut etre rendu : pas de
    // sequence, et rien n a encore ete touche.
    const tp = photoRuf("tabellenPhoto");
    const tq = tp.ok ? photoRuf("tabellenPruefen") : null;
    const tu = tabellenPhotoUrteil(tp, tq);
    if (!tu.ok) {
      abbruch = { nr: e.nr, schritt: "photo A des tables", grund: tu.grund };
      io.standSchluss({ tabellen_photo: { ok: false, grund: tu.grund, lauf } });
      io.log({ art: "abbruch", lauf, schritt: "photo A des tables", grund: `PAS DE PHOTO A DES TABLES, PAS DE SEQUENCE : ${tu.grund}. Rien n a ete touche.` });
      return fertig(4);
    }
    io.standSchluss({ tabellen_photo: { ok: true, lauf, ...tu.photo }, tabellen_zurueck: false, tabellen_alarm: null });
    io.log({ art: "photo-tables", lauf, statut: "PASS", grund: `photo A des tables prise et relue : ${tu.photo.tabellen} table(s), ${tu.photo.zeilen} ligne(s), empreinte ${tu.photo.empreinte.slice(0, 12)}… (photo ${tu.photo.photo_id})` });

    // ---- 2. LA FENETRE ------------------------------------------------
    for (const s of fenster) {
      if (!beruehrt) {
        const b = io.buildGleich();
        if (b !== true) {
          const grund = b === false ? "le build servi par le staging a change depuis le depart" : "le build servi ne se lit pas de facon concordante";
          io.log({ art: "refus", lauf, grund: `${grund} : rien n est touche ; relancer apres avoir fixe le build (be-treiben.mjs --build-festlegen)` });
          return fertig(3, { grund });
        }
      }
      let f = io.fremde();
      if (f === null || f.length) {
        if (!beruehrt) {
          const grund = f === null ? "les processus ne se lisent plus" : `un autre jeu d ecran est apparu : ${f.map((p) => `${p.was} (pid ${p.pid})`).join(", ")}`;
          io.log({ art: "refus", lauf, grund: `${grund} ; rien n a encore ete touche` });
          return fertig(3, { grund });
        }
        f = io.warteAufRuhe();
        if (f === null || f.length) {
          abbruch = { nr: nrVon.get(s), schritt: schluessel(s), grund: "un autre jeu d ecran ne s est pas termine : la fenetre s arrete ici" };
          io.log({ art: "abbruch", lauf, ...abbruch });
          break;
        }
      }
      const fehlt = io.pupitreFehlt(s);
      if (fehlt.length) { saute(s, `variable(s) du pupitre absente(s) : ${fehlt.join(", ")} (decision de le propriétaire) : etape non jouee`); continue; }
      if (s.nur_offen && io.schonPass(s)) { saute(s, "deja PASS au registre de son profil (« nur_offen ») : rien a prouver de plus"); continue; }
      // REGLE D ② : devant un destructeur de tables, la porte du conducteur,
      // rejouee a cet instant, la base relue. Fermee, l etape n est pas
      // lancee, la fenetre s arrete, et la restauration se joue si elle a ecrit.
      let tabellenVor = null;
      if (NUR_STAGING_ANKER.includes(s.anker)) {
        let staging;
        try { staging = io.stagingPruefen ? io.stagingPruefen(s) : null; }
        catch (x) { staging = { ok: false, grund: `la verification de l hote a jete : ${String((x && x.message) || x).slice(0, 200)}` }; }
        const photoInDerBasis = photoRuf("tabellenPruefen");
        tabellenVor = zaehlen("vor");
        const tor = schlussTor(s, schritte, { staging, stand: io.standLesen(), filet: io.photoFilet({ fuerZerstoerung: true }), modus, tabellen: photoInDerBasis });
        io.log({ art: "tor", lauf, nr: nrVon.get(s), schritt: schluessel(s), statut: tor.ok ? "OUVERTE" : "FERMEE",
          grund: tor.ok ? `hote staging verifie, photo A intacte, restauration planifiee apres l etape, photo A des tables en base (${photoInDerBasis.photo_id})` : tor.grund,
          pruefungen: tor.pruefungen });
        if (!tor.ok) {
          bilan.push({ nr: nrVon.get(s), schritt: schluessel(s), rolle: rolleVon(s), statut: "REFUSE", halt: true, grund: tor.grund });
          abbruch = { nr: nrVon.get(s), schritt: schluessel(s), grund: tor.grund };
          io.log({ art: "abbruch", lauf, ...abbruch });
          break;
        }
      }
      if (klasse(s.schreibt) !== "rien" && !beruehrt) {
        beruehrt = true;
        io.standSchluss({ beruehrt: true, beruehrt_am: new Date().toISOString(), erster_schritt: schluessel(s) });
        io.log({ art: "fenetre", lauf, nr: nrVon.get(s), schritt: schluessel(s), grund: "premier geste qui ecrit apres la photo A : a partir d ici, toute sortie passe par la restauration" });
      }
      const e = spiel(s);
      // REGLE D ③, apres : ce que le destructeur a fait aux tables, qu aucun
      // ecran ne rend, au journal et au fichier d etat. Une information, pas
      // un verdict : le retour des tables et ses empreintes jugent (④).
      if (NUR_STAGING_ANKER.includes(s.anker)) {
        const tabellenNach = zaehlen("nach");
        const t = tabellenBewegung({ vor: tabellenVor, nach: tabellenNach });
        io.log({ art: "tables", lauf, nr: e.nr, schritt: e.schritt, statut: !t.lesbar ? "ILLISIBLES" : t.bewegt ? "BOUGEES" : "INCHANGEES",
          grund: t.grund, vorher: tabellenVor && tabellenVor.zeilen, nachher: tabellenNach && tabellenNach.zeilen, diff: t.diff });
        const alt = (((io.standLesen() || {}).schluss) || {}).tabellen_bewegung || {};
        io.standSchluss({ tabellen_bewegung: { ...alt, [s.anker]: { lesbar: t.lesbar, bewegt: t.bewegt, grund: t.grund,
          vorher: tabellenVor && tabellenVor.zeilen, nachher: tabellenNach && tabellenNach.zeilen, diff: t.diff } } });
      }
      if (e.halt && !weiter) {
        abbruch = { nr: e.nr, schritt: e.schritt, grund: `${e.statut} : ${e.grund.slice(0, 400)}` };
        io.log({ art: "abbruch", lauf, nr: e.nr, schritt: e.schritt, statut: e.statut,
          grund: `la fenetre s arrete sur ${e.statut}${beruehrt ? " ; la RESTAURATION va quand meme se jouer : elle est le retour" : " ; rien n avait ete ecrit"}` });
        break;
      }
    }
    if (!beruehrt) {
      // Rien n a ecrit : ni le magasin ni les tables n ont a etre rendus. La
      // photo des tables reste en base, prise et pas rendue, identique aux
      // tables : la prochaine photo la remplacera sans rien demander.
      io.log({ art: "ende", lauf, grund: "aucun geste n a ecrit apres la photo A : pas de restauration a jouer" });
      return fertig(abbruch ? 4 : bilanCode(bilan, schritte));
    }
  }

  // ---- 3. LA RESTAURATION : le retour, toujours ------------------------
  //  Le magasin d abord (la photo A, par l ecran), puis les tables (regle D
  //  ④) : une restauration du magasin peut ecrire des tables en miroir, le
  //  retour des tables passe donc APRES elle. Les tables se rendent meme
  //  quand le magasin n a pas pu l etre : leur retour ne depend pas de lui.
  if (modus === "voll" || modus === "restauration") {
    let magasinAlarm = null;
    const magasinSchon = modus === "restauration" && ((io.standLesen() || {}).schluss || {}).restauriert === true;
    if (magasinSchon) {
      restauriert = true;
      io.log({ art: "restauration", lauf, grund: "le magasin est deja rendu a la photo A (schluss.restauriert) : seules les tables restent a rendre" });
    } else {
      io.log({ art: "restauration", lauf, grund: abbruch ? `restauration jouee MALGRE l arret sur ${abbruch.schritt} : elle est le retour` : "restauration de la photo A" });
      const filet = filetUrteil(io.standLesen(), io.photoFilet({ fuerZerstoerung: false }));
      if (!filet.ok) {
        magasinAlarm = `la photo A ne peut pas etre presentee : ${filet.grund}`;
      } else {
        const f = io.fremde();
        if (f === null || f.length) {
          const g = io.warteAufRuhe();
          if (g === null || g.length) io.log({ art: "warnung", lauf, grund: `un autre jeu d ecran vit encore (${g === null ? "lecture impossible" : g.map((p) => `${p.was} pid ${p.pid}`).join(", ")}) : la restauration se joue QUAND MEME, elle est le retour` });
        }
        const r1 = spiel(restaurer[0], "passage 1");
        const r2 = spiel(restaurer[1], r1.statut === "PASS" ? "passage 2" : "passage 2, reprise du premier");
        if (r2.statut === "PASS" && r1.statut === "PASS") {
          const rg = spiel(rueck);
          if (rg.statut === "PASS") restauriert = true;
          else {
            io.log({ art: "reparation", lauf, grund: `le retour a rendu ${rg.statut} : une restauration de A de plus, avant toute relecture` });
            const rep = spiel(restaurer[0], "reparation apres le retour", { register: false });
            restauriert = rep.statut === "PASS";
          }
        } else if (r2.statut === "PASS") {
          restauriert = true;
          saute(rueck, "le premier passage n a pas rendu PASS : le retour ramenerait a la maison d apres ce passage incertain. La maison est rendue a A par le second ; le retour reste a prouver dans une autre sequence");
        } else {
          io.log({ art: "reparation", lauf, grund: `le second passage a rendu ${r2.statut} : une derniere restauration de A` });
          const rep = spiel(restaurer[0], "reparation", { register: false });
          restauriert = rep.statut === "PASS";
          if (restauriert) saute(rueck, "la maison n a ete rendue que par la reparation : le retour ramenerait a une maison incertaine");
        }
        io.standSchluss({ restauriert, restauriert_am: restauriert ? new Date().toISOString() : null });
        if (!restauriert) magasinAlarm = "AUCUNE restauration de la photo A n a rendu PASS : la maison n est peut-etre PAS rendue";
      }
    }
    const tab = tabellenZurueckgeben();
    if (magasinAlarm) {
      alarm = `${magasinAlarm}${!tab.ok ? ` ; et TABLES : ${tab.grund}` : tab.gespielt ? " (les tables, elles, sont rendues a la photo A des tables)" : ""}`;
      io.log({ art: "alarme", lauf, grund: alarm });
      io.standSchluss({ restauriert: false, alarm });
      return fertig(5);
    }
    if (!tab.ok) {
      // ALARME TABLES, ET ARRET : aucune relecture sur des tables qui ne sont
      // pas celles de A.
      alarm = `TABLES : ${tab.grund}`;
      io.log({ art: "alarme", lauf, grund: `${alarm}. Le magasin est rendu ; les relectures ne sont PAS jouees. Ce que la base porte se RELIT (--tabellen-lesen), il ne se devine pas ; si la photo y est encore prise et pas rendue, --nur-restauration rejoue le retour.` });
      io.standSchluss({ alarm });
      return fertig(5);
    }
    if (abbruch) {
      io.log({ art: "ende", lauf, grund: `maison rendue a la photo A${tab.gespielt ? ", tables rendues a la photo A des tables" : ""} ; la sequence s etait arretee sur ${abbruch.schritt} : les relectures ne sont pas jouees` });
      return fertig(4);
    }
    if (modus === "restauration") return fertig(bilanCode(bilan, schritte));
  }

  // ---- 4. LES RELECTURES, PUIS LE CONTROLE -----------------------------
  for (const s of nach) {
    // Un second temps ne se joue que si SON premier temps a ete joue dans ce
    // lauf : un carnet d une sequence d avant ne prouve rien de celle-ci.
    if (modus === "voll" && rolleVon(s) === "nachlesen"
      && !bilan.some((e) => ["geste", "zerstoerer"].includes(e.rolle) && e.schritt === schluessel(s) && !["SAUTE", "REFUSE"].includes(e.statut))) {
      saute(s, "son premier temps (spielen) n a pas ete joue dans ce lauf : rien a relire");
      continue;
    }
    const f = io.fremde();
    if (f === null || f.length) {
      const g = io.warteAufRuhe();
      if (g === null || g.length) { saute(s, "un autre jeu d ecran vit : relecture non jouee (la maison est rendue ; la rejouer par --nur-nachlesen)"); continue; }
    }
    spiel(s);
  }
  const code = bilanCode(bilan, schritte);
  io.log({ art: "ende", lauf, grund: code === 0 ? "sequence complete, tout PASS" : "sequence complete, maison rendue, mais tout n est pas PASS" });
  return fertig(code);
}

/** CE QU UN DESTRUCTEUR DE TABLES A FAIT AUX TABLES, fonction pure, pour le
 *  journal : `vor` et `nach` sont deux comptes `tabellenZaehlungLesen`
 *  (table -> lignes ; une table absente porte 0 ligne). Ce n est PAS un
 *  verdict : les tables sont rendues par la photo A des tables, et jugees par
 *  ses empreintes apres leur retour. Rend { lesbar, bewegt, diff, grund }. */
export function tabellenBewegung({ vor = null, nach = null } = {}) {
  if (!vor || vor.ok !== true || !vor.tabellen || !nach || nach.ok !== true || !nach.tabellen) {
    const g = [!vor || vor.ok !== true ? `avant : ${(vor && vor.grund) || "illisible"}` : null,
      !nach || nach.ok !== true ? `apres : ${(nach && nach.grund) || "illisible"}` : null].filter(Boolean).join(" ; ");
    return { lesbar: false, bewegt: null, diff: null, grund: `compte des tables illisible (${g}) : le retour des tables et ses empreintes jugeront` };
  }
  const gesunken = [], gestiegen = [];
  for (const t of [...new Set([...Object.keys(vor.tabellen), ...Object.keys(nach.tabellen)])].sort()) {
    const a = Number(vor.tabellen[t] || 0), b = Number(nach.tabellen[t] || 0);
    if (b < a) gesunken.push(`${t} ${a}→${b}`);
    else if (b > a) gestiegen.push(`${t} ${a}→${b}`);
  }
  const diff = { gesunken, gestiegen, vorher: vor.zeilen, nachher: nach.zeilen };
  const bewegt = gesunken.length + gestiegen.length > 0;
  return { lesbar: true, bewegt, diff,
    grund: bewegt ? `${vor.zeilen} → ${nach.zeilen} lignes : ${[...gesunken.map((x) => `en baisse ${x}`), ...gestiegen.map((x) => `en hausse ${x}`)].slice(0, 12).join(", ")}${gesunken.length + gestiegen.length > 12 ? ", …" : ""}`
      : `tables inchangees (${vor.zeilen} lignes)` };
}

/** 0 si chaque etape jouee est PASS, 1 sinon. Un premier temps « spielen »
 *  rendu BLOCKED ne compte pas quand son second temps est PASS. */
export function bilanCode(bilan, schritte = []) {
  const nachPass = new Set(bilan.filter((e) => e.rolle === "nachlesen" && e.statut === "PASS").map((e) => e.schritt));
  const zweizeitig = new Set(schritte.filter((s) => rolleVon(s) === "nachlesen").map(schluessel));
  const offen = bilan.filter((e) => {
    if (e.statut === "PASS") return false;
    if (e.rolle === "geste" && e.statut === "BLOCKED" && zweizeitig.has(e.schritt) && nachPass.has(e.schritt)) return false;
    return true;
  });
  return offen.length ? 1 : 0;
}

// ------------------------------------------------------------
//  LE BUILD SERVI (copie de la regle de be-treiben.mjs#gedientesBuild :
//  trois lectures concordantes, espacees ; null quand elles divergent)
// ------------------------------------------------------------
function gedientesBuild({ lesungen = 3, pauseMs = 1500 } = {}) {
  const gesehen = [];
  for (let i = 0; i < lesungen; i++) {
    if (i) { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pauseMs); } catch { /* attente */ } }
    const r = spawnSync("curl", ["-s", "--max-time", "25", STAGING_URL + "/"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    const m = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(String(r.stdout || ""));
    gesehen.push(m ? m[1] : null);
  }
  return gesehen.every((x) => x && x === gesehen[0]) ? gesehen[0] : null;
}

/** La date de Berlin, AAAA-MM-JJ : le nom du journal. */
const berlinDatum = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const schlafen = (ms) => { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch { /* attente */ } };

/** REGLE D : UNE requete figee sur le monde TABELLEN_MONDE (le staging), par
 *  la porte SQL du depot, dans un processus fils. Le monde n est pas un
 *  parametre : il n y en a qu un. Rend { ok, stdout } ou { ok: false, grund }
 *  (le message de la base compris : sql-mondes le met sur stderr, le jeton
 *  jamais). */
/** LES DEUX BUDGETS DE DUREE DU DEPOT, tous deux AU DESSUS de celui du monde
 *  (`statement_timeout`) : le serveur doit rester le seul a couper. Un client
 *  qui abandonne pendant que le serveur commite ne prouve rien, et fait lire
 *  un echec la ou il y a eu une ecriture. `sql` est le plafond de l appel
 *  HTTP (passe a sql-mondes), `kind` celui du processus fils qui l abrite.
 *  Court : les lectures (le compte des tables, les droits). Long : les trois
 *  portes de la photo, qui posent elles memes 10 min au serveur. */
const FRIST_KURZ = { sql: 180_000, kind: 240_000 };
const FRIST_LANG = { sql: 660_000, kind: 720_000 };
function sqlStaging(abfrage, frist = FRIST_KURZ) {
  const r = spawnSync(process.execPath, [SQL_MONDES, TABELLEN_MONDE, abfrage, String(frist.sql)],
    { cwd: REPO, encoding: "utf8", timeout: frist.kind, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  if (r.error || r.status !== 0) {
    const meldung = String(r.stderr || "").split("\n").map((l) => l.trim()).filter((l) => /staging \d{3}|ERROR|error|Error/.test(l)).slice(0, 3).join(" ");
    return { ok: false, grund: `sql-mondes (${TABELLEN_MONDE}) n a pas rendu de reponse (${r.error ? String(r.error.message || r.error).slice(0, 160) : `code ${r.status}`}) ${meldung.slice(0, 600)}`.trim() };
  }
  return { ok: true, stdout: r.stdout };
}
/** Une porte de la photo A des tables : sa requete, sa reponse lue, et la
 *  duree que l appel a prise (l essai a blanc l imprime : c est lui, poste
 *  libre, qui doit reveler le budget de duree et celui de verrous). */
const photoAufruf = (abfrage) => {
  const t0 = Date.now();
  const r = sqlStaging(abfrage, FRIST_LANG);
  const dauer = Date.now() - t0;
  return { ...(r.ok ? photoAntwortLesen(r.stdout) : r), dauer_ms: dauer };
};

// ============================================================
//  LA LIGNE DE COMMANDE
// ============================================================
if (process.argv[1] && /be-schluss\.mjs$/.test(process.argv[1])) {
  const argv = process.argv.slice(2);
  const drapeau = (n) => argv.includes(`--${n}`);
  const wert = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null; };
  const BEKANNT = ["liste", "ja-ich-will", "weiter", "nur-restauration", "nur-nachlesen", "tabellen-lesen", "tabellen-probe"];
  const unbekannt = argv.filter((a) => a.startsWith("--") && !BEKANNT.includes(a.slice(2)));
  if (unbekannt.length) { console.error(`drapeau(x) inconnu(s) : ${unbekannt.join(" ")} (connus : ${BEKANNT.map((b) => "--" + b).join(" ")})`); process.exit(2); }
  const modus = drapeau("nur-restauration") ? "restauration" : drapeau("nur-nachlesen") ? "nachlesen" : "voll";
  if (drapeau("nur-restauration") && drapeau("nur-nachlesen")) { console.error("--nur-restauration et --nur-nachlesen s excluent"); process.exit(2); }
  const tabellenModus = drapeau("tabellen-lesen") ? "lesen" : drapeau("tabellen-probe") ? "probe" : null;
  if (tabellenModus && argv.filter((a) => a.startsWith("--")).length !== 1) {
    console.error("--tabellen-lesen et --tabellen-probe se lancent SEULS, sans autre drapeau"); process.exit(2);
  }

  // Le shell tel qu il est venu (les variables du PUPITRE s y lisent), puis
  // ce processus-ci nettoye : aucune variable qui relache une garde des lots
  // master n atteint _master-gemeinsam, importe plus bas.
  const SHELL = { ...process.env };
  const ignoriert = Object.keys(process.env).filter((k) => (/^JOSAN_BE_/i.test(k) && k.toUpperCase() !== "JOSAN_BE_BACKUP_ORDNER") || /^JOSAN_V10_SCHLUSSSEQUENZ$/i.test(k));
  for (const k of ignoriert) delete process.env[k];

  // ---- REGLE D, HORS SEQUENCE : la relecture et l essai a blanc -------
  //  --tabellen-lesen : LECTURE SEULE. Les droits des fonctions de la photo
  //    (RECHTE_SQL : security definer, search_path, EXECUTE, schema, cluster
  //    du staging) et la photo en base (photo_pruefen). N ecrit rien.
  //  --tabellen-probe : L ESSAI A BLANC, sur le staging seul, quand aucun jeu
  //    d ecran ne vit et qu aucune sequence n est ouverte : photo_nehmen,
  //    relecture, photo_zurueck SANS aucun destructeur entre les deux,
  //    relecture. Les empreintes doivent etre identiques d un bout a l autre.
  //    Il ecrit (la copie, puis le retour des memes lignes) : c est un geste
  //    de la session principale, jamais d un agent.
  if (tabellenModus) {
    const mg = await import(pathToFileURL(MASTER_GEMEINSAM).href);
    const zeigenP = (titel, p) => {
      if (!p.ok) { console.log(`   ${titel} : ILLISIBLE · ${p.grund}`); return; }
      if (p.da === false) { console.log(`   ${titel} : aucune photo des tables en base`); return; }
      console.log(`   ${titel} : photo ${p.photo_id} · ${p.status} · prise ${p.genommen_am}${p.zurueck_am ? ` · rendue ${p.zurueck_am} (${p.zurueck_anzahl} fois)` : ""}`);
      console.log(`      ${p.tabellen} table(s), ${p.zeilen} ligne(s) · empreinte photo ${String(p.empreinte_photo || p.empreinte || "").slice(0, 16)}… · tables vivantes ${String(p.empreinte_live || "").slice(0, 16)}… · ${p.gleich ? "IDENTIQUES" : "DIFFERENTES"}`);
      for (const a of (p.abweichungen || []).slice(0, 20)) console.log(`      ≠ ${a.tabelle} : photo ${a.photo && a.photo.n} ligne(s), vivante ${a.live ? a.live.n : "absente"}`);
      if (p.neu_seit_photo && p.neu_seit_photo.length) console.log(`      tables nees depuis la photo : ${p.neu_seit_photo.join(", ")}`);
    };
    if (tabellenModus === "lesen") {
      console.log(`LA PHOTO A DES TABLES · relecture en lecture seule · monde ${TABELLEN_MONDE}`);
      const r = sqlStaging(RECHTE_SQL);
      let zeilen = null;
      if (r.ok) { try { zeilen = JSON.parse(r.stdout); } catch { zeilen = null; } }
      const fautes = r.ok ? rechteUrteil(zeilen) : [r.grund];
      for (const z of zeilen || []) {
        console.log(`   ${String(z.proname).padEnd(16)} definer ${z.sd ? "oui" : "non"} · ${z.konfig || "sans search_path"} · execute anon ${z.anon} · authenticated ${z.authenticated} · public ${z.public} · service_role ${z.service_role} · proprietaire ${z.eigner}`);
      }
      console.log(fautes.length ? `   DROITS NON CONFORMES :\n${fautes.map((x) => `    ✗ ${x}`).join("\n")}` : `   droits conformes : les neuf fonctions au proprietaire seul (postgres), schema ferme a anon, authenticated et service_role, cluster du staging (${STAGING_CLUSTER})`);
      const p = fautes.length && !zeilen ? { ok: false, grund: "fonctions absentes" } : photoAufruf(PHOTO_SQL.pruefen);
      zeigenP("photo en base", p);
      const st = mg.standLesen() || {};
      const sch = st.schluss || {};
      if (sch.tabellen_photo) console.log(`   fichier d etat (${mg.STAND_DATEI}) : photo ${sch.tabellen_photo.photo_id || "?"} · ${sch.tabellen_zurueck ? "rendue" : "PAS rendue"}${sch.tabellen_alarm ? ` · alarme : ${sch.tabellen_alarm}` : ""}`);
      process.exit(fautes.length ? 1 : 0);
    }
    // --tabellen-probe
    console.log(`LA PHOTO A DES TABLES · ESSAI A BLANC (photo puis retour, sans destructeur) · monde ${TABELLEN_MONDE}`);
    const p0 = prozesseLesen();
    const fr = p0 === null ? null : fremdeSpiele(p0, [process.pid]);
    if (fr === null || fr.length) {
      console.error(fr === null ? "Les processus ne se lisent pas : on ne conclut pas qu aucun jeu d ecran ne tourne. Rien n est joue."
        : `Un jeu d ecran vit (${fr.map((x) => `${x.was} pid ${x.pid}`).join(", ")}) : le retour effacerait ce qu il ecrit dans les tables. Rien n est joue.`);
      process.exit(3);
    }
    const offen = offeneSequenz(mg.standLesen());
    if (offen) { console.error(`${offen}. L essai a blanc remplacerait la photo de cette sequence : rien n est joue.`); process.exit(3); }
    const a = photoAufruf(PHOTO_SQL.nehmen);
    const b = a.ok ? photoAufruf(PHOTO_SQL.pruefen) : null;
    const u1 = tabellenPhotoUrteil(a, b);
    console.log(`   duree de la prise : ${(a.dauer_ms / 1000).toFixed(1)} s (le monde coupe a ${PHOTO_ZEIT}, que la requete pose elle meme)`);
    if (!u1.ok) { console.error(`   photo : ${u1.grund}`); if (b) zeigenP("photo en base", b); process.exit(4); }
    console.log(`   photo ${u1.photo.photo_id} : ${u1.photo.tabellen} table(s), ${u1.photo.zeilen} ligne(s), empreinte ${u1.photo.empreinte}`);
    let z;
    try { z = photoAufruf(zurueckSql(u1.photo.photo_id)); }
    catch (x) { console.error(`   retour NON lance : ${String((x && x.message) || x)}`); process.exit(5); }
    const c = photoAufruf(PHOTO_SQL.pruefen);
    const u2 = tabellenRueckUrteil({ ok: true, ...u1.photo }, z, c);
    console.log(`   duree du retour : ${(z.dauer_ms / 1000).toFixed(1)} s ; duree de la relecture : ${(c.dauer_ms / 1000).toFixed(1)} s`);
    if (z.ok) console.log(`   retour : ${z.geloescht} ligne(s) retiree(s), ${z.eingefuegt} remise(s), ${z.aktualisiert} mise(s) a jour ; sequences recalees ${JSON.stringify(z.sequenzen || [])} ; lignes nees depuis et gardees ${JSON.stringify(z.neue_zeilen_behalten || {})}`);
    zeigenP("relecture", c);
    console.log(u2.ok ? `   ESSAI A BLANC REUSSI : ${u2.grund}` : `   ESSAI A BLANC ECHOUE : ${u2.grund}`);
    process.exit(u2.ok ? 0 : 5);
  }

  // ---- le plan ----
  const gelesen = schlussLesen();
  let ktx = null;
  const fehler = [...gelesen.fehler];
  try { ktx = planKontext(); } catch (e) { fehler.push(`BE-PLAN.json ou BE-LOSE.json illisible : ${String((e && e.message) || e).slice(0, 160)}`); }
  const schritte = ktx ? ordnen(zusammenfuehren(gelesen.basis, gelesen.fragmente), ktx) : [];
  if (ktx) fehler.push(...planPruefen(schritte, ktx));
  const fp = schritte.length ? fingerabdruck(schritte) : "(aucune)";

  const zeigen = () => {
    const teil = { photo: "FENETRE", geste: "FENETRE", zerstoerer: "FENETRE", restauration: "RESTAURATION", nachlesen: "RELECTURE APRES RESTAURATION", kontrolle: "RELECTURE APRES RESTAURATION" };
    console.log(`SEQUENCE FINALE DU BLOC BE · ${schritte.length} etape(s) · empreinte ${fp}`);
    console.log(`   hote force : ${STAGING_URL} (staging seulement)`);
    console.log(`   squelette : ${SCHLUSS_DATEI}`);
    console.log(`   fragments : ${gelesen.fragmente.length ? gelesen.fragmente.map((f) => `${f.name} (${f.schritte.length})`).join(", ") : `aucun (${FRAGMENT_ORDNER})`}`);
    if (ignoriert.length) console.log(`   variables du shell IGNOREES (chaque etape ne recoit que les siennes) : ${ignoriert.join(", ")}`);
    let dernierTeil = null;
    schritte.forEach((s, i) => {
      const r = rolleVon(s);
      if (teil[r] !== dernierTeil) { dernierTeil = teil[r]; console.log(`\n  ${dernierTeil}`); }
      const env = Object.entries(s.env || {}).map(([k, v]) => `${k}=${v}`).join(" ") || "(aucune variable)";
      const art = r === "geste" ? `geste·${klasse(s.schreibt)}` : r;
      console.log(`  ${String(i + 1).padStart(2)}  ${art.padEnd(14)} ${s.profil.padEnd(13)} ${s.anker.padEnd(36)} ${env}`);
      const zusatz = [];
      if (s.spieler) zusatz.push(`joueur ${s.spieler}`);
      if (s.uhr || s.tag) zusatz.push(`horloge ${s.uhr || s.tag}`);
      for (const k of s.pupitre || []) zusatz.push(`pupitre ${k} : ${SHELL[k] ? "pose" : "ABSENT, l etape sera sautee"}`);
      for (const k of s.pupitre_optional || []) zusatz.push(`pupitre (au choix) ${k} : ${SHELL[k] ? "pose" : "absent"}`);
      if (s.nur_offen) zusatz.push("sautee si deja PASS au registre");
      if (s.quelle !== "BE-SCHLUSS.json") zusatz.push(`source ${s.quelle}`);
      if (zusatz.length) console.log(`      ${zusatz.join(" · ")}`);
      console.log(`      pourquoi : ${String(s.warum || "").slice(0, 220)}${String(s.warum || "").length > 220 ? "…" : ""}`);
    });
    if (fehler.length) {
      console.log(`\n  LE PLAN N EST PAS JOUABLE (${fehler.length} faute(s)) :`);
      for (const x of fehler) console.log(`   ✗ ${x}`);
    } else {
      console.log(`\n  Pour jouer ce plan-ci, et lui seul :\n    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will ${fp}`);
    }
  };

  if (drapeau("liste")) { zeigen(); process.exit(fehler.length ? 2 : 0); }
  if (fehler.length) { zeigen(); console.error("\nRien n est joue : le plan a des fautes."); process.exit(2); }
  const ja = wert("ja-ich-will");
  if (!ja) {
    console.error("Cette sequence DETRUIT puis RESTAURE le monde du staging. Lire d abord le plan :");
    console.error("  node scripts/v10/kampagne/be-schluss.mjs --liste");
    console.error("puis relancer avec --ja-ich-will <empreinte> (l empreinte est imprimee a la fin de la liste).");
    process.exit(2);
  }
  if (ja !== fp) {
    console.error(`L empreinte donnee (${ja}) n est pas celle du plan d aujourd hui (${fp}) : le plan a change depuis la liste (un fragment arrive, le squelette modifie ?). Relire --liste.`);
    process.exit(2);
  }

  // ---- l hote ----
  const urlShell = SHELL.JOSAN_V10_URL;
  if (urlShell) {
    let host;
    try { host = new URL(urlShell).host; } catch { host = null; }
    if (host !== STAGING_HOST) {
      console.error(`JOSAN_V10_URL vaut « ${urlShell} » : ce n est pas le staging (${STAGING_HOST}). La sequence finale ne se joue QUE sur le staging. Rien n est joue.`);
      process.exit(3);
    }
  }
  const mg = await import(pathToFileURL(MASTER_GEMEINSAM).href);
  if (mg.STAGING_HOST !== STAGING_HOST) {
    console.error(`les gardes divergent : _master-gemeinsam dit ${mg.STAGING_HOST}, ce conducteur ${STAGING_HOST}. Rien n est joue.`);
    process.exit(3);
  }

  // ---- un seul jeu d ecran ----
  const fremde = () => { const p = prozesseLesen(); return p === null ? null : fremdeSpiele(p, [process.pid]); };
  const f0 = fremde();
  if (f0 === null) { console.error("Les processus de la machine ne se lisent pas (ce processus-ci n y figure pas) : on ne conclut pas qu aucun autre jeu d ecran ne tourne. Rien n est joue."); process.exit(3); }
  if (f0.length) {
    console.error("Un autre jeu d ecran vit ; un seul a la fois. Rien n est joue :");
    for (const p of f0) console.error(`   pid ${p.pid} · ${p.was} · ${p.cmd}`);
    process.exit(3);
  }
  const warteAufRuhe = () => {
    for (let i = 0; i < 90; i++) {   // 90 x 20 s = 30 min
      const f = fremde();
      if (f !== null && !f.length) return f;
      if (i % 9 === 0) console.log(`   … un autre jeu d ecran vit encore (${f === null ? "lecture impossible" : f.map((p) => `${p.was} pid ${p.pid}`).join(", ")}) : on attend (30 min au plus)`);
      schlafen(20000);
    }
    return fremde();
  };

  // ---- le build ----
  const erwartet = existsSync(BUILD_DATEI) ? readFileSync(BUILD_DATEI, "utf8").trim() : null;
  let gedient = null;
  if (modus === "voll") {
    if (!erwartet) { console.error(`aucun build attendu n est inscrit (${BUILD_DATEI}) : le fixer d abord (be-treiben.mjs --build-festlegen). Rien n est joue.`); process.exit(3); }
    gedient = gedientesBuild();
    if (gedient !== erwartet) {
      console.error(`LE STAGING NE SERT PAS LE BUILD ATTENDU : attendu ${erwartet}, servi ${gedient || "illisible (lectures discordantes)"}. Rien n est joue.`);
      process.exit(3);
    }
  }

  // ---- l etat partage ----
  const stand0 = mg.standLesen();
  const schluss0 = (stand0 && stand0.schluss) || {};
  if (modus === "voll") {
    const offen = offeneSequenz(stand0);
    if (offen) { console.error(`${offen}. Rien n est joue.`); process.exit(3); }
  }
  if (modus === "restauration") {
    if (!schluss0.beruehrt) {
      // 25.09.2026 — le refus nomme la piste la plus probable : un fichier d etat
      // lu dans le dossier temporaire par defaut alors que le pupitre travaille
      // sous JosanV10/be-backup. On ne devine pas a sa place, on lui dit ou
      // regarder — et on verifie si l autre dossier porte une fenetre ouverte.
      let piste = "";
      if (!process.env.JOSAN_BE_BACKUP_ORDNER) {
        const autre = join(homedir(), "JosanV10", "be-backup", "SEQUENZ-STAND.json");
        try {
          const a = JSON.parse(readFileSync(autre, "utf8"));
          if (a && a.schluss && a.schluss.beruehrt) piste = ` MAIS ${autre} porte une fenetre ouverte (${a.schluss.erster_schritt || "?"}, ${a.schluss.beruehrt_am || "?"}) : c est probablement lui. Relancer avec JOSAN_BE_BACKUP_ORDNER=${dirname(autre)}.`;
        } catch { /* absent ou illisible : pas de piste */ }
      }
      console.error(`SEQUENZ-STAND.json (${mg.STAND_DATEI}) ne dit pas qu une fenetre a ecrit apres une photo A (schluss.beruehrt) : il n y a rien a restaurer par ce chemin.${piste} Rien n est joue.`);
      process.exit(3);
    }
    if (schluss0.restauriert && !tabellenNichtZurueck(stand0)) { console.log(`SEQUENZ-STAND.json dit la maison deja rendue (${schluss0.restauriert_am || "?"}), tables comprises : rien a faire.`); process.exit(0); }
    if (schluss0.restauriert) console.log(`SEQUENZ-STAND.json dit le magasin rendu (${schluss0.restauriert_am || "?"}) mais PAS les tables : seul leur retour se joue.`);
  }
  if (modus === "nachlesen" && !schluss0.restauriert) {
    console.error(`SEQUENZ-STAND.json (${mg.STAND_DATEI}) ne dit pas la maison rendue (schluss.restauriert) : relire avant la restauration mesurerait un monde detruit. Rien n est joue.`);
    process.exit(3);
  }
  if (modus === "nachlesen" && tabellenNichtZurueck(stand0)) {
    console.error(`SEQUENZ-STAND.json (${mg.STAND_DATEI}) dit la photo A des tables prise et PAS rendue : relire maintenant mesurerait des tables detruites. D abord --nur-restauration. Rien n est joue.`);
    process.exit(3);
  }

  // ---- le journal ----
  mkdirSync(BEFUNDE, { recursive: true });
  mkdirSync(AUSGABE_ORDNER, { recursive: true });
  const JOURNAL = join(BEFUNDE, `schluss-${berlinDatum()}.jsonl`);
  const lauf = `${new Date().toISOString()}·${fp}`;
  const log = (e) => {
    const zeile = { zeit: new Date().toISOString(), ...e };
    try { appendFileSync(JOURNAL, JSON.stringify(zeile) + "\n", "utf8"); } catch (x) { console.error(`   [journal] ecriture impossible : ${String((x && x.message) || x).slice(0, 160)}`); }
    const kopf = e.art === "schritt" ? `   ${String(e.statut).padEnd(12)} ${e.nr}. ${e.schritt}${e.zusatz ? ` (${e.zusatz})` : ""}`
      : `── ${String(e.art).toUpperCase()}${e.schritt ? ` · ${e.schritt}` : ""}`;
    console.log(`${kopf}${e.grund ? `  ${e.art === "schritt" && e.statut === "PASS" ? "" : String(e.grund).slice(0, 400)}` : ""}`);
  };
  log({ art: "start", lauf, modus, empreinte: fp, build: gedient || erwartet, staging: STAGING_URL, stand_datei: mg.STAND_DATEI,
    etapes: schritte.map((s, i) => `${i + 1} ${rolleVon(s)} ${schluessel(s)}`), variables_ignorees: ignoriert,
    grund: `sequence finale ${modus === "voll" ? "complete" : modus === "restauration" ? "restauration seule" : "relectures seules"}, ${schritte.length} etape(s)` });

  // Les carnets d une sequence d avant ne servent pas de premier temps a celle-ci.
  if (modus === "voll") {
    for (const s of schritte.filter((x) => rolleVon(x) === "nachlesen")) {
      const c = carnetPfad(s.anker);
      if (existsSync(c)) { try { unlinkSync(c); log({ art: "carnet", lauf, schritt: schluessel(s), grund: `carnet d une sequence d avant retire : ${c}` }); } catch { /* il reste : le second temps le relira */ } }
    }
  }

  const io = {
    spiele: (s, { nr, zusatz, register = true }) => {
      const ausgabe = join(AUSGABE_ORDNER, `${String(nr).padStart(2, "0")}-${s.profil}-${s.anker}${zusatz ? "-" + zusatz.replace(/[^a-z0-9]+/gi, "-") : ""}.json`);
      try { unlinkSync(ausgabe); } catch { /* absent */ }
      const args = befehlFuer(s, ausgabe, BE_LAUF, { register, uhr: uhrFuer(s) });
      const r0 = rolleVon(s);
      const capMin = s.cap_min != null ? Number(s.cap_min)
        : (r0 === "restauration" || (OHNE_CAP.includes(s.anker) && r0 !== "nachlesen")) ? 0
          : r0 === "zerstoerer" ? 180 : r0 === "geste" ? 90 : 60;
      const befehl = befehlText(s, args);
      console.log(`\n══ ${nr}. ${schluessel(s)}${zusatz ? ` (${zusatz})` : ""} · ${rolleVon(s)} · ${capMin ? `cap ${capMin} min` : "sans cap (une restauration ne se coupe pas)"}\n   ${befehl}`);
      const seit = new Date().toISOString();
      const t0 = Date.now();
      const r = spawnSync(process.execPath, args, { cwd: REPO, env: umgebungFuer(s, SHELL), encoding: "utf8",
        timeout: capMin ? capMin * 60000 : undefined, maxBuffer: 64 * 1024 * 1024 });
      process.stdout.write(String(r.stdout || "").split("\n").map((l) => "   " + l).join("\n") + "\n");
      if (r.stderr && r.stderr.trim()) console.log("   [stderr] " + String(r.stderr).slice(0, 600).replace(/\n/g, "\n   "));
      const abgeschnitten = !!(r.error && (r.error.code === "ETIMEDOUT" || /timed? ?out/i.test(String(r.error.message || "")))) || r.signal === "SIGTERM";
      return { zeile: zeileAus(ausgabe, s.anker, seit), exit: r.status, dauer_s: Math.round((Date.now() - t0) / 1000), abgeschnitten, befehl };
    },
    fremde,
    warteAufRuhe,
    // Le prechauffage avant un second essai : aucun autre jeu d ecran, l hote
    // qui repond en servant le build, puis 30 s (la pause de be-treiben entre
    // ses deux essais). C est une pause, pas une mesure : le verdict est celui
    // du second essai.
    vorwaermen: () => { warteAufRuhe(); gedientesBuild({ lesungen: 1 }); schlafen(30000); },
    buildGleich: () => { const b = gedientesBuild(); return b === null ? null : b === erwartet; },
    // Regle D : l hote que l etape RECEVRA (son environnement, force), les deux
    // gardes qui nomment le meme staging, et le staging qui REPOND en servant
    // le build du depart. Rejoue devant chaque etape « staging seulement ».
    stagingPruefen: (s) => {
      let host = null;
      try { host = new URL(umgebungFuer(s, SHELL).JOSAN_V10_URL).host; } catch { host = null; }
      if (host !== STAGING_HOST) return { ok: false, host, grund: `l environnement de l etape nomme « ${host || "une adresse illisible"} », pas le staging ${STAGING_HOST}` };
      if (mg.STAGING_HOST !== STAGING_HOST) return { ok: false, host, grund: `les gardes divergent : _master-gemeinsam dit ${mg.STAGING_HOST}` };
      const b = gedientesBuild();
      if (b === null || b !== erwartet) return { ok: false, host, build: b, grund: `le staging ne sert pas le build attendu (${erwartet}) : ${b || "lectures discordantes ou illisibles"}` };
      return { ok: true, host, build: b };
    },
    // Regle D ③ : le compte des tables, en lecture seule, pour le journal.
    // Apres l etape, 20 s d abord : un appel parti de la page avant sa
    // fermeture finit cote serveur.
    tabellenZaehlen: ({ phase } = {}) => {
      if (phase === "nach") schlafen(20000);
      const r = sqlStaging(TABELLEN_SQL);
      return r.ok ? tabellenZaehlungLesen(r.stdout) : r;
    },
    // Regle D ① ② ④ : la photo A des tables, ses relectures et son retour,
    // requetes figees. Avant le retour, 20 s aussi : un appel parti de la
    // derniere page de la restauration finit cote serveur.
    tabellenPhoto: () => photoAufruf(PHOTO_SQL.nehmen),
    tabellenPruefen: () => photoAufruf(PHOTO_SQL.pruefen),
    // La photo a rendre est NOMMEE : la base refuse d en rendre une autre.
    tabellenZurueck: (photoId) => { const abfrage = zurueckSql(photoId); schlafen(20000); return photoAufruf(abfrage); },
    standLesen: () => mg.standLesen(),
    photoFilet: (o) => mg.photoAusStand(o),
    standSchluss: (patch, { neu = false } = {}) => {
      try { const alt = mg.standLesen() || {}; mg.standSchreiben({ schluss: { ...(neu ? {} : (alt.schluss || {})), ...patch } }); }
      catch (e) { console.error(`   [etat] SEQUENZ-STAND.json non ecrit : ${String((e && e.message) || e).slice(0, 160)}`); }
    },
    schonPass: (s) => { const l = schonGespielt(s.profil).get(s.anker); return !!(l && l.statut === "PASS"); },
    pupitreFehlt: (s) => fehlendePupitre(s, SHELL),
    log,
  };

  const aus = sequenzSpielen(schritte, io, { weiter: drapeau("weiter"), modus, lauf });

  console.log("\n══ BILAN DE LA SEQUENCE ══");
  for (const e of aus.bilan) console.log(`   ${String(e.statut).padEnd(12)} ${String(e.nr).padStart(2)}. ${e.schritt}${e.zusatz ? ` (${e.zusatz})` : ""}${e.statut !== "PASS" && e.grund ? `  ${String(e.grund).slice(0, 200)}` : ""}`);
  console.log(`   journal : ${JOURNAL}`);
  const tabellenTexte = () => {
    console.error("LES TABLES : ce que la base porte se LIT, il ne se devine pas : ni l etat de la photo, ni ce qui a ete rendu.");
    console.error("   1. relire, sans rien ecrire : node scripts/v10/kampagne/be-schluss.mjs --tabellen-lesen");
    console.error("   2. rejouer le retour (et lui seul si le magasin est deja rendu) : node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-restauration");
    console.error("   NE PAS cliquer « ↶ Stand vor letztem Reset wiederherstellen », NE PAS appeler wiederherstellung_tabellen : elle ne rend pas les tables fidelement (BE-SCHLUSS.md).");
    console.error("   Un orphelin (23503) nomme la clef et la table : une ligne nee pendant la fenetre, hors de la photo, tient une ligne que le retour retirerait ; c est a le propriétaire d en decider.");
  };
  if (aus.code === 5 && /^TABLES/.test(String(aus.alarm || "")) && aus.restauriert) {
    console.error(`\nALARME : ${aus.alarm}.`);
    console.error("Le magasin est rendu a la photo A ; les TABLES ne redisent pas la photo A des tables : les relectures n ont PAS ete jouees.");
    tabellenTexte();
  } else if (aus.code === 5) {
    const st = mg.standLesen() || {};
    console.error(`\nALARME : ${aus.alarm}.`);
    console.error("A LA MAIN, sur le STAGING, sous le compte master : Diagnose › DATENSICHERUNG & WIEDERHERSTELLUNG › « ♻ Aus Datei wiederherstellen »,");
    console.error(`le fichier ${(st.schluss && st.schluss.photo_datei) || st.datei || "(voir SEQUENZ-STAND.json)"} (empreinte ${String((st.schluss && st.schluss.photo_sha) || st.sha256 || "?").slice(0, 16)}…), mot WIEDERHERSTELLEN.`);
    console.error("Ne PAS fermer un navigateur qui restaure encore : une page tuee en chemin laisse une maison a moitie rendue, sans bandeau.");
    if (/TABLES/.test(String(aus.alarm || ""))) tabellenTexte();
  } else if (aus.code === 4) {
    console.error(`\nARRET sur ${aus.abbruch ? aus.abbruch.schritt : "?"} : ${aus.abbruch ? aus.abbruch.grund : ""}${aus.restauriert ? " (maison rendue a la photo A)" : aus.beruehrt ? "" : " (rien n avait ete touche)"}`);
  }
  process.exit(aus.code);
}
