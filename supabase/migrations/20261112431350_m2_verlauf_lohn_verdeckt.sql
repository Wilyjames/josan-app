-- =============================================================================
-- 20261112431350 · M2 (lot verlauf-lohn-verdeckt) — numéro attribué par A.mig (17:19Z ; 431340 est à ketten-500).
-- DÉCISION DU PROPRIÉTAIRE (12.11, 16:5xZ ; élargissement aux autres rôles confirmé par M2 17:04Z) :
-- dans le Verlauf (event_log), les entrées de PAIE ne sont lisibles QUE par qui a
-- `lohn.betraege_lesen` (administrator, geschaeftsfuehrung, lohn). Tous les autres rôles gardent
-- le reste de l'historique. Ce qu'un salarié (session MA) voit de ses propres entrées ne change pas.
--
-- MESURÉ EN PROD (M2, lecture seule) : 3874 lignes où ref_text||tabelle contient « lohn », plus
-- ≈ 2760 événements de domaene « lohn » (typ lohn.*) ; lisibles en direct par TL et QM (policy
-- event_log_select, verlauf.select). L'app lit aussi le Verlauf par 4 RPC SECURITY DEFINER
-- (verlauf_seite, verlauf_zu_refs, verlauf_richtigstellungen, verlauf_nutzung) que la RLS ne couvre pas.
--
-- LA LIGNE « DE PAIE » (prédicat de M2, 17:04Z) :
--     ((ref_text || tabelle) ~* 'lohn'  OR  domaene ~* 'lohn'  OR  typ like 'lohn%'
--      OR tabelle = 'buero_konditionen')     -- le salaire fixe (Fixgehalt) : de la paie (M2, 17:36Z) ;
--                                             -- couvre le cas de G10 (20261111429910, jamais posée)
--   SAUF, nommés (faux positifs mesurés, aucun montant) :
--     · tabelle app_config, role_permissions, rechte_katalog, app_state_ma_schreibregel
--       (attrapées par un nom de clé ou de droit) ;
--     · domaene notifications (notification_gesendet / _geaendert : titre, type et destinataire
--       d'une cloche, sans montant ; « lohn » n'y vient que de l'id de la notification —
--       src/modules/notifications/repository.js, `spure`).
--   Le filtre payload::text ~* 'klaerung|stundensatz' n'est PAS dans le prédicat (faux positifs).
--
-- AUS = LES CORPS DE LA PROD, MOT POUR MOT. Cette migration ne greffe RIEN : elle pose des fonctions
-- neuves et appelle `verlauf_lohn_maske_anwenden()`, qui, l'interrupteur absent, ne change aucun
-- objet existant (ni policy, ni fonction). Avec l'interrupteur « an », le déployeur appelle
-- `select public.verlauf_lohn_maske_anwenden()` : elle pose
--   · une policy RESTRICTIVE `event_log_lohn` sur event_log et chacune de ses partitions
--     (event_log_select reste intacte) ;
--   · une ligne dans event_log_partition_anlegen, pour les partitions à venir ;
--   · une clause dans les 4 RPC, à chaque lecture « x.quelle_key = 'verlauf' ».
--   Rappelée interrupteur retiré, elle ôte EXACTEMENT ce qu'elle a posé (même texte) : les corps
--   et les policies redeviennent ceux d'avant, octet pour octet (banc ①/⑦).
-- COÛT : aucune fonction appelée par ligne. Le droit est lu UNE fois par requête
--   (`(select public.verlauf_lohn_frei())`, initplan) ; le prédicat est une expression en ligne.
-- Ne touche à rien de G10 (20261111429910, verlauf.lohn_maske_serveur) ni des masques n° 26 / H1-H5.
-- Aucun droit retiré (role_permissions intact), aucune donnée écrite, aucune migration réécrite.
--
-- RETOUR : update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from';
--          select public.verlauf_lohn_maske_anwenden();
--   (sans le second appel, la clause reste mais laisse tout passer : verlauf_lohn_frei() vaut vrai.)
-- Fiche : docs/schalter/verlauf-lohn-verdeckt.md. Banc : src/__tests__/m2-verlauf-lohn-1112/.
-- =============================================================================

-- ① l'interrupteur ---------------------------------------------------------------
create or replace function public.verlauf_lohn_maske_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf:lohn_verdeckt' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.verlauf_lohn_maske_an() from public, anon;
grant execute on function public.verlauf_lohn_maske_an() to authenticated, service_role;

-- ② qui lit la paie : interrupteur absent, lohn.betraege_lesen, ou une session MA (ses propres
--    lignes, inchangées). Appelée UNE fois par requête, jamais par ligne.
create or replace function public.verlauf_lohn_frei()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select not public.verlauf_lohn_maske_an()
      or public.app_state_lese_recht('lohn.betraege_lesen')
      or public.app_state_ma_sitzung()
$$;
revoke all on function public.verlauf_lohn_frei() from public, anon;
grant execute on function public.verlauf_lohn_frei() to authenticated, service_role;

