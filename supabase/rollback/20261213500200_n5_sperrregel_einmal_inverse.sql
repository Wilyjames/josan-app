-- INVERSE de 20261213500200_n5_sperrregel_einmal (Z1, lot N5, 13.12.2026) : le corps d'avant de
-- dokument_sperrregel() (20261027030500, md5 7fb84f92…), mot pour mot. N'efface rien.
create or replace function public.dokument_sperrregel()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when r in ('nur_abgelaufen', 'auch_fehlend') then r else 'nur_abgelaufen' end
    from (select (select case when public.kv_lesbar(a.value, 'objekt') then a.value::jsonb ->> 'dokumentRegel' end
                    from public.app_state a where a.key = 'app:stammdaten') as r) x
$$;
revoke all on function public.dokument_sperrregel() from public, anon;
grant execute on function public.dokument_sperrregel() to authenticated, service_role;
