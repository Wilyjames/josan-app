-- =============================================================================
-- 20261112431410 · PROPOSITION A.mig (à reprendre par l'auteur de 431350) · verlauf:lohn_verdeckt v2
-- CONSTAT (prod 12.11 23:13Z) : event_log_partition_anlegen porte des fins de ligne \r\n en prod et au
--  staging. Le motif de fin de 431350 (« end if; » + \n + « end $function$ ») y est compté 0 fois :
--  l'ALLUMAGE lève P0001 et s'annule. La pose sous AUS ne change rien.
-- QUOI : verlauf_lohn_maske_anwenden() seule, recréée. La fin de ligne est celle du corps EN PLACE (\r\n ou \n) ;
--  le retrait ôte les deux formes. Rien d'autre ne change (policies, 4 RPC, droits).
-- AUS : aucun objet existant touché ; anwenden() n'est PAS appelée par cette migration.
-- ROLLBACK : rejouer la définition de verlauf_lohn_maske_anwenden() de 20261112431350.
-- =============================================================================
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
  v_zeile  constant text := '  perform public.verlauf_lohn_partition(v_name); -- verlauf:lohn_verdeckt';
  v_nl     text;   -- fin de ligne du corps EN PLACE (la prod porte des \r\n : 431410)
  v_part   text;
  v_ende   text;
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
  v_nl := case when position(E'\r\n' in v_def) > 0 then E'\r\n' else E'\n' end;
  v_part := v_nl || v_zeile;
  v_ende := '  end if;' || v_nl || 'end $function$';
  v_neu := replace(replace(v_def, E'\r\n' || v_zeile, ''), E'\n' || v_zeile, '');
  if v_an then
    if (length(v_neu) - length(replace(v_neu, v_ende, ''))) / length(v_ende) <> 1 then
      raise exception 'verlauf-lohn : event_log_partition_anlegen — fin introuvable ou multiple' using errcode = 'P0001';
    end if;
    v_neu := replace(v_neu, v_ende, '  end if;' || v_part || v_nl || 'end $function$');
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