-- ③ le prédicat, une seule source de texte : la condition « cette ligne est lisible » pour un alias
--    donné ('' = colonnes nues, pour la policy). La même chaîne sert à poser ET à retirer.
create or replace function public.verlauf_lohn_bedingung(p_alias text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select format(
    '((select public.verlauf_lohn_frei()) or not ('
    || '((coalesce(%1$sref_text, '''') || coalesce(%1$stabelle, '''')) ~* ''lohn'' or coalesce(%1$sdomaene, '''') ~* ''lohn'' or coalesce(%1$styp, '''') like ''lohn%%'' or coalesce(%1$stabelle, '''') = ''buero_konditionen'')'
    || ' and coalesce(%1$stabelle, '''') not in (''app_config'', ''role_permissions'', ''rechte_katalog'', ''app_state_ma_schreibregel'')'
    || ' and coalesce(%1$sdomaene, '''') <> ''notifications''))',
    case when coalesce(p_alias, '') = '' then '' else p_alias || '.' end)
$$;
revoke all on function public.verlauf_lohn_bedingung(text) from public, anon;
grant execute on function public.verlauf_lohn_bedingung(text) to authenticated, service_role;

-- Le même prédicat en fonction, pour le banc et les relevés (jamais dans une lecture).
create or replace function public.verlauf_lohn_zeile(p_typ text, p_domaene text, p_tabelle text, p_ref_text text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select ((coalesce(p_ref_text, '') || coalesce(p_tabelle, '')) ~* 'lohn' or coalesce(p_domaene, '') ~* 'lohn' or coalesce(p_typ, '') like 'lohn%'
          or coalesce(p_tabelle, '') = 'buero_konditionen')
     and coalesce(p_tabelle, '') not in ('app_config', 'role_permissions', 'rechte_katalog', 'app_state_ma_schreibregel')
     and coalesce(p_domaene, '') <> 'notifications'
$$;
revoke all on function public.verlauf_lohn_zeile(text, text, text, text) from public, anon;
grant execute on function public.verlauf_lohn_zeile(text, text, text, text) to authenticated, service_role;

-- ④ la policy d'une partition à venir (appelée par la ligne greffée dans event_log_partition_anlegen).
create or replace function public.verlauf_lohn_partition(p_name text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.verlauf_lohn_maske_an() and not exists (
       select 1 from pg_policies where schemaname = 'public' and tablename = p_name and policyname = 'event_log_lohn') then
    execute format('create policy event_log_lohn on public.%I as restrictive for select to authenticated using (%s)',
                   p_name, public.verlauf_lohn_bedingung(''));
  end if;
end
$$;
revoke all on function public.verlauf_lohn_partition(text) from public, anon, authenticated;
grant execute on function public.verlauf_lohn_partition(text) to service_role;

-- ⑤ poser / retirer, selon l'interrupteur. Idempotente. Rend ce qu'elle a changé.
create or replace function public.verlauf_lohn_maske_anwenden()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_an     boolean := public.verlauf_lohn_maske_an();
  r        record;
  v_def    text;
  v_neu    text;
  v_n      int;
  a        text;
  v_anker  text;
  v_aus    text[] := '{}';
  v_part   constant text := E'\n  perform public.verlauf_lohn_partition(v_name); -- verlauf:lohn_verdeckt';
  v_ende   constant text := E'  end if;\nend $function$';
begin
  -- la policy restrictive, sur le parent et chaque partition
  for r in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
            where s.nspname = 'public' and (c.relname = 'event_log' or c.oid in (
                    select i.inhrelid from pg_inherits i where i.inhparent = 'public.event_log'::regclass)) loop
    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = r.relname and policyname = 'event_log_lohn') then
      if not v_an then
        execute format('drop policy event_log_lohn on public.%I', r.relname);
        v_aus := v_aus || ('-policy ' || r.relname);
      end if;
    elsif v_an then
      execute format('create policy event_log_lohn on public.%I as restrictive for select to authenticated using (%s)',
                     r.relname, public.verlauf_lohn_bedingung(''));
      v_aus := v_aus || ('+policy ' || r.relname);
    end if;
  end loop;

  -- les partitions à venir
  v_def := pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure);
  v_neu := replace(v_def, v_part, '');
  if v_an then
    if (length(v_neu) - length(replace(v_neu, v_ende, ''))) / length(v_ende) <> 1 then
      raise exception 'verlauf-lohn : event_log_partition_anlegen — fin introuvable ou multiple' using errcode = 'P0001';
    end if;
    v_neu := replace(v_neu, v_ende, E'  end if;' || v_part || E'\nend $function$');
  end if;
  if v_neu <> v_def then execute v_neu; v_aus := v_aus || (case when v_an then '+' else '-' end || 'event_log_partition_anlegen'); end if;

  -- les 4 RPC de lecture
  for r in select p.oid, p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
            where s.nspname = 'public'
              and p.proname in ('verlauf_seite', 'verlauf_zu_refs', 'verlauf_richtigstellungen', 'verlauf_nutzung')
            order by p.proname, p.oid loop
    v_def := pg_get_functiondef(r.oid);
    v_neu := v_def;
    foreach a in array array['l', 'r'] loop
      v_neu := replace(v_neu, ' and ' || public.verlauf_lohn_bedingung(a), '');
    end loop;
    if v_an then
      v_n := 0;
      foreach a in array array['l', 'r'] loop
        v_anker := a || '.quelle_key = ''verlauf''';
        v_n := v_n + (length(v_neu) - length(replace(v_neu, v_anker, ''))) / length(v_anker);
        v_neu := replace(v_neu, v_anker, v_anker || ' and ' || public.verlauf_lohn_bedingung(a));
      end loop;
      if v_n = 0 then
        raise exception 'verlauf-lohn : % — aucune lecture du Verlauf trouvée', r.proname using errcode = 'P0001';
      end if;
    end if;
    if v_neu <> v_def then execute v_neu; v_aus := v_aus || (case when v_an then '+' else '-' end || r.proname); end if;
  end loop;

  return case when v_an then 'an' else 'aus' end || ' : ' || coalesce(array_to_string(v_aus, ', '), '');
end
$$;
revoke all on function public.verlauf_lohn_maske_anwenden() from public, anon, authenticated;
grant execute on function public.verlauf_lohn_maske_anwenden() to service_role;

-- Interrupteur absent : ne change rien (aucun objet existant touché).
select public.verlauf_lohn_maske_anwenden();
