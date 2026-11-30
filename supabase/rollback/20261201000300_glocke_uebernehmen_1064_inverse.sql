-- =============================================================================
-- INVERSE de 20261201000300_glocke_uebernehmen_1064.sql — M9, 01.12.2026 (interrupteur glocke:uebernehmen_keine_auferstehung_1201)
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Ce qu'il fait, et RIEN D'AUTRE :
--  ① REFUSE (55000) tant que l'interrupteur est à "an" : on coupe d'abord la clé, puis on rejoue l'inverse.
--    La migration n'a posé AUCUNE donnée (une cloche restée retirée le reste : rien n'est ressuscité d'office).
--  ② rend à glocke_uebernehmen son corps de 20261106140200, à l'octet près ; droits et commentaire inchangés.
-- Rejouable.
-- =============================================================================
do $$
begin
  if coalesce((select c.value ->> 'glocke:uebernehmen_keine_auferstehung_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'glocke:uebernehmen_keine_auferstehung_1201 est encore à an : couper la clé d''abord, inverse refusé' using errcode = '55000';
  end if;
end;
$$;

do $inv$
begin
  if to_regprocedure('public.glocke_uebernehmen(boolean, boolean)') is null then
    return;
  end if;
  execute $gu$
create or replace function public.glocke_uebernehmen(p_anwenden boolean default false,
                                                     p_rest_zurueckziehen boolean default false)
returns jsonb
language plpgsql
security definer set search_path = ''
as $$
declare
  v_liste   jsonb;
  v_status  jsonb;
  v_avis    int;
  v_soll    int;
  v_neu     int;
  v_status_n int;
  v_weg     int;
  v_ohne    int;
begin
  select case when jsonb_typeof(value::jsonb) = 'array' then value::jsonb end
    into v_liste from public.app_state where key = 'state:notifv2';
  select case when jsonb_typeof(value::jsonb) = 'object' then value::jsonb end
    into v_status from public.app_state where key = 'state:notifstatus';
  v_liste := coalesce(v_liste, '[]'::jsonb);
  v_status := coalesce(v_status, '{}'::jsonb);

  drop table if exists pg_temp.glocke_soll;
  create temporary table glocke_soll as
  with m as (
    select e as n, btrim(coalesce(e ->> 'an', '')) as an,
           nullif(left(btrim(coalesce(e ->> 'id', '')), 160), '') as quelle
      from jsonb_array_elements(v_liste) e
     where jsonb_typeof(e) = 'object'
  ), z as (
    select m.n, m.an, m.quelle, p.id as emp,
           case when p.role = 'mitarbeiter' then 'ma:' || coalesce(p.mitarbeiter_id, '?')
                else 'dispo:' || coalesce(nullif(p.drole, ''), 'master') end as ns
      from m
      join public.profiles p on p.id in (select public.glocke_empfaenger(m.an))
     where m.an <> '' and m.quelle is not null and m.quelle not like 'hinweis:%'
  )
  -- un même avis deux fois au magasin, ou deux routes vers un compte : une ligne
  select distinct on (emp, quelle) n, an, quelle, emp, v_status -> ns -> quelle as s
    from z
   order by emp, quelle, public.glocke_zeit(n ->> 'created_at') desc nulls last;

  select count(*) into v_avis from jsonb_array_elements(v_liste) e
   where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') not like 'hinweis:%';
  select count(*) into v_soll from glocke_soll;
  select count(*) into v_neu from glocke_soll g
   where not exists (select 1 from public.notifications t where t.empfaenger_id = g.emp and t.quelle_id = g.quelle);
  select count(*) into v_status_n from glocke_soll g
   where nullif(g.s ->> 'g', '') is not null or nullif(g.s ->> 'b', '') is not null;
  select count(*) into v_ohne from jsonb_array_elements(v_liste) e
   where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') not like 'hinweis:%'
     and not exists (select 1 from glocke_soll g where g.quelle = e ->> 'id');
  select count(*) into v_weg from public.notifications t
   where t.zurueckgezogen_am is null and t.typ <> 'push_probe'
     and not exists (select 1 from glocke_soll g where g.emp = t.empfaenger_id and g.quelle = t.quelle_id);

  if p_anwenden then
    perform set_config('josan.intern', 'on', true);
    insert into public.notifications as t
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id,
       created_at, gelesen_am, bestaetigt_am, abgelehnt_am, ablehnung_grund, push_gesendet_am, push_ergebnis)
    select g.emp, g.an,
           left(coalesce(nullif(btrim(coalesce(g.n ->> 'typ', '')), ''), 'nachricht'), 60),
           (case lower(btrim(coalesce(g.n ->> 'prioritaet', '')))
              when 'kritisch' then 'kritisch' when 'wichtig' then 'wichtig' when 'hoch' then 'wichtig'
              else 'info' end)::public.notification_prioritaet,
           left(coalesce(nullif(btrim(coalesce(g.n ->> 'titel', '')), ''), 'Benachrichtigung'), 200),
           nullif(left(coalesce(g.n ->> 'text', ''), 2000), ''),
           case when jsonb_typeof(g.n -> 'ziel') = 'object' then g.n -> 'ziel' end,
           public.glocke_zeit(g.n ->> 'deadline'),
           nullif(g.n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                      - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund'
                      -- 06.11.2026 · anrufen (B) : la copie KV ne nomme jamais le Melder
                      - 'anrufen' - 'anrufen_ma', '{}'::jsonb),
           g.quelle,
           coalesce(public.glocke_zeit(g.n ->> 'created_at'), now()),
           coalesce(public.glocke_zeit(g.s ->> 'g'), public.glocke_zeit(g.n ->> 'gelesen_am')),
           coalesce(public.glocke_zeit(g.s ->> 'b'), public.glocke_zeit(g.n ->> 'bestaetigt_am')),
           case when nullif(g.s ->> 'ag', '') is not null
                then coalesce(public.glocke_zeit(g.s ->> 'b'), now()) end,
           nullif(g.s ->> 'ag', ''),
           now(), 'uebernommen'
      from glocke_soll g
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null
    do update set
      an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet, titel = excluded.titel,
      text = excluded.text, ziel = excluded.ziel, deadline = excluded.deadline,
      -- anrufen (B) : le Melder posé par glocke_senden reste, la copie KV ne le remplace pas
      daten = case when excluded.daten is null then t.daten
                   else excluded.daten || pg_catalog.jsonb_strip_nulls(
                          pg_catalog.jsonb_build_object('anrufen_ma', t.daten -> 'anrufen_ma')) end,
      gelesen_am = coalesce(t.gelesen_am, excluded.gelesen_am),
      bestaetigt_am = coalesce(t.bestaetigt_am, excluded.bestaetigt_am),
      abgelehnt_am = coalesce(t.abgelehnt_am, excluded.abgelehnt_am),
      ablehnung_grund = coalesce(t.ablehnung_grund, excluded.ablehnung_grund),
      zurueckgezogen_am = null,
      push_gesendet_am = coalesce(t.push_gesendet_am, excluded.push_gesendet_am),
      push_ergebnis = coalesce(t.push_ergebnis, excluded.push_ergebnis);

    if p_rest_zurueckziehen then
      update public.notifications t
         set zurueckgezogen_am = now()
       where t.zurueckgezogen_am is null and t.typ <> 'push_probe'
         and not exists (select 1 from glocke_soll g where g.emp = t.empfaenger_id and g.quelle = t.quelle_id);
    end if;
    perform set_config('josan.intern', '', true);
  end if;

  drop table if exists pg_temp.glocke_soll;
  return jsonb_build_object(
    'angewendet', p_anwenden,
    'avis_im_magasin', v_avis,
    'avis_ohne_empfaenger', v_ohne,
    'zeilen_soll', v_soll,
    'zeilen_neu', v_neu,
    'zeilen_mit_status', v_status_n,
    'zeilen_ohne_magasin', v_weg,
    'zurueckgezogen', case when p_anwenden and p_rest_zurueckziehen then v_weg else 0 end);
end $$;
$gu$;
end;
$inv$;
