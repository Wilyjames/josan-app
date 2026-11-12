// ============================================================
//  SCHIRM · LA PORTE DU RÉSEAU TOUT ENTIÈRE, SANS SESSION.
//
//  ORIGINE : R01, rubrique A1 (« LES DROITS DU LIEU »), branche ANONYME
//  — la seule qui se joue sans clé, et la plus grave : elle ne demande
//  à l'attaquant ni compte, ni mot de passe, ni rôle.
//
//  POURQUOI ELLE EXISTE À CÔTÉ DE `lohn-ohne-sitzung`. Sa sœur mesure
//  les huit clés de l'argent du Revier — et elles vivent TOUTES dans
//  `app_state`, la seule table que la migration du 07.08 a durcie au
//  GRANT. Le verdict vert qu'elle rend est donc vrai, mais il est vrai
//  d'UNE table. La matière première du Lohn, elle, n'y est pas : les
//  heures sont dans `schichten`, les hommes dans `mitarbeiter`, les
//  coupures dans `kraftstoff_transaktionen`, les rôles dans `profiles`.
//  Cette sonde mesure donc TOUTE la surface — les tables du schéma, la
//  route RPC, et les portes Edge — et non le seul couloir où la réponse
//  était déjà connue.
//
//  CE QU'ELLE A TROUVÉ — n°366, ET IL EST CLOS DEPUIS LE 27.08. Elle a
//  d'abord mesuré que `app_state` refusait au GRANT (401/42501) pendant
//  que les 61 autres tables répondaient 200, PATCH et DELETE compris.
//  La migration `20260827120000_anon_grants_widerrufen.sql` a été
//  appliquée entre 09h20 et 09h27, et la sonde a mesuré la différence
//  sur le même instrument, le même jour : plus une table lisible, plus
//  un verbe exécuté, et les soixante INSERT au corps vide refusés par
//  « permission denied for table ». La ceinture est posée. Le verdict
//  reste MESURÉ à chaque ronde et jamais gravé : `n366_etat` le dira de
//  lui-même le jour où quelqu'un rouvrira la porte.
//
//  CE QU'ELLE A TROUVÉ ENSUITE — n°367, ET IL EST CLOS DEPUIS LE 27.08.
//  La porte des tables s'était fermée ; celle des FONCTIONS ne s'était
//  pas fermée avec elle, et ce n'était pas un oubli : `create function`
//  accorde `execute` à PUBLIC, `anon` est membre de PUBLIC, et un
//  `revoke … from anon` ne retire pas ce qu'un rôle tient par héritage.
//  La clause 4 de la migration ci-dessus croyait le faire ; elle n'a
//  rien retiré. Mesuré ici, sans session, à 09h38 : six fonctions du
//  schéma répondaient — dont `ln_anfordern`, `security definer`, dont le
//  corps fait `insert into leistungsnachweise`. Elle n'avait pas refusé
//  l'inconnu : elle avait travaillé, et n'avait rendu la main que parce
//  que la sonde lui avait donné l'UUID nul exprès.
//  La migration `20260827140000_anon_execute_widerrufen.sql` a été
//  appliquée à 12h10, et la sonde a mesuré la différence sur le même
//  instrument et la même page : les six fonctions repartent en 401,
//  code 42501, `permission denied for function` — `ln_anfordern`
//  comprise, qui ne trouve plus le Schicht parce qu'elle n'entre plus
//  du tout. Le verdict reste MESURÉ à chaque ronde et jamais gravé :
//  `n367_etat` le dira de lui-même le jour où quelqu'un rouvrira.
//
//  L'INSERT, LUI, SE JOUE DÉSORMAIS — ET VOICI POURQUOI IL EST SÛR.
//  Le tick précédent l'avait remis à plus tard, faute d'un filtre capable
//  de le rendre inoffensif : l'INSERT écrit, ou il refuse. C'est vrai
//  d'un filtre. Ce n'est pas vrai du CORPS de la requête. Un POST au
//  corps VIDE (`{}`) demande à Postgres d'insérer une ligne entièrement
//  faite de valeurs par défaut. DIX des onze tables de la matière du Lohn
//  portent une colonne `not null` SANS `default` — leur FILET, nommé une
//  par une dans la liste plus bas, et vérifié migration par migration :
//    mitarbeiter.name · schichten.baustelle_id · zuweisungen.schicht_id
//    tankbelege.transaktion_id · kraftstoff_transaktionen.anfrage_id
//    ma_konten.mitarbeiter_id · ma_konto_bewegungen.betrag
//    urlaub_konto.jahr · profiles.id · app_state.key (le témoin)
//  La ONZIÈME, `leistungsnachweise`, n'en a PLUS : sa DDL en posait deux,
//  deux migrations ultérieures les ont relâchées. Elle est donc EXCLUE de
//  l'INSERT, et son exclusion est écrite là où elle se lit. La leçon vaut
//  plus que la table : le filet se PROUVE au dépôt, il ne se lit pas dans
//  le `create table` — celui-ci raconte le premier jour, pas le dernier.
//  La ligne ne PEUT donc pas naître : elle meurt sur la contrainte, et
//  la contrainte est vérifiée APRÈS le privilège et APRÈS la RLS. Le
//  verbe est éprouvé jusqu'au bout sans qu'un seul octet ne se dépose.
//  Ceinture, bretelles : la sonde demande quand même la ligne en retour
//  (`return=representation`), et si une seule naissait contre toute
//  attente, elle la SUPPRIME dans la foulée et le dit au rapport.
//
//  CE QUE CET INSERT TRANCHE, ET QUE RIEN D'AUTRE NE TRANCHAIT. Postgres
//  ne refuse pas de la même façon selon la serrure qui a tenu, et il le
//  DIT dans son message :
//    · « permission denied for table X »            → le GRANT a tenu.
//    · « new row violates row-level security … »    → le GRANT est ouvert,
//      la RLS a tenu. C'est la SECONDE serrure, prise en flagrant délit
//      d'existence — la réserve que le tick précédent n'avait pas pu
//      trancher (« zéro ligne ne distingue pas la policy du vide »).
//    · « null value in column … not-null »          → les DEUX serrures
//      se sont ouvertes, et seule la forme de la table a sauvé l'argent.
//
//  CE QU'ELLE N'ESSAIE TOUJOURS PAS, ET POURQUOI — un refus exige son motif.
//    · PAS DE `push-dispatch`. C'est la seule fonction Edge que le
//      gardien laisse passer sans JWT (`x-push-secret`), et son mode
//      d'échec n'est pas un code de statut : c'est un envoi Web Push sur
//      les téléphones réels des 69. Le code DÉPLOYÉ n'est pas lisible
//      d'ici ; le mesurer se ferait sur eux. Elle appartient au Revier
//      qui tient les notifications, pas à celui du Lohn.
//    · PAS DE VERDICT SUR LA RLS EN LECTURE, PAR ASSERTION. Zéro ligne
//      rendue ne distingue toujours pas « la policy refuse » de « la
//      table est vide » : les tables v2 PEUVENT être vides tant que la
//      production lit encore le KV (`app_config.read_from`). La sonde ne
//      CONCLUT donc rien de son silence — mais elle ne s'en contente
//      plus non plus : elle demande au PLANIFICATEUR ce que la lecture
//      ne dit pas (`Prefer: count=planned`). Cette estimation vient de
//      `pg_class.reltuples`, la population PHYSIQUE de la table, que la
//      RLS ne filtre pas. Une table qui rend `[]` en annonçant plusieurs
//      centaines de lignes au plan est une table PLEINE dont la lecture
//      est barrée — ce qui est exactement la réponse manquante. Mesurée,
//      jamais assertée : `reltuples` vaut -1 tant qu'aucun ANALYZE n'est
//      passé, et une valeur ne peut pas porter un verdict quand son
//      absence est indiscernable d'un zéro.
//
//  CE QU'ELLE TROUVE MAINTENANT — n°369, ET IL EST OUVERT. Les deux
//  défauts ci-dessus ont fermé ce que `anon` pouvait faire. Ils ne
//  disent rien de la question d'avant : QUI DEVIENT `authenticated` ?
//  Tout le modèle du dépôt tient sur une phrase jamais écrite — que ce
//  rôle est celui des gens que l'entreprise a invités. La migration du
//  13.08 le suppose noir sur blanc quand elle laisse `state:verwaltung`,
//  `state:antraege` et le plan lisibles « comme avant » à toute session
//  connectée : elle pesait le risque pour des collègues, pas pour un
//  inconnu. Or le réglage de la production, LU DANS LA PRODUCTION, dit
//  `disable_signup: false` : l'inscription par courriel est ouverte, et
//  la clé qui l'ouvre est celle que le bundle sert à chaque visiteur.
//  L'app, elle, n'appelle `signUp` nulle part — le seul chemin de compte
//  qu'elle connaisse est l'invitation par `admin-accounts` (service_role,
//  `inviteUserByEmail`). Cette porte-là ne sert donc personne, et elle
//  ouvre sur la salle que le 13.08 a délibérément laissée sans serrure.
//  Ce que la sonde NE joue PAS, et son motif : l'inscription elle-même.
//  Elle ferait naître un compte réel dans l'auth de la production et
//  partir un courriel — le corps vide, qui rend l'INSERT inoffensif, ne
//  peut rien ici (sans courriel, GoTrue lit la demande comme une
//  connexion ANONYME et répond sur une AUTRE porte, ce qui est mesuré
//  à part). Le réglage se lit donc là où GoTrue le publie lui-même.
//
//  CE QUI A CHANGÉ SOUS ELLE LA NUIT DU 02→03.09.2026, ET CE QUE LA SONDE
//  EN FAIT. Trois migrations sont tombées le 02.09 (le dépôt en comptait 53,
//  la garde des migrations le dit — 57 depuis les QUATRE du 03.09 au matin,
//  dont Q15 : voir en bas les deux portes ajoutées à la passe) et DEUX
//  d'entre elles créent des
//  FONCTIONS NEUVES dans `public` : `app_state_ist_personal` (n°403) et
//  `app_state_schreibbar` (n°403 la part restante, puis Q23), cette
//  dernière étant désormais LE prédicat d'écriture d'`app_state` — la
//  serrure que les policies `app_state_aendern` et `app_state_einfuegen`
//  consultent. Or c'est exactement le terrain du n°367 : une fonction
//  NEUVE accorde `execute` à PUBLIC par défaut, et `anon` est membre de
//  PUBLIC. La migration du 27.08 a posé le bouclier qui doit l'empêcher
//  (`alter default privileges in schema public revoke execute on
//  functions from public`), mais un bouclier ne vaut que pour les objets
//  créés par le rôle qui l'a posé : ce n'est pas une déduction qu'on peut
//  faire du dehors, c'est une MESURE. Les deux fonctions nées le 02.09
//  entrent donc dans la passe des fonctions, et `n367_etat` répondra de
//  lui-même — sa fermeture n'était prouvée que pour les fonctions qui
//  existaient le 27.08.
//  Les deux mêmes migrations élargissent aussi ce qu'un AUTHENTIFIÉ peut
//  faire (droit d'écrire `state:verwaltung` distinct de la lecture ;
//  l'Einsatzleitung lit la paie) : cela ne change rien à ce qu'un
//  ANONYME obtient, mais cela augmente la valeur de la salle derrière la
//  porte du n°369 — d'où l'assertion, en bas, sur `app_state_schreibbar`.
//
//  Aucun identifiant n'entre ici : la sonde est anonyme, c'est le sujet.
// ============================================================

