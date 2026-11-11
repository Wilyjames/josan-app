-- =============================================================================
-- M2.s-komm · S-KOMM-02 (11.11.2026) — team_namen_lesen : le nom calculé UNE
-- fois par AUTEUR, plus une fois par MESSAGE.
-- =============================================================================
-- CONSTAT (20261109112500_komm12_team_anzeigename.sql:96) : pour chaque message
--  du fil, team_voller_name() reparcourt la fiche Stammdaten (jsonb, un élément
--  par Mitarbeiter). 5 000 messages de 4 auteurs = 5 000 parcours pour 4 noms.
--  Mesure locale (pglite, 5 000 messages « Alle », 300 fiches) : voir le banc.
-- QUOI : même fonction, même signature, mêmes droits, MÊME résultat (octet pour
--  octet) : les auteurs distincts d'abord (CTE matérialisée), puis la jointure.
--  Rien d'autre ne change : gardes, erreurs, clés rendues.
-- DROITS : inchangés (create or replace garde les grants). Aucune table touchée.
-- ROLLBACK : rejouer la définition de 20261109112500 (bloc team_namen_lesen).
-- Banc : src/__tests__/m2-s-komm/s-komm-02-namen-einmal-je-autor-pglite.test.js
-- =============================================================================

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
  elsif q = 'dispo_gruppe' then
    ich := auth.uid();
    if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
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
        with au as materialized (
          select p.id, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)) as nm
            from public.profiles p left join public.team_anzeigename a on a.profil = p.id
           where p.id in (select distinct n.von from public.team_alle_nachrichten n))
        select jsonb_object_agg(n.id, au.nm)
          from public.team_alle_nachrichten n join au on au.id = n.von), '{}'::jsonb),
      'mitglieder', '{}'::jsonb);
  end if;
  if q = 'dispo_gruppe' then
    return jsonb_build_object(
      'nachrichten', coalesce((
        with au as materialized (
          select p.id, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)) as nm
            from public.profiles p left join public.team_anzeigename a on a.profil = p.id
           where p.id in (select distinct n.von from public.dispo_gruppe_nachrichten n))
        select jsonb_object_agg(n.id, au.nm)
          from public.dispo_gruppe_nachrichten n join au on au.id = n.von), '{}'::jsonb),
      'mitglieder', coalesce((
        select jsonb_object_agg(p.id::text, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
          from public.profiles p left join public.team_anzeigename a on a.profil = p.id
         where public.dispo_gruppe_mitglied(p.id)), '{}'::jsonb));
  end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      with au as materialized (
        select p.id, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)) as nm
          from public.profiles p left join public.team_anzeigename a on a.profil = p.id
         where p.id in (select distinct n.von from public.team_gruppen_nachrichten n where n.gruppe = p_gruppe))
      select jsonb_object_agg(n.id, au.nm)
        from public.team_gruppen_nachrichten n join au on au.id = n.von
       where n.gruppe = p_gruppe), '{}'::jsonb),
    'mitglieder', coalesce((
      select jsonb_object_agg(p.id::text, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
        from public.team_gruppen_mitglieder m join public.profiles p on p.id = m.profil
        left join public.team_anzeigename a on a.profil = p.id
       where m.gruppe = p_gruppe), '{}'::jsonb));
end $$;

comment on function public.team_namen_lesen(text, uuid) is
  'KOMM-12 (C) : noms complets des auteurs d''un fil (alle / gruppe / dispo_gruppe). S-KOMM-02 (11.11.2026) : le nom est calculé une fois par auteur.';
