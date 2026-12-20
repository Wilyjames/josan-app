-- =============================================================================
-- INVERSE de 20261219506301_v2_erinnerung_version_server.sql — n'efface aucune donnée.
-- Repose v2_erinnerung_sofort_zurueckziehen() telle que 20261218520000 l'a posée (à l'octet), puis retire les deux fonctions
-- nées ici. Le déclencheur v2_erinnerung_sofort reste (il appartient à L3). Les retraits faits restent faits.
-- =============================================================================
create or replace function public.v2_erinnerung_sofort_zurueckziehen()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := now();
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_antr jsonb; v_frei jsonb; v_ohne jsonb;
  v_alt text := current_setting('josan.intern', true);
begin
  if not public.v2_erinnerung_sofort_an() then
    return null;
  end if;
  begin
    -- les sources, lues comme les deux ticks (un \u0000 échappé retiré avant le cast)
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into strict v_wa from public.app_state a where a.key = 'state:wa';
    v_conf2 := regexp_replace(new.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
    if jsonb_typeof(v_wa) <> 'object' or jsonb_typeof(v_conf2) <> 'object' then return null; end if;
    begin
      select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:wa_ohne') into v_ohne;
      if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; end if;
    exception when others then v_ohne := null;
    end;
    v_wa := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')
            || coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);
    begin
      select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
      if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
    exception when others then v_conf := '{}'::jsonb;
    end;
    begin
      select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
      if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; end if;
    exception when others then v_antr := '[]'::jsonb;
    end;
    begin
      select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:verwaltung') into v_frei;
      v_frei := case when jsonb_typeof(v_frei) = 'object' and jsonb_typeof(v_frei -> 'urlaubFreigaben') = 'object'
                     then v_frei -> 'urlaubFreigaben' else '{}'::jsonb end;
    exception when others then v_frei := null;
    end;

    perform set_config('josan.intern', 'on', true);
    -- la règle de fin des deux ticks : plus rien d'ouvert pour cette personne / cette semaine → zurückziehen (rien n'est posé)
    with offen as (
      select o.tag, o.ma_id, coalesce(o.ma_id, 'n:' || public.namens_schluessel(o.name)) as wer
        from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
    )
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null
       and ((n.typ = 'bestaetigung_erinnerung' and n.quelle_id like 'bestaetigung-erinnerung:%'
             and not exists (select 1 from offen o where o.ma_id is not null
                              and n.quelle_id like 'bestaetigung-erinnerung:' || o.tag || ':' || o.ma_id || ':%'))
         or (n.typ = 'bestaetigung_offen' and left(n.quelle_id, 16) = 'bestaetigung-ep:'
             and not exists (select 1 from offen o
                              where left(n.quelle_id, length('bestaetigung-ep:' || o.tag || ':' || o.wer || ':')) = 'bestaetigung-ep:' || o.tag || ':' || o.wer || ':')));
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  exception when others then
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
    return null;   -- jamais d'échec de l'écriture de conf2 à cause du retrait
  end;
  return null;
end;
$$;
revoke all on function public.v2_erinnerung_sofort_zurueckziehen() from public, anon, authenticated;
drop function if exists public.v2_conf2_version_geprueft(jsonb);
drop function if exists public.v2_erinnerung_version_an();
