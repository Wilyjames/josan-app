-- ============================================================
--  LES OUTILS DE MIGRATION N'APPARTIENNENT PAS AUX UTILISATEURS.
--  Wortlaut n°215 (12.09.2026). Défaut ouvert et refermé le même jour.
--
--  CE QUE J'AI OUVERT CE MATIN. Les douze migrations du 12.09 posent trente
--  fonctions de service : le moteur des reprises (`uebernahme_*`) et trois
--  aides de lecture du magasin (`kv_json`, `kv_mitarbeiter_id`,
--  `kv_baustelle_id`). Toutes sont `security definer`, c'est-à-dire qu'elles
--  s'exécutent sous le propriétaire de la base et traversent la sécurité au
--  niveau des lignes sans la voir. C'est nécessaire : une reprise doit écrire
--  dans des tables que personne n'a le droit d'écrire.
--  Mais PostgreSQL accorde l'exécution d'une fonction à PUBLIC par défaut, et
--  PostgREST expose toute fonction du schéma `public` en appel distant. Les
--  trente se sont donc retrouvées appelables par n'importe quel compte
--  connecté, et trois d'entre elles par un visiteur non connecté.
--
--  CE QUE CELA PERMETTAIT, mesuré sur la base de test :
--   · `kv_json('state:lohnsaetze')` rend les taux horaires de toute la maison.
--     `kv_json('state:personalakte')` rend le dossier du personnel entier.
--     Cette seule fonction annule le verrou du magasin : elle lit N'IMPORTE
--     QUELLE clef, sans regarder un seul droit. Le matin même, une migration
--     avait refermé le contournement par le préfixe de démonstration ; celle-ci
--     ouvrait une porte bien plus large, à côté.
--   · `uebernahme_zuruecknehmen()` EFFACE dans onze tables. Un salarié connecté
--     pouvait vider les conversations, les messages, les notifications et leurs
--     quittances d'un seul appel.
--   · `uebernahme_kontrolle()` était exécutable par PUBLIC, donc sans compte :
--     elle rend les volumes de dix familles de clefs et de douze tables, et
--     l'état de la migration. Ce n'est pas nominatif, c'est un plan des lieux.
--
--  POURQUOI PERSONNE NE L'AURAIT VU. Les deux cent vingt-cinq tables ont toutes
--  leur sécurité, deux cent dix-neuf ont une politique, les tables sensibles
--  sont nommément gardées. Le travail structurel est bon, et c'est justement ce
--  qui rassure : on vérifie les tables, on conclut que la maison est fermée, et
--  l'on ne compte pas les fonctions comme un droit. Elles en sont un — le
--  troisième étage, celui qui ne se voit pas dans une politique.
--
--  LE REMÈDE. L'exécution est retirée à PUBLIC, à `anon` et à `authenticated`
--  sur les trente. Seul `service_role` la garde, c'est-à-dire la console et
--  l'applicateur de migrations : les seuls qui doivent déverser ou reprendre.
--  Rien de ce que l'app fait aujourd'hui n'en dépend : aucun fichier de `src/`
--  ne nomme une seule de ces fonctions, vérifié avant d'écrire ces lignes.
--
--  LA RÈGLE QUI EN SORT, et qui vaut pour toute migration à venir : une
--  fonction `security definer` se REFUSE par défaut et s'accorde ensuite, nom
--  par nom. L'inverse est ce que fait PostgreSQL tout seul, et c'est ouvert.
-- ============================================================

do $$
declare f record; n int := 0;
begin
  for f in
    select p.oid::regprocedure::text as sig
      from pg_proc p
      join pg_namespace s on s.oid = p.pronamespace
     where s.nspname = 'public'
       and p.prosecdef
       and (p.proname like 'uebernahme\_%' or p.proname like 'kv\_%')
  loop
    execute format('revoke all on function %s from public', f.sig);
    execute format('revoke all on function %s from anon', f.sig);
    execute format('revoke all on function %s from authenticated', f.sig);
    execute format('grant execute on function %s to service_role', f.sig);
    n := n + 1;
  end loop;
  raise notice 'fonctions de service refermees : %', n;
end $$;

-- ---------------------------------------------------------------------------
--  ET LA PORTE QUI RESTERA FERMÉE POUR CELLES QUI VIENDRONT.
--  PostgreSQL accorde l'exécution à PUBLIC sur toute fonction nouvelle. Ce
--  reglage retire ce cadeau pour les fonctions creees ENSUITE par le
--  proprietaire dans ce schema : une migration future qui oublie son `revoke`
--  ne rouvrira pas la porte toute seule.
-- ---------------------------------------------------------------------------
alter default privileges in schema public revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon;
alter default privileges in schema public revoke execute on functions from authenticated;

-- ---------------------------------------------------------------------------
--  ET LA CEINTURE DU MATIN, QUI AVAIT ETE DEFAITE EN COURS DE JOURNEE.
--
--  La migration 20260912070000 avait revoque les droits d'`authenticated` sur
--  les propositions de note et sur la deposition ecrite du salarie, et pose la
--  securite au niveau des lignes sur les deux. Mesure de fin de journee : la
--  securite tient toujours, mais les droits etaient REVENUS
--  (DELETE, INSERT, SELECT, UPDATE). Une des douze migrations du jour les a
--  reaccordes, directement ou par le reglage par defaut du schema, qui accorde
--  tout a `anon` et `authenticated` sur chaque table neuve.
--
--  POURQUOI ON REPOSE LA CEINTURE ALORS QUE LES BRETELLES TIENNENT. Parce que
--  la securite au niveau des lignes et les droits SQL ne protegent pas de la
--  meme chose. Une politique se desactive d'un ALTER TABLE, un droit non pas.
--  Et surtout : le jour ou quelqu'un desactivera la securite pour deboguer,
--  les droits seront tout ce qui reste. C'est exactement le raisonnement de la
--  migration du matin, et il vaut toujours.
--
--  LA LECON, pour toute migration a venir : un droit revoque ne reste pas
--  revoque tout seul. Le reglage par defaut du schema le rend a chaque table
--  creee, et une boucle de `grant` sur une liste de tables peut le rendre sans
--  que personne n'y pense. Il se REMESURE apres chaque migration.
-- ---------------------------------------------------------------------------
revoke all on public.ma_noten_vorschlaege   from authenticated, anon;
revoke all on public.stellungnahme_antworten from authenticated, anon;
