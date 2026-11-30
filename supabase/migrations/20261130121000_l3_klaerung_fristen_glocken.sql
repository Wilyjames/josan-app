-- =============================================================================
-- 20261130121000 · M3 LOT L3 vague 2 (30.11.2026) — LA KLÄRUNG LN A UNE ÉCHÉANCE, ET LE SERVEUR RELANCE.
-- =============================================================================
-- CONSTAT (base eab71a3d38, src/modules/ln/klaerung.js) : une Klärung (question du LN-Management à
--  l'Einsatzleitung sur une Schicht) n'a ni échéance ni relance : sans réponse, rien ne se passe ; répondue et
--  jamais close, rien non plus. Prod 30.11 : la clé state:lnklaerung n'existe pas encore (aucune cloche ne
--  partirait aujourd'hui).
-- DÉCISION (propriétaire via M3, vague 2) : une échéance par défaut de DEUX JOURS OUVRÉS, une puce « überfällig »
--  à l'écran, et une relance par un tick SERVEUR — pas de Wächter du navigateur. Fonction sœur, job horaire
--  propre (même modèle que l2-fristen-glocken) : waechter_uhr_ticken et notify_auto_taeglich_soll ne sont PAS
--  touchées.
--
-- CE QUE POSE CETTE MIGRATION (rejouable : create or replace ; cron.schedule remplace le job du même nom) :
--  ⓪ public._l3_tag(text) : « AAAA-MM-JJ » → date, NULL si ce n'est pas un jour réel (jamais d'exception) ;
--     public._l3_berliner_tag(text) : instant ISO → jour de Berlin, ou NULL ;
--     public._l3_plus_werktage(date, int) : n jours ouvrés plus tard (lundi–vendredi ; les jours fériés ne
--     sont pas connus du serveur : ils comptent comme ouvrés — dit à l'écran par la même règle, klaerungFrist.js).
--  ① public._l3_klaerung_soll(p_s jsonb, p_jetzt timestamptz) — la RÈGLE, pure. Pour chaque Klärung :
--     échéance = `frist` (jour réel) sinon createdAt (jour de Berlin) + 2 jours ouvrés ; due si échéance < aujourd'hui :
--       · status « offen »        → dispo:einsatzleiter, typ ln_klaerung_ueberfaellig, wichtig,
--                                    id ln-klaerung-ueberfaellig:<id>:<échéance>, ziel durchfuehrung (la Schicht) ;
--       · status « beantwortet »  → dispo:lnb, typ ln_klaerung_ueberfaellig, info,
--                                    id ln-klaerung-abschliessen:<id>:<échéance>, ziel ln (la Schicht) ;
--       · « abgeschlossen » ou id vide : rien.
--  ② public.l3_klaerung_fristen_ticken(p_jetzt timestamptz) — le TICK :
--     · inerte si waechter_uhr.aktiv = false ; inerte sous read_from["ln:klaerung_frist_1130"] absente ou ≠ "an" ;
--     · POSE (07:00–19:59, Berlin) chez chaque compte de glocke_empfaenger(an), on conflict do nothing (idempotent,
--       jamais de résurrection d'une cloche retirée) ;
--     · RETIRE (zurueckgezogen_am, jamais de DELETE, à toute heure) ses cloches qui ne sont plus dues (répondue,
--       close, échéance déplacée) — jamais sur une source illisible.
--  ③ pg_cron « l3-klaerung-fristen » '47 * * * *' (horaire).
-- CE QU'ELLE NE FAIT PAS : aucune donnée métier écrite (app_state seulement LU) ; aucun droit nouveau ; aucune
--  fonction existante modifiée ; aucune clé read_from posée (AUS) ; aucun DELETE ; rien de la paie.
-- DROITS : SECURITY DEFINER pour ①②, search_path '' ; exécutables par PERSONNE (revoke public, anon,
--  authenticated, service_role) ; seul le job les appelle.
-- ALLUMAGE : update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ln:klaerung_frist_1130":"an"}'::jsonb
--  where key = 'read_from';   (la même clé allume aussi l'échéance et la puce à l'écran)
-- ROLLBACK : supabase/rollback/20261130121000_l3_klaerung_fristen_glocken_inverse.sql
-- BANC : src/__tests__/nuit-1130-l3/v2-4-klaerung-fristen-pglite.test.js
-- =============================================================================

create or replace function public._l3_tag(p text)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when x.t is null or x.t !~ '^\d{4}-\d{2}-\d{2}$' then null
    when substr(x.t, 1, 4)::int < 1000 or substr(x.t, 6, 2)::int not between 1 and 12 then null
    when substr(x.t, 9, 2)::int < 1
      or substr(x.t, 9, 2)::int > extract(day from (pg_catalog.make_date(substr(x.t, 1, 4)::int, substr(x.t, 6, 2)::int, 1)
                                                    + interval '1 month - 1 day'))::int then null
    else pg_catalog.make_date(substr(x.t, 1, 4)::int, substr(x.t, 6, 2)::int, substr(x.t, 9, 2)::int)
  end
  from (select pg_catalog.btrim(p) as t) x
$$;
revoke execute on function public._l3_tag(text) from public, anon, authenticated, service_role;

create or replace function public._l3_berliner_tag(p text)
returns date
language sql
stable
set search_path = ''
as $$
  select case
    when p is null or p !~ '^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,6})?)?(Z|[+-](0\d|1[0-4]):?[0-5]\d)?$' then null
    when public._l3_tag(substr(p, 1, 10)) is null then null
    else (p::timestamptz at time zone 'Europe/Berlin')::date
  end
$$;
revoke execute on function public._l3_berliner_tag(text) from public, anon, authenticated, service_role;

create or replace function public._l3_plus_werktage(p_von date, p_n int)
returns date
language plpgsql
immutable
set search_path = ''
as $$
declare
  d date := p_von;
  n int := 0;
begin
  if p_von is null then return null; end if;
  while n < greatest(coalesce(p_n, 0), 0) loop
    d := d + 1;
    if extract(isodow from d) < 6 then n := n + 1; end if;
  end loop;
  return d;
end $$;
revoke execute on function public._l3_plus_werktage(date, int) from public, anon, authenticated, service_role;

create or replace function public._l3_klaerung_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_typ text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k       jsonb;
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id    text;
  v_st    text;
  v_frist date;
  v_ort   text;
  v_ref   jsonb;
  v_de    text;
begin
  if p_s is null or jsonb_typeof(p_s) is distinct from 'array' then return; end if;
  for k in select x from jsonb_array_elements(p_s) x loop
    continue when jsonb_typeof(k) is distinct from 'object';
    v_id := btrim(coalesce(k ->> 'id', ''));
    continue when v_id = '';
    v_st := coalesce(k ->> 'status', '');
    continue when v_st not in ('offen', 'beantwortet');
    v_frist := coalesce(public._l3_tag(k ->> 'frist'), public._l3_plus_werktage(public._l3_berliner_tag(k ->> 'createdAt'), 2));
    continue when v_frist is null or v_frist >= v_heute;
    v_ref := case when jsonb_typeof(k -> 'ref') = 'object' then k -> 'ref' else '{}'::jsonb end;
    v_ort := coalesce(nullif(btrim(k ->> 'baustelle'), ''), 'Schicht');
    v_de := to_char(v_frist, 'DD.MM.YYYY');
    if v_st = 'offen' then
      o_an := 'dispo:einsatzleiter'; o_typ := 'ln_klaerung_ueberfaellig'; o_prio := 'wichtig';
      o_quelle := 'ln-klaerung-ueberfaellig:' || v_id || ':' || v_frist::text;
      o_titel := 'Klärung überfällig — ' || v_ort;
      o_text := 'Frist ' || v_de || ' verstrichen — bitte antworten';
      o_ziel := jsonb_strip_nulls(jsonb_build_object('view', 'durchfuehrung', 'weekTag', v_ref -> 'weekTag', 'bi', v_ref -> 'bi', 'tag', v_ref -> 'tag'));
    else
      o_an := 'dispo:lnb'; o_typ := 'ln_klaerung_ueberfaellig'; o_prio := 'info';
      o_quelle := 'ln-klaerung-abschliessen:' || v_id || ':' || v_frist::text;
      o_titel := 'Klärung beantwortet, noch offen — ' || v_ort;
      o_text := 'Frist ' || v_de || ' verstrichen — bitte die Klärung abschließen';
      o_ziel := jsonb_strip_nulls(jsonb_build_object('view', 'ln', 'weekTag', v_ref -> 'weekTag', 'bi', v_ref -> 'bi', 'tag', v_ref -> 'tag'));
    end if;
    return next;
  end loop;
end $$;
revoke execute on function public._l3_klaerung_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

create or replace function public.l3_klaerung_fristen_ticken(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_roh     text;
  v_s       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_soll    text[] := '{}';
  v_gesetzt int := 0;
  v_weg     int := 0;
  v_setzen  boolean;
begin
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if coalesce((select c.value ->> 'ln:klaerung_frist_1130' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return jsonb_build_object('lauf', 'schalter_aus');
  end if;
  v_setzen := extract(hour from (p_jetzt at time zone 'Europe/Berlin')) between 7 and 19;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:lnklaerung';
  begin
    v_s := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
  exception when others then v_s := null;
  end;
  if v_s is null or jsonb_typeof(v_s) is distinct from 'array' then
    -- jamais balayer sur une source illisible ou absente
    return jsonb_build_object('lauf', 'gelaufen', 'quelle', 'ohne_quelle');
  end if;
  perform set_config('josan.intern', 'on', true);
  for m in select * from public._l3_klaerung_soll(v_s, p_jetzt) loop
    v_soll := v_soll || m.o_quelle;
    continue when not v_setzen;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, m.o_typ, m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
  end loop;
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null
     and n.typ = 'ln_klaerung_ueberfaellig'
     and (n.quelle_id like 'ln-klaerung-ueberfaellig:%' or n.quelle_id like 'ln-klaerung-abschliessen:%')
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'setzen', v_setzen,
    'soll', coalesce(array_length(v_soll, 1), 0), 'gesetzt', v_gesetzt, 'zurueckgezogen', v_weg);
end $$;
comment on function public.l3_klaerung_fristen_ticken(timestamptz) is
  'M3 L3 v2 (30.11.2026) : relance serveur des Klärungen LN dont l''échéance (2 jours ouvrés par défaut) est passée ; sous read_from["ln:klaerung_frist_1130"] (AUS), inerte si waechter_uhr.aktiv = false. Job pg_cron l3-klaerung-fristen.';
revoke execute on function public.l3_klaerung_fristen_ticken(timestamptz) from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('l3-klaerung-fristen', '47 * * * *',
      $job$ select public.l3_klaerung_fristen_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "l3-klaerung-fristen" à planifier au staging/prod.';
  end if;
end $$;
