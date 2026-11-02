-- ============================================================
--  LA SORTIE D'USINE ATTEINT ENFIN LE SECOND ÉTAGE.
--  Wortlaut 41 : « l'app doit être comme sortie d'usine.. tout ce que j'ai mis
--  fictivement pour tester doit etre geloscht », et 41 bis : « sans toucher les
--  bases de données de chaque Abteilung ». Les deux phrases sont ici, et ce sont
--  exactement les deux que la liste du magasin applique depuis un an.
--
--  CE QUI ÉTAIT FAUX. La sortie d'usine vidait des clefs et croyait avoir vidé
--  la maison. Depuis ce matin ce ne sont plus la même chose. Mesuré : mille cinq
--  lignes de saisie restaient debout dans les tables, intactes, ligne par ligne.
--  Un patron cliquait, lisait un message de réussite, voyait tous ses écrans
--  vides parce que l'app lit encore le magasin, et croyait l'entreprise neuve.
--  Le jour de la bascule, elle se serait découverte déjà pleine : des vacations
--  qu'elle n'a pas planifiées, des avenants qu'elle n'a pas signés, des
--  logements facturés, des justificatifs déjà déposés. Et rien n'aurait plus
--  distingué la ligne de test de la ligne vraie.
--
--  TROIS FAUTES ONT ÉTÉ CORRIGÉES DANS LE PREMIER JET DE CE FICHIER, et chacune
--  vaut d'être dite, parce qu'aucune ne se serait vue avant le premier vrai clic.
--   ① LE PIÈGE DU NAVIGATEUR. Le premier jet refusait la fonction à
--     `authenticated` et ne l'ouvrait qu'au rôle de service. Or la sortie
--     d'usine part de l'écran de diagnostic, donc d'une session dans un
--     navigateur : le geste aurait échoué au milieu, après avoir vidé le
--     magasin. C'est la troisième fois le même jour que ce piège se présente.
--     Le patron de la maison est autre : la fonction est OUVERTE et REFUSE
--     elle-même qui ne porte pas `config.write`.
--   ② LE VIDAGE SANS `cascade`. Les tables de saisie sont référencées par des
--     tables de référence qui, elles, survivent. Un `truncate` qui ne dit pas
--     `cascade` échoue sur la première clef étrangère venue, et l'ordre écrit à
--     la main deviendrait faux à la prochaine migration.
--   ③ DEUX COLONNES QUI N'EXISTENT PAS. Le premier jet remettait à zéro
--     `genommen` et `gebuchte_antraege` du compte de congés. Ces colonnes sont
--     celles du MAGASIN ; la table, elle, porte `verbraucht` et
--     `basis_genommen`. Recopier les noms d'un étage à l'autre est la faute la
--     plus facile à commettre et la plus difficile à voir.
--
--  LA RÈGLE QUI GOUVERNE TOUT LE RESTE : pas de défaut. Une table que la maison
--  ne sait pas classer fait REFUSER le geste, et le refus la nomme. C'est le
--  seul moyen qu'une migration future ne creuse pas un second trou en silence.
-- ============================================================

create or replace function public.werksreset_tabellen(
  p_wer text, p_grund text, p_trocken boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare liste text; vorher jsonb; nachher jsonb; fehlend text[];
begin
  -- ① LE DROIT. Ouverte au navigateur, refusée à qui n'a pas le droit : c'est
  --    le patron de `sicherung_ablegen`, et le seul qui marche depuis un écran.
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keinen Werksreset ausloesen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;

  -- ② PAS DE DÉFAUT. Une table sans classe arrête le geste et se fait nommer.
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'Werksreset verweigert, nicht klassierte Tabellen: %',
      array_to_string(fehlend, ', ') using errcode = '23514';
  end if;

  vorher := public.betriebsdaten_zaehlen();
  if p_trocken then
    return jsonb_build_object('simulation', true, 'vorher', vorher);
  end if;

  -- ③ LA SAISIE PART, d'un seul énoncé : une sortie d'usine à moitié faite
  --    serait pire que pas de sortie d'usine du tout. `cascade` parce que les
  --    tables de référence gardent des liens vers celles-ci.
  select string_agg(format('public.%I', k.tabelle), ', ' order by k.tabelle) into liste
    from public.tabellen_klassen k
   where k.klasse = 'betrieb'
     and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                  where ns.nspname = 'public' and c.relname = k.tabelle
                    and c.relkind in ('r', 'p') and not c.relispartition);
  if liste is not null then
    execute 'truncate table ' || liste || ' restart identity cascade';
  end if;

  -- ④ LES MIXTES : le paramétrage reste, l'activité part. Miroir exact de ce
  --    que fait le magasin. Le DROIT à congé se paramètre et reste (anspruch,
  --    uebertrag, korrektur_tage, et leurs bases) ; ce qui a été CONSOMMÉ
  --    pendant la recette part, sinon chaque salarié resterait amputé de jours
  --    qu'il n'a jamais pris, sans qu'aucune demande ne puisse plus expliquer
  --    le chiffre — les demandes, elles, viennent de partir.
  update public.urlaub_konto
     set verbraucht = 0, basis_genommen = 0, geaendert_am = now(),
         geaendert_von = coalesce(nullif(btrim(p_wer), ''), 'Werksreset');

  nachher := public.betriebsdaten_zaehlen();

  -- ⑤ LA TRACE DE L'ACTE SURVIT À L'ACTE. Sans elle, l'écran d'audit reste
  --    vide et plus personne ne peut dire qui a effacé quoi, ni pourquoi.
  perform public.reset_protokoll_schreiben(
    p_wer        => coalesce(nullif(btrim(p_wer), ''), 'Werksreset'),
    p_grund      => p_grund,
    p_bereiche   => (select count(*)::int from public.tabellen_klassen where klasse = 'betrieb'),
    p_source_key => 'werksreset_tabellen:' || to_char(now(), 'YYYYMMDDHH24MISS'));

  return jsonb_build_object('simulation', false, 'vorher', vorher, 'nachher', nachher);
end $$;

revoke all on function public.werksreset_tabellen(text, text, boolean) from public, anon;
grant execute on function public.werksreset_tabellen(text, text, boolean) to authenticated, service_role;

comment on function public.werksreset_tabellen(text, text, boolean) is
  'Ce qui se parametre reste, ce qui se saisit part, applique aux tables. Ouverte au navigateur, refusee a qui ne porte pas config.write. Refuse aussi si une seule table n''est pas classee, et le refus la nomme.';
