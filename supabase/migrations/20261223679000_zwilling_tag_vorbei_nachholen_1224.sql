-- =============================================================================
-- 20261223679000 · « DER TAG IST VORBEI », rattrapage (P1-GARDES, 24.12.2026, demande de COORD4).
-- NUR GESCHRIEBEN : COORD2 la pose.
--
-- CONSTAT : 20261223677000 a eu deux versions (fa48b641132, puis 3e4b71614ac). La première ferme « Pflicht vor Einsatz » dès que le premier jour
--   est passé, même pour une personne encore au plan aujourd'hui ou plus tard, sans son papier.
-- ICI :
--   ① les trois fonctions de 3e4b71614ac, au caractère près, quelle que soit la version en place. Mêmes droits. La tâche de nuit n'est pas touchée.
--   ② rouvre les « Pflicht vor Einsatz » que la tâche a fermées et que la version finale garde ouvertes. La trace, tout à la fois : fermé,
--      ende = 'nicht_mehr_gemeldet', daten.abschluss = « Der Tag ist vorbei » (seule cette tâche écrit ce mot), personne encore au plan aujourd'hui
--      ou après. Le cas redevient tel qu'avant la fermeture : témoins, frist et daten inchangés. Aucune cloche, aucune autre règle, rien d'effacé.
--      Un cas fermé par une personne ou par l'app n'a pas cette trace : il reste fermé.
-- SANS EFFET si 3e4b71614ac était déjà posée : elle ne ferme pas ces cas. Une seule exception : une personne remise au plan APRÈS une fermeture
--   juste ; son cas se rouvre, ce qui est vrai aussi, et l'app le ferme si la Pflicht ne vaut plus. Rejouable.
-- Inverse : supabase/rollback/20261223679000_zwilling_tag_vorbei_nachholen_1224_inverse.sql · Banc : src/__tests__/zwilling-tag-vorbei-1224/tag-vorbei-nachholen-pglite.test.js
--
-- AVANT LA POSE, en lecture seule (le banc la rejoue et compare ; aucun nom, aucun id) : la version en place et le nombre de cas à rouvrir.
-- ZAEHLEN-ANFANG
-- select coalesce((select p.prosrc like '%zwilling_pflicht_noch_im_plan%' from pg_proc p where p.oid = to_regprocedure('public.zwilling_tag_vorbei_schliessen(timestamptz)')), false) as letzte_fassung_liegt,
--        count(*) as geschlossen_durch_die_nacht, count(*) filter (where x.im_plan) as wird_geoeffnet
--   from (select exists (select 1 from public.schichten s join public.schicht_zeilen e on e.schicht_id = s.id left join public.plan_wochen w on w.id = s.woche_id
--           where s.datum >= (now() at time zone 'Europe/Berlin')::date and w.deleted_at is null and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
--             and substring(z.id from ':person-([^:]+):') in (lower(e.gemeldet_kv_id), lower(e.abgerechnet_kv_id))) as im_plan
--           from public.zwilling_fakten z where z.regel = 'pflicht_vor_einsatz' and not z.offen and z.ende = 'nicht_mehr_gemeldet' and z.daten ->> 'abschluss' = 'Der Tag ist vorbei') x;
-- ZAEHLEN-ENDE
-- =============================================================================
create or replace function public.zwilling_fakt_letzter_tag(p_regel text, p_id text, p_daten jsonb, p_frist date)
returns text language sql stable set search_path = '' as $$
  select case p_regel
    when 'pflicht_vor_einsatz' then substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}')
    when 'material_nicht_bereit' then case when p_id like '%:engpass|%' then substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}') end
    when 'fahrzeug_bedarf' then coalesce(substring(p_id from '\d{4}-\d{2}-\d{2}_(\d{4}-\d{2}-\d{2})$'), substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}'))
    when 'planaenderung' then to_char(date_trunc('week', p_frist::timestamp) + interval '6 days', 'YYYY-MM-DD')
  end;
$$;
revoke all on function public.zwilling_fakt_letzter_tag(text, text, jsonb, date) from public, anon, authenticated;
grant execute on function public.zwilling_fakt_letzter_tag(text, text, jsonb, date) to service_role;

create or replace function public.zwilling_pflicht_noch_im_plan(p_id text, p_ab date)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.schichten s join public.schicht_zeilen e on e.schicht_id = s.id left join public.plan_wochen w on w.id = s.woche_id
                  where s.datum >= p_ab and w.deleted_at is null and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
                    and substring(p_id from ':person-([^:]+):') in (lower(e.gemeldet_kv_id), lower(e.abgerechnet_kv_id)));
$$;
revoke all on function public.zwilling_pflicht_noch_im_plan(text, date) from public, anon, authenticated;
grant execute on function public.zwilling_pflicht_noch_im_plan(text, date) to service_role;

create or replace function public.zwilling_tag_vorbei_schliessen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute text := to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_je jsonb;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  with zu as (
    update public.zwilling_fakten z
       set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet',
           daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', 'Der Tag ist vorbei')
     where z.offen and not z.geschuetzt and z.quelle in ('kompass', 'ereignis')
       and z.regel in ('pflicht_vor_einsatz', 'material_nicht_bereit', 'fahrzeug_bedarf', 'planaenderung')
       and public.zwilling_fakt_letzter_tag(z.regel, z.id, z.daten, z.frist) < v_heute
       and not (z.regel = 'pflicht_vor_einsatz' and public.zwilling_pflicht_noch_im_plan(z.id, (p_jetzt at time zone 'Europe/Berlin')::date))
    returning z.regel)
  select coalesce(jsonb_object_agg(x.regel, x.n), '{}'::jsonb) into v_je from (select zu.regel, count(*)::int n from zu group by zu.regel) x;
  return jsonb_build_object('geschlossen', v_je, 'heute', v_heute);
end;
$$;
revoke all on function public.zwilling_tag_vorbei_schliessen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_tag_vorbei_schliessen(timestamptz) to service_role;

-- ② rouvrir ce qui n'aurait pas dû se fermer
update public.zwilling_fakten z
   set offen = true, geschlossen_am = null, ende = null, daten = z.daten - 'abschluss'
 where z.regel = 'pflicht_vor_einsatz' and not z.offen and z.ende = 'nicht_mehr_gemeldet' and z.daten ->> 'abschluss' = 'Der Tag ist vorbei'
   and public.zwilling_pflicht_noch_im_plan(z.id, (now() at time zone 'Europe/Berlin')::date);
