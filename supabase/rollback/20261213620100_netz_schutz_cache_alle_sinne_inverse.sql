-- Inverse de 20261213620100_netz_schutz_cache_alle_sinne.sql — N'EFFACE RIEN : le corps de 20261202000480, à l'identique.
create or replace function public.netz_schutz_cache(p_klassen boolean default false)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_kl regclass := to_regclass('public.netz_schutz_klassen');
  v_ab regclass := to_regclass('public.tagesbericht_ablaeufe');   -- relecture M3 F2 : les modèles (empreintes)
  v_c text := coalesce(current_setting('josan.netz_schutz_cache', true), '');
  v_stempel text;
  v_an boolean;
  v_st boolean;
  v_k boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_kl) + pg_stat_get_xact_tuples_updated(v_kl) + pg_stat_get_xact_tuples_deleted(v_kl), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ab) + pg_stat_get_xact_tuples_updated(v_ab) + pg_stat_get_xact_tuples_deleted(v_ab), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and (not coalesce(p_klassen, false) or right(v_c, 1) = 't') then
    return split_part(v_c, '#', 2);
  end if;
  if split_part(v_c, '#', 1) = v_stempel then
    v_an := substr(split_part(v_c, '#', 2), 1, 1) = 't';
    v_st := substr(split_part(v_c, '#', 2), 2, 1) = 't';
  else
    select coalesce(value->>'netz:schutz_erweitert_1202', '') = 'an', coalesce(value->>'netz:stufen_1201' = 'an', false)
      into v_an, v_st from public.app_config where key='read_from';
    v_an := coalesce(v_an, false);
    v_st := coalesce(v_st, false);
    perform set_config('josan.netz_schutz_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v_k := coalesce(p_klassen, false) or v_an;
  if v_k then
    if v_ab is null then
      perform set_config('josan.nsk_' || md5(k.art || ':' || k.element), case when k.art = 'signal' then k.kategorie else '' end, true)
         from public.netz_schutz_klassen k;
    else
      -- UNE lecture des modèles : les empreintes vivantes (une clé en double dans un modèle mal formé = pas d'empreinte)
      perform set_config('josan.nsk_' || md5(k.art || ':' || k.element),
                         case when k.art = 'signal' or k.fingerabdruck = l.fp then k.kategorie else '' end, true)
         from public.netz_schutz_klassen k
         left join (select x.schluessel, case when count(*) = 1 then min(x.fp) end fp
                      from public.tagesbericht_ablaeufe a
                     cross join lateral (
                       select 'ablauf:' || a.id, md5(a.name)
                       union all
                       select 'schritt:' || a.id || '#' || (s ->> 'nr'), md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
                         from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s) x(schluessel, fp)
                     group by x.schluessel) l on l.schluessel = k.art || ':' || k.element;
      perform set_config('josan.netz_schutz_modell_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_modell_lesungen', true), ''), '0')::int + 1)::text, true);
    end if;
    perform set_config('josan.netz_schutz_klassen_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_klassen_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v_c := (case when v_an then 't' else 'f' end) || (case when v_st then 't' else 'f' end) || (case when v_k then 't' else 'f' end);
  perform set_config('josan.netz_schutz_cache', v_stempel || '#' || v_c, true);
  return v_c;
end;
$$;
revoke all on function public.netz_schutz_cache(boolean) from public, anon, authenticated;
grant execute on function public.netz_schutz_cache(boolean) to service_role;
