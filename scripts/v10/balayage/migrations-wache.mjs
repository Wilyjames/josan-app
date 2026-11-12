// ============================================================
//  V10 · LA GARDE DES MIGRATIONS (Wortlaut 184 — l'étage 1 des trois).
//
//  Décision de le propriétaire du 27.08 soir (« ok va y selon ton vorschlag ») :
//  la vérification des migrations vit à TROIS étages — la dérive en
//  continu (ICI, couloir C de la ronde, zéro token), le territoire
//  (chaque Revier éprouve le sien à l'écran), l'épreuve finale
//  (Wortlaut 183, complète, avant le reset final).
//
//  CE QUE CETTE GARDE MESURE, à chaque tour du couloir C (cadence
//  RONDE_C_TAKT_MIN de scripts/v10/moteur/logik.mjs — 30 min au
//  03.09.2026 ; la lire là plutôt que la figer ici), sans un token :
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
//  TROISIÈME CAS, appris le 03.09 d'une migration réelle : une migration
//  peut être appliquée SANS bouger l'empreinte (elle ne touche qu'un corps
//  de fonction et des lignes). La liste de la référence prend alors du
//  retard en silence — verdict REFERENZ_NACHTRAG : elle se rattrape, sans
//  rouge, pour qu'aucune migration déjà posée ne reste disponible demain
//  comme excuse à une vraie dérive.
//
//  OÙ EN EST LA GARDE (état du 03.09.2026 après les quatre migrations du
//  matin ; l'en-tête d'avant disait 54 et l'empreinte 6e27776a48da… — un
//  en-tête qui raconte un état disparu se met à jour, jamais ne s'efface) :
//   · le dépôt porte 57 migrations (54 cette nuit, 53 le 02.09 au soir).
//     Les QUATRE dernières ont été posées par le frère de cette garde,
//     scripts/v10/balayage/migration-anwenden.mjs (l'outil qui APPLIQUE une
//     migration nommée, né le 02.09 pour que plus aucun script jetable ne
//     touche la base) :
//       – 20260903031700_rolle_aus_drole_drei_profile (nuit du 02→03.09) :
//         la traduction drole → rolle rend enfin leur claim user_role aux
//         trois profils que le n°389 avait perdus (unterkunft,
//         fahrgemeinschaft, projektmanager) ;
//       – 20260903090000_q13_drei_profile_rechte (Q13) : les permissions
//         miroir de ces trois-là — unterkunft 0 → 3, fahrgemeinschaft
//         0 → 4, projektmanager 0 → 3, et jamais un euro de paie ;
//       – 20260903091000_q15_lohnsatz_select (Q15) : la permission
//         lohnsatz.select naît ; les taux nominatifs restent aux trois
//         rôles d'hier, l'Einsatzleitung garde les euros du suivi ;
//       – 20260903092000_renvoi26_kosten_zuordnung_manuell_text : la RPC
//         kosten_zuordnung_manuell attendait des uuid et recevait du texte
//         (« kp-1 », « Karlsruhe Gbf ») ; l'ancienne signature (uuid, uuid,
//         text) est déposée, la neuve (text, text, text) la remplace.
//   · la référence versionnée a été RE-POSÉE le 03.09 à 06:13:56 UTC avec
//     le motif REFERENZ_EVOLUTION — 552 GRANTs, 74 tables sous RLS, 128
//     policies, empreinte e1334423811b… — sur les quatre migrations
//     ci-dessus ; docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
//     porte ce tour : 57 au dépôt, 57 en base, 0 fichier hors convention.
//   · CE QUI A FAIT BOUGER L'EMPREINTE CE MATIN — dit avec la prudence que
//     la mesure autorise. Le verdict est REFERENZ_EVOLUTION : l'empreinte a
//     changé ET quatre migrations nouvelles l'expliquent, donc la référence
//     s'est re-posée sans rougir, et c'est le bon comportement. MAIS la
//     lecture statique des quatre fichiers ne dit PAS laquelle a bougé quoi,
//     et il ne faut pas l'inventer : 090000 et 091000 n'écrivent que des
//     lignes de `role_permissions` — ni un GRANT, ni une RLS, ni une policy,
//     donc rien que ces quatre requêtes-là comptent ; 031700 et 091000 ne
//     font que REMPLACER un corps de fonction (même nom, même signature) ;
//     092000 dépose une signature (uuid,uuid,text) et en crée une autre
//     (text,text,text), mais la requête `funktionen` compare des `proname`,
//     pas des types — le nom, lui, ne change pas. Aucune des quatre n'a donc
//     de raison ÉVIDENTE de déplacer l'empreinte, et elle s'est déplacée.
//     Deux lectures possibles, et une seule requête les sépare : soit un
//     `grant execute` re-émis a rendu `darf` vrai là où il ne l'était pas,
//     soit quelque chose a bougé à la console entre le tour de 02:05 et
//     celui de 06:13 — ce qui serait exactement la DÉRIVE que cette garde
//     existe pour nommer, et qu'un REFERENZ_EVOLUTION vient d'absorber.
//     À TRANCHER PAR UNE MESURE, pas par un raisonnement : comparer les 552
//     GRANTs / 128 policies / lignes de `funktionen` de la référence
//     d'hier à celle d'aujourd'hui. C'est le seul point de cet en-tête qui
//     n'est pas prouvé au dépôt.
//   · CE QUE LA MIGRATION DE LA NUIT AVAIT APPRIS À CETTE GARDE, et qui
//     reste vrai. 20260903031700 a changé la base sans changer l'empreinte :
//     elle ne touche ni GRANT, ni RLS, ni policy, ni droit d'exécution —
//     seulement le CORPS d'une fonction et des lignes de profiles. Le
//     verdict GRUEN n'a donc rien re-posé, et la LISTE de la référence est
//     restée à 53 pendant que le dépôt en portait 54. Angle mort : la
//     prochaine dérive de console aurait été EXCUSÉE en « évolution
//     légitime » par cette migration-là, jamais inscrite à la référence.
//     D'où le verdict REFERENZ_NACHTRAG ci-dessous : empreinte stable +
//     migrations manquantes à la liste = la référence se rattrape, sans
//     rougir, et le dit. La leçon n371 tient par là aussi. (Ce matin le cas
//     ne s'est pas présenté : 092000 a fait bouger l'empreinte, et
//     REFERENZ_EVOLUTION a inscrit les quatre d'un coup.)
//   · la nuit du 02→03.09 puis ce matin, 45 puis 42 puis 15 agents ont
//     travaillé HORS de cette garde ; les SEULS écrits sous supabase/ sont
//     les migrations ci-dessus. Si l'empreinte des droits bouge sans
//     migration nouvelle, ce n'est donc toujours pas eux — c'est bien la
//     console, et c'est exactement ce que cette garde existe pour nommer.
//
//  Sortie : docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
//
// ============================================================
//  01.10.2026 — LA DETTE DE REGISTRE N'EST PLUS UN ROUGE, ET LE ROUGE
//  REDEVIENT AUDIBLE (mission B2).
//
//  CE QUI A ÉTÉ MESURÉ CE JOUR-LÀ, dans les deux mondes, en lecture seule :
//  36 migrations POSÉES HORS REGISTRE en production, 10 au staging, 1 PARTIELLE
//  et 4 UNBEKANNT de chaque côté, 0 JAMAIS POSÉE. La garde sortait ROUGE des
//  deux côtés — et son rouge était presque entièrement de la DETTE, c'est-à-dire
//  la chose que cette garde écrit elle-même, depuis le 12.09, n'être « pas un
//  manque » et vouloir dire « sans faire peur ». Elle la rangeait pourtant dans
//  les mêmes `gruende`, et le verdict rougissait dès que `gruende` n'était pas
//  vide : elle criait au loup, à chaque tour, pour ce qu'elle appelait elle-même
//  « pas un loup ».
//
//  CE QUE ÇA A COÛTÉ, ET C'EST LA RAISON DE CE CHANGEMENT. Sous ces trente-six
//  lignes dormait la SEULE vraie trouvaille : 20260925090000 (la chaîne push)
//  est à 2 objets sur 19 dans les deux mondes — et les deux présents sont deux
//  fonctions d'avant qu'elle ne fait que remplacer. La garde le disait depuis le
//  25.09. Personne ne l'a lu pendant six jours, parce que la ligne vraie était
//  la quatrième d'un rouge quotidien. Un rouge qui tombe quarante-huit fois par
//  jour pour une chose connue n'est pas une garde : c'est un bruit, et la vraie
//  alerte s'y noie. Un faux rouge coûte aussi cher qu'un faux vert — c'était
//  déjà écrit plus bas, le 12.09 ; il manquait d'en tirer la conséquence sur le
//  VERDICT, pas seulement sur le mot.
//
//  TROIS SACS AU LIEU D'UN, et c'est tout le changement :
//   · `gruende`  — ce qui ROUGIT, et EUX SEULS : JAMAIS POSÉE, PARTIELLE, une
//     migration en base inconnue du dépôt, la dérive de l'empreinte, un fichier
//     hors convention, un rapport non écrit.
//   · `hinweise` — ce qui se COMPTE, se NOMME, entre au rapport et ne change
//     RIEN au verdict : la dette de registre, et l'UNBEKANNT de celles dont
//     l'effet ne se lit pas dans le catalogue système.
//   · `unlesbar` — ce que la garde N'A PAS PU LIRE. Code 2.
//  Rien n'est desserré : ce qui rougissait pour un manque rougit toujours, et
//  ce qui ne rougit plus est exactement ce que cette garde déclarait bénin.
//
//  POURQUOI L'UNBEKANNT NE ROUGIT PAS ET NE VERDIT PAS NON PLUS. Quatre
//  migrations n'écrivent que des LIGNES (20260925090100, 20260929001000,
//  003000, 005000) : un contenu de ligne ne se lit pas dans le catalogue
//  système. Les compter vertes serait affirmer une mesure jamais faite ; les
//  compter rouges serait un rouge permanent que rien ne peut éteindre. Elles se
//  DISENT donc, sous un titre qui ne ment pas (« CE QUE CETTE GARDE NE SAIT
//  PAS »), et la ligne reste là tant que personne ne les mesure autrement.
//
//  CE QUI N'EST PAS INSCRIT, ET C'EST UNE DÉCISION. Les 36 et les 10 ne sont
//  PAS rattrapées à la main dans `supabase_migrations.schema_migrations`
//  (décision 7 du 01.10). Une ligne de ce registre se lit « la chaîne
//  officielle a posé ceci » : l'écrire à la main effacerait la seule chose qui
//  distingue encore une migration posée par la chaîne d'une migration posée à
//  la main. La dette reste visible, datée et bornée — c'est son intérêt. Ce qui
//  est réparé, c'est la CAUSE : `migration-anwenden.mjs` inscrit désormais ce
//  qu'il vient d'appliquer, donc la dette ne grossit plus.
//
//  LES TROIS CODES DE SORTIE, comme `schema-vergleich.mjs` (01.10) :
//   0 = rien à signaler (ou référence née / re-posée / rattrapée avec son
//       motif), les `hinweise` éventuels étant dits et non tus ;
//   1 = un vrai manque : liste trouée, PARTIELLE, migration inconnue du dépôt,
//       dérive de l'empreinte, fichier hors convention, rapport non écrit ;
//   2 = LA GARDE N'A PAS PU LIRE : jeton absent, monde injoignable, monde
//       inconnu, référence illisible, fichier de migration illisible.
//  Le 2 ne se lit JAMAIS comme un 0 : ne pas savoir n'est pas être d'accord.
//  Et il ne se lit plus comme un 1 : ne pas savoir n'est pas diverger — une
//  chaîne qui traite les deux de la même façon apprend à ignorer les deux.
//  Quand la garde SAIT un manque ET n'a pas pu tout lire, le 1 l'emporte : une
//  divergence nommée se répare, une ignorance s'enquête.
//
//  CE QUE CETTE GARDE NE FAIT TOUJOURS PAS, et elle le DIT à chaque tour : elle
//  compare le dépôt à UN monde. Les deux REGISTRES entre eux se comparent par
//  `--register-vergleich` (lecture seule, les deux mondes). Mesuré le 01.10 :
//  vingt-six versions sont au registre du staging et pas à celui de la
//  production, zéro dans l'autre sens. Personne ne le voyait.
// ============================================================
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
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

