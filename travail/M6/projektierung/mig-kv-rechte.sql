-- =============================================================================
-- 20261116100000 · PROJEKTIERUNG (16.11.2026) — LES CLÉS KV DU MODULE REÇOIVENT
-- LEUR DROIT SERVEUR : lecture ET écriture aux profils qui écrivent le
-- Wochenplan (schreiben.plan), rien pour les autres. RIEN N'EST ALLUMÉ.
-- =============================================================================
-- SOURCE : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 10 quater (la
--  fiche des clés) et 11 (« le droit serveur du stockage » : reste à poser).
--  Le magasin : src/modules/projektierung/repository.js.
--
-- CONSTAT (lu dans les migrations, mesuré par les bancs cités en bas) :
--  les trois noms du module ne figuraient dans AUCUNE matrice du serveur.
--    state:projektierung_index        la liste légère des dossiers
--    state:projektierung_regelwerk    les réglages de la maison (Rechenregeln)
--    projektierung:dossier:<id>       un dossier par clé (la famille)
--  · ÉCRITURE : fermée à TOUS les profils Dispo, master compris. Sous
--    schreiben_scharf (S1, 20261103180290), app_state_dispo_schreib_urteil
--    répond « clé sans ligne → false » : personne ne pouvait ranger un dossier.
--  · LECTURE : ouverte à TOUS les profils Dispo par le « true » final
--    d'app_state_lesbar. Un dossier porte le plan lu d'un Sicherungsplan et les
--    noms du Planer et du Planprüfer : il n'a pas à se lire hors du module.
--
-- LE DROIT POSÉ, et pourquoi celui-là.
--  Le module s'ouvre aux profils qui écrivent le Wochenplan (schalter.js :
--  darfSchreiben("plan") ; roles.js : DISPO_PLAN_SCHREIBT = master, chefin,
--  einsatzleiter, et la surcharge des Stammdaten). Au serveur, ce domaine est le
--  droit NOMMÉ schreiben.plan (W4, 20261028030000 : standard master, chefin,
--  einsatzleiter ; la surcharge y est traduite). PAS plan.write : ce droit-là
--  est aussi donné à teamleiter, materialwirtschaft, kraftstoff, fuhrpark et
--  ln_manager pour passer la RLS du planning colonne par colonne
--  (20260718990000, constat de 20261111111950) ; il ouvrirait le module à cinq
--  profils qui ne le voient pas.
--
--  ① app_state_schreibmatrix (clé exacte → domaine ; app_state_matrix_urteil) :
--       state:projektierung_index      → plan
--       state:projektierung_regelwerk  → plan
--     C'est la matrice DÉRIVÉE DU CODE : le magasin déclare
--     seriellesRepository(…, { wache: torWache("plan") }) pour ses cinq portes,
--     et le banc bugs947/l15/josan-v2-001 ⑥ recalcule ces deux lignes depuis le
--     dépôt (il était rouge sans elles).
--     LES RÉGLAGES DE LA MAISON S'ÉCRIVENT DONC COMME L'INDEX, par le domaine
--     plan — et pas par master et chefin seuls. La maison sait faire cette
--     distinction (domaine leitlinien, 20261113432570), mais elle se fait
--     toujours par un DOMAINE NOMMÉ que la porte du client juge d'abord ; le
--     serveur ne refuse jamais plus que la porte. Aujourd'hui la porte des
--     réglages est « plan » : la resserrer ici ferait échouer à l'écran un
--     Einsatzleiter que l'écran autorise. Le resserrement commence au client
--     (un domaine propre sur regelwerkSpeichern / regelwerkZuruecksetzen), puis
--     une migration le suit.
--  ② app_state_schreibmatrix_ergaenzung (famille « préfixe* » → droits ;
--     app_state_dispo_schreib_urteil, S1) :
--       projektierung:dossier:*        → schreiben.plan
--     La schreibmatrix ne connaît que des clés exactes ; une famille dont les
--     membres naissent en cours de route s'inscrit ici, comme chat:konv:* et
--     file:*.
--  ③ app_state_lesematrix (clé exacte, sinon la famille la plus longue ;
--     app_state_lese_urteil), trois lignes ARMÉES, permission schreiben.plan :
--       state:projektierung_index, state:projektierung_regelwerk,
--       projektierung:dossier:*
--     Qui écrit doit lire (le client relit la ligne avant son écriture), et
--     personne d'autre ne lit.
--  LE MITARBEITER : aucune ligne dans app_state_ma_leseliste, aucune part
--  (eigen_spec), aucune règle d'écriture : sa session ne lit ni n'écrit ces
--  clés (app_state_ma_lesen_urteil → false ; sans S1, la lesematrix le refuse
--  de la même façon, il ne porte pas schreiben.plan).
--  LE MONDE DE DÉMONSTRATION : app_state_grundschluessel retire « demo: » ;
--  les mêmes lignes jugent demo:state:projektierung_* et
--  demo:projektierung:dossier:*.
--  AUS-06 (app_state_lese_rest) : aucune ligne à poser. Une ligne ARMÉE de la
--  lesematrix répond avant le reste (coalesce d'app_state_lesbar) : AUS = EIN.
--
-- LA SORTIE D'USINE (src/modules/demo/global.js, KOMPLETT_LEEREN) vide
--  désormais state:projektierung_index et, par lui, chaque dossier
--  projektierung:dossier:<id> : ce sont des SAISIES. Les réglages de la maison
--  (state:projektierung_regelwerk) sont du PARAMÉTRAGE et RESTENT, comme toutes
--  les règles de la maison. Le garde-fou des deux étages (wache2 ④) exige que
--  toute clé vidée soit nommée par une migration : elle l'est ici. Les tables
--  du domaine ne sont pas créées par ce fichier (SQL préparé, hors migrations :
--  docs/projektierung/sql-vorbereitet/) ; le jour où elles le seront, celle des
--  dossiers sera « betrieb », clé d'origine state:projektierung_index, et celle
--  des réglages « referenz ».
--
-- INTERRUPTEUR : AUCUN N'EST TOUCHÉ. Ce fichier n'écrit pas dans app_config.
--  La clé projektierung:modul reste ABSENTE de la carte de lecture : le module
--  reste éteint. Poser ce fichier n'ouvre aucun écran ; il rend seulement le
--  stockage lisible et inscriptible, par les bons profils, le jour où
--  l'interrupteur sera allumé — staging d'abord, puis la production par le
--  propriétaire, lui seul.
--
-- CE QUE CE FICHIER NE FAIT PAS : aucune table, aucune fonction, aucune
--  policy, aucun droit nouveau au catalogue, aucune ligne de role_permissions,
--  aucune donnée d'app_state, aucun DELETE.
-- IDEMPOTENT : « on conflict » partout ; une base sans les tables des matrices
--  (bancs qui s'arrêtent avant elles) ne lève pas — NOTICE, rien d'autre.
-- ORDRE : après 20261016090000 (schreibmatrix), 20261016091000 (lesematrix),
--  20261027040010 (familles en lecture), 20261028030000 (schreiben.plan),
--  20261103180000 (Ergänzung). À poser AVANT d'allumer projektierung:modul.
-- ROLLBACK (aucun DELETE n'est nécessaire : éteindre le module suffit, les
--  lignes restent inertes). Pour rouvrir la lecture comme avant :
--   update public.app_state_lesematrix set scharf = false
--    where grundschluessel in ('state:projektierung_index', 'state:projektierung_regelwerk', 'projektierung:dossier:*');
-- Bancs : src/modules/projektierung/__tests__/droit-serveur-pglite.test.js
--  (les 15 profils Dispo et un Mitarbeiter, avec et sans ce fichier) ;
--  src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js ⑥ ;
--  src/modules/demo/__tests__/wache2-der-katalog-ist-die-kopie-der-doktrin.test.js ④.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_schreibmatrix') is null then
    raise notice '20261116100000 : app_state_schreibmatrix absente (monde sans la matrice) — rien';
  else
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
      ('state:projektierung_index',     'plan'),
      ('state:projektierung_regelwerk', 'plan')
    on conflict do nothing;
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is null then
    raise notice '20261116100000 : app_state_schreibmatrix_ergaenzung absente (monde sans S1) — rien';
  else
    insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values
      ('projektierung:dossier:*', 'schreiben.plan',
       'Projektierung 16.11.2026 (20261116100000) : un dossier par clé. Écrit par les profils qui écrivent le Wochenplan (porte plan du magasin) ; personne d''autre.')
    on conflict (muster) do update set recht = excluded.recht, notiz = excluded.notiz;
  end if;
end
$do$;

-- ③ ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_lesematrix') is null then
    raise notice '20261116100000 : app_state_lesematrix absente (monde sans la matrice de lecture) — rien';
  else
    insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
      ('state:projektierung_index', 'schreiben.plan', true,
       'Projektierung 16.11.2026 (20261116100000) : la liste des dossiers. Lue par les profils qui voient le module (ceux qui écrivent le Wochenplan) ; qui écrit doit lire.'),
      ('state:projektierung_regelwerk', 'schreiben.plan', true,
       'Projektierung 16.11.2026 (20261116100000) : les réglages de la maison. Lus par les profils qui voient le module ; écrits par le même domaine plan (la porte du magasin).'),
      ('projektierung:dossier:*', 'schreiben.plan', true,
       'Projektierung 16.11.2026 (20261116100000) : un dossier par clé (plan lu, saisies, contrôle). Lu par les profils qui voient le module ; jamais par les autres.')
    on conflict (grundschluessel) do update
      set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
  end if;
end
$do$;

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : là où les matrices existent, les
--  six lignes y sont, et les trois lignes de lecture sont armées.
-- ---------------------------------------------------------------------------
do $do$
declare
  n int;
begin
  if to_regclass('public.app_state_schreibmatrix') is not null then
    select count(*) into n from public.app_state_schreibmatrix
     where bereich = 'plan'
       and grundschluessel in ('state:projektierung_index', 'state:projektierung_regelwerk');
    if n <> 2 then
      raise exception '20261116100000 : la matrice d''écriture devait porter les deux clés fixes de la Projektierung, % ligne(s)', n;
    end if;
  end if;
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is not null then
    select count(*) into n from public.app_state_schreibmatrix_ergaenzung
     where muster = 'projektierung:dossier:*' and recht = 'schreiben.plan';
    if n <> 1 then
      raise exception '20261116100000 : la famille des dossiers devait recevoir sa ligne d''écriture, % ligne(s)', n;
    end if;
  end if;
  if to_regclass('public.app_state_lesematrix') is not null then
    select count(*) into n from public.app_state_lesematrix
     where scharf and permission = 'schreiben.plan'
       and grundschluessel in ('state:projektierung_index', 'state:projektierung_regelwerk', 'projektierung:dossier:*');
    if n <> 3 then
      raise exception '20261116100000 : les trois lignes de lecture de la Projektierung devaient être armées, % ligne(s)', n;
    end if;
  end if;
end
$do$;
