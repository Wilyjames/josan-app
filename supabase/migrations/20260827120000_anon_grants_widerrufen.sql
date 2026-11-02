-- ============================================================================
--  n°366 — LES BRETELLES N'EXISTAIENT QUE SUR UNE TABLE SUR SOIXANTE-TROIS.
--
--  CE QUE LE DÉPÔT DISAIT DÉJÀ, deux fois, en toutes lettres :
--    20260717000005_rls.sql, §5      : « anon : aucun accès aux tables v2. »
--    20260718400000_p5_….sql, §14    : « (la RLS fait autorité ; anon : aucun
--                                        accès). »
--  Et ces deux migrations tiennent parole dans ce qu'elles ÉCRIVENT : leurs
--  `grant … to authenticated` ne nomment jamais `anon`. Le trou n'est pas là.
--  Il est dans ce qu'elles ne DÉFONT pas : Supabase pose sur le schéma public
--  des GRANT par défaut qui donnent à `anon` select/insert/update/delete sur
--  toute table qui y naît. Ne pas les accorder ne les retire pas.
--
--  UNE SEULE MIGRATION L'AVAIT VU — 20260807000000_app_state_rls.sql :
--    « Ceinture et bretelles : retirer à `anon` les droits de table hérités
--      des GRANT par défaut. Même sans RLS, anon ne pourrait alors rien
--      demander. »
--    revoke select, insert, update, delete on public.app_state from anon;
--  Elle a eu exactement raison, et pour une table.
--
--  CE QUI A ÉTÉ MESURÉ LE 27.08, EN PRODUCTION, SANS AUCUN IDENTIFIANT
--  (sonde `netzwerk-ohne-sitzung`, registre K-0009) :
--    · app_state  → HTTP 401, code 42501, en lecture comme en écriture.
--    · les 61 autres tables → HTTP 200 en lecture.
--    · PATCH et DELETE sur mitarbeiter, schichten, zuweisungen,
--      leistungsnachweise, tankbelege, kraftstoff_transaktionen, ma_konten,
--      ma_konto_bewegungen, urlaub_konto, profiles → HTTP 204.
--      204 n'est pas un refus : c'est « exécuté, zéro ligne touchée ». Le
--      filtre de la sonde ne pouvait désigner aucune ligne réelle — mais le
--      verbe, lui, est passé. Le privilège est bien là.
--
--  CE QU'UN SECOND TICK DU 27.08 A AJOUTÉ, ET QUI CHANGE L'ANATOMIE DU
--  DÉFAUT SANS CHANGER UNE LIGNE DE CE FICHIER. Le premier tick avait laissé
--  l'INSERT de côté, faute de pouvoir le rendre inoffensif. Il a été joué
--  depuis, au corps VIDE, sur les dix tables de la matière du Lohn qui
--  portent une colonne `not null` sans `default` — la ligne ne peut alors
--  pas naître, elle meurt sur la contrainte, et la contrainte est vérifiée
--  APRÈS le privilège et APRÈS la RLS. Aucune ligne n'est née (assertion).
--  Ce que Postgres a répondu, en nommant lui-même la serrure qui a tenu :
--    · app_state → « permission denied for table » : le GRANT. Comme prévu.
--    · les NEUF autres (mitarbeiter, schichten, zuweisungen, tankbelege,
--      kraftstoff_transaktionen, ma_konten, ma_konto_bewegungen,
--      urlaub_konto, profiles) → « new row violates row-level security
--      policy » : le GRANT s'est OUVERT, et c'est la RLS qui a arrêté la
--      ligne.
--  Deux conséquences, et il faut les tenir ensemble. La première aggrave :
--  `anon` détient les QUATRE verbes, INSERT compris, pas seulement les trois
--  qu'un filtre pouvait rendre muets. La seconde rassure, et c'est la
--  réponse à la réserve que le premier tick avait nommée sans pouvoir la
--  trancher (« zéro ligne ne distingue pas la policy du vide ») : la RLS est
--  VIVANTE en production, prise en flagrant délit de refus, et elle tient
--  seule. En lecture, même réponse par un autre chemin : `profiles` annonce
--  une ligne au planificateur (`count=planned`, que la RLS ne filtre pas) et
--  n'en rend aucune. Elle est pleine et muette — donc barrée, pas vide.
--
--  CE QUE CETTE MIGRATION NE CHANGE PAS, ET C'EST VOULU : aucune donnée ne
--  sortait. Les 61 tables rendent zéro ligne à `anon`. Cette migration ne
--  répare donc pas une fuite — elle rétablit la SECONDE serrure que le projet
--  s'était donnée pour doctrine, là où il n'y en avait plus qu'une. Le jour où
--  une policy s'écrit `using (true)`, ou bien le jour où une table naît sans
--  que `enable row level security` la suive, c'est cette serrure-ci qui tient.
--
--  EFFET DE BORD ATTENDU : aucun. Un appelant anonyme qui recevait `[]`
--  recevra désormais 401. Rien dans l'app ne lit une table avant la connexion
--  (mesuré : les 61 rendaient déjà zéro ligne — un chemin qui en dépendrait
--  serait déjà cassé aujourd'hui).
--
--  À APPLIQUER PAR WILFRID au tableau de bord : le moteur écrit les
--  migrations, il ne les applique pas.
-- ============================================================================

-- 1) Retirer à `anon` tout privilège de table hérité, sur TOUT le schéma
--    public. `all tables in schema` couvre les 63 tables d'un geste, et les
--    vues qui les accompagnent.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- 2) `usage` sur le schéma reste : sans lui, PostgREST ne peut même plus
--    rendre un refus propre, et l'écran de connexion (qui ne lit aucune
--    table) doit continuer de parler à /auth et à /rest.
grant usage on schema public to anon;

-- 3) LE PIÈGE QUI A CRÉÉ CE DÉFAUT : les GRANT par défaut. Sans cette
--    clause, la PROCHAINE table créée dans public rendrait à `anon` tous les
--    droits que l'étape 1 vient de retirer — et le trou se rouvrirait tout
--    seul, en silence, sans que personne ait rien écrit de faux. C'est la
--    seule ligne de ce fichier qui protège l'AVENIR.
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;

-- 4) Les fonctions : `anon` peut aujourd'hui exécuter les RPC du schéma
--    (mesuré : `eigene_mitarbeiter_id` répond 200/null à un anonyme). Elle ne
--    livre rien — elle lit `auth.uid()`, qui est nul sans session — mais le
--    droit d'exécuter n'a aucune raison d'exister. Les fonctions dont le
--    projet dépend avant connexion (le hook de jeton) sont déjà révoquées
--    nommément par leurs propres migrations.
--    RÉSERVE HONNÊTE : c'est la seule clause de ce fichier dont l'effet n'a
--    pas pu être mesuré du dehors. Les quatre autres ne font que retirer un
--    droit dont on a MESURÉ qu'il ne servait à personne (zéro ligne rendue).
--    Celle-ci retire un droit d'exécution dont on n'a éprouvé qu'UNE fonction
--    sur toutes. Si une application refusait de démarrer après coup, c'est
--    cette ligne qu'il faut retirer en premier, et elle seule.
revoke execute on all functions in schema public from anon;
alter default privileges in schema public revoke execute on functions from anon;

-- 5) Ceinture, comme au 07.08 : `authenticated` garde ses privilèges larges,
--    c'est la RLS qui fait autorité pour lui. Cette migration ne le touche
--    pas — elle ne parle que de `anon`.
