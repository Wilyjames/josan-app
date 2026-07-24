-- =============================================================================
-- 20260724250000_p9p_rollback_funktionen.sql — RESTAURATION des fonctions
-- =============================================================================
-- Wortlaut 24.07 : « toutes les migration quon a fait a gater l app rien ne
--   fonctionne plus ».
--
-- Diagnostic : l'infrastructure répond (app 200, REST 200, auth 200) — ce
-- n'est donc pas une panne mais un COMPORTEMENT cassé. Les seules causes
-- récentes possibles sont les fonctions / triggers / policies redéfinis
-- aujourd'hui. Ils sont TOUS remis dans leur version d'avant le 24.07 —
-- celle qui tournait depuis des jours sans incident.
--
-- Sont restaurés à l'identique :
--   1. custom_access_token_hook  (P9g) → version 20260718991000
--   2. authorize()               (P9g) → version 20260717000002
--   3. spalte_erlaubt/pruefen    (P9h) → version 20260717000005
--   4. ln_einreichen             (P9l) → version 20260717300001
--   5. leistungsnachweise_select (P9l) → version 20260717300000
--   6. notification_update_schutz(P9a) → version 20260717100000
--   7. trigger trg_05_rolle_v2   (P9i) → SUPPRIMÉ
--
-- NON touché (purement additif, ne peut rien casser, et utile si on refait la
-- bascule) : colonnes ajoutées (notifications.ziel/quelle_id,
-- leistungsnachweise.v2kv), tables P9d (fuehrerscheine, protokolle…),
-- publication temps réel, valeurs de profiles.rolle.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Hook JWT — version d'origine (un seul rôle, pas de user_roles).
-- ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims  jsonb;
  v_rolle text;
begin
  select rolle::text into v_rolle
    from public.profiles
   where id = (event ->> 'user_id')::uuid;

  claims := coalesce(event -> 'claims', '{}'::jsonb);
  if v_rolle is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(v_rolle));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

do $$
begin
  grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
exception when undefined_object then null;
end $$;
do $$
begin
  revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
exception when others then null;
end $$;

-- ---------------------------------------------------------------------------
-- 2) authorize() — version d'origine (claim user_role seul).
-- ---------------------------------------------------------------------------
create or replace function public.authorize(p_permission text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.role_permissions rp
    where rp.permission = p_permission
      and rp.rolle::text = public.jwt_rolle()
  );
$$;

grant execute on function public.authorize(text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) Droits colonne du planning — version d'origine.
-- ---------------------------------------------------------------------------
create or replace function public.spalte_erlaubt(p_rolle text, p_spalte text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.plan_spalten_rechte r
    where r.rolle::text = p_rolle
      and r.spalte = p_spalte
      and r.darf_schreiben
  )
$$;

grant execute on function public.spalte_erlaubt(text, text) to authenticated, service_role;

create or replace function public.spalte_pruefen(p_rolle text, p_spalte text, p_geaendert boolean)
returns void
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
begin
  if p_geaendert and not public.spalte_erlaubt(p_rolle, p_spalte) then
    raise exception 'Rolle »%« darf die Plan-Spalte »%« nicht ändern (plan_spalten_rechte)', p_rolle, p_spalte
      using errcode = '42501';
  end if;
end $$;

grant execute on function public.spalte_pruefen(text, text, boolean) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) ln_einreichen — version d'origine (propriétaire = le Sakra désigné).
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
  v_ma uuid := public.eigene_mitarbeiter_id();
  v_ev bigint;
begin
  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if public.jwt_rolle() is not null
     and l.sakra_mitarbeiter_id is distinct from v_ma
     and not public.authorize('ln.bearbeiten') then
    raise exception 'Leistungsnachweis gehört nicht zum eigenen Konto' using errcode = '42501';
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
-- 5) Policy de lecture des LN — version d'origine.
-- ---------------------------------------------------------------------------
drop policy if exists leistungsnachweise_select on public.leistungsnachweise;
create policy leistungsnachweise_select on public.leistungsnachweise
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- ---------------------------------------------------------------------------
-- 6) Protection des notifications — version d'origine.
-- ---------------------------------------------------------------------------
create or replace function public.notification_update_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.id               is distinct from old.id
     or new.empfaenger_id is distinct from old.empfaenger_id
     or new.typ           is distinct from old.typ
     or new.prioritaet    is distinct from old.prioritaet
     or new.titel         is distinct from old.titel
     or new.text          is distinct from old.text
     or new.ref_tabelle   is distinct from old.ref_tabelle
     or new.ref_id        is distinct from old.ref_id
     or new.push_gesendet_am is distinct from old.push_gesendet_am
     or new.created_at    is distinct from old.created_at then
    raise exception 'Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden'
      using errcode = '42501';
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- 7) Trigger de dérivation du rôle v2 — SUPPRIMÉ (il écrivait sur profiles à
--    chaque modification de compte : hors de question de le garder tant que
--    la cause de la panne n'est pas établie).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_05_rolle_v2 on public.profiles;
drop function if exists public.profil_rolle_v2_sync();