// ============================================================
//  12.09.2026 — LE REGISTRE DE MIGRATIONS N'EST PAS UNE PREUVE.
//
//  MESURÉ : la garde disait « 2 migrations du depot JAMAIS appliquees en
//  base », et l'une des deux — 20260911100000, le Prüfungsschein par fonction
//  — était en place EN PRODUCTION : ses cinq fonctions y répondent. La garde
//  ne lisait que `supabase_migrations.schema_migrations`, or l'outil de la
//  maison (`scripts/v10/tmp/_migration-anwenden.mjs`) exécute le SQL par la
//  porte d'API SANS rien inscrire dans ce registre. Toute migration posée par
//  lui y est invisible.
//
//  UN FAUX ROUGE COÛTE AUSSI CHER QU'UN FAUX VERT : il pousse à re-poser une
//  migration déjà là, ou à douter d'une garde qui a raison le jour suivant.
//
//  CE QUE LA GARDE FAIT MAINTENANT : pour chaque migration absente du
//  registre, elle lit le FICHIER, en extrait les objets qu'il pose (fonctions,
//  tables, colonnes, RLS), et demande à la base s'ils existent. Trois états au
//  lieu d'un : POSÉE HORS REGISTRE, JAMAIS POSÉE, PARTIELLE. Seules les deux
//  dernières sont un manque ; la première est une dette de registre, qui se
//  dit sans faire peur.
// ============================================================
//  12.09.2026 (suite). QUATRE MIGRATIONS REELLES RENDAIENT UNBEKANNT :
//  20260912250000, 310000, 340000, 350000. Lues une par une :
//   · 350000 pose SEPT `create policy` (le verrou des clotures de paie,
//     « le verrou suit la matiere qu'il ferme »). Aucune des trois formes
//     d'avant ne les voit.
//   · 250000 ferme cinq tables par une BOUCLE PL/pgSQL : `foreach t in
//     array array['agg_kosten_baustelle', ...] loop ... execute format(
//     'alter table public.%I enable row level security', t) ... end loop`.
//     Le nom de table y est un espace reserve (%I), jamais une chaine en
//     clair : le regex RLS de la ligne `rls` ci-dessous ne matche qu'un nom
//     litteral, donc ne voit RIEN ici alors que la migration ferme reellement
//     cinq tables. On lit la liste litterale de la boucle, et seulement si
//     son corps parle bien de RLS. Sinon une boucle sur un tout autre sujet
//     se ferait lire comme de la RLS.
//   · 310000 et 340000 ne posent ni fonction, ni table, ni RLS, ni policy,
//     ni index, ni colonne, ni trigger, ni type : ce sont des UPDATE/INSERT
//     de lignes dans le catalogue `tabellen_klassen` (classement pour la
//     sortie d'usine), pas une migration de schema. Rester UNBEKANNT pour
//     elles est la mesure JUSTE, pas un manque de cette fonction : un
//     contenu de ligne n'est pas un objet du catalogue systeme, et
//     l'inventer ici serait affirmer une mesure jamais faite.
//  Le catalogue demande en plus, au minimum : create policy, create index
//  (ou unique index), alter table ... add column, create trigger, create
//  type. Cinq formes que ce depot utilise ailleurs, et qu'aucune des trois
//  premieres ne couvre.
// ============================================================
/** Ce qu'un fichier de migration POSE, lu dans son texte. */
/** Une chaine passee a `execute` est remplie a l execution : ce qu elle cree
 *  ne se lit pas dans le texte, et l exiger produit des manques fantomes. */
