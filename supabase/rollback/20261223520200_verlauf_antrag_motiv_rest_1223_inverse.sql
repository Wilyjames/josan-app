-- INVERSE de 20261223520200 : la fonction revient au texte de 20261223520100. REJOUABLE.
create or replace function public.verlauf_antrag_grund(p_typen text[], p_ich uuid, p_name text, p_domaene text, p_aktion text, p_ref text, p_akteur uuid, p_grund text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_grund is null or p_typen is null or coalesce(p_domaene, '') <> 'antraege' then p_grund
    when p_akteur = p_ich or lower(btrim(substring(p_ref from '"name"\s*:\s*"([^"\\]*)"'))) = p_name then p_grund
    when case
           when left(coalesce(p_aktion, ''), 16) = 'urlaub_aenderung' then 'urlaub' = any (p_typen)
           else case substring(p_ref from '"typ"\s*:\s*"([^"\\]*)"')
             when 'urlaub' then 'urlaub' = any (p_typen)
             when 'sonderurlaub' then 'urlaub' = any (p_typen)
             when 'krank' then 'krank' = any (p_typen)
             when 'gespraech' then 'sonstige' = any (p_typen)
             when 'sonstige' then 'sonstige' = any (p_typen)
             when 'sonst' then 'sonstige' = any (p_typen)
             when 'Abwesenheit' then p_typen @> array['urlaub', 'krank', 'sonstige']
             else true end
         end then p_grund
    else null end
$$;
revoke all on function public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text) from public, anon;
grant execute on function public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text) to authenticated, service_role;
