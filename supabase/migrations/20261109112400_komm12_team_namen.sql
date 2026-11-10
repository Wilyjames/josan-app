-- ============================================================
--  10.11.2026 · KOMM-12 · lot ⑦ — LES NOMS COMPLETS DANS TEAM (Wilfrid, capture du fil « Alle Mitarbeiter » :
--  « c'est les noms et prénoms qui doivent être dans les chats, pas les coupures d'e-mail »). Numéro réservé par A (20261109112400).
--  LECTURE SEULE, ADDITIF : deux fonctions neuves, rien d'autre.
--   team_voller_name(p_name, p_email, p_role, p_mitarbeiter_id, p_sd) — le nom d'une personne :
--     ① un compte Mitarbeiter lié à sa fiche (profiles.mitarbeiter_id = app:stammdaten.mitarbeiter[].id) → le NOM DE LA FICHE ;
--     ② sinon profiles.name, s'il n'est pas une adresse ;
--     ③ sinon, comme avant, team_anzeige_name (tiré de l'e-mail) — rien ne devient vide.
--   team_namen_lesen(p_quelle, p_gruppe) → { nachrichten: { <id> : nom }, mitglieder: { <profil> : nom } } :
--     'alle'   : les messages d'« Alle Mitarbeiter » — membre d'Alle (team_alle_mitglied), sinon 42501 ;
--     'gruppe' : les messages et les membres d'un groupe Team — membre du groupe (team_gruppe_mitglied), sinon 42501 ;
--     autre → 22023. Les lectures d'avant (team_alle_lesen, team_gruppe_lesen) ne changent pas : l'écran remplace le nom
--     affiché par celui-ci quand il l'a.
--  Aucune table, aucun droit sur une table, aucune ligne touchée. authenticated et service_role, jamais anon.
-- ============================================================

create or replace function public.team_voller_name(p_name text, p_email text, p_role text, p_mitarbeiter_id text, p_sd jsonb)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_fiche text;
  v_n     text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if coalesce(p_role, '') = 'mitarbeiter' and nullif(btrim(coalesce(p_mitarbeiter_id, '')), '') is not null
     and jsonb_typeof(p_sd -> 'mitarbeiter') = 'array' then
    select regexp_replace(btrim(e ->> 'name'), '\s+', ' ', 'g') into v_fiche
      from jsonb_array_elements(p_sd -> 'mitarbeiter') e
     where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'id', '')) = btrim(p_mitarbeiter_id)
     limit 1;
    if v_fiche is not null and char_length(v_fiche) between 2 and 80 and position('@' in v_fiche) = 0 then return v_fiche; end if;
  end if;
  if char_length(v_n) between 2 and 80 and position('@' in v_n) = 0 then return v_n; end if;
  return public.team_anzeige_name(p_name, p_email);
end $$;
revoke all on function public.team_voller_name(text, text, text, text, jsonb) from public, anon;
grant execute on function public.team_voller_name(text, text, text, text, jsonb) to authenticated, service_role;

create or replace function public.team_namen_lesen(p_quelle text, p_gruppe uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  q    text := btrim(coalesce(p_quelle, ''));
  ich  uuid;
  v_sd jsonb;
begin
  if q = 'alle' then
    ich := auth.uid();
    if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  elsif q = 'gruppe' then
    ich := public.team_gruppe_ich();
    if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  else
    raise exception 'Unbekannter Chat' using errcode = '22023';
  end if;
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if q = 'alle' then
    return jsonb_build_object(
      'nachrichten', coalesce((
        select jsonb_object_agg(n.id, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd))
          from public.team_alle_nachrichten n join public.profiles p on p.id = n.von), '{}'::jsonb),
      'mitglieder', '{}'::jsonb);
  end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      select jsonb_object_agg(n.id, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd))
        from public.team_gruppen_nachrichten n join public.profiles p on p.id = n.von
       where n.gruppe = p_gruppe), '{}'::jsonb),
    'mitglieder', coalesce((
      select jsonb_object_agg(p.id::text, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd))
        from public.team_gruppen_mitglieder m join public.profiles p on p.id = m.profil
       where m.gruppe = p_gruppe), '{}'::jsonb));
end $$;
revoke all on function public.team_namen_lesen(text, uuid) from public, anon;
grant execute on function public.team_namen_lesen(text, uuid) to authenticated, service_role;