const EXECUTE_DYNAMIQUE = /\bexecute\s+(?:format\s*\()?\s*'(?:[^']|'')*'/gi;

export function wirkungenAusSql(text) {
  const brut = String(text || "").replace(new RegExp("--[^\n]*", "g"), " ");
  // ============================================================
  //  12.09.2026 — MA GARDE CRIAIT AU LOUP SUR ONZE MIGRATIONS SAINES.
  //
  //  Elle rendait « PARTIELLEMENT posee » pour onze fichiers dont le schema
  //  etait complet, sur trois motifs, tous des erreurs de LECTURE :
  //
  //  ① `alter table x add constraint y ...` etait lu comme l ajout d une
  //     COLONNE nommee « constraint ». D ou « manque : colonne
  //     nachrichten.constraint », un objet qui n a jamais existe.
  //
  //  ② Un objet cree DANS une chaine `execute ...` n est pas lisible
  //     statiquement : le nom de la table y est un %I rempli a l execution,
  //     et la garde relevait « trigger .trg_90_updated_at », sans table.
  //
  //  ③ Et une alternative « if ... then create index A else create index B »
  //     ne pose JAMAIS les deux : en exiger les deux, c est exiger
  //     l impossible. Les deux vivent dans un `execute`, donc la meme regle
  //     les couvre.
  //
  //  Un faux rouge coute aussi cher qu un faux vert : il apprend a ne plus
  //  croire une garde qui aura raison le lendemain.
  // ============================================================
  const t = brut.replace(EXECUTE_DYNAMIQUE, " execute <dynamique> ");
  const uniq = (l) => [...new Set(l.filter(Boolean))];
  const nettoyer = (s) => String(s || "").replace(/^public\./i, "").replace(/"/g, "").toLowerCase();
  const prendre = (re, i = 1) => [...t.matchAll(re)].map((m) => nettoyer(m[i]));
  // Deux noms a la fois (table + objet qui lui appartient), joints par un
  // point : une policy ou une colonne ne se juge que rattachee a sa table,
  // sinon deux tables qui partagent un nom de colonne se confondraient.
  const paire = (re, iTab, iNom) => [...t.matchAll(re)].map((m) => `${nettoyer(m[iTab])}.${nettoyer(m[iNom])}`);

  // 12.09.2026, CORRECTION DE MA PROPRE CORRECTION. Le retrait des chaines
  //  `execute` (plus haut) est juste pour un objet dont RIEN ne dit le nom.
  //  Mais une boucle `foreach x in array array['a','b',…]` qui pose la RLS
  //  ECRIT ses tables EN CLAIR dans son tableau : seul le `%I` est dynamique,
  //  pas la liste. La garde savait les lire, et mon strip l'a rendue aveugle —
  //  le banc « la garde lit aussi les effets muets » l'a dit tout de suite.
  //  Cette lecture-la travaille donc sur le texte D'ORIGINE. Une garde qui se
  //  tait partout ne vaut pas mieux qu'une garde qui crie partout.
  const rlsBoucle = [];
  for (const b of brut.matchAll(/foreach\s+\w+\s+in\s+array\s+array\s*\[([^\]]+)\][\s\S]*?loop([\s\S]*?)end\s+loop/gi)) {
    if (/enable\s+row\s+level\s+security/i.test(b[2])) {
      for (const m of b[1].matchAll(/'([^']+)'/g)) rlsBoucle.push(nettoyer(m[1]));
    }
  }

  return {
    funktionen: uniq(prendre(/create\s+(?:or\s+replace\s+)?function\s+([\w."]+)\s*\(/gi)),
    tabellen: uniq(prendre(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)),
    rls: uniq([...prendre(/alter\s+table\s+([\w."]+)\s+enable\s+row\s+level\s+security/gi), ...rlsBoucle]),
    policies: uniq(paire(/create\s+policy\s+([\w."]+)\s+on\s+([\w."]+)/gi, 2, 1)),
    indexe: uniq(prendre(/create\s+(?:unique\s+)?index\s+(?:concurrently\s+)?(?:if\s+not\s+exists\s+)?([\w."]+)\s+on\s+/gi)),
    // `add constraint|primary key|foreign key|unique|check|exclude` n ajoute pas
    // une colonne : ces mots ne sont pas des noms, ce sont des genres d objet.
    spalten: uniq(paire(/alter\s+table\s+(?:if\s+exists\s+)?([\w."]+)\s+add\s+(?:column\s+)?(?:if\s+not\s+exists\s+)?(?!constraint\b|primary\b|foreign\b|unique\b|check\b|exclude\b)([\w."]+)\s+/gi, 1, 2)),
    trigger: uniq(paire(/create\s+(?:or\s+replace\s+)?(?:constraint\s+)?trigger\s+([\w."]+)\s+[\s\S]*?\bon\s+([\w."]+)/gi, 2, 1)),
    typen: uniq(prendre(/create\s+type\s+([\w."]+)/gi)),
  };
}

/** L'état RÉEL d'une migration absente du registre, jugé par ses objets. */
export function wirkungStand(wirkungen, base) {
  const attendus = [];
  for (const f of wirkungen.funktionen) attendus.push({ art: "fonction", nom: f, da: base.funktionen.has(f) });
  for (const tb of wirkungen.tabellen) attendus.push({ art: "table", nom: tb, da: base.tabellen.has(tb) });
  for (const tb of wirkungen.rls) attendus.push({ art: "rls", nom: tb, da: base.rlsAn.has(tb) });
  // 12.09.2026. CINQ FORMES DE PLUS (voir wirkungenAusSql pour le besoin
  // reel constate sur 20260912250000 et 350000). `wirkungen.xxx || []` et
  // `base.xxx || new Set()` gardent le comportement d'avant pour un appelant
  // qui ne les fournit pas (les huit controles deja ecrits du banc
  // v10.das-register-ist-kein-beweis.test.js, entre autres) : une garde ne
  // doit jamais devenir muette parce qu'une information lui manque.
  for (const p of wirkungen.policies || []) attendus.push({ art: "policy", nom: p, da: (base.policies || new Set()).has(p) });
  for (const i of wirkungen.indexe || []) attendus.push({ art: "index", nom: i, da: (base.indexe || new Set()).has(i) });
  for (const c of wirkungen.spalten || []) attendus.push({ art: "colonne", nom: c, da: (base.spalten || new Set()).has(c) });
  for (const tr of wirkungen.trigger || []) attendus.push({ art: "trigger", nom: tr, da: (base.trigger || new Set()).has(tr) });
  for (const ty of wirkungen.typen || []) attendus.push({ art: "type", nom: ty, da: (base.typen || new Set()).has(ty) });
  if (!attendus.length) return { stand: "UNBEKANNT", attendus, grund: "le fichier ne pose ni fonction, ni table, ni RLS, ni policy, ni index, ni colonne, ni trigger, ni type : son effet ne se lit pas ainsi" };
  const da = attendus.filter((x) => x.da).length;
  if (da === attendus.length) return { stand: "AUSSERHALB_REGISTER", attendus, grund: `ses ${da} objet(s) sont en base : posée hors registre` };
  if (da === 0) return { stand: "NIE_GESETZT", attendus, grund: `aucun de ses ${attendus.length} objet(s) n'est en base` };
  return { stand: "TEILWEISE", attendus, grund: `${da} objet(s) sur ${attendus.length} en base : application PARTIELLE, à examiner` };
}

/** Le verdict de la garde : rien / évolution légitime / dérive.
 *
 *  01.10.2026 — TROIS SACS AU LIEU D'UN (voir l'en-tête du fichier) :
 *   · `gruende`  rougissent (code 1) ;
 *   · `hinweise` se disent et ne colorent rien (dette de registre, UNBEKANNT) ;
 *   · `unlesbar` est ce que la garde n'a pas pu lire (code 2).
 *  `zahlen` porte les quatre nombres du tableau, pour que le rapport les ait
 *  sans les re-extraire d'une phrase — un compte lu dans une chaîne de
 *  caractères est un compte qu'un mot de plus casse.
 */
export function wacheVerdikt({ referenz, listen, abdruck, depotListe, staende = null }) {
  const gruende = [];
  const hinweise = [];
  const unlesbar = [];
  const zahlen = { schulden: 0, teilweise: 0, unbekannt: 0, nie_gesetzt: 0, fremd: 0, unlesbar: 0 };
  if (listen.fehltInBasis.length) {
    // 12.09.2026 : « absente du registre » n'est pas « absente de la base ».
    // Quand l'effet a ete mesure, il tranche ; sinon on garde l'ancien mot,
    // mais on dit qu'il porte sur le REGISTRE et non sur le schema.
    const par = (art) => (staende ? listen.fehltInBasis.filter((v) => (staende[v] || {}).stand === art) : []);
    const jamais = staende ? par("NIE_GESETZT") : listen.fehltInBasis;
    const partielles = par("TEILWEISE");
    const horsRegistre = par("AUSSERHALB_REGISTER");
    // 01.10.2026 — UN FICHIER QU'ON N'A PAS PU LIRE N'EST PAS UN FICHIER MUET.
    // Les deux rendaient UNBEKANNT et se confondaient : « cette migration
    // n'écrit que des lignes » et « je n'ai pas réussi à ouvrir son fichier »
    // ne se répondent pas de la même façon. Le second est un code 2.
    const inconnues = par("UNBEKANNT").filter((v) => !(staende && staende[v] && staende[v].unlesbar));
    const illisibles = staende
      ? listen.fehltInBasis.filter((v) => staende[v] && staende[v].unlesbar)
      : [];
    zahlen.nie_gesetzt = jamais.length;
    zahlen.teilweise = partielles.length;
    zahlen.schulden = horsRegistre.length;
    zahlen.unbekannt = inconnues.length;
    zahlen.unlesbar = illisibles.length;
    if (jamais.length) gruende.push(`${jamais.length} migration(s) du depot JAMAIS posee(s) en base (mesure par leurs objets) : ${jamais.join(", ")}`);
    if (partielles.length) gruende.push(`${partielles.length} migration(s) PARTIELLEMENT posee(s) : ${partielles.join(", ")}`);
    if (illisibles.length)
      unlesbar.push(`${illisibles.length} migration(s) absente(s) du registre dont le FICHIER n'a pas pu etre lu : ${illisibles.map((v) => `${v} (${(staende[v] && staende[v].grund) || "sans motif"})`).join(", ")}`);
    if (inconnues.length)
      hinweise.push(`CE QUE CETTE GARDE NE SAIT PAS : ${inconnues.length} migration(s) absente(s) du registre dont l'effet ne se lit pas dans le catalogue systeme (elles n'ecrivent que des lignes) : ${inconnues.join(", ")} — ni vertes ni rouges, a mesurer autrement`);
    if (horsRegistre.length)
      hinweise.push(`DETTE DE REGISTRE (pas un manque, ne rougit pas) : ${horsRegistre.length} migration(s) POSEE(S) HORS REGISTRE, leurs objets repondent en base : ${horsRegistre.join(", ")}`);
  }
  if (listen.fremdInBasis.length) {
    zahlen.fremd = listen.fremdInBasis.length;
    gruende.push(`${listen.fremdInBasis.length} migration(s) en base INCONNUE(S) du depot : ${listen.fremdInBasis.join(", ")}`);
  }
  if (!referenz) return { verdikt: "REFERENZ_NEU", gruende, hinweise, unlesbar, zahlen };
  // 03.09.2026 — une référence tronquée (écriture coupée, champ renommé) faisait
  // exploser `referenz.migrationen.includes` en TypeError : la garde mourait sur
  // une pile au lieu de rendre un verdict. Une référence illisible RENAÎT, et le
  // dit — sortie rouge, pour que personne ne prenne cette re-pose pour un vert.
  if (typeof referenz.abdruck !== "string" || !Array.isArray(referenz.migrationen)) {
    // 01.10.2026 — une reference illisible est un DEFAUT DE LECTURE, pas une
    // derive : code 2. Elle renait quand meme, et ce tour ne garde rien.
    unlesbar.push("la reference versionnee est ILLISIBLE (abdruck ou migrationen manquant) : elle renait, ce tour ne garde rien");
    return { verdikt: "REFERENZ_NEU", gruende, hinweise, unlesbar, zahlen };
  }
  if (referenz.abdruck === abdruck) {
    if (gruende.length) return { verdikt: "ROT", gruende, hinweise, unlesbar, zahlen };
    // 03.09.2026 — MESURÉ SUR LA MIGRATION DE CETTE NUIT. 20260903031700
    // (rolle_aus_drole, les trois profils perdus) a été appliquée en
    // production à 04h : elle ne touche ni GRANT, ni RLS, ni policy, ni droit
    // d'exécution — l'empreinte n'a donc PAS bougé, le tour est sorti GRUEN et
    // la référence n'a rien re-posé. Sa LISTE est restée à 53 quand le dépôt
    // en portait 54. Conséquence : la prochaine empreinte qui change se serait
    // vue EXCUSER en « évolution légitime » par cette migration-là (elle est
    // « nouvelle » pour une liste périmée) — la dérive de console que cette
    // garde existe pour nommer serait passée pour un progrès. Une liste en
    // retard se rattrape donc tout de suite, et le dit ; ce n'est pas rouge :
    // rien n'a dérivé, seule la mémoire de la garde retardait.
    const nachzutragen = depotListe.filter((v) => !referenz.migrationen.includes(v));
    if (nachzutragen.length)
      return {
        verdikt: "REFERENZ_NACHTRAG",
        gruende: [`empreinte des droits INCHANGEE, mais ${nachzutragen.length} migration(s) appliquee(s) manquent a la LISTE de la reference : ${nachzutragen.join(", ")} — elle se rattrape, sinon la prochaine derive se ferait excuser par elles`],
        hinweise, unlesbar, zahlen,
      };
    return { verdikt: "GRUEN", gruende, hinweise, unlesbar, zahlen };
  }
  // L'empreinte a changé. Des migrations nouvelles depuis la référence ?
  const neue = depotListe.filter((v) => !referenz.migrationen.includes(v));
  if (neue.length && !gruende.length)
    return {
      verdikt: "REFERENZ_EVOLUTION",
      gruende: [`empreinte changee, expliquee par ${neue.length} migration(s) nouvelle(s) du depot : ${neue.join(", ")}`],
      hinweise, unlesbar, zahlen,
    };
  gruende.push("l'empreinte des droits a change SANS migration nouvelle du depot : DERIVE (reglage console, droit rouvert a la main ?)");
  return { verdikt: "ROT", gruende, hinweise, unlesbar, zahlen };
}

// ============================================================
//  01.10.2026 — LES DEUX REGISTRES, COMPARÉS ENTRE EUX (livrable ④).
//
//  La garde compare le DÉPÔT à UN monde. Personne ne comparait les deux mondes
//  entre eux, et c'est pourtant là que la divergence du 12.09 dormait :
//  vingt-six versions au registre du staging, absentes de celui de la
//  production, zéro dans l'autre sens. Un registre n'est pas une preuve de
//  schéma (tout cet en-tête le répète) — mais deux registres qui divergent
//  sont la preuve que les deux mondes n'ont PAS reçu la même chaîne, et ça,
//  c'est un fait, pas une supposition.
//
//  CE QU'ELLE NE DIT PAS : que les schémas divergent. Pour ça,
//  `schema-vergleich.mjs` lit les tables, les classes et `read_from`. Les deux
//  se complètent, aucun ne remplace l'autre.
// ============================================================
/** Deux listes de versions, et ce qui les sépare. Pure : aucun monde, aucun réseau. */
export function registerVergleich(aListe, bListe) {
  const a = [...new Set(aListe.map(String))].sort();
  const b = [...new Set(bListe.map(String))].sort();
  const sa = new Set(a), sb = new Set(b);
  const nurInA = a.filter((v) => !sb.has(v));
  const nurInB = b.filter((v) => !sa.has(v));
  return { nurInA, nurInB, gemeinsam: a.filter((v) => sb.has(v)).length, einig: !nurInA.length && !nurInB.length };
}

// ---- le monde : la base, le jeton, le dépôt ----

// 03.09.2026 — DEUX FAUTES DE CE PONT, corrigées ensemble.
//  ① `catch { return null; }` avalait TOUT : coffre vide, jeton d'une autre
//     forme, PowerShell introuvable, pont cassé — et la garde annonçait
//     toujours « jeton sbp_ absent du coffre Windows ». Un diagnostic faux
//     coûte plus cher qu'un diagnostic manquant. jeton-lesen.ps1 sort
//     maintenant des codes qui se distinguent (2 coffre vide, 3 jeton non
//     sbp_, 4 pont cassé) : on les NOMME.
//  ② execFileSync sans timeout : un powershell pendu tenait le couloir C
//     jusqu'à la hache des 15 min de la ronde, à chaque tour. Borné à 60 s —
//     lire une entrée du Credential Manager prend moins d'une seconde.
const JETON_GRUENDE = {
  2: "le coffre Windows ne porte aucune entree « Supabase CLI:supabase » (npx supabase login)",
  3: "l'entree du coffre existe mais ne porte pas un jeton sbp_ (npx supabase login pour la refaire)",
  4: "le pont jeton-lesen.ps1 n'a pas pu se compiler (Add-Type) — voir la ligne d'erreur ci-dessus",
};

function jetonLesen() {
  let brut;
  try {
    brut = execFileSync("powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
      { encoding: "utf8", timeout: 60_000, windowsHide: true });
  } catch (e) {
    if (e.signal === "SIGTERM" || e.code === "ETIMEDOUT")
      return { jeton: null, grund: "le pont jeton-lesen.ps1 n'a pas repondu en 60 s (coffre verrouille, invite d'identite ?)" };
    return { jeton: null, grund: JETON_GRUENDE[e.status] || `le pont jeton-lesen.ps1 sort en erreur (exit ${e.status ?? "?"}) — ${e.message}` };
  }
  const j = String(brut).trim();
  if (!j.startsWith("sbp_"))
    return { jeton: null, grund: `le pont a rendu ${j.length} caractere(s) qui ne commencent pas par sbp_` };
  return { jeton: j, grund: null };
}

function refLesen() {
  let env;
  // 03.09.2026 — même faute que ci-dessus : « .env absent » et « .env présent
  // mais sans VITE_SUPABASE_URL » se disaient d'une seule voix.
  try { env = readFileSync(join(repo, ".env"), "utf8"); }
  catch (e) { return { ref: null, grund: `.env illisible a la racine du depot — ${e.code || e.message}` }; }
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  return m ? { ref: m[1], grund: null } : { ref: null, grund: "VITE_SUPABASE_URL ne se laisse pas lire dans .env" };
}

async function sql(jeton, ref, query) {
  // 03.09.2026 — fetch sans borne : une API muette laissait la garde attendre
  // sans fin (le couloir C ne rendait plus la main). 60 s ; ces cinq requêtes
  // de catalogue rendent en moins d'une seconde. Et le corps de la réponse
  // entre dans le message : « API 500 » tout seul n'a jamais rien réparé.
  let r;
  try {
    r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (e) {
    throw new Error(`${e.name === "TimeoutError" ? "pas de reponse en 60 s" : e.message} sur la requete (${query.slice(0, 60)}...)`);
  }
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} sur la requete (${query.slice(0, 60)}...) : ${texte.slice(0, 200)}`);
  // La garde compte des lignes : si l'API rend autre chose qu'un tableau, le
  // `.map` d'après mourait en TypeError sans dire pourquoi.
  let lignes;
  try { lignes = JSON.parse(texte); }
  catch { throw new Error(`reponse illisible (non-JSON, ${texte.length} caracteres) sur la requete (${query.slice(0, 60)}...)`); }
  if (!Array.isArray(lignes)) throw new Error(`l'API n'a pas rendu un tableau de lignes sur la requete (${query.slice(0, 60)}...)`);
  return lignes;
}

// ============================================================
//  ---- le main ----
//
//  01.10.2026 — POURQUOI LE CORPS EST UNE FONCTION, ET POURQUOI IL NE SORT
//  PLUS PAR `process.exit`.
//
//  MESURÉ, cinq fois de suite, sur `--register-vergleich` : le mode rendait son
//  texte entier, juste, et SORTAIT EN 127. Ce node-ci fait tomber une assertion
//  de libuv (`!(handle->flags & UV_HANDLE_CLOSING)`) quand `process.exit`
//  ferme ses minuteries derrière deux `fetch` menés de front. Le voisin
//  `migration-anwenden.mjs` porte la même leçon dans son en-tête depuis le
//  24.09, et je l'ai rejouée telle quelle.
//
//  UN CODE DE SORTIE EST LA CONCLUSION DE CET OUTIL : toute cette garde vient
//  d'apprendre que 0, 1 et 2 ne doivent jamais se confondre, et un 127 qui
//  tombe à la place du 1 les confond tous les trois. La ronde, elle, l'aurait
//  lu comme un outil en panne. On pose donc `process.exitCode` et on rend la
//  main ; la fin arrive toute seule, et le code est celui qu'on a écrit.
// ============================================================
async function main() {
  // 01.10.2026 — LES DEUX REGISTRES ENTRE EUX, et rien d'autre (livrable ④).
  // Mode à part : il ne lit ni le dépôt, ni l'empreinte, ni la référence — donc
  // il n'écrit RIEN, pas même le rapport du tour. Trois codes comme le reste.
  if (process.argv.includes("--register-vergleich")) {
    let sqlMonde, refs;
    try {
      ({ sql: sqlMonde, refs } = await import(new URL("./sql-mondes.mjs", import.meta.url).href));
    } catch (e) {
      console.log(`GARDE MIGRATIONS: la porte SQL ne se lit pas — ${e.message}`);
      process.exitCode = 2; return;
    }
    for (const w of ["production", "staging"]) {
      if (!refs[w]) {
        console.log(`GARDE MIGRATIONS: ADRESSE MANQUANTE pour « ${w} » — rien n'a ete lu. Ne pas savoir n'est pas etre d'accord.`);
        process.exitCode = 2; return;
      }
    }
    const Q = "select version from supabase_migrations.schema_migrations order by version";
    let prod, stag;
    try {
      [prod, stag] = await Promise.all([sqlMonde("production", Q), sqlMonde("staging", Q)]);
    } catch (e) {
      console.log(`GARDE MIGRATIONS: LECTURE IMPOSSIBLE d'un des deux registres — ${String(e.message || e).slice(0, 300)}`);
      console.log("Ne pas savoir n'est pas etre d'accord : code 2.");
      process.exitCode = 2; return;
    }
    const rv = registerVergleich(prod.map((r) => String(r.version)), stag.map((r) => String(r.version)));
    console.log(`REGISTRES : production ${prod.length} version(s) · staging ${stag.length} version(s) · ${rv.gemeinsam} commune(s)`);
    if (rv.nurInA.length) console.log(`AU REGISTRE DE PRODUCTION ET PAS A CELUI DU STAGING (${rv.nurInA.length}) : ${rv.nurInA.join(", ")}`);
    if (rv.nurInB.length) console.log(`AU REGISTRE DU STAGING ET PAS A CELUI DE LA PRODUCTION (${rv.nurInB.length}) : ${rv.nurInB.join(", ")}`);
    console.log("Rappel : un registre dit ce qu'on lui a demande d'ecrire, pas ce que la base porte.");
    console.log("  Le SCHEMA des deux mondes se compare par scripts/v10/balayage/schema-vergleich.mjs.");
    console.log(rv.einig ? "LES DEUX REGISTRES PORTENT LA MEME LISTE." : "LES DEUX REGISTRES DIVERGENT.");
    process.exitCode = rv.einig ? 0 : 1; return;
  }
  // 26.10.2026 — M02 (audit Welle 2) : LA RECONSTRUCTION ET SES DROITS.
  // L'empreinte ci-dessous compare une base à SA référence d'hier ; elle ne dit
  // pas si le DÉPÔT reconstruit cette base. `--rekonstruktion` joue toutes les
  // migrations dans PGlite (scripts/db-manifest.mjs) et compare le manifeste
  // des droits effectifs (GRANTs, EXECUTE par signature, SECURITY DEFINER,
  // search_path, policies, RLS) à supabase/baseline/manifest-produktion.json —
  // ou, avec `--live`, à la Production lue à l'instant (lecture seule). Une régression du genre A01
  // (EXECUTE rouvert à authenticated) sort en ligne nommée. Codes 0/1/2.
  if (process.argv.includes("--rekonstruktion")) {
    try {
      const { rekonstruktionPruefen } = await import(new URL("../../db-manifest.mjs", import.meta.url).href);
      const r = await rekonstruktionPruefen({ live: process.argv.includes("--live") });
      for (const [q, v] of Object.entries(r.migrationenNurIn)) if (v.length) console.log(`MIGRATIONS SEULEMENT DANS ${q} : ${v.join(", ")}`);
      for (const d of r.diff) console.log(`ECART ${JSON.stringify(d)}`);
      console.log(r.diff.length
        ? `GARDE MIGRATIONS: LA RECONSTRUCTION DIVERGE — ${r.diff.length} ecart(s) de schema/droits.`
        : `GARDE MIGRATIONS: le depot reconstruit la reference (${r.akzeptiertAnzahl} ecart(s) acceptes et nommes).`);
      process.exitCode = r.diff.length ? 1 : 0;
    } catch (e) {
      console.log(`GARDE MIGRATIONS: reconstruction illisible — ${String(e.message || e).slice(0, 300)}`);
      process.exitCode = 2;
    }
    return;
  }
  // 03.09.2026 — la version se tirait par `replace(/_.*$/,"")`, ce qui rendait
  // le NOM ENTIER d'un fichier sans underscore et le glissait dans la
  // comparaison comme une fausse migration manquante. On prend la rune de tête
  // de chiffres, et un nom hors convention se NOMME au lieu de se déguiser.
  const dateien = readdirSync(join(repo, "supabase", "migrations")).filter((f) => f.endsWith(".sql"));
  const missgestaltet = dateien.filter((f) => !/^\d{14}_.+\.sql$/.test(f)).sort();
  const depotListe = dateien.map((f) => f.match(/^\d+/)?.[0] ?? f.replace(/\.sql$/, "")).sort();

  const { jeton, grund: jetonGrund } = jetonLesen();
  // 12.09.2026 — LA GARDE PEUT VISER L'AUTRE MONDE. Elle ne lisait que la base
  // de `.env`, c'est-a-dire la PRODUCTION. Or le chemin convenu est « staging
  // d'abord, production ensuite » : sans pouvoir interroger le staging, on ne
  // sait jamais ou en est la premiere moitie du chemin.
  const zielArg = process.argv.indexOf("--ziel");
  const ZIEL = zielArg >= 0 ? process.argv[zielArg + 1] : null;
  const { ref: refEnv, grund: refGrund } = refLesen();
  let ref = refEnv;
  // ET UNE SECONDE LEÇON, PAYÉE SUR-LE-CHAMP : viser un autre monde a REPOSÉ la
  // référence versionnée, qui suit la PRODUCTION. Une garde qui écrit sa
  // référence depuis une base qu'elle ne garde pas perd sa mémoire, et le
  // prochain tour trouverait « normale » une dérive de la production. Viser un
  // autre monde est donc une LECTURE : la référence n'est ni lue ni réécrite.
  if (ZIEL) {
    try {
      const { refs } = await import(new URL("./sql-mondes.mjs", import.meta.url).href);
      ref = refs[ZIEL] || null;
      // 01.10.2026 — un monde qu'on ne sait pas joindre n'est pas un monde qui
      // a derive : code 2 (voir l'en-tete, « ne pas savoir n'est pas diverger »).
      if (!ref) { console.log(`GARDE MIGRATIONS: monde « ${ZIEL} » inconnu — rien n'a ete lu.`); process.exitCode = 2; return; }
    } catch (e) { console.log(`GARDE MIGRATIONS: la porte SQL ne se lit pas — ${e.message}`); process.exitCode = 2; return; }
  }
  if (!jeton || !ref) {
    console.log(`GARDE MIGRATIONS: ACCES PERDU — ${jetonGrund || refGrund}.`);
    console.log("La garde ne garde RIEN tant que l'acces manque : c'est un fait a juger, pas un saut silencieux.");
    console.log("Ne pas savoir n'est pas etre d'accord, et n'est pas diverger non plus : code 2.");
    process.exitCode = 2; return;
  }

  let basisListe, grants, rls, policies, funktionen, indexe, spalten, trigger, typen;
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
    // 12.09.2026. QUATRE REQUETES DE PLUS, pour que wirkungStand puisse
    // juger les cinq formes ajoutees a wirkungenAusSql (create policy, create
    // index, alter table add column, create trigger, create type). Lecture
    // seule, meme catalogue systeme que les quatre requetes ci-dessus.
    // Deliberement ABSENTES de `stoff`/`abdruck` plus bas : ces quatre
    // requetes servent SEULEMENT a juger l'effet des migrations absentes du
    // registre, pas a mesurer l'empreinte des droits qui detecte la derive.
    // Les y ajouter aurait fait de toute creation d'index ou de colonne une
    // fausse derive.
    indexe = await sql(jeton, ref, "select indexname from pg_indexes where schemaname='public' order by 1");
    spalten = await sql(jeton, ref,
      "select table_name, column_name from information_schema.columns where table_schema='public' order by 1,2");
    trigger = await sql(jeton, ref,
      "select c.relname as tabelle, t.tgname as trigger from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal order by 1,2");
    typen = await sql(jeton, ref,
      "select typname from pg_type t join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' order by 1");
  } catch (e) {
    // 01.10.2026 — un monde injoignable est un DEFAUT DE LECTURE (code 2), pas
    // une derive. Une chaine qui traite les deux de la meme facon apprend a
    // ignorer les deux.
    console.log(`GARDE MIGRATIONS: la base ne repond pas — ${e.message}`);
    console.log("Ne pas savoir n'est pas etre d'accord : code 2.");
    process.exitCode = 2; return;
  }

  const stoff = JSON.stringify({ grants, rls, policies, funktionen });
  const abdruck = createHash("sha256").update(stoff).digest("hex");
  const listen = vergleicheListen(depotListe, basisListe);
  // 12.09.2026 — L'EFFET, POUR CHAQUE MIGRATION ABSENTE DU REGISTRE.
  const base = {
    funktionen: new Set((funktionen || []).map((r) => String(r.proname).toLowerCase())),
    tabellen: new Set((rls || []).map((r) => String(r.relname).toLowerCase())),
    rlsAn: new Set((rls || []).filter((r) => r.relrowsecurity).map((r) => String(r.relname).toLowerCase())),
    // Cinq jeux de plus, un par forme ajoutee a wirkungenAusSql. policy et
    // colonne se composent "tabelle.objet" (le meme nom de colonne existe
    // sur plusieurs tables ; une policy de meme nom aussi) ; index et type
    // sont uniques dans tout le schema public, un seul nom suffit.
    policies: new Set((policies || []).map((r) => `${String(r.tablename).toLowerCase()}.${String(r.policyname).toLowerCase()}`)),
    indexe: new Set((indexe || []).map((r) => String(r.indexname).toLowerCase())),
    spalten: new Set((spalten || []).map((r) => `${String(r.table_name).toLowerCase()}.${String(r.column_name).toLowerCase()}`)),
    trigger: new Set((trigger || []).map((r) => `${String(r.tabelle).toLowerCase()}.${String(r.trigger).toLowerCase()}`)),
    typen: new Set((typen || []).map((r) => String(r.typname).toLowerCase())),
  };
  const staende = {};
  for (const v of listen.fehltInBasis) {
    const datei = dateien.find((f) => f.startsWith(v));
    // 01.10.2026 — `unlesbar` distingue « je n'ai pas pu lire » (code 2) de
    // « cette migration n'ecrit que des lignes » (un hinweis). Les deux
    // rendaient UNBEKANNT et se taisaient de la meme voix.
    if (!datei) { staende[v] = { stand: "UNBEKANNT", unlesbar: true, grund: "aucun fichier du depot ne porte ce numero" }; continue; }
    try {
      staende[v] = wirkungStand(wirkungenAusSql(readFileSync(join(repo, "supabase", "migrations", datei), "utf8")), base);
    } catch (e) {
      staende[v] = { stand: "UNBEKANNT", unlesbar: true, grund: `fichier illisible : ${String(e.message).slice(0, 80)}` };
    }
  }
  // 03.09.2026 — un JSON.parse à nu sur la référence : un fichier tronqué par
  // une écriture coupée abattait la garde sur une pile. Une référence
  // impossible à relire est une référence ILLISIBLE (le verdict sait la
  // traiter), pas un plantage.
  let referenz = null;
  if (ZIEL) referenz = { abdruck, migrationen: depotListe, nurLesen: true };
  else if (existsSync(REFERENZ_DATEI)) {
    try { referenz = JSON.parse(readFileSync(REFERENZ_DATEI, "utf8")); }
    catch (e) { console.log(`GARDE MIGRATIONS: reference illisible sur le disque — ${e.message}`); referenz = {}; }
  }
  const v = wacheVerdikt({ referenz, listen, abdruck, depotListe, staende });

  // 12.09.2026 — « PARTIELLEMENT POSEE » NE SE CORRIGE PAS TANT QU'ON NE SAIT
  //  PAS CE QUI MANQUE. La garde calculait deja l'objet manquant, un par un
  //  (`wirkungStand` rend `attendus`, chacun avec son `da`), et n'imprimait que
  //  le compte. On demandait donc a quelqu'un de reparer un etat qu'on refusait
  //  de nommer — et cet etat-la est le plus dangereux des trois : un schema a
  //  moitie pose se lit comme un schema pose. `--detail` le dit.
  if (process.argv.includes("--detail")) {
    for (const [num, st] of Object.entries(staende)) {
      if (st.stand !== "TEILWEISE" || !st.attendus) continue;
      const manque = st.attendus.filter((x) => !x.da);
      console.log(`  ${num} — ${st.attendus.length - manque.length}/${st.attendus.length} en base, manque : ${manque.map((x) => `${x.art} ${x.nom}`).join(", ") || "(rien ?)"}`);
    }
  }

  // Les motifs nés APRÈS le verdict (nom de fichier hors convention, rapport
  // non écrit) rougissent le tour, mais ne doivent PAS transformer une
  // « évolution légitime » — dont le motif est bénin par construction — en
  // rouge : c'est ce drapeau, et non la longueur de gruende, qui décide.
  let rotNachtrag = false;
  if (missgestaltet.length) {
    v.gruende.push(`${missgestaltet.length} fichier(s) de supabase/migrations hors convention <14 chiffres>_<nom>.sql : ${missgestaltet.join(", ")}`);
    rotNachtrag = true;
    if (v.verdikt === "GRUEN") v.verdikt = "ROT"; // sinon le motif partait au rapport et le tour sortait vert quand même
  }

  const rapport = {
    joue_le: new Date().toISOString(), verdikt: v.verdikt, gruende: v.gruende,
    // 01.10.2026 — les deux sacs qui ne rougissent pas entrent au rapport :
    // ne pas colorer le verdict n'est pas se taire. Et `zahlen` porte les
    // quatre nombres tels quels, pour qu'aucun lecteur n'ait a les re-extraire
    // d'une phrase — un compte lu dans une chaine est un compte qu'un mot casse.
    hinweise: v.hinweise, unlesbar: v.unlesbar, zahlen: v.zahlen,
    ziel: ZIEL || "production (par .env)",
    migrationen_depot: depotListe.length, migrationen_basis: basisListe.length,
    dateien_missgestaltet: missgestaltet,
    abdruck, grants: grants.length, rls: rls.length, policies: policies.length,
    indexe: indexe.length, spalten: spalten.length, trigger: trigger.length, typen: typen.length,
  };
  // 03.09.2026 — le rapport s'écrivait à nu : un docs/ absent ou en lecture
  // seule tuait la garde AVANT qu'elle ait dit son verdict, et le tour se
  // lisait comme un plantage muet. Le verdict se rend TOUJOURS ; l'échec
  // d'écriture devient lui-même un motif nommé.
  try {
    mkdirSync(dirname(RAPPORT_DATEI), { recursive: true });
    writeFileSync(RAPPORT_DATEI, JSON.stringify(rapport, null, 2));
  } catch (e) {
    console.log(`GARDE MIGRATIONS: rapport NON ECRIT (${RAPPORT_DATEI}) — ${e.message}`);
    v.gruende.push("le rapport du tour n'a pas pu s'ecrire : la garde a mesure, mais rien ne le prouve sur le disque");
    rotNachtrag = true;
    if (v.verdikt === "GRUEN") v.verdikt = "ROT";
  }

  // ============================================================
  //  01.10.2026 — CE QUI NE ROUGIT PAS SE DIT QUAND MÊME, ET UN SEUL ENDROIT
  //  CALCULE LE CODE.
  //
  //  Les `hinweise` s'impriment à CHAQUE tour, vert compris : ne pas colorer le
  //  verdict n'est pas se taire, et la dette qui disparaîtrait de l'écran
  //  cesserait d'être « visible, datée et bornée » — c'est tout son intérêt.
  //  Le `unlesbar` s'imprime sous un mot qui ne ressemble à aucun autre.
  //  Et la garde DIT ce qu'elle ne fait pas : elle compare le dépôt à UN monde.
  // ============================================================
  const direLeReste = () => {
    for (const h of v.hinweise) console.log("  " + h);
    for (const u of v.unlesbar) console.log("  N'A PAS PU LIRE — " + u);
    console.log(`  cette garde compare le DEPOT a UN SEUL monde (${ZIEL || "production, par .env"}) :`);
    console.log("    les deux REGISTRES entre eux  → --register-vergleich (ce meme fichier) ;");
    console.log("    les deux SCHEMAS entre eux    → scripts/v10/balayage/schema-vergleich.mjs.");
  };
  /** Le code de sortie, et les trois valeurs ne se confondent jamais :
   *  1 = un vrai manque ; 2 = n'a pas pu lire ; 0 = rien a signaler.
   *  Quand les deux sont vrais, le 1 l'emporte : une divergence nommee se
   *  repare, une ignorance s'enquete — et taire la divergence serait pire. */
  const austritt = (rougit) => (rougit ? 1 : (v.unlesbar.length ? 2 : 0));

  // 03.09.2026 — REFERENZ_NACHTRAG rejoint les deux motifs qui RE-POSENT la
  // référence : sans cette ligne, le rattrapage se serait annoncé à chaque
  // tour sans jamais s'écrire (la liste périmée le rejouant sans fin).
  if (!ZIEL && (v.verdikt === "REFERENZ_NEU" || v.verdikt === "REFERENZ_EVOLUTION" || v.verdikt === "REFERENZ_NACHTRAG")) {
    // Une re-pose qui échoue et se tait ferait revivre la MÊME « évolution
    // légitime » à chaque tour, sans que rien ne bouge : rouge, et nommé.
    try {
      writeFileSync(REFERENZ_DATEI, JSON.stringify({
        posee_le: new Date().toISOString(), motif: v.verdikt,
        migrationen: depotListe, abdruck,
        detail: { grants: grants.length, rls: rls.length, policies: policies.length },
      }, null, 2));
    } catch (e) {
      console.log(`GARDE MIGRATIONS: ROUGE — la reference n'a PAS pu se re-poser (${e.message}).`);
      console.log("  sans elle, le meme verdict renaitra a chaque tour sans que rien n'ait bouge.");
      process.exitCode = 1; return;
    }
    const WORT = {
      REFERENZ_NEU: "reference NEE",
      REFERENZ_EVOLUTION: "reference RE-POSEE (evolution legitime)",
      REFERENZ_NACHTRAG: "reference RATTRAPEE (empreinte stable, liste en retard)",
    };
    console.log(`GARDE MIGRATIONS: ${WORT[v.verdikt]} — ${depotListe.length} migrations, empreinte ${abdruck.slice(0, 12)}…`);
    for (const g of v.gruende) console.log("  " + g);
    direLeReste();
    process.exitCode = austritt(Boolean((v.verdikt === "REFERENZ_NEU" && v.gruende.length) || rotNachtrag)); return;
  }
  if (v.verdikt === "ROT") {
    console.log("GARDE MIGRATIONS: ROUGE.");
    for (const g of v.gruende) console.log("  " + g);
    direLeReste();
    process.exitCode = austritt(true); return;
  }
  // 01.10.2026 — un vert qui porte des hinweise n'est PAS un vert muet : il dit
  // de quoi il ne répond pas, dans la même ligne. « Tout va bien » n'est jamais
  // la bonne phrase quand quatre migrations n'ont pas pu être mesurées.
  const reste = v.hinweise.length + v.unlesbar.length;
  console.log(`GARDE MIGRATIONS: vert — ${depotListe.length} migrations, empreinte des droits stable (${abdruck.slice(0, 12)}…)`
    + (reste ? `, et ${reste} chose(s) que ce tour ne tranche pas :` : "."));
  direLeReste();
  process.exitCode = austritt(false);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
