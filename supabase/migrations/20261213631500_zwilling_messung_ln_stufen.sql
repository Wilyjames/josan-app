-- =============================================================================
-- 20261213631500 · MESURE ligne 30 — maillon 5 « LN signé, libéré, envoyé, Rücklauf contrôlé » : les SOUS-ÉTAPES.
-- La chaîne (kettePremium/wahrheit.js#schichtWeg) ne sait que « LN belegt » ou « offen ». Les étapes existent pourtant
-- dans les LN eux-mêmes (public.ausgangsdokumente, miroir ligne à ligne de state:dokumente, complet en prod) :
-- zustand, Freigabe, signatures par zone, décisions angenommen / korrektur_angefordert. Rien n'est saisi en plus.
-- public.zwilling_messung_ln_stufen(p_von, p_bis) : par Schicht couverte (sid), l'étape la plus avancée d'un LN
-- (vorlage LNW-*), version courante de chaque chaîne, hors archiviert, période du LN qui touche [p_von, p_bis].
-- Rend des ÉTAPES seulement : aucun nom, aucun contenu, aucune signature, aucun montant.
-- DROIT : le droit du Postfach, celui de la RLS de la table (ausgangsdokumente_select = authorize('dateien.select')),
--   vérifié par la fonction elle-même (SECURITY DEFINER : la table n'a pas de droit direct) ; non connecté, Mitarbeiter,
--   rôle sans dateien.select → 42501 ; clé AUS → 55000 ; période invalide → 22023.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213631500_zwilling_messung_ln_stufen_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_ln_stufen(p_von date, p_bis date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_sids jsonb;
  v_n integer;
  v_stand timestamptz;
begin
  if not public.zwilling_messung_an() then
    raise exception 'Messung ist ausgeschaltet.' using errcode = '55000';
  end if;
  if auth.uid() is null or not coalesce(public.authorize('dateien.select'), false) then
    raise exception 'Keine Berechtigung.' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig.' using errcode = '22023';
  end if;
  with dok as (
    select distinct on (a.wurzel) a.wurzel, a.version, a.zustand, a.sids, a.zeitraum, a.rueckgabe,
           coalesce(a.daten, '{}'::jsonb) as daten, a.updated_at
      from public.ausgangsdokumente a
     where a.vorlage like 'LNW-%'
     order by a.wurzel, a.version desc, a.updated_at desc
  ), aktiv as (
    select d.* from dok d
     where d.zustand <> 'archiviert' and d.sids is not null and cardinality(d.sids) > 0
       and case when coalesce(d.zeitraum ->> 'bis', '') ~ '^\d{4}-\d{2}-\d{2}$'
                 and coalesce(d.zeitraum ->> 'von', '') ~ '^\d{4}-\d{2}-\d{2}$'
                then (d.zeitraum ->> 'bis')::date >= p_von and (d.zeitraum ->> 'von')::date <= p_bis
                else d.updated_at >= (p_von - 60) end
  ), entscheid as (
    select x.wurzel,
           (select e ->> 'art' from jsonb_array_elements(case when jsonb_typeof(x.daten -> 'entscheidungen') = 'array' then x.daten -> 'entscheidungen' else '[]'::jsonb end) with ordinality t(e, i)
             where e ->> 'art' in ('angenommen', 'korrektur_angefordert') order by e ->> 'am' desc nulls last, i desc limit 1) as kontrolle,
           (select e ->> 'art' from jsonb_array_elements(case when jsonb_typeof(x.daten -> 'entscheidungen') = 'array' then x.daten -> 'entscheidungen' else '[]'::jsonb end) with ordinality t(e, i)
             where e ->> 'art' in ('freigabe', 'freigabe_zurueckgenommen')
               and coalesce(e ->> 'version', '') = x.version::text
             order by i desc limit 1) as freigabe,
           exists (select 1 from jsonb_array_elements(case when jsonb_typeof(x.daten -> 'unterschriften') = 'array' then x.daten -> 'unterschriften' else '[]'::jsonb end) u
                    where u ->> 'zone' = 'auftraggeber') as ag,
           exists (select 1 from jsonb_array_elements(case when jsonb_typeof(x.daten -> 'unterschriften') = 'array' then x.daten -> 'unterschriften' else '[]'::jsonb end) u
                    where u ->> 'zone' = 'ln_management') as buero
      from aktiv x
  ), stufe as (
    select x.wurzel, x.sids, x.updated_at,
           case
             when x.zustand = 'abgelehnt' then 'abgelehnt'
             when e.kontrolle = 'angenommen' then 'akzeptiert'
             when e.kontrolle = 'korrektur_angefordert' then 'korrektur'
             when e.ag or x.zustand in ('unterschrieben', 'zurück erhalten') or x.rueckgabe is not null then 'unterschrieben'
             when x.zustand = 'gesendet' then 'versendet'
             when e.freigabe = 'freigabe' then 'freigegeben'
             when e.buero then 'buero'
             else 'vorbereitet'
           end as stufe
      from aktiv x join entscheid e on e.wurzel = x.wurzel
  ), rang as (
    select s.stufe, sid, s.updated_at,
           array_position(array['vorbereitet', 'buero', 'freigegeben', 'versendet', 'korrektur', 'abgelehnt', 'unterschrieben', 'akzeptiert'], s.stufe) as r
      from stufe s, unnest(s.sids) sid
  ), je_sid as (
    select distinct on (sid) sid, stufe from rang where sid is not null and sid <> '' order by sid, r desc
  )
  select coalesce(jsonb_object_agg(sid, stufe), '{}'::jsonb), (select count(*) from aktiv), (select max(updated_at) from aktiv)
    into v_sids, v_n, v_stand
    from je_sid;
  return jsonb_build_object('sids', v_sids, 'dokumente', v_n, 'stand', v_stand,
    'quelle', 'LN-Dokumente (Ausgangsdokumente): Freigabe, Versand, Rücklauf, Prüfung');
end;
$$;
revoke all on function public.zwilling_messung_ln_stufen(date, date) from public, anon;
grant execute on function public.zwilling_messung_ln_stufen(date, date) to authenticated, service_role;
comment on function public.zwilling_messung_ln_stufen(date, date) is
  'MESURE ligne 30 (13.12.2026) : Teilschritte der LN je Schicht (sid) — nur Stufen, keine Namen, keine Inhalte. Clé zwilling:messung_alles_1213.';
