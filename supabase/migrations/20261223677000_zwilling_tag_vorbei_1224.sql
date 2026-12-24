-- =============================================================================
-- 20261223677000 · « DER TAG IST VORBEI » : un cas lié à un jour passé se ferme seul, chaque nuit (P1-GARDES, 24.12.2026, demande de COORD4).
-- NUR GESCHRIEBEN : COORD2 la pose, ABNAHME-3 juge.
--
-- CONSTAT (COORD2, production, 24.12) : 5 des 11 « Nachweis fehlt » parlent d'un jour passé. L'app ne les redit plus, mais un fait du Kompass ne se
--   ferme que si l'appareil qui l'a signalé revient (ou après sept jours, zwilling_stau_aufraeumen).
-- ICI :
--   ① zwilling_fakt_letzter_tag(regel, id, daten, frist) : le dernier jour dont parle le cas, en AAAA-MM-JJ, ou null si aucun jour n'est lisible.
--        pflicht_vor_einsatz    : daten.tag, le premier jour de l'Einsatz. Jamais la frist : elle peut être la fin du document. Et le cas RESTE OUVERT
--                                 tant que la même personne est encore au plan aujourd'hui ou plus tard (②).
--        material_nicht_bereit  : daten.tag, seulement pour un manque du plan (« engpass| »). Une personne qui n'a PAS REÇU son équipement
--                                 (id sans « engpass| ») attend encore après le jour : ce cas ne bouge pas.
--        fahrzeug_bedarf        : le dernier jour de la période écrite dans l'id (« von_bis ») ; sinon daten.tag.
--        planaenderung          : la frist est le lundi de la semaine envoyée ; le dernier jour est le dimanche.
--      Toute autre règle : null. schicht_offen n'y est PAS : ce cas naît une heure APRÈS la fin de la Schicht (« Feierabend fehlt »), sans lui
--      il n'y a ni Ist-Zeit ni Leistungsnachweis, et 20261218595100 le ferme dès que le Feierabend est là.
--   ② zwilling_tag_vorbei_schliessen(heure) : ferme les cas ouverts dont ce jour est avant aujourd'hui (Berlin). Le cas reste, avec
--        ende = 'nicht_mehr_gemeldet' et daten.abschluss = « Der Tag ist vorbei » ; ses témoins restent écrits. Jamais un fait protégé. Rien d'effacé.
--      zwilling_pflicht_noch_im_plan(id, jour) : la personne nommée dans l'id est-elle encore au plan (schicht_zeilen, planifiée ou décomptée),
--        ce jour ou après ? Une Schicht annulée ou en Ausfall, une semaine retirée ne comptent pas. Le serveur ne sait pas quelle Schicht exige
--        quel papier : dans le doute, le cas reste ouvert, et l'app le ferme si la Pflicht ne vaut plus.
--      Un appareil qui le mesure encore pour un jour à venir le rouvre, avec le nouveau jour (zwilling_fakten_melden, inchangée).
--   ③ pg_cron « zwilling-tag-vorbei », 01:23 UTC (02:23 ou 03:23 à Berlin). Rien n'est fermé pendant la pose.
-- CLÉ : zwilling:selbst_aufraeumen_1223, celle qui range déjà ce qui n'a plus de raison. AUS : la tâche tourne et n'écrit rien. Aucune clé allumée ici.
-- Inverse : supabase/rollback/20261223677000_zwilling_tag_vorbei_1224_inverse.sql · Banc : src/__tests__/zwilling-tag-vorbei-1224/tag-vorbei-pglite.test.js
--
-- LE NOMBRE ATTENDU, avant la pose, en lecture seule (le banc la rejoue et compare ; aucun nom, aucun id) :
-- ZAEHLEN-ANFANG
-- select regel, count(*) as wird_geschlossen, min(tag) as aeltester_tag, max(tag) as juengster_tag
--   from (select z.regel, case z.regel
--                  when 'pflicht_vor_einsatz' then substring(z.daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}')
--                  when 'material_nicht_bereit' then case when z.id like '%:engpass|%' then substring(z.daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}') end
--                  when 'fahrzeug_bedarf' then coalesce(substring(z.id from '\d{4}-\d{2}-\d{2}_(\d{4}-\d{2}-\d{2})$'), substring(z.daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}'))
--                  when 'planaenderung' then to_char(date_trunc('week', z.frist::timestamp) + interval '6 days', 'YYYY-MM-DD') end as tag
--           from public.zwilling_fakten z where z.offen and not z.geschuetzt and z.quelle in ('kompass', 'ereignis')
--            and not (z.regel = 'pflicht_vor_einsatz' and exists (select 1 from public.schichten s join public.schicht_zeilen e on e.schicht_id = s.id left join public.plan_wochen w on w.id = s.woche_id
--                      where s.datum >= (now() at time zone 'Europe/Berlin')::date and w.deleted_at is null and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
--                        and substring(z.id from ':person-([^:]+):') in (lower(e.gemeldet_kv_id), lower(e.abgerechnet_kv_id))))) x
--  where tag < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') group by regel order by regel;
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

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-tag-vorbei', '23 1 * * *', $c$ select public.zwilling_tag_vorbei_schliessen(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-tag-vorbei" à planifier au staging/prod.';
  end if;
end
$job$;
