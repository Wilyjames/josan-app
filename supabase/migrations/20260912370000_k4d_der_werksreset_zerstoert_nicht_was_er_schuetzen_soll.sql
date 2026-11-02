-- ============================================================
--  LA SORTIE D'USINE NE DÉTRUIT PLUS CE QU'ELLE DOIT PROTÉGER.
--  Wortlaut 41 bis : « sans toucher les bases de données de chaque Abteilung ;
--  Mitarbeiter, fonctions etc.. tu ne supprimeras pas les invitations et les
--  personnes connectées ».
--  12.09.2026. Défaut posé et corrigé dans l'heure, avant tout usage.
--
--  CE QUE J'AVAIS ÉCRIT, ET CE QUE CELA AURAIT FAIT. La première version vidait
--  les tables de saisie par « truncate ... cascade ». Le mot `cascade` ne veut
--  pas dire « suis les règles de suppression » : il veut dire « vide AUSSI
--  toute table qui pointe vers celles-ci », sans regarder leur classe.
--  Mesuré sur la base de test : vingt-cinq tables pointent vers la table des
--  fichiers, et parmi elles
--      · `sicherungen`       — TOUTES LES SAUVEGARDES,
--      · `profiles`          — LES COMPTES,
--      · `ma_dokumente` et `personalakte_dokumente` — LES PAPIERS DU PERSONNEL,
--      · `presence`          — les absences.
--  Autrement dit, la sortie d'usine aurait emporté les comptes, les papiers et
--  jusqu'à la photographie qu'elle venait de prendre pour pouvoir revenir. Le
--  geste qui promet d'être réversible se serait rendu irréversible, et il
--  aurait fait très exactement ce que la clause 41 bis interdit.
--
--  POURQUOI CE PIÈGE EST SI FACILE. Le serveur REFUSE un « truncate » simple
--  dès qu'une table extérieure pointe vers l'ensemble, et le message d'erreur
--  SUGGÈRE d'ajouter `cascade`. On suit la suggestion, l'erreur disparaît, et
--  l'on croit avoir résolu le problème. On vient de le multiplier.
--
--  CE QUE FAIT CETTE VERSION.
--   ① Elle SUPPRIME au lieu de VIDER. Une suppression respecte les règles
--     posées sur chaque lien : elle met à nul là où c'est prévu, elle entraîne
--     là où c'est prévu, et elle REFUSE là où une table survivante tient encore
--     la ligne. Ce refus est une protection, pas une gêne.
--   ② Elle passe et repasse tant qu'elle progresse. L'ordre exact des
--     dépendances n'a pas à être écrit : on supprime ce qu'on peut, on
--     recommence, et l'on s'arrête quand un tour entier n'a plus rien pu
--     supprimer. Un ordre écrit à la main serait faux à la prochaine migration.
--   ③ Elle DIT ce qui reste. Une ligne qui survit parce qu'un paramètre la
--     tient encore n'est pas un échec, c'est la clause 41 bis qui s'applique.
--     Mais elle doit être NOMMÉE, sinon le compte rendu ment par omission.
-- ============================================================

create or replace function public.werksreset_tabellen(
  p_wer text, p_grund text, p_trocken boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  vorher jsonb; nachher jsonb; fehlend text[];
  k record; n int; runde int := 0; fortschritt boolean := true;
  n_tot bigint := 0; geblieben jsonb := '{}'::jsonb;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keinen Werksreset ausloesen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;

  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k2 where k2.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'Werksreset verweigert, nicht klassierte Tabellen: %',
      array_to_string(fehlend, ', ') using errcode = '23514';
  end if;

  vorher := public.betriebsdaten_zaehlen();
  if p_trocken then
    return jsonb_build_object('simulation', true, 'vorher', vorher);
  end if;

  -- ① et ② : on supprime, on recommence tant qu'on progresse, et jamais
  --    « cascade ». Cinq tours suffisent largement à la profondeur actuelle ;
  --    la borne existe pour qu'une boucle ne tourne jamais sans fin.
  while fortschritt and runde < 8 loop
    fortschritt := false;
    runde := runde + 1;
    for k in
      select kl.tabelle from public.tabellen_klassen kl
       where kl.klasse = 'betrieb'
         and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                      where ns.nspname = 'public' and c.relname = kl.tabelle
                        and c.relkind in ('r', 'p') and not c.relispartition)
       order by kl.ordnung desc, kl.tabelle
    loop
      begin
        execute format('delete from public.%I', k.tabelle);
        get diagnostics n = row_count;
        if n > 0 then n_tot := n_tot + n; fortschritt := true; end if;
      exception when foreign_key_violation then
        -- Une table survivante tient encore ces lignes. C'est la clause 41 bis
        -- qui s'applique, pas une panne : on passe, et le tour suivant
        -- réessaiera une fois ses enfants partis.
        null;
      end;
    end loop;
  end loop;

  -- ③ CE QUI RESTE SE NOMME. Une ligne qui survit parce qu'un paramètre la
  --    tient encore est légitime ; la taire ferait mentir le compte rendu.
  for k in
    select kl.tabelle from public.tabellen_klassen kl
     where kl.klasse = 'betrieb'
       and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                    where ns.nspname = 'public' and c.relname = kl.tabelle
                      and c.relkind in ('r', 'p') and not c.relispartition)
     order by kl.tabelle
  loop
    execute format('select count(*)::int from public.%I', k.tabelle) into n;
    if n > 0 then geblieben := geblieben || jsonb_build_object(k.tabelle, n); end if;
  end loop;

  -- ④ LES MIXTES : le paramétrage reste, l'activité part. Le DROIT à congé se
  --    paramètre et reste ; ce qui a été CONSOMMÉ pendant la recette part,
  --    sinon chaque salarié resterait amputé de jours qu'il n'a jamais pris.
  update public.urlaub_konto
     set verbraucht = 0, basis_genommen = 0, geaendert_am = now(),
         geaendert_von = coalesce(nullif(btrim(p_wer), ''), 'Werksreset');

  nachher := public.betriebsdaten_zaehlen();

  perform public.reset_protokoll_schreiben(
    p_wer        => coalesce(nullif(btrim(p_wer), ''), 'Werksreset'),
    p_grund      => p_grund,
    p_bereiche   => (select count(*)::int from public.tabellen_klassen where klasse = 'betrieb'),
    p_source_key => 'werksreset_tabellen:' || to_char(now(), 'YYYYMMDDHH24MISS'));

  return jsonb_build_object('simulation', false, 'vorher', vorher, 'nachher', nachher,
                            'geloescht', n_tot, 'runden', runde, 'geblieben', geblieben);
end $$;

revoke all on function public.werksreset_tabellen(text, text, boolean) from public, anon;
grant execute on function public.werksreset_tabellen(text, text, boolean) to authenticated, service_role;

comment on function public.werksreset_tabellen(text, text, boolean) is
  'Ce qui se parametre reste, ce qui se saisit part. SUPPRIME et ne VIDE jamais en cascade : un truncate cascade aurait emporte les comptes, les papiers du personnel et toutes les sauvegardes, ce que la clause 41 bis interdit. Nomme ce qui reste.';
