-- =============================================================================
-- INVERSE de 20261223120000_planspiel_fassung_je_konto_1223 (C2-PLAN-ABNAHME, 23.12.2026). Idempotent.
-- Les lignes rangées par compte (avec un point) sont une mémoire : elles partent AVANT que la règle de h95 revienne, sinon toute la direction les
-- lirait. Les lignes sans point restent. planspiel_fassung_ablegen redevient, à la lettre, celle de 20261223110000.
-- =============================================================================
do $do$
begin
  if to_regclass('public.planspiel_fassung') is null then return; end if;
  delete from public.planspiel_fassung where position('.' in fassung) > 0;
  drop policy if exists planspiel_fassung_lesen on public.planspiel_fassung;
  create policy planspiel_fassung_lesen on public.planspiel_fassung for select to authenticated using ((select public.hat_recht('sonder.vollzugriff')));
end
$do$;
create or replace function public.planspiel_fassung_ablegen(p_fassung text, p_gelesen timestamptz, p_teile jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_typ text;
  v_am timestamptz := least(p_gelesen, now());
  v_alt timestamptz;
  v_n int := 0;
  v_da int;
  z record;
begin
  if ich is null or not coalesce(public.zwilling_darf_regeln(ich), false) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  if coalesce(p_fassung, '') !~ '^[A-Za-z0-9._-]{1,60}$' or p_gelesen is null or p_gelesen < now() - interval '1 day'
     or p_teile is null or jsonb_typeof(p_teile) <> 'object' or octet_length(p_teile::text) > 16777216 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_object_keys(p_teile)) not between 1 and 40
     or exists (select 1 from jsonb_each(p_teile) e where e.key !~ '^[A-Za-z0-9_]{1,40}$' or e.value in ('null'::jsonb, '""'::jsonb, '{}'::jsonb, '[]'::jsonb)) then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  -- deux envois au même instant : l'un après l'autre
  perform pg_advisory_xact_lock(hashtextextended('planspiel_fassung:' || p_fassung, 0));
  if exists (select 1 from public.planspiel_fassung f where f.fassung = p_fassung and not p_teile ? f.teil) then
    return jsonb_build_object('ok', false, 'grund', 'unvollstaendig');
  end if;
  select max(f.hinterlegt_am) into v_alt from public.planspiel_fassung f where f.fassung = p_fassung;
  if v_alt >= v_am then
    return jsonb_build_object('ok', false, 'grund', 'aelter', 'hinterlegt_am', v_alt);
  end if;
  -- inhalt : texte (blocs emballés) ou jsonb, selon la table de h95
  select t.typname into v_typ from pg_catalog.pg_attribute a join pg_catalog.pg_type t on t.oid = a.atttypid
   where a.attrelid = 'public.planspiel_fassung'::regclass and a.attname = 'inhalt' and not a.attisdropped;
  for z in select e.key, case when v_typ in ('text', 'varchar') then coalesce(e.value #>> '{}', '') else e.value::text end inhalt from jsonb_each(p_teile) e loop
    execute format('update public.planspiel_fassung set inhalt = $3::%s, hinterlegt_am = $4 where fassung = $1 and teil = $2', v_typ) using p_fassung, z.key, z.inhalt, v_am;
    get diagnostics v_da = row_count;   -- « execute » ne pose pas FOUND
    if v_da = 0 then
      execute format('insert into public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am) values ($1, $2, $3::%s, $4)', v_typ) using p_fassung, z.key, z.inhalt, v_am;
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'teile', v_n, 'hinterlegt_am', v_am);
end;
$$;
revoke all on function public.planspiel_fassung_ablegen(text, timestamptz, jsonb) from public, anon;
grant execute on function public.planspiel_fassung_ablegen(text, timestamptz, jsonb) to authenticated, service_role;
drop function if exists public.planspiel_fassung_platz();
