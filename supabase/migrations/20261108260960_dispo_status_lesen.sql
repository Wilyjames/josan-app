-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp (A), point g :
-- le statut CHOISI d'un profil Dispo (Profil « Info » : Verfügbar, Auf der
-- Baustelle…) devient LISIBLE par les membres de la Dispo (08.11.2026 ; manque
-- n° 7 de KOMM-DESIGN-4 ; plage 260500-260999).
-- =============================================================================
-- CONSTAT (banc, monde team-t2k) : l'ÉCRITURE existe — dispo_status_setzen
--  (20261106150050) pose SEULEMENT l'entrée de l'appelant dans
--  state:dispoprofiles. La LECTURE manque : cette clé ne se lit qu'avec
--  config.write / rechte.write / … (app_state_lesbar = false pour un teamleiter
--  ou un einsatzleiter), et dispo_team_konten (140100) ne rend pas le statut.
--  Le statut posé n'était donc visible de personne dans le Team.
--
-- QUOI (rejouable) : dispo_status_lesen() — SECURITY DEFINER, search_path '' :
--  · porte : membre actif de la Dispo (dispo_gruppe_mitglied : rôle
--    disposition, actif, jamais un Testkonto) ; sinon null (comme
--    dispo_gruppe_lesen) ; un Mitarbeiter ne lit rien ;
--  · rend [{ id, wer, status { text, emoji, bis } }] pour chaque membre ACTIF
--    de la Dispo qui a un statut ; wer = dispo_anzeige_vorname (jamais un
--    e-mail) ; un statut dont bis est passé n'est pas rendu ;
--  · rien d'autre de l'annuaire (droles, rechte, e-mail, autres champs) ;
--  · une valeur illisible de state:dispoprofiles = liste vide, jamais une erreur.
-- DROITS : la clé state:dispoprofiles garde ses droits (aucune policy touchée) ;
--  une fonction neuve, jamais pour anon. Aucune table, aucun DELETE.
-- ROLLBACK : drop function if exists public.dispo_status_lesen();
-- Banc : src/__tests__/team-dispo-server-k7/dispo-info-status-garde-pglite.test.js.
-- =============================================================================

create or replace function public.dispo_status_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  v_wert jsonb;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  begin
    select coalesce(nullif(btrim(a.value), ''), '{}')::jsonb into v_wert from public.app_state a where a.key = 'state:dispoprofiles';
  exception when others then v_wert := null;
  end;
  if jsonb_typeof(v_wert) is distinct from 'object' then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', p.id,
             'wer', public.dispo_anzeige_vorname(p.name, p.email),
             'status', jsonb_build_object('text', left(coalesce(e.v -> 'status' ->> 'text', ''), 80),
                                          'emoji', left(coalesce(e.v -> 'status' ->> 'emoji', ''), 16),
                                          'bis', e.v -> 'status' -> 'bis'))
           order by p.name)
      from jsonb_each(v_wert) e(k, v)
      join public.profiles p on lower(btrim(coalesce(p.email, ''))) = lower(btrim(e.k))
     where jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'status') = 'object'
       and public.dispo_gruppe_mitglied(p.id)
       and (coalesce(jsonb_typeof(e.v -> 'status' -> 'bis'), 'null') = 'null'
            or (case when jsonb_typeof(e.v -> 'status' -> 'bis') = 'string'
                     then public.dispo_status_bis_vorbei(e.v -> 'status' ->> 'bis') end) is false)), '[]'::jsonb);
end;
$$;

-- Un « bis » illisible compte comme passé (le statut n'est pas rendu) : on ne devine pas.
create or replace function public.dispo_status_bis_vorbei(p_bis text)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
begin
  return p_bis::timestamptz <= now();
exception when others then return true;
end;
$$;
revoke all on function public.dispo_status_bis_vorbei(text) from public, anon, authenticated;
grant execute on function public.dispo_status_bis_vorbei(text) to service_role;

revoke all on function public.dispo_status_lesen() from public, anon;
grant execute on function public.dispo_status_lesen() to authenticated, service_role;