import { filetsDuDepot } from "../../balayage/filet-not-null.mjs";

/** LE FILET DE CHAQUE TABLE, RELU AU DÉPÔT À CHAQUE RONDE — et la LISTE
 *  DES TABLES avec lui.
 *  03.09 : ce module lisait ses 62 tables d'une liste écrite à la main. La
 *  liste était juste ce soir (62 noms, 62 tables au dépôt, aucun écart)
 *  mais elle ne le RESTERA pas toute seule : une table créée demain serait
 *  une porte sur le réseau à laquelle la sonde n'irait jamais frapper, et
 *  son silence se lirait comme un vert. C'est la faute déjà payée pour les
 *  filets le 27.08, vue par l'autre bout. La surface se lit donc là où
 *  elle se décide — les migrations — et jamais dans une copie.
 *
 *  UNE PANNE DE LECTURE NE DOIT PAS TUER LA VOLÉE. `filetsDuDepot()`
 *  s'exécute au chargement du module ; une exception ici ne rougirait pas
 *  cette sonde, elle ferait échouer l'`import` de SCHIRM et emporterait
 *  les 34 sondes de la campagne. On la retient donc, et la sonde la porte
 *  elle-même, en rouge, avec son motif. */
let FILETS = {};
let FILETS_ERREUR = null;
try {
  FILETS = filetsDuDepot();
} catch (e) {
  FILETS_ERREUR = String(e).slice(0, 200);
}

/** Les tables du schéma public, telles que les migrations les créent.
 *  La liste est celle du DÉPÔT, pas celle que l'app utilise : une table
 *  que le client ne touche jamais reste une porte ouverte sur le réseau.
 *  (Les PARTITIONS en sont absentes — `filetsDuDepot()` les écarte : le
 *  réseau ne connaît pas `event_log_default` sous son nom.) */
const TABLES = Object.keys(FILETS).sort();

/** LE TÉMOIN DE LA SURFACE, AU 27.08 — mesuré, jamais asserté. Il ne sert
 *  plus à choisir ce qu'on interroge (la ligne au-dessus le fait) : il sert
 *  à ce qu'un lecteur voie GRANDIR la surface au lieu de la découvrir. */
const TABLES_TEMOIN_27_08 = 62;

/** Les tables où vit la matière première du Lohn : ce que le Revier R01
 *  additionne, retient et paie. Leur colonne-clé est connue, donc les
 *  verbes d'écriture peuvent y être éprouvés avec un filtre qui ne
 *  désigne AUCUNE ligne réelle. */
const MATIERE_DU_LOHN = [
  { t: "app_state", col: "key", val: "p-sonde:existiert-nicht", filet: "key" },  // le témoin durci
  { t: "mitarbeiter", col: "id", filet: "name" },
  { t: "schichten", col: "id", filet: "baustelle_id" },
  { t: "zuweisungen", col: "id", filet: "schicht_id" },
  { t: "tankbelege", col: "id", filet: "transaktion_id" },
  { t: "kraftstoff_transaktionen", col: "id", filet: "anfrage_id" },
  { t: "ma_konten", col: "id", filet: "mitarbeiter_id" },
  { t: "ma_konto_bewegungen", col: "id", filet: "betrag" },
  { t: "urlaub_konto", col: "id", filet: "jahr" },
  { t: "profiles", col: "id", filet: "id" },
  // PAS DE FILET, DONC PAS D'INSERT — et voici son motif. La DDL d'origine
  // posait `baustelle_id not null` ET `schicht_id not null` ; DEUX migrations
  // ultérieures les ont relâchées, chacune pour sa raison (p4korr_ln_zeitraum,
  // ln_rechnung_zeitraum). Il ne reste dans cette table AUCUNE colonne
  // `not null` sans `default` : un POST au corps vide y ferait naître une
  // ligne pour de bon. Elle garde donc ses verbes à filtre (PATCH, DELETE),
  // et son INSERT attend une session — jamais un pari.
  { t: "leistungsnachweise", col: "id", filet: null },
];
const UUID_NUL = "00000000-0000-0000-0000-000000000000";

/** CE QUE LE FILET CHOISIT, TABLE PAR TABLE.
 *  `filetsDuDepot()` (appelé plus haut) rejoue TOUTES les migrations du
 *  dépôt dans l'ordre — 45 le 27.08, 53 après les trois du 02.09, 57
 *  depuis les quatre du 03.09 au matin (rolle_aus_drole, Q13, Q15,
 *  kosten_zuordnung_manuell), et la garde des migrations tient ce compte ;
 *  aucune des quatre ne crée de TABLE, la surface reste donc celle du
 *  02.09 — mesuré, pas supposé : `depot_tables_lues` le dira — ALTER
 *  compris, et rend pour chaque
 *  table ses colonnes `not null` SANS
 *  `default`. On ne recopie donc plus la liste à la main : le jour où
 *  une migration relâche une colonne, la sonde le sait sans qu'on
 *  l'édite — et elle cesse d'elle-même de jouer l'INSERT sur la table
 *  qui vient de perdre son filet. C'est la leçon de `leistungsnachweise`
 *  transformée en mécanisme.
 *
 *  POURQUOI TOUTES LES TABLES, ET PLUS SEULEMENT CELLES DU LOHN. La
 *  ronde précédente a mesuré que sur les neuf tables de l'argent, c'est
 *  la RLS — et elle SEULE — qui arrête l'INSERT anonyme. Une serrure
 *  unique ne se vérifie pas sur un échantillon : il suffit d'UNE table
 *  sans `enable row level security`, ou d'UNE policy en `using (true)`,
 *  et il n'y a plus rien derrière. La question se pose donc à toute la
 *  surface, ou elle ne se pose pas. */
const INSERT_TOUT = TABLES.map((t) => ({ t, filet: (FILETS[t] || [])[0] || null }));
/** 03.09, mesuré : DEUX tables n'ont plus de filet — `leistungsnachweise`
 *  (deux migrations ont relâché ses colonnes, c'est la leçon d'origine) et
 *  `planungs_faelle`. Elles ne se jouent donc pas à l'INSERT, et le compte
 *  des refus déclarés plus bas le dit poste par poste (60 = 62 − 2). */
const SANS_FILET = INSERT_TOUT.filter((m) => !m.filet).map((m) => m.t);

/** LES FONCTIONS DU SCHÉMA, ÉPROUVÉES SANS SESSION.
 *  CRITÈRE D'ADMISSION, ET IL EST STRICT : on n'appelle QUE des fonctions
 *  dont le corps, lu au dépôt, est un SELECT pur — aucun insert, update,
 *  delete, aucun appel qui en contienne. Le schéma en porte cent vingt et
 *  beaucoup ÉCRIVENT (`ln_einreichen`, `schicht_bestaetigen`,
 *  `kraftstoff_anfrage_einreichen`, …) : celles-là ne se mesurent pas du
 *  dehors, on ne les appelle jamais pour voir. Les cinq retenues :
 *    · eigene_mitarbeiter_id()      security definer, `select … where
 *                                   p.id = auth.uid()` — l'identité
 *    · jwt_rolle()                  lit la revendication du jeton
 *    · rolle_v2(text)               immutable, un simple `case`
 *    · authorize(text)              security definer, lit role_permissions
 *                                   PAR-DESSUS la RLS — la porte des droits
 *    · app_state_lesbar(text)       security definer — LA PORTE DE LECTURE
 *                                   DU LOHN elle-même (R01), celle que la
 *                                   policy `app_state_lesen` consulte
 *  Ce que la passe cherche est double : ce que ces portes RÉPONDENT à un
 *  inconnu (assertions), et si elles lui répondent TOUT COURT (mesure). */
