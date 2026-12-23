-- =============================================================================
-- PLANSPIEL-FASSUNG · DIRECT (C2-VITESSE-SERVEUR, 23.12.2026) — GARDER LA DERNIÈRE LECTURE.
-- Le premier passage complet prend des secondes ; l'ouverture suivante montre tout de suite le dernier passage COMPLET, avec son heure.
-- La table public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am ; RLS direction) vient de h95 (COORD2) : rien d'elle n'est
-- redéfini ici, ni colonne, ni politique, ni droit. La fonction la nomme sans l'exiger à la pose : l'ordre des deux poses est libre.
--   · Direction seulement (zwilling_darf_regeln : Geschäftsführung, Administrator, compte actif) ; sinon 42501, rien d'écrit.
--   · Tout ou rien : un appel porte TOUTES les parties d'une lecture ; une partie déjà rangée qui manque dans l'appel = refus
--     (« unvollstaendig »), pour qu'une fassung ne mêle jamais deux heures.
--   · Jamais en arrière : une lecture plus ancienne que celle rangée est ignorée (deux navigateurs ouverts).
--   · hinterlegt_am = l'heure de la LECTURE, pas celle de l'envoi ; une horloge d'appareil en avance est ramenée à l'heure du serveur.
--   · Aucune ligne effacée, aucune autre table touchée.
-- Inverse : supabase/rollback/20261223110000_planspiel_fassung_ablegen_1223_inverse.sql
-- =============================================================================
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
