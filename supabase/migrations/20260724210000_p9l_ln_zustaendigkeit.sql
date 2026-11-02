-- =============================================================================
-- 20260724210000_p9l_ln_zustaendigkeit.sql — QUI répond du Leistungsnachweis
-- (Wortlaut 24.07).
-- =============================================================================
-- Règle énoncée par Wilfrid :
--   « c'est le Sakra qui est responsable ; s'il n'y a pas de Sakra dans une
--     équipe c'est TOUTE L'ÉQUIPE qui est responsable du Leistungsnachweis ;
--     et il peut arriver qu'il y ait 2 Sakras dans la team, alors les 2 Sakras
--     sont responsables. »
--
-- Le modèle P4 ne sait pas exprimer ça : `leistungsnachweise.sakra_
-- mitarbeiter_id` est UNE colonne uuid — un seul responsable, et NULL quand
-- l'équipe n'a pas de Sakra. Conséquences en production :
--   · équipe SANS Sakra → sakra_mitarbeiter_id null → la policy
--     (`sakra_mitarbeiter_id = eigene_mitarbeiter_id()`) est fausse pour tout
--     le monde : PERSONNE dans l'équipe ne voit son LN ;
--   · et la RPC ln_einreichen lève « Leistungsnachweis gehört nicht zum
--     eigenen Konto » → PERSONNE ne peut le déposer ;
--   · équipe avec 2 Sakras → un seul est reconnu, l'autre est refusé.
--
-- Correctif : la responsabilité n'est plus STOCKÉE mais DÉRIVÉE de l'équipe
-- planifiée (zuweisungen du Schicht) — donc toujours juste, y compris si
-- l'équipe change après coup :
--   · s'il existe ≥ 1 Sakra sur le Schicht → les Sakras (tous) ;
--   · sinon → tous les membres planifiés du Schicht.
-- `sakra_mitarbeiter_id` reste renseigné à titre INDICATIF (1er Sakra) pour
-- les notifications historiques ; il ne fait plus autorité.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Réplique SQL d'isSakraFn (src/lib/lohn.js) : « SA-UV », ou « SA » isolé,
--    jamais « SAS » (Sicherungsaufsicht ≠ Sakra).
-- ---------------------------------------------------------------------------
create or replace function public.ist_sakra_funktion(p_funktion text)
returns boolean
language sql
immutable
as $$
  select case
    when p_funktion is null then false
    else (
      position('SA-UV' in ' ' || upper(p_funktion) || ' ') > 0
      or (
        (' ' || upper(p_funktion) || ' ') ~ '\sSA[\s-]'
        and position('SAS' in ' ' || upper(p_funktion) || ' ') = 0
      )
    )
  end
$$;

grant execute on function public.ist_sakra_funktion(text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) Le compte connecté répond-il du LN de ce Schicht ?
-- ---------------------------------------------------------------------------
create or replace function public.ln_zustaendig(p_schicht uuid)
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$
  with team as (
    select z.mitarbeiter_id, z.funktion
      from public.zuweisungen z
     where z.schicht_id = p_schicht
       and z.mitarbeiter_id is not null
  ),
  sakras as (
    select mitarbeiter_id from team where public.ist_sakra_funktion(funktion)
  )
  select case
    when public.eigene_mitarbeiter_id() is null then false
    -- Au moins un Sakra : eux seuls (TOUS, s'ils sont plusieurs).
    when exists (select 1 from sakras)
      then public.eigene_mitarbeiter_id() in (select mitarbeiter_id from sakras)
    -- Aucun Sakra : toute l'équipe planifiée répond du LN.
    else public.eigene_mitarbeiter_id() in (select mitarbeiter_id from team)
  end
$$;

grant execute on function public.ln_zustaendig(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) Lecture : les rôles ln.select, + quiconque en répond.
-- ---------------------------------------------------------------------------
drop policy if exists leistungsnachweise_select on public.leistungsnachweise;
create policy leistungsnachweise_select on public.leistungsnachweise
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or public.ln_zustaendig(schicht_id)
  );

-- ---------------------------------------------------------------------------
-- 4) Dépôt : même règle (remplace le test « propriétaire unique »).
--    Corps repris à l'identique de 20260717300001, seule l'autorisation change.
-- ---------------------------------------------------------------------------
create or replace function public.ln_einreichen(
  p_ln_id      uuid,
  p_datei_id   uuid default null,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev bigint;
begin
  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  -- Responsable (Sakra(s), sinon toute l'équipe) ou LN-Manager ; le serveur
  -- (jwt null) passe (§6).
  if public.jwt_rolle() is not null
     and not public.ln_zustaendig(l.schicht_id)
     and l.sakra_mitarbeiter_id is distinct from public.eigene_mitarbeiter_id()
     and not public.authorize('ln.bearbeiten') then
    raise exception 'Für diesen Leistungsnachweis ist ein anderes Team zuständig'
      using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id, 'request_id', p_request_id),
      'rpc:ln_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id)
    );
  end if;

  if l.status not in ('angefordert', 'abgelehnt') then
    raise exception 'LN im Status % kann nicht eingereicht werden', l.status;
  end if;

  update public.leistungsnachweise
    set status = 'eingereicht',
        datei_id = coalesce(p_datei_id, datei_id),
        eingereicht_am = now()
    where id = p_ln_id;

  update public.erinnerungen set aktiv = false
    where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

  perform public.benachrichtige_rolle(
    'ln_manager', 'ln_eingereicht', 'wichtig',
    'Leistungsnachweis zu prüfen',
    'Ein LN wurde eingereicht und wartet auf Prüfung.',
    'leistungsnachweise', p_ln_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'eingereicht');
end $$;

grant execute on function public.ln_einreichen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) Notifier TOUS les responsables (acceptation / rejet) — un LN rejeté doit
--    atteindre ceux qui doivent le corriger, pas seulement le 1er Sakra.
-- ---------------------------------------------------------------------------
create or replace function public.ln_verantwortliche_melden(
  p_schicht    uuid,
  p_typ        text,
  p_prioritaet public.notification_prioritaet,
  p_titel      text,
  p_text       text,
  p_ln_id      uuid
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma uuid;
  v_n  int := 0;
begin
  for v_ma in
    with team as (
      select z.mitarbeiter_id, z.funktion
        from public.zuweisungen z
       where z.schicht_id = p_schicht and z.mitarbeiter_id is not null
    ), sakras as (
      select mitarbeiter_id from team where public.ist_sakra_funktion(funktion)
    )
    select mitarbeiter_id from sakras
    union
    select mitarbeiter_id from team where not exists (select 1 from sakras)
  loop
    perform public.benachrichtige_mitarbeiter(
      v_ma, p_typ, p_prioritaet, p_titel, p_text, 'leistungsnachweise', p_ln_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

revoke execute on function public.ln_verantwortliche_melden(uuid, text, public.notification_prioritaet, text, text, uuid) from public;
grant execute on function public.ln_verantwortliche_melden(uuid, text, public.notification_prioritaet, text, text, uuid) to service_role;
