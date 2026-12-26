create or replace function public.verlauf_direkt_verdeckt(p_aktion text, p_payload jsonb) returns boolean language plpgsql stable security definer set search_path to 'public','pg_temp' as $f$#variable_conflict use_column
begin
  -- Z1 1224 : presque chaque ligne n'est aucune des trois sortes : la réponse est là, sans ouvrir de requête
  if (public.verlauf_lohnsatz_zeile(p_aktion, p_payload) or public.verlauf_austritt_satz_zeile(p_aktion, p_payload)
      or public.verlauf_person_zeile(p_aktion, p_payload)) is false then return false; end if;
  return (
  select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload) and public.verlauf_lohnsatz_maske_an())
          or (public.verlauf_austritt_satz_zeile(p_aktion, p_payload) and public.verlauf_austritt_satz_maske_an()))
     and not public.app_state_lese_recht('lohn.betraege_lesen') or (public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt()) );
end;
$f$;