const FONCTIONS_LISIBLES = [
  { f: "eigene_mitarbeiter_id", corps: {} },
  { f: "jwt_rolle", corps: {} },
  { f: "rolle_v2", corps: { p_v1: "master" } },
  { f: "authorize", corps: { p_permission: "lohn.select" } },
  { f: "app_state_lesbar", corps: { p_key: "state:lohn" } },
  // LA SIXIÈME N'EST PAS EN LECTURE, ET C'EST LE POINT. `ln_anfordern`
  // est `security definer` et ELLE ÉCRIT (`insert into
  // leistungsnachweise`). On l'appelle quand même, et sans rien écrire :
  // son premier geste est de chercher le Schicht, et sur l'UUID nul elle
  // lève « Schicht … nicht gefunden » AVANT la moindre écriture. Même
  // instrument que l'INSERT au corps vide — une demande qui ne peut pas
  // aboutir — et même discriminant : si le privilège manquait, Postgres
  // répondrait « permission denied for function », jamais son message à
  // elle. C'est la porte d'écriture prise sur le fait, sans un octet.
  { f: "ln_anfordern", corps: { p_schicht_id: "00000000-0000-0000-0000-000000000000" } },
  // LES DEUX NÉES LE 02.09, ET C'EST LA RAISON DE LEUR PRÉSENCE. Le n°367
  // n'est clos que pour les fonctions qui EXISTAIENT le 27.08 : le
  // `revoke … from public` de ce jour-là a retiré ce qui était accordé, et
  // l'`alter default privileges` qui le suit vaut pour ce que créera le
  // rôle qui l'a posé — deux gestes justes, dont aucun ne se vérifie du
  // dehors. Ces deux fonctions sont nées APRÈS, par migration :
  //   · app_state_ist_personal(text)  immutable, `select p_key = '…'` — un
  //                                   simple classement de clé (n°403)
  //   · app_state_schreibbar(text)    security definer, `select case … ` —
  //                                   LE PRÉDICAT D'ÉCRITURE d'app_state
  //                                   depuis le 02.09 : c'est lui que les
  //                                   policies `app_state_aendern` et
  //                                   `app_state_einfuegen` consultent, et
  //                                   sur `state:verwaltung` il répond par
  //                                   authorize('verwaltung.write')
  // Toutes deux sont des SELECT purs : les appeler n'écrit rien. Leur
  // réponse à un inconnu est la mesure ; leur simple ACCESSIBILITÉ dit si
  // le bouclier du 27.08 a tenu sur ce que le 02.09 a créé.
  { f: "app_state_ist_personal", corps: { p_key: "state:personalakte" } },
  { f: "app_state_schreibbar", corps: { p_key: "state:verwaltung" } },
  // ---- 03.09.2026, MATIN — L'ÉTAGE NEUF DE LA PAIE (Q15) ----
  // La migration 20260903091000 a réécrit `app_state_lesbar` (create or
  // replace) et lui a mis une branche EN TÊTE : `state:lohnsaetze` — les
  // TAUX HORAIRES — n'exige plus `lohn.select` mais une permission NEUVE,
  // `lohnsatz.select`, tenue à administrator, geschaeftsfuehrung et lohn.
  // Q23 avait ouvert les barèmes à l'Einsatzleitung par le LIKE
  // `state:lohn%` ; Q15 les referme. Les deux portes ci-dessous sont donc
  // NEUVES au sens de cette sonde, même si les fonctions, elles, ne le
  // sont pas : ce qui est neuf, c'est la RÉPONSE qu'elles rendent, et un
  // prédicat de lecture réécrit est le geste le plus risqué du dépôt.
  // Elles portent un `etikett` parce que leur NOM est déjà pris plus haut
  // par un autre argument — sans lui, la mesure de l'une écraserait celle
  // de l'autre et `fn()` ne trouverait jamais que la première.
  { f: "authorize", etikett: "authorize_lohnsatz_select", corps: { p_permission: "lohnsatz.select" } },
  { f: "app_state_lesbar", etikett: "app_state_lesbar_lohnsaetze", corps: { p_key: "state:lohnsaetze" } },
];

/** CE QU'ON N'APPELLE PAS, ET POURQUOI — un refus exige son motif.
 *  `erinnerungen_verarbeiten()` et `rechnung_vorschlag_generieren()` sont
 *  `security definer`, sans un seul argument obligatoire, sans aucun
 *  contrôle de droit dans leur corps, et elles ÉCRIVENT dès la première
 *  ligne : la première parcourt les rappels dus et NOTIFIE des gens
 *  réels, la seconde fabrique des propositions d'affectation de factures.
 *  Aucune valeur d'argument ne peut les rendre inoffensives — les
 *  appeler, c'est les exécuter. Elles restent donc mesurées AU DÉPÔT
 *  (aucune ligne `revoke … from public` ne les nomme) et jamais au
 *  réseau. Le mécanisme, lui, est prouvé par les huit ci-dessus
 *  (six depuis le 27.08, deux nées le 02.09). */
const FONCTIONS_NON_JOUEES = ["erinnerungen_verarbeiten", "rechnung_vorschlag_generieren"];

/** Les portes Edge qui tiennent leur gardien AVANT de lire le moindre
 *  corps de requête : `if (!jwt) return 401`. Les appeler sans en-tête
 *  d'autorisation est donc un geste prouvé sans effet. */
const PORTES_EDGE = ["admin-accounts", "backfill", "konfig", "notify"];

const REFUSE = (s) => s === 401 || s === 403;

