-- ============================================================================
--  WORTLAUT 532, DOMAINE 2 — LA REPRISE DE LA CLOCHE DANS LA TABLE.
--
--  Mesuré le 10.10.2026 au staging avant la bascule : 2 307 avis dans
--  `state:notifv2`, 99 seulement avec une ligne dans `notifications` (le
--  miroir n'a couvert que ce qui est né après lui), 22 lignes ouvertes que le
--  magasin avait déjà retirées, et aucun « lu » dans la table (le statut vit
--  dans `state:notifstatus`, par profil). Basculer sans reprise cachait
--  2 208 avis et rendait tout le reste non lu.
--
--  `glocke_uebernehmen` recopie le magasin dans la table, en une transaction :
--   · chaque avis va à ses destinataires par le routage de `glocke_senden`
--     (`glocke_empfaenger`), avec sa date de naissance d'origine ;
--   · le statut du magasin suit la ligne de chaque personne : `ma:<id>` pour
--     un salarié, `dispo:<profil>` pour la Disposition (le magasin le tenait
--     par profil, la table le tient par compte : chaque compte du profil
--     reçoit ce que le profil avait lu, accusé ou refusé) ;
--   · un avis repris est marqué « poussé » (`push_ergebnis = 'uebernommen'`) :
--     la reprise n'envoie pas deux mille pushs d'avis anciens ;
--   · une ligne qui existe déjà garde ce qu'elle porte de plus : un « lu » de
--     la table n'est jamais effacé par le magasin (coalesce) ;
--   · `p_rest_zurueckziehen` : les lignes ouvertes que le magasin ne porte
--     plus sont retirées. Le magasin fait foi AVANT la bascule seulement :
--     après, l'outil appelle sans ce retrait.
--  `p_anwenden = false` compte et n'écrit rien.
--  Service_role seul : l'outil `glocke-lesequelle.mjs` l'appelle.
-- ============================================================================

create or replace function public.glocke_zeit(p text)
returns timestamptz
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return nullif(btrim(coalesce(p, '')), '')::timestamptz;
exception when others then
  return null;
end $$;
revoke execute on function public.glocke_zeit(text) from public, anon, authenticated;
grant execute on function public.glocke_zeit(text) to service_role;

create or replace function public.glocke_uebernehmen(p_anwenden boolean default false,
                                                     p_rest_zurueckziehen boolean default false)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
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
                      - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund', '{}'::jsonb),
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
      daten = coalesce(excluded.daten, t.daten),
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
revoke execute on function public.glocke_uebernehmen(boolean, boolean) from public, anon, authenticated;
grant execute on function public.glocke_uebernehmen(boolean, boolean) to service_role;

comment on function public.glocke_uebernehmen(boolean, boolean) is
  'Wortlaut 532 : reprend state:notifv2 et state:notifstatus dans notifications (routage de glocke_senden, date d''origine, statut par compte, marqué poussé). p_anwenden=false compte seulement ; p_rest_zurueckziehen retire les lignes que le magasin ne porte plus (avant la bascule seulement).';
