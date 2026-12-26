-- =============================================================================
-- 20261226010000 · JEMAND VOM BÜRO MELDET SEINEN EIGENEN ARBEITSUNFALL (26.12.2026, décidé par COORD)
-- =============================================================================
-- CONSTAT (prod, 26.12., 01:05, un 403 sur arbeitsunfaelle_eigene) : une personne du bureau qui a SA fiche ouvre l'app du Mitarbeiter. Elle peut
--  y remplir « Arbeitsunfall melden », mais arbeitsunfall_ich (20261113432240) n'accepte que role = mitarbeiter : envoi et lecture refusés. Aucune
--  autre porte n'inscrit un accident.
-- CE QUE ÇA POSE :
--  · arbeitsunfall_ich() accepte aussi un compte « disposition » ACTIF, pas un Testkonto, lié à SA fiche (profiles.mitarbeiter_id, que seul le
--    serveur écrit). Fiche supprimée = pas de fiche. L'id et le nom viennent du compte et de la fiche au serveur, jamais du client ;
--  · arbeitsunfall_darf() → oui / non, sans erreur : l'app demande avant d'appeler, et montre le formulaire sans phrase de refus.
--  Les portes qui en vivent ne changent pas d'un mot (melden, krank_verknuepfen, eigene) : elles restent bornées à profil = SON compte. Un compte
--  du bureau n'y voit donc jamais l'accident d'un autre ; le Verbandbuch garde son propre droit (lesen.verbandbuch).
-- INCHANGÉ : un Mitarbeiter (même règle, même texte de refus, même nom) ; la clé ma:arbeitsunfall ferme tout.
-- INVERSE : supabase/rollback/20261226010000_unfall_eigene_buero_1226_inverse.sql. Rejouable.
-- BANC : src/modules/arbeitsunfall/__tests__/unfall-eigene-buero-1226-pglite.test.js
-- =============================================================================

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
  if ich is not null and exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition'
       and coalesce(p.aktiv, false) and not public.ist_testkonto(p.email)) then
    return query
      select p.id, p.mitarbeiter_id, coalesce(nullif(btrim(coalesce(m.name, '')), ''), p.name)
        from public.profiles p left join public.mitarbeiter m on m.source_key = p.mitarbeiter_id
       where p.id = ich and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null and m.deleted_at is null;
  elsif ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung — einen Arbeitsunfall meldet der Mitarbeiter selbst' using errcode = '42501';
  else
    return query
      select p.id, p.mitarbeiter_id, p.name from public.profiles p
       where p.id = ich and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null;
  end if;
  if not found then
    raise exception 'Keine Berechtigung — dein Konto ist mit keinem Mitarbeiter verbunden' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.arbeitsunfall_ich() from public, anon, authenticated;
grant execute on function public.arbeitsunfall_ich() to service_role;

create or replace function public.arbeitsunfall_darf()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform 1 from public.arbeitsunfall_ich();
  return true;
exception when insufficient_privilege then
  return false;
end;
$$;
comment on function public.arbeitsunfall_darf() is
  '26.12.2026 : darf DIESES Konto seinen eigenen Arbeitsunfall melden und lesen ? Ja oder nein, kein Fehler, nichts über andere.';
revoke execute on function public.arbeitsunfall_darf() from public, anon;
grant execute on function public.arbeitsunfall_darf() to authenticated, service_role;
