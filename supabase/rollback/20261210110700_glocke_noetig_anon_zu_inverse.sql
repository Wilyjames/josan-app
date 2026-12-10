-- =============================================================================
-- INVERSE de 20261210110700_glocke_noetig_anon_zu.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Rend EXECUTE à PUBLIC sur les trois aides glocke_* (l'état d'avant : anon les exécute de nouveau). Les droits explicites
-- d'authenticated et service_role sont retirés (ils les tiennent de nouveau par PUBLIC, comme avant). Gardé : fonction absente → sautée.
-- =============================================================================
do $gz$
begin
  if to_regprocedure('public.glocke_noetig_kategorie(text)') is not null then
    revoke execute on function public.glocke_noetig_kategorie(text) from authenticated, service_role;
    grant execute on function public.glocke_noetig_kategorie(text) to public;
  end if;
  if to_regprocedure('public.glocke_ist_noetig(text, text, text, timestamptz, text)') is not null then
    revoke execute on function public.glocke_ist_noetig(text, text, text, timestamptz, text) from authenticated, service_role;
    grant execute on function public.glocke_ist_noetig(text, text, text, timestamptz, text) to public;
  end if;
  if to_regprocedure('public.glocke_konto_noetig(text, text, timestamptz)') is not null then
    revoke execute on function public.glocke_konto_noetig(text, text, timestamptz) from authenticated, service_role;
    grant execute on function public.glocke_konto_noetig(text, text, timestamptz) to public;
  end if;
end
$gz$;