export const probe = {
  nom: "netzwerk-ohne-sitzung",
  braucht: "oeffentlich",
  origine: "R01 · A1 (les droits du lieu), branche anonyme élargie · n°366 (clos), n°367 (clos le 27.08, re-mesuré sur les fonctions nées le 02.09), n°369 (ouvert)",
  // Chaque refus HTTP fait écrire au navigateur une ligne rouge. Elles
  // sont la preuve, pas l'incident (doctrine n°365). Le compte exact, et
  // il se tient poste par poste — un plafond qu'on arrondit ne garde
  // plus rien :
  //   62 · la lecture des tables du schéma — 62 au dépôt ce soir, et le
  //        compte SUIT le dépôt depuis le 03.09 (la liste n'est plus
  //        recopiée) : toutes refusées au GRANT depuis que le n°366 est clos
  //   22 · le PATCH et le DELETE des onze tables de la matière du Lohn
  //   60 · les soixante INSERT au corps vide (62 tables moins les deux
  //        sans filet). Ils repartent soit en 401 (une serrure a tenu),
  //        soit en 400 — et le 400 serait alors la mesure la plus grave
  //        de la sonde : les DEUX serrures ouvertes, la contrainte seule
  //        ayant retenu la ligne. Il est donc attendu, pas toléré
  //   11 · la passe `count=planned` sur les onze tables de la matière
  //    4 · les quatre portes Edge à gardien JWT
  //    1 · l'appel RPC AUTONOME de `eigene_mitarbeiter_id`, celui qui
  //        demande si anon peut exécuter quoi que ce soit. Il répondait
  //        200 tant que le n°367 était ouvert, donc SANS ligne rouge ;
  //        depuis qu'il est clos, il repart en 401 et en écrit une
  //    6 · les six fonctions de la passe des fonctions, toutes en 401
  //        `permission denied for function` depuis le 27.08
  //   ── 166, mesurés le 27.08 APRÈS la fermeture du n°367
  //  LE PLAFOND PRÉCÉDENT DISAIT 165, ET IL AVAIT TORT D'UNE LIGNE : il
  //  avait prévu les cinq fonctions qui passeraient de 200 à 401, et
  //  oublié que l'appel RPC autonome ci-dessus est un SEPTIÈME appel de
  //  fonction, compté à part parce qu'il vit dans sa propre passe. La
  //  sonde a donc rougi le jour de la bonne nouvelle — exactement la
  //  faute qu'un plafond doit éviter. On ne le rallonge pas d'une marge
  //  de confort : on le recompte poste par poste, et 62+22+60+11+4+1+6
  //  fait 166. Une renonciation sans compte n'est plus une renonciation.
  //    1 · LE POSTE NEUF (n°369) : la demande de connexion ANONYME, au
  //        corps vide, sur /auth/v1/signup. Elle repart en 422, et 422
  //        est ici une bonne nouvelle — c'est la porte des comptes sans
  //        courriel qui se ferme. La lecture de /auth/v1/settings, elle,
  //        répond 200 et n'écrit aucune ligne rouge.
  //   ── 167 depuis le 27.08.
  //    2 · LES DEUX FONCTIONS NÉES LE 02.09, ajoutées à la passe des
  //        fonctions (voir plus haut) : la passe en éprouve donc HUIT.
  //   ── 169 depuis le 03.09 au soir (62+22+60+11+4+1+8, plus le signup).
  //    2 · LES DEUX PORTES DE Q15, ajoutées ce MATIN à la passe des
  //        fonctions : `authorize('lohnsatz.select')` et
  //        `app_state_lesbar('state:lohnsaetze')`. Les fonctions ne sont
  //        pas neuves ; ce qui l'est, c'est la branche que la migration
  //        20260903091000 a mise EN TÊTE d'`app_state_lesbar`. La passe en
  //        éprouve donc DIX, et le compte suit — il ne s'arrondit pas.
  //   ── 171 depuis le 03.09 au matin (62+22+60+11+4+1+10, plus le signup).
  konsoleErwartet: {
    // 03.09 — LE MOTIF NE COUVRAIT PAS CE QUE LA SONDE ELLE-MÊME TOLÈRE, et
    // c'est la maladie exacte du K-0042 : rougir sans qu'une assertion rate.
    //   · 404 — `refusee()`, dix lignes plus bas, compte un 404 comme un
    //     refus (une fonction absente du schéma ne s'exécute pas). Le motif,
    //     lui, ne le connaissait pas : la même mesure était verte à
    //     l'assertion et rouge à la console.
    //   · 409 — PostgREST rend 409 sur une violation de clé étrangère
    //     (23503), et le classement des serrures attend justement ce cas
    //     (`violates … foreign key`). Un INSERT au corps vide sur une table
    //     dont le filet est une clé étrangère repart donc en 409, pas en
    //     400 : un statut prévu par le code et interdit par le motif.
    muster: [/Failed to load resource.*status of 4(00|01|03|04|09|22)/],
    warum: "la sonde MESURE des refus : chaque 401 est une assertion verte, et chaque 400/409 est un défaut pris sur le fait (les deux serrures ouvertes, la contrainte seule ayant retenu la ligne)",
    // n°380 (28.08) : le plafond valait 167 pour 167 lignes mesurées — la
    // sonde vivait SUR son bord. Or ce nombre suit le SCHEMA (62 tables
    // interrogées, dix appels de fonction depuis Q15, quatre portes Edge) :
    // une table de plus
    // en production, et la sonde rougissait sans qu'aucune assertion ne
    // rate. Un plafond se pose AU-DESSUS de la croissance prévisible, pas
    // sur la mesure du jour ; et depuis le n°380 son franchissement se
    // nomme au lieu de se déguiser en bruit inconnu.
    hoechstens: 260,
  },
  joue: async (page, o) => {
    // ============================================================
    //  K-0095 (29.08) — CETTE SONDE MOURAIT AVANT D'AVOIR RIEN PROUVE,
    //  SUR SA PREMIERE LIGNE. Elle est la JUMELLE EXACTE de
    //  lohn-ohne-sitzung : meme lauf du 28.08 a 10:53, recoltee 15 ms
    //  plus tard, meme fehl mot pour mot, et la meme cause. K-0395 l'a
    //  nommee comme la part la plus urgente de la fragilite commune.
    //
    //  MESURE EN PRODUCTION (docs/AUTOPILOT/V10/K0095-*.json) :
    //    · sans bridage, `domcontentloaded` sur "/" met de 1,1 s a 5,4 s
    //      (K0095-QUAND-LA-NAVIGATION-DEPASSE.json, 8 manches) — jamais
    //      pres des 30 s, d'ou le PIEGE DU PREMIER REJEU : rejouee telle
    //      quelle la sonde est VERTE 19/19, et conclure de la que le
    //      fait a disparu serait faux. Un fehl de DELAI est un fait de
    //      COURSE : il ne se revoit que sous la charge qui l'a produit.
    //    · sous cpu x20 + reseau 40 ko/s latence 800 ms, il met 45,4 a
    //      46,8 s (K0095-QUAND-L-ECRAN-ARRIVE.json, 3 manches sur 3) :
    //      L'ECRAN ARRIVE TOUJOURS, la sonde partait trop tot ;
    //    · l'ancien code joue tel quel sous cette charge rend 3 fois sur
    //      3 « exception: TimeoutError: Navigation timeout of 30000 ms
    //      exceeded » — le fehl de K-0095 a la lettre — avec 0 assertion
    //      sur 19 jouee (K0095-BANC-AVANT.json).
    //
    //  UN PLAFOND DE NAVIGATION N'EST PAS UN VERDICT. Que le HTML tarde
    //  n'est pas un fait de securite ; le fait de securite est ce que la
    //  porte laisse passer. Le depassement se MESURE donc et la sonde
    //  CONTINUE — seule une vraie panne de reseau, qui n'est pas un
    //  depassement de delai, reste une panne et remonte.
    //
    //  SON CRITERE DE RENDU N'EST PAS CELUI DE SA JUMELLE, et c'est le
    //  point qui ne se recopie pas. La jumelle attend un FORMULAIRE ;
    //  celle-ci n'assere rien d'un ecran monte : ce qu'elle est sur le
    //  point de lire, c'est la BALISE DU BUNDLE, d'ou elle tire l'adresse
    //  du projet et la cle publiable. Cette balise est servie dans le
    //  HTML lui-meme (`<script type="module" src="/assets/index-*.js">`),
    //  donc acquise des `domcontentloaded` : l'attente ci-dessous est
    //  courte par nature. Elle remplace pourtant le delai FIXE de 1500 ms
    //  qui la precedait, parce qu'un delai fixe qui se trouve suffire
    //  n'est pas une preuve qu'il suffira — c'est la lecon deja payee
    //  deux fois, aux K-0093 et K-0094.
    //
    //  ET LA SONDE EN SORT PLUS SEVERE, PAS SEULEMENT PLUS PATIENTE.
    //  Attendre sans regarder l'intervalle aurait AFFAIBLI la preuve :
    //  cette sonde prouve un REFUS, et l'intervalle de la montee est
    //  justement ou une fuite se produirait. Or l'ancienne lecture ne
    //  regardait l'ecran a AUCUN instant — elle n'y lisait que des
    //  balises. La veille ci-dessous est donc armee A LA CREATION DU
    //  DOCUMENT, avant le premier rendu, et relue tout a la fin : elle
    //  couvre la navigation, la montee ET toute la mesure du reseau, et
    //  retient le PIRE de cet intervalle. Mesuree sur 11 manches (8
    //  nominales, 3 sous charge) : la montee va de « JOSAN COCKPIT WIRD
    //  GELADEN » a « Lädt … » puis a l'ecran de bienvenue, sans qu'un
    //  seul montant ni un seul mot de la paie ne paraisse jamais.
    // ============================================================
    const PLAFOND_NAVIGATION_MS = 60000;   // couvre les 46,8 s mesures sous charge
    const PLAFOND_RENDU_MS = 90000;

    // ---------- CE QUE LA SONDE SAIT DU DÉPÔT AVANT DE TOUCHER AU RÉSEAU ----------
    // 03.09 : la lecture des migrations est retenue au chargement du module
    // (elle tuait sinon l'import de SCHIRM, donc la volée entière). Si elle a
    // échoué, la sonde ne peut choisir NI ses tables NI ses filets : elle le
    // dit en rouge, avec le motif, et ne joue pas un INSERT à l'aveugle.
    o.mesure("depot_tables_lues", TABLES.length);
    o.mesure("depot_tables_sans_filet", SANS_FILET.join(",") || "aucune");
    o.mesure("depot_surface_depuis_le_27_08", TABLES.length - TABLES_TEMOIN_27_08);
    o.ok(!FILETS_ERREUR && TABLES.length > 0,
      `les tables et leurs filets se lisent au dépôt (lu: ${TABLES.length} table(s)${FILETS_ERREUR ? `, erreur: ${FILETS_ERREUR}` : ""})`);
    if (FILETS_ERREUR || TABLES.length === 0) return;

    await page.evaluateOnNewDocument(() => {
      const v = { montantsMax: 0, motDeLaPaieVu: null, echantillons: 0 };
      window.__veilleNetzwerk = v;
      setInterval(() => {
        v.echantillons++;
        const t = document.body ? (document.body.innerText || "") : "";
        const n = (t.match(/\d+[.,]\d{2}\s*€/g) || []).length;
        if (n > v.montantsMax) v.montantsMax = n;
        const mot = t.match(/Lohn-Monat|Stundenzettel|Monatsabschluss|Grundlohn|Funktionszusatz|Auszahlung/i);
        if (mot && !v.motDeLaPaieVu) v.motDeLaPaieVu = mot[0];
      }, 150);
    });

    const t0 = Date.now();
    let navigationMs = null, plafondFranchiMs = null;
    try {
      await page.goto(o.base + "/", { waitUntil: "domcontentloaded", timeout: PLAFOND_NAVIGATION_MS });
      navigationMs = Date.now() - t0;
    } catch (e) {
      if (!/Navigation timeout/i.test(String(e))) throw e;   // une panne reste une panne
      plafondFranchiMs = Date.now() - t0;
    }
    o.mesure("navigation_ms", navigationMs);
    o.mesure("navigation_plafond_franchi_ms", plafondFranchiMs);

    // Le critere de rendu PROPRE a cette sonde : la balise du bundle,
    // seule chose qu'elle soit sur le point de lire a l'ecran.
    const t1 = Date.now();
    let renduMs = null;
    try {
      await page.waitForFunction(() => [...document.querySelectorAll("script[src]")]
        .some((s) => /\/assets\/index-.*\.js$/.test(s.src)),
        { timeout: PLAFOND_RENDU_MS, polling: 100 });
      renduMs = Date.now() - t1;
    } catch {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
        .replace(/\s+/g, " ").slice(0, 120));
      o.ok(false, `la balise du bundle ne s'est JAMAIS presentee en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier ecran lu : « ${dernier} ». Ce n'est pas une lenteur, c'est une page qui ne sert pas son code.`);
    }
    o.mesure("rendu_de_la_balise_ms", renduMs);

    // L'adresse et la clé publiable, relevées dans le bundle que le
    // navigateur vient d'exécuter : la sonde interroge le projet auquel
    // la page parle vraiment, jamais celui qu'un repli codé désignerait.
    const acces = await page.evaluate(async () => {
      // 10.09.2026 · UN SEUL BUILD, DEUX MONDES. L'adresse ne vit plus dans
      // index-*.js mais dans le chunk supabase-*.js (modulepreload), et le
      // bundle porte les DEUX mondes. On lit tous les chunks servis et on
      // garde le monde auquel la page parle VRAIMENT (ressources supabase.co
      // déjà chargées par le navigateur), avec la clé cuite à côté de lui.
      const quellen = [...new Set([...document.querySelectorAll("script[src]")].map((s) => s.src)
        .filter((u) => /\/assets\/.*\.js$/.test(u))
        .concat([...document.querySelectorAll("link[rel=modulepreload][href]")].map((l) => l.href)))];
      const src = quellen.find((u) => /\/assets\/index-.*\.js$/.test(u));
      if (!src) return null;
      const js = (await Promise.all(quellen.map(async (u) => {
        try { return await (await fetch(u)).text(); } catch { return ""; }
      }))).join("\n");
      const urls = [...new Set(js.match(/https:\/\/[a-z0-9]+\.supabase\.co/g) || [])];
      // Le monde choisi est écrit sur la page (`window.__JOSAN_WELT__`, supabase.js) ;
      // à défaut, la ressource supabase.co déjà chargée ; à défaut, la première adresse.
      const marker = (window.__JOSAN_WELT__ && window.__JOSAN_WELT__.projekt) || null;
      const gesprochen = (performance.getEntriesByType("resource").map((e) => e.name)
        .find((n) => /^https:\/\/[a-z0-9]+\.supabase\.co\//.test(n)) || "").match(/https:\/\/[a-z0-9]+\.supabase\.co/);
      const url = (marker && urls.includes(marker) ? marker
        : gesprochen && urls.includes(gesprochen[0]) ? gesprochen[0] : urls[0]) || null;
      const paar = url ? js.match(new RegExp(url.replace(/[./]/g, "\\$&") + "[^}]{0,160}?(sb_publishable_[A-Za-z0-9_-]+)")) : null;
      const cle = (paar && paar[1]) || (js.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0] || null;
      return { url, cle, bundle: src.split("/").pop() };
    });
    o.ok(!!(acces && acces.url && acces.cle),
      "l'adresse du projet et la clé publiable sont lues dans le bundle servi");
    if (!acces || !acces.url || !acces.cle) return;
    o.mesure("bundle", acces.bundle);
    o.mesure("projet", acces.url);

    // ---------- CE QUE L'HÉBERGEUR SERT À UN INCONNU ----------
    // La porte de la base est mesurée plus bas ; celle-ci est la porte
    // d'à côté, et personne ne l'avait ouverte : josan-cockpit.de est un
    // Worker de fichiers statiques (wrangler.jsonc, `assets`) — il n'a
    // aucune route à lui, donc aucun second couloir vers les données.
    // Reste ce qu'il DONNE : le code. Deux choses n'ont rien à y faire —
    // la carte des sources (`.map`, qui rendrait tout le code lisible en
    // clair) et tout secret autre que la clé publiable, qui est publique
    // par contrat. Mesuré sur le bundle que le navigateur vient
    // d'exécuter, pas sur `dist/` : le dépôt ne prouve pas la production.
    const statik = await page.evaluate(async () => {
      // TOUS les morceaux, pas seulement les `<script src>`. Le bundle
      // est découpé : un seul script d'entrée, et cinquante-cinq autres
      // fichiers annoncés en `modulepreload`. Ne lire que le premier,
      // c'est conclure « aucun secret » sur 2 Mo d'un code qui en fait 5.
      const srcs = [...new Set([
        ...[...document.querySelectorAll("script[src]")].map((s) => s.src),
        ...[...document.querySelectorAll('link[rel="modulepreload"][href]')].map((l) => l.href),
      ])].filter((u) => /\/assets\/.*\.js$/.test(u));
      // 03.09 — CE `catch` AVALAIT LA SEULE CHOSE QUI COMPTE ICI. Un morceau
      // qui ne se sert pas laisse `code` plus court, et « aucun secret dans
      // le bundle » devenait alors VERT sur du vide : plus le réseau tombe,
      // plus la sonde est rassurante. Les échecs se comptent et se nomment,
      // et l'assertion plus bas exige que le code ait VRAIMENT été lu.
      let code = "";
      const illisibles = [];
      for (const u of srcs) {
        try {
          const rep = await fetch(u);
          if (!rep.ok) { illisibles.push(`${u.split("/").pop()}:${rep.status}`); continue; }
          code += await rep.text();
        } catch (e) { illisibles.push(`${u.split("/").pop()}:${String(e).slice(0, 30)}`); }
      }
      const index = srcs.find((u) => /\/assets\/index-.*\.js$/.test(u));
      let carte = null;
      if (index) {
        try {
          const rep = await fetch(index + ".map");
          const t = await rep.text();
          // Une SPA renvoie son index.html sur toute route inconnue : un
          // 200 ne prouve donc RIEN. Seul un corps de sourcemap le fait.
          carte = { statut: rep.status, estUneCarte: /^\s*\{\s*"version"\s*:\s*3/.test(t), debut: t.slice(0, 40) };
        } catch (e) { carte = { statut: "bloque", estUneCarte: false, debut: String(e).slice(0, 40) }; }
      }
      const secrets = [];
      if (/service_role/.test(code)) secrets.push("service_role");
      if (/\bsbp_[A-Za-z0-9]{20,}/.test(code)) secrets.push("jeton_management");
      // Un JWT complet : c'est sous cette forme que voyage une clé de
      // service. La clé publiable, elle, n'est pas un JWT.
      if (/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/.test(code)) secrets.push("jwt");
      return { chunks: srcs.length, illisibles, octets: code.length, carte, secrets, renvoiSpa: !!(carte && !carte.estUneCarte && carte.statut === 200) };
    });
    o.mesure("statik_chunks", statik.chunks);
    o.mesure("statik_chunks_illisibles", statik.illisibles.join(",") || "aucun");
    o.mesure("statik_octets", statik.octets);
    o.mesure("statik_carte_des_sources", statik.carte ? `${statik.carte.statut} ${statik.carte.estUneCarte ? "SOURCEMAP" : "pas une carte"}` : "non joue");
    o.mesure("statik_secrets_dans_le_bundle", statik.secrets.join(",") || "aucun");
    // 03.09 : un `catch` rendait ces deux verdicts VRAIS EN CAS DE PANNE.
    // « la carte n'est pas une carte » se disait aussi quand la requête
    // n'était jamais partie, et « aucun secret » se disait sur zéro octet.
    // Une absence de mesure n'est pas une absence de défaut : la sonde
    // exige maintenant d'avoir LU avant de conclure.
    o.ok(!!statik.carte && typeof statik.carte.statut === "number" && !statik.carte.estUneCarte,
      `aucune carte des sources n'est servie avec le bundle — et la question a bien été posée (lu: ${statik.carte && statik.carte.statut} « ${statik.carte && statik.carte.debut} »)`);
    o.ok(statik.secrets.length === 0 && statik.octets > 0 && statik.illisibles.length === 0,
      `le code servi ne porte aucun secret hors la clé publiable — sur ${statik.octets} octets réellement lus`
      + ` (trouvé: ${statik.secrets.join(",") || "aucun"} ; morceaux illisibles: ${statik.illisibles.join(",") || "aucun"})`);

    const r = await page.evaluate(async (url, cle, tables, matiere, portes, uuidNul, insertTout, fonctions) => {
      const h = { apikey: cle, Authorization: "Bearer " + cle, "Content-Type": "application/json" };
      const lis = async (rep) => {
        const t = await rep.text();
        let code = null, lignes = null, message = null, corps = null;
        try {
          const j = JSON.parse(t);
          code = (j && j.code) || null;
          message = (j && j.message) || null;
          if (Array.isArray(j)) { lignes = j.length; corps = j; }
        } catch { /* corps vide : 204 */ }
        // `Content-Range` porte l'estimation du planificateur quand on la
        // demande : « 0-0/1234 » ou « */1234 ». C'est la seule chose de
        // cette réponse que la RLS ne filtre pas.
        const plage = rep.headers.get("content-range");
        return { statut: rep.status, code, message, lignes, corps, plage, brut: t.slice(0, 80) };
      };
      const out = { lectures: [], ecritures: [], insertions: [], plan: [], rpc: null, edge: [], fonctions: [] };

      for (const t of tables) {
        try { out.lectures.push({ t, ...(await lis(await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers: h }))) }); }
        catch (e) { out.lectures.push({ t, erreur: String(e).slice(0, 80) }); }
      }

      // Les verbes d'écriture, avec un filtre qui ne peut désigner aucune
      // ligne : même autorisés, ils touchent zéro ligne. Seul le CODE parle.
      for (const m of matiere) {
        const val = m.val || uuidNul;
        const q = `${m.col}=eq.${encodeURIComponent(val)}`;
        const l = { t: m.t };
        try { l.patch = (await lis(await fetch(`${url}/rest/v1/${m.t}?${q}`, { method: "PATCH", headers: h, body: JSON.stringify({ [m.col]: val }) }))).statut; }
        catch { l.patch = "bloque"; }
        try { l.suppression = (await lis(await fetch(`${url}/rest/v1/${m.t}?${q}`, { method: "DELETE", headers: h }))).statut; }
        catch { l.suppression = "bloque"; }
        out.ecritures.push(l);
      }

      // ---------- LE VERBE QUI ÉCRIT, ÉPROUVÉ SANS RIEN ÉCRIRE ----------
      // Corps VIDE : Postgres doit fabriquer la ligne de toutes pièces. On
      // ne joue donc QUE les tables dont le `filet` est nommé plus haut —
      // une colonne `not null` sans `default`, vérifiée migration par
      // migration, ALTER compris. La ligne meurt alors sur la contrainte,
      // APRÈS le contrôle du privilège et APRÈS celui de la RLS, et le
      // message du refus nomme la serrure qui a tenu : c'est tout ce
      // qu'on est venu chercher.
      for (const m of insertTout) {
        // Sans filet nommé, on ne joue pas : la sonde ne parie jamais sur
        // la forme d'une table qu'elle n'a pas prouvée.
        if (!m.filet) { out.insertions.push({ t: m.t, statut: "non joue", serrure: "NON JOUE (aucun filet not null)" }); continue; }
        const l = { t: m.t, filet: m.filet };
        // 03.09 — LA REPRISE SE FAIT DANS UN `finally`, ET VOICI POURQUOI.
        // Elle vivait au fond du `try`, après le classement de la serrure :
        // n'importe quoi qui aurait levé entre la naissance de la ligne et
        // ce point (le corps illisible, la page qui se ferme) laissait la
        // ligne DANS LA TABLE, en production, sans que personne le sache.
        // Le sol se rend toujours, quoi qu'il arrive au reste du geste.
        let neeId = null;
        try {
          const rep = await fetch(`${url}/rest/v1/${m.t}`, {
            method: "POST",
            headers: { ...h, Prefer: "return=representation" },
            body: "{}",
          });
          const v = await lis(rep);
          // La ligne éventuellement née est retenue AVANT tout classement :
          // le `finally` doit pouvoir la rendre même si la suite lève.
          if (v.statut === 201 && Array.isArray(v.corps) && v.corps[0] && v.corps[0].id) {
            neeId = v.corps[0].id;
            l.ligne_creee = neeId;
          }
          l.statut = v.statut;
          l.code = v.code;
          l.message = (v.message || "").slice(0, 140);
          // La serrure nommée par Postgres lui-même.
          l.serrure = /permission denied/i.test(l.message) ? "GRANT"
            : /row-level security/i.test(l.message) ? "RLS"
            : /violates (not-null|foreign key|check)|null value in column/i.test(l.message) ? "AUCUNE (contrainte seule)"
            : v.statut === 201 ? "AUCUNE — LIGNE CRÉÉE" : "indetermine";
        } catch (e) {
          // 03.09 : une requete qui ne part pas n'a arrete AUCUNE serrure —
          // sans ce nom, le classement plus bas rangeait la table sous
          // « undefined » et la dette du n°366 la comptait comme un INSERT
          // qui FRANCHIT le GRANT. Une panne d'instrument n'est pas un defaut.
          l.statut = l.statut || "bloque"; l.message = String(e).slice(0, 80);
          l.serrure = l.serrure || "BLOQUE (la requete n'est pas partie)";
        }
        finally {
          // Ceinture ET bretelles : si une ligne est née malgré la forme
          // de la table, elle repart quoi qu'il soit arrivé au-dessus, et
          // le rapport dit aussi bien la naissance que la reprise — un
          // échec de reprise est la seule chose pire que la naissance.
          if (neeId) {
            try {
              const del = await fetch(`${url}/rest/v1/${m.t}?id=eq.${encodeURIComponent(neeId)}`,
                { method: "DELETE", headers: h });
              l.reprise = del.status;
            } catch (e) { l.reprise = "ECHEC " + String(e).slice(0, 60); }
          }
        }
        out.insertions.push(l);
      }

      // ---------- CE QUE LE SILENCE NE DIT PAS : LA TABLE EST-ELLE VIDE ? ----------
      // `count=planned` rend l'estimation du planificateur, tirée de
      // `pg_class.reltuples` : la population PHYSIQUE, que la RLS ne
      // filtre pas. Une table qui rend `[]` en annonçant des lignes au
      // plan est une table PLEINE dont la lecture est barrée.
      for (const m of matiere) {
        const l = { t: m.t };
        try {
          const rep = await fetch(`${url}/rest/v1/${m.t}?select=*&limit=1`,
            { headers: { ...h, Prefer: "count=planned" } });
          const v = await lis(rep);
          l.statut = v.statut;
          l.rendues = v.lignes;
          l.plan = v.plage ? (v.plage.split("/")[1] || null) : null;
        } catch (e) { l.statut = "bloque"; l.detail = String(e).slice(0, 60); }
        out.plan.push(l);
      }

      // La route RPC : une fonction SANS argument et en LECTURE seule.
      // Elle dit si `anon` peut exécuter quoi que ce soit dans le schéma.
      try {
        const rep = await fetch(`${url}/rest/v1/rpc/eigene_mitarbeiter_id`, { method: "POST", headers: h, body: "{}" });
        out.rpc = { statut: rep.status, corps: (await rep.text()).slice(0, 40) };
      } catch (e) { out.rpc = { statut: "bloque", corps: String(e).slice(0, 60) }; }

      // ---------- LA PORTE DES FONCTIONS, QUE LE GRANT DES TABLES NE FERME PAS ----------
      // Un privilège de table et un privilège d'exécution ne se retirent
      // pas du même geste, et ils ne viennent pas de la même main.
      for (const fn of fonctions) {
        // 03.09 : `etikett` distingue deux appels de la MÊME fonction avec des
        // arguments différents (Q15 : `authorize` et `app_state_lesbar` sont
        // éprouvées deux fois chacune). Sans lui, la seconde mesure écrasait la
        // première sous le même nom, et le rapport mentait par écrasement.
        const l = { f: fn.f, etikett: fn.etikett || fn.f };
        try {
          const rep = await fetch(`${url}/rest/v1/rpc/${fn.f}`,
            { method: "POST", headers: h, body: JSON.stringify(fn.corps) });
          const v = await lis(rep);
          l.statut = v.statut;
          l.code = v.code;
          l.message = (v.message || "").slice(0, 120);
          l.rendu = v.brut;
        } catch (e) { l.statut = "bloque"; l.message = String(e).slice(0, 80); }
        out.fonctions.push(l);
      }

      // Les portes Edge, SANS en-tête d'autorisation : leur gardien
      // répond avant toute lecture de corps.
      for (const f of portes) {
        try {
          const rep = await fetch(`${url}/functions/v1/${f}`,
            { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
          out.edge.push({ f, statut: rep.status });
        } catch (e) { out.edge.push({ f, statut: "bloque", detail: String(e).slice(0, 60) }); }
      }

      // ---------- LA PORTE D'INSCRIPTION, ET QUI DEVIENT `authenticated` ----------
      // `/auth/v1/settings` est publique par construction : GoTrue y
      // publie SA PROPRE configuration. Ce n'est donc pas une déduction
      // du dépôt, c'est la lecture du réglage de la production, faite
      // par la page de la production avec la clé de la page.
      try {
        const rep = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: cle } });
        const t = await rep.text();
        let j = null; try { j = JSON.parse(t); } catch { /* non-JSON : la mesure le dira */ }
        out.anmeldung = { statut: rep.status, reglage: j, brut: t.slice(0, 80) };
      } catch (e) { out.anmeldung = { statut: "bloque", reglage: null, brut: String(e).slice(0, 80) }; }

      // LE CORPS VIDE, ENCORE — et il ne mesure PAS la même porte, ce qui
      // est justement l'utile. Sans courriel ni téléphone, GoTrue lit la
      // demande comme une connexion ANONYME : aucun compte ne peut naître
      // d'un tel appel, et sa réponse dit si cette porte-là est fermée.
      // L'inscription par courriel, elle, ne se joue pas du dehors : la
      // jouer, c'est la faire aboutir.
      try {
        const rep = await fetch(`${url}/auth/v1/signup`, { method: "POST", headers: h, body: "{}" });
        const t = await rep.text();
        let j = null; try { j = JSON.parse(t); } catch { /* la mesure garde le brut */ }
        out.anmeldung_anonym = { statut: rep.status, code: (j && (j.error_code || j.code)) || null, brut: t.slice(0, 100) };
      } catch (e) { out.anmeldung_anonym = { statut: "bloque", code: null, brut: String(e).slice(0, 80) }; }

      return out;
    }, acces.url, acces.cle, TABLES, MATIERE_DU_LOHN, PORTES_EDGE, UUID_NUL, INSERT_TOUT, FONCTIONS_LISIBLES);

    // ---------- CE QUI PROTÈGE L'ARGENT AUJOURD'HUI ----------
    // La seule chose qui compte pour les 69 : aucune LIGNE ne sort.
    const avecLignes = r.lectures.filter((l) => l.lignes > 0);
    o.mesure("tables_interrogees", r.lectures.length);
    o.mesure("tables_qui_rendent_des_lignes", avecLignes.map((l) => l.t).join(",") || "aucune");
    o.ok(avecLignes.length === 0,
      `aucune table du schéma ne rend une seule ligne à un anonyme (lu: ${avecLignes.length} table(s) bavarde(s))`);

    // Le témoin durci : app_state doit refuser au GRANT, ses trois verbes.
    const etat = r.lectures.find((l) => l.t === "app_state");
    const etatEcr = r.ecritures.find((e) => e.t === "app_state");
    o.mesure("app_state_lecture", etat ? `${etat.statut}/${etat.code}` : null);
    o.mesure("app_state_patch", etatEcr ? etatEcr.patch : null);
    o.mesure("app_state_suppression", etatEcr ? etatEcr.suppression : null);
    o.ok(!!etat && REFUSE(etat.statut) && etat.code === "42501",
      `app_state refuse la lecture anonyme au GRANT (lu: HTTP ${etat && etat.statut}, code ${etat && etat.code})`);
    o.ok(!!etatEcr && REFUSE(etatEcr.patch) && REFUSE(etatEcr.suppression),
      `app_state refuse aussi la modification et la suppression anonymes (lu: ${etatEcr && etatEcr.patch}, ${etatEcr && etatEcr.suppression})`);

    // La route RPC ne doit livrer aucune identité.
    o.mesure("rpc_eigene_mitarbeiter_id", r.rpc ? `${r.rpc.statut} ${r.rpc.corps}` : null);
    o.ok(!!r.rpc && (REFUSE(r.rpc.statut) || r.rpc.corps === "null"),
      `la route RPC ne rend aucune identité à un anonyme (lu: ${r.rpc && r.rpc.statut} ${r.rpc && r.rpc.corps})`);

    // ---------- CE QUE LES PORTES DE DROIT RÉPONDENT À UN INCONNU ----------
    // Trois assertions, et elles portent sur la RÉPONSE, pas sur le droit
    // d'appeler : quoi qu'il arrive au privilège d'exécution, aucune de
    // ces portes ne doit dire « oui » à quelqu'un qui n'a pas de session.
    // 03.09 : la recherche et la mesure passent par l'ETIQUETTE, pas par le
    // nom — deux appels de la même fonction avec des arguments différents
    // (Q15) doivent se lire séparément au rapport.
    const fn = (n) => r.fonctions.find((x) => (x.etikett || x.f) === n) || {};
    for (const x of r.fonctions) o.mesure("fonction_" + (x.etikett || x.f), `${x.statut} ${x.rendu || x.code || ""}`.trim());
    const identite = fn("eigene_mitarbeiter_id");
    o.ok(identite.statut !== 200 || identite.rendu === "null",
      `eigene_mitarbeiter_id ne rend aucune identité à un inconnu (lu: ${identite.statut} ${identite.rendu})`);
    const droit = fn("authorize");
    o.ok(droit.statut !== 200 || droit.rendu === "false",
      `authorize('lohn.select') répond NON à un inconnu (lu: ${droit.statut} ${droit.rendu})`);
    const porteLohn = fn("app_state_lesbar");
    o.ok(porteLohn.statut !== 200 || porteLohn.rendu === "false",
      `app_state_lesbar('state:lohn') — la porte de lecture du Lohn — répond NON à un inconnu (lu: ${porteLohn.statut} ${porteLohn.rendu})`);

    // 03.09 — LA PORTE D'ÉCRITURE D'`app_state`, NÉE LE 02.09. Depuis la
    // part restante du n°403, c'est `app_state_schreibbar` que les policies
    // `app_state_aendern` et `app_state_einfuegen` consultent : sur
    // `state:verwaltung` elle répond par `authorize('verwaltung.write')`.
    // Un inconnu doit s'y entendre dire NON — et si le privilège d'exécuter
    // manque (ce que le bouclier du 27.08 doit garantir aux fonctions nées
    // après lui), elle ne répond pas du tout, ce qui convient aussi.
    const porteEcriture = fn("app_state_schreibbar");
    o.ok(porteEcriture.statut !== 200 || porteEcriture.rendu === "false",
      `app_state_schreibbar('state:verwaltung') — la porte d'écriture du KV depuis le 02.09 — répond NON à un inconnu (lu: ${porteEcriture.statut} ${porteEcriture.rendu})`);

    // 03.09, MATIN — L'ÉTAGE NEUF DE LA PAIE (Q15), LES DEUX BOUTS.
    // La migration 20260903091000 a réécrit `app_state_lesbar` et mis en TÊTE
    // une branche qui renvoie `state:lohnsaetze` — les TAUX HORAIRES — vers
    // une permission neuve, `lohnsatz.select`. Un prédicat de lecture réécrit
    // est le geste le plus risqué du dépôt : une branche mal ordonnée ou un
    // `else true` déplacé, et la porte s'ouvre d'un cran de trop. On mesure
    // donc les deux bouts de la décision sur un inconnu — la permission
    // elle-même, et la clé qu'elle garde.
    const droitBareme = fn("authorize_lohnsatz_select");
    o.ok(droitBareme.statut !== 200 || droitBareme.rendu === "false",
      `authorize('lohnsatz.select') — l'étage des barèmes né ce matin — répond NON à un inconnu (lu: ${droitBareme.statut} ${droitBareme.rendu})`);
    const porteBareme = fn("app_state_lesbar_lohnsaetze");
    o.ok(porteBareme.statut !== 200 || porteBareme.rendu === "false",
      `app_state_lesbar('state:lohnsaetze') — les TAUX HORAIRES — répond NON à un inconnu (lu: ${porteBareme.statut} ${porteBareme.rendu})`);

    // La porte d'ÉCRITURE : elle doit avoir refusé, et le motif du refus
    // dit laquelle des deux serrures a tenu. Aucune ligne ne peut être
    // née — l'assertion porte sur le fait, la mesure sur la serrure.
    const ecrivante = fn("ln_anfordern");
    o.ok(ecrivante.statut !== 200,
      `ln_anfordern (security definer, elle écrit) n'aboutit pas pour un inconnu (lu: ${ecrivante.statut})`);

    // ---------- n°367 · LA PORTE DES FONCTIONS, FERMÉE LE 27.08 ----------
    // Le privilège d'EXÉCUTER n'a pas la même origine que celui de LIRE
    // une table. `create function` accorde `execute` à PUBLIC — et `anon`
    // est membre de PUBLIC. Un `revoke … from anon` ne retire donc RIEN :
    // il faut nommer PUBLIC. Le dépôt le savait pour vingt-quatre
    // fonctions, nommées une par une ; les cent autres ne l'ont jamais eu.
    // Mesuré, jamais asserté, même doctrine que le n°366 — et la mesure
    // vaut dans les deux sens : elle a dit OUVERT tant qu'il l'était, et
    // elle dit CLOS depuis que la migration est passée. Ce qu'elle ne
    // dira jamais toute seule, c'est ce que `authenticated` a GARDÉ :
    // cela ne se lit pas sans session, et se mesure dans la base
    // (scripts/v10/rechte/funktionsrechte.ps1 — 122 droits effectifs
    // avant, 122 après, pas une fonction perdue).
    const refusee = (x) => /permission denied/i.test(x.message || "") || x.statut === 404;
    const ouvertes367 = r.fonctions.filter((x) => !refusee(x)).map((x) => x.f);
    o.mesure("n367_fonctions_eprouvees", r.fonctions.length);
    o.mesure("n367_execute_ouvert_a_anon", ouvertes367.join(",") || "aucune");
    o.mesure("n367_ln_anfordern_motif_du_refus", ecrivante.message || ecrivante.code || "");
    o.mesure("n367_etat", ouvertes367.length === 0
      ? "CLOS — anon n'exécute plus aucune fonction du schéma"
      : `OUVERT — anon exécute encore ${ouvertes367.length} fonction(s) sur ${r.fonctions.length} éprouvées, dont une qui écrit`);

    // Les portes Edge, sans jeton, doivent toutes se fermer.
    for (const e of r.edge) {
      o.mesure("edge_" + e.f.replace(/-/g, "_"), e.statut);
      o.ok(REFUSE(e.statut) || e.statut === "bloque",
        `la porte Edge ${e.f} se ferme sans jeton (lu: ${e.statut})`);
    }

    // ---------- n°369 · QUI DEVIENT `authenticated` ? ----------
    // Les deux défauts clos ont fermé ce que `anon` PEUT faire. Celui-ci
    // porte sur la question d'avant : de quelle population parle-t-on
    // quand on écrit `to authenticated` dans une policy. Deux assertions
    // vertes, qui tiennent d'elles-mêmes, et une mesure qui dit l'état.
    const reg = (r.anmeldung && r.anmeldung.reglage) || null;
    const anonyme = r.anmeldung_anonym || {};
    o.mesure("anmeldung_settings_statut", r.anmeldung ? r.anmeldung.statut : null);
    o.mesure("anmeldung_anonyme", `${anonyme.statut} ${anonyme.code || ""}`.trim());
    // Une porte qui reste fermée : les comptes SANS courriel.
    o.ok(!!reg && reg.external && reg.external.anonymous_users === false && anonyme.statut !== 200,
      `la connexion ANONYME (compte sans courriel) est refusée (lu: ${anonyme.statut} ${anonyme.code || ""})`);
    // Et une autre : aucun fournisseur externe n'ouvre un second chemin.
    const externes = reg && reg.external
      ? Object.entries(reg.external).filter(([n, v]) => v === true && n !== "email").map(([n]) => n)
      : ["indeterminé"];
    o.mesure("anmeldung_fournisseurs_externes", externes.join(",") || "aucun");
    o.ok(externes.length === 0,
      `aucun fournisseur externe n'ouvre un second chemin de compte (lu: ${externes.join(",") || "aucun"})`);

    // LA DETTE, MESURÉE ET JAMAIS TUE — même doctrine que n°366 et n°367 :
    // pas d'assertion sur un défaut ouvert dont la correction ne s'écrit
    // pas dans ce dépôt (le réglage d'inscription vit dans la console du
    // projet, pas dans une migration). `n369_etat` le dira de lui-même le
    // jour où la porte se ferme.
    o.mesure("n369_inscription_par_courriel", reg ? (reg.external && reg.external.email === true ? "ACTIVE" : "inactive") : "indeterminé");
    o.mesure("n369_disable_signup", reg ? String(reg.disable_signup) : "indeterminé");
    o.mesure("n369_confirmation_du_courriel", reg ? (reg.mailer_autoconfirm === false ? "EXIGEE" : "PAS EXIGEE") : "indeterminé");
    o.mesure("n369_etat", !reg ? "INDETERMINE — le réglage n'a pas pu être lu"
      : reg.disable_signup === true
        ? "CLOS — le projet refuse l'inscription ; le seul chemin de compte reste l'invitation admin-accounts"
        : `OUVERT — inscription libre par courriel avec la clé publiable du bundle (confirmation ${reg.mailer_autoconfirm === false ? "exigée" : "NON exigée"})`);
    // CE QUI N'EST PAS JOUÉ, ET SON MOTIF : l'inscription elle-même. Elle
    // ferait naître un compte réel dans l'auth de la production et partir
    // un courriel. Ce que la sonde ne mesure donc pas — ce qu'un inconnu
    // LIT une fois entré — attend la session (Q19).
    o.mesure("n369_non_joue", "l'inscription par courriel : la jouer, c'est la faire aboutir (compte réel + courriel réel)");

    // ---------- L'INSERT : LA SEULE ASSERTION QUI COMPTE ICI ----------
    // Elle ne porte pas sur la serrure, elle porte sur le FAIT : aucune
    // ligne ne doit être née de cette sonde. Si une seule l'était, la
    // sonde a beau l'avoir reprise, elle a semé — et elle rougit.
    const nees = r.insertions.filter((i) => i.ligne_creee);
    o.mesure("insert_lignes_creees", nees.map((i) => `${i.t}:${i.ligne_creee}(reprise ${i.reprise})`).join(",") || "aucune");
    o.ok(nees.length === 0,
      `l'INSERT anonyme n'a fait naître AUCUNE ligne (né: ${nees.length})`);
    // 03.09 : et si une ligne naissait quand même, la seule chose pire
    // serait qu'elle RESTE. La reprise se fait dans un `finally` ; son
    // résultat s'assère ici, séparément, pour qu'un échec de reprise se
    // lise sous son propre nom au lieu de se cacher derrière la naissance.
    const nonReprises = nees.filter((i) => !(i.reprise === 204 || i.reprise === 200));
    o.ok(nonReprises.length === 0,
      `toute ligne née malgré tout a été reprise (non reprises: ${nonReprises.map((i) => `${i.t}:${i.reprise}`).join(",") || "aucune"})`);

    // Le témoin durci doit refuser l'INSERT au GRANT, comme ses trois
    // autres verbes : c'est lui qui prouve que la mesure discrimine.
    const insEtat = r.insertions.find((i) => i.t === "app_state");
    o.mesure("app_state_insert", insEtat ? `${insEtat.statut}/${insEtat.code}/${insEtat.serrure}` : null);
    o.ok(!!insEtat && insEtat.serrure === "GRANT",
      `app_state refuse aussi l'INSERT anonyme au GRANT (lu: ${insEtat && insEtat.serrure})`);

    // Ce que Postgres a nommé, table par table. Aucune assertion : c'est
    // la photographie du défaut, et il est ouvert.
    const parSerrure = {};
    for (const i of r.insertions) (parSerrure[i.serrure] = parSerrure[i.serrure] || []).push(i.t);
    for (const [serrure, tables] of Object.entries(parSerrure)) {
      o.mesure("n366_insert_arrete_par_" + serrure.replace(/[^a-z]+/gi, "_").toLowerCase(), tables.join(","));
    }

    // ---------- LA RÉSERVE, ENFIN INSTRUITE ----------
    // Une table qui rend zéro ligne EN ANNONÇANT des lignes au plan est
    // pleine : son silence est une policy, pas un vide. Mesuré, jamais
    // asserté (`reltuples` vaut -1 sans ANALYZE).
    const pleines = r.plan.filter((p) => Number(p.plan) > 0 && !p.rendues);
    o.mesure("reserve_plan_par_table", r.plan.map((p) => `${p.t}:${p.plan}`).join(" ") || "aucune");
    o.mesure("reserve_tables_pleines_mais_muettes", pleines.map((p) => `${p.t}(~${p.plan})`).join(",") || "aucune");
    o.mesure("reserve_verdict", pleines.length > 0
      ? `LA RLS TIENT EN LECTURE sur ${pleines.length} table(s) : elles portent des lignes au plan et n'en rendent aucune`
      : "INDECIDABLE — aucune table n'annonce de lignes au plan (tables vides, ou reltuples jamais calcule)");

    // ---------- LA DETTE MESURÉE, NOMMÉE, JAMAIS TUE (n°366) ----------
    // Ces trois mesures ne portent pas d'assertion, et c'est délibéré :
    // elles SONT le défaut, et il est ouvert. Les taire derrière un vert
    // serait le garde-fou qui cache le manque ; les asserter fermerait la
    // porte du moteur sur une correction qui ne s'applique pas depuis ce
    // dépôt (elle demande la migration 20260827120000_anon_grants_
    // widerrufen.sql, posée au tableau de bord par le propriétaire). On les
    // MESURE donc, en clair, à chaque ronde — et `n366_etat` dira de
    // lui-même le jour où la dette est éteinte.
    const ouvertes = r.lectures.filter((l) => l.statut === 200).map((l) => l.t);
    const verbesOuverts = r.ecritures.filter((e) => e.patch === 204 || e.suppression === 204).map((e) => e.t);
    const insertsPasses = r.insertions
      .filter((i) => i.statut !== "non joue" && i.statut !== "bloque" && i.serrure !== "GRANT").map((i) => i.t);
    o.mesure("n366_tables_lisibles_au_GRANT", ouvertes.length);
    o.mesure("n366_ecriture_executee_au_GRANT", verbesOuverts.join(",") || "aucune");
    o.mesure("n366_insert_passe_le_GRANT", insertsPasses.join(",") || "aucune");
    o.mesure("n366_etat", ouvertes.length === 0 && verbesOuverts.length === 0 && insertsPasses.length === 0
      ? "CLOS — anon n'a plus aucun privilege de table"
      : `OUVERT — anon garde SELECT sur ${ouvertes.length} tables, UPDATE/DELETE s execute sur ${verbesOuverts.length}, et INSERT franchit le GRANT sur ${insertsPasses.length}`);

    // ---------- LA VEILLE, RELUE EN DERNIER (K-0095) ----------
    // Armée à la création du document, donc AVANT le premier rendu, et
    // relue ici, donc APRÈS toute la mesure du réseau : elle couvre la
    // navigation, la montée de l'écran et les 62 tables, les DIX appels de
    // fonction (03.09 : huit + les deux portes de Q15) et les quatre portes
    // Edge éprouvées depuis cette page.
    // Le refus est ainsi prouvé sur TOUT l'intervalle, et non à l'instant
    // d'une seule lecture — c'est ce qui rend la sonde plus sévère
    // qu'avant son plafond, et pas seulement plus patiente.
    const veille = await page.evaluate(() => window.__veilleNetzwerk || null);
    o.mesure("veille_echantillons", veille ? veille.echantillons : null);
    o.mesure("veille_montants_max", veille ? veille.montantsMax : null);
    o.ok(!!veille && veille.echantillons > 0,
      `l'ecran racine a bien ete veille en continu depuis sa creation (echantillons: ${veille ? veille.echantillons : "aucun"})`);
    o.ok(!!veille && veille.montantsMax === 0 && veille.motDeLaPaieVu === null,
      "a AUCUN instant, sans session, un montant en euros ou un mot de la paie n'a paru a l'ecran racine"
      + ` (montants max vus: ${veille ? veille.montantsMax : "?"},`
      + ` mots de la paie: ${veille ? (veille.motDeLaPaieVu || "jamais") : "?"})`);
  },
};
