-- INVERSE de 20261226010000 : la porte d'hier (20261113432240, mot pour mot), et la question s'en va. Les accidents déjà déclarés restent : rien ne s'efface,
-- le Verbandbuch les montre toujours. L'app sans la question redit d'elle-même la phrase « Mit diesem Konto … ».
drop function if exists public.arbeitsunfall_darf();
create or replace function public.arbeitsunfall_ich()
returns table (profil uuid, ma_id text, ma_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.arbeitsunfall_an() then
    raise exception 'Arbeitsunfall-Meldung ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung — einen Arbeitsunfall meldet der Mitarbeiter selbst' using errcode = '42501';
  end if;
  return query
    select p.id, p.mitarbeiter_id, p.name from public.profiles p
     where p.id = ich and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null;
  if not found then
    raise exception 'Keine Berechtigung — dein Konto ist mit keinem Mitarbeiter verbunden' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.arbeitsunfall_ich() from public, anon, authenticated;
grant execute on function public.arbeitsunfall_ich() to service_role;